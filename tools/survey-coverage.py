#!/usr/bin/env python3
"""Intersect local survey indexes with a WGS84 point or projected search box."""
import argparse
import json
from pathlib import Path
from osgeo import ogr, osr

ogr.UseExceptions()
osr.UseExceptions()


def coverage(path, lon, lat, half_width):
    source = ogr.Open(('/vsizip/' if path.suffix.lower() == '.zip' else '') + str(path.resolve()))
    wgs = osr.SpatialReference()
    wgs.ImportFromEPSG(4326)
    wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    point = ogr.Geometry(ogr.wkbPoint)
    point.AddPoint_2D(lon, lat)
    for i in range(source.GetLayerCount()):
        layer = source.GetLayer(i)
        crs = layer.GetSpatialRef()
        if not crs or not crs.IsProjected() or crs.GetLinearUnits() != 1:
            raise ValueError(f'{path}: expected projected polygons with a declared metric CRS')
        crs = crs.Clone()
        crs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
        probe = point.Clone()
        probe.Transform(osr.CoordinateTransformation(wgs, crs))
        x, y = probe.GetX(), probe.GetY()
        if half_width:
            lo, hi = x - half_width, x + half_width
            bottom, top = y - half_width, y + half_width
            probe = ogr.CreateGeometryFromWkt(
                f'POLYGON (({lo} {bottom},{hi} {bottom},{hi} {top},{lo} {top},{lo} {bottom}))')
        layer.SetSpatialFilter(probe)
        matches = [f.items() for f in layer if f.GetGeometryRef().Intersects(probe)]
        yield dict(index=path.name, layer=layer.GetName(),
                   crs=crs.GetAuthorityCode(None) or crs.GetName(),
                   east_m=round(x, 1), north_m=round(y, 1), matches=matches)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('lon', type=float)
    parser.add_argument('lat', type=float)
    parser.add_argument('indexes', nargs='+', type=Path)
    parser.add_argument('--half-width', type=float, default=0, help='metres on either side of centre')
    args = parser.parse_args()
    if not (-180 <= args.lon <= 180 and -90 <= args.lat <= 90 and 0 <= args.half_width < float('inf')):
        parser.error('Invalid longitude, latitude or half-width')
    for index in args.indexes:
        for result in coverage(index, args.lon, args.lat, args.half_width):
            print(json.dumps(dict(lon=args.lon, lat=args.lat, half_width_m=args.half_width, **result),
                             ensure_ascii=False, default=str))
