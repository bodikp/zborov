#!/usr/bin/env python3
"""Count native Sentinel-2 L2A scene classes around a WGS84 search point."""
import argparse
from collections import Counter
import json
from math import floor
from pathlib import Path
from osgeo import gdal, osr

gdal.UseExceptions()
osr.UseExceptions()


def count(path, lon, lat, size):
    ds = gdal.Open(str(path))
    crs = ds.GetSpatialRef()
    origin_x, dx, rx, origin_y, ry, dy = ds.GetGeoTransform()
    band = ds.GetRasterBand(1)
    if (not crs or not crs.IsProjected() or crs.GetLinearUnits() != 1 or
            (dx, rx, ry, dy) != (20, 0, 0, -20) or ds.RasterCount != 1 or
            band.DataType != gdal.GDT_Byte):
        raise ValueError('Expected a single native 20 m north-up SCL byte band')
    wgs = osr.SpatialReference()
    wgs.ImportFromEPSG(4326)
    wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    crs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    x, y, _ = osr.CoordinateTransformation(wgs, crs).TransformPoint(lon, lat)
    col = floor((x - origin_x) / dx) - size // 2
    row = floor((y - origin_y) / dy) - size // 2
    if min(col, row) < 0 or col + size > ds.RasterXSize or row + size > ds.RasterYSize:
        raise ValueError('Window crosses the tile edge. Mosaic adjacent granules first.')
    counts = Counter(band.ReadRaster(col, row, size, size))
    if max(counts) > 11:
        raise ValueError('Invalid SCL class')
    return dict(source=path.name, crs=crs.GetAuthorityCode(None), lon=lon, lat=lat,
                col=col, row=row, size=size, classes=dict(sorted(counts.items())))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('lon', type=float)
    parser.add_argument('lat', type=float)
    parser.add_argument('scl', type=Path, nargs='+')
    parser.add_argument('--size', type=int, default=51, help='odd window width in 20 m pixels')
    args = parser.parse_args()
    if args.size < 1 or args.size % 2 == 0:
        parser.error('Use an odd positive window width')
    for file in args.scl:
        print(json.dumps(count(file, args.lon, args.lat, args.size)))
