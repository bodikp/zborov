"""Read a local PO-OSM-HLAVNA XML extract. Print candidate lines with no assumed architecture."""
import argparse
import hashlib
import json
from pathlib import Path
from xml.etree import ElementTree as ET

# Building way, northern corner, southern corner. Review the vertices on a new extract.
EDGES = {
    "87": (82411230, 959375223, 959340231),
    "85": (82411581, 959340231, 959372737),
    "83": (82411321, 959372737, 959356685),
    "81": (82411446, 959356685, 959365188),
    "90": (82143361, 956497186, 956497142),
    "88": (82143072, 956497142, 956495970),
    "86": (82143084, 956495970, 956496508),
    "84": (82142854, 956496508, 956497204),
    "82": (82143293, 956497204, 956496424),
    "80A": (82143132, 956496424, 956498530),
    "80": (82142871, 956498530, 956494468),
}
SNAPSHOT = '303a85f1a2b962e0d58f1f1fcc861649b1f6aecdaf60f1a398c651302f7d8682'


def reduce_edges(xml):
    source = ET.fromstring(xml)
    nodes = {
        int(n.get('id')): [round((float(n.get('lon')) - 21.239916) * 73173, 2),
                           round((48.998020 - float(n.get('lat'))) * 111210, 2)]
        for n in source.iter('node')
    }
    ways = {int(w.get('id')): w for w in source.iter('way')}
    lines = {}
    for number, (way, north, south) in EDGES.items():
        w = ways[way]
        corners = {int(n.get('ref')) for n in w.findall('nd')}
        tags = {t.get('k'): t.get('v') for t in w.findall('tag')}
        if not {north, south} <= corners or (tags.get('addr:street'), tags.get('addr:streetnumber')) != ('Hlavná', number):
            raise ValueError('Check vertices and street number for way ' + str(way))
        line = [nodes[north], nodes[south]]
        if int(number.removesuffix('A')) % 2:
            line.reverse()  # On the west side, south is left when viewed from the street.
        lines[number] = dict(way=way, line=line)
    return lines


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('map', type=Path)
    args = parser.parse_args()
    xml = args.map.read_bytes()
    lines = reduce_edges(xml)
    print('// © OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright')
    print('// Candidate chords in metres east and south of 21.239916 E, 48.998020 N.')
    if hashlib.sha256(xml).hexdigest() != SNAPSHOT:
        print('// Extract has changed. Inspect address, nodes and bearing before adopting any chord.')
    print('export const lines = ' + json.dumps(lines, indent=2) + ';')
