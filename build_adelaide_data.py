"""Build the Adelaide map, population and routing bundles from OSM and ABS sources."""

import json
from pathlib import Path

import geopandas as gpd
import osmium
from openpyxl import load_workbook
from pyproj import Transformer
from shapely.geometry import LineString, Point, mapping, shape
from shapely.prepared import prep
from shapely.strtree import STRtree

from build_data import CLASSES, LARGER_WAYS, RESTRICTED, build_network, inside_box, walkable


ROOT = Path(__file__).resolve().parent
INPUT = ROOT / "source" / "adelaide" / ".cache"
OUTPUT = ROOT / "dist" / "adelaide"
LGA_CODE = "40070"
CENTRE = (-34.9287, 138.6000)  # Victoria Square / Tarntanyangga
CANDIDATE_SPACING_M = 150
CLASSIFICATIONS = {**CLASSES, "doctor": CLASSES["doctors"], "swimming_pool": CLASSES["sports_centre"]}


def write_bundle(filename, key, data):
    path = OUTPUT / filename
    temporary = path.with_suffix(".tmp")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    temporary.write_text(f"window.{key} = {payload};\n", encoding="utf-8")
    temporary.replace(path)


def read_population():
    lga = gpd.read_file(INPUT / "lga.zip", where=f"LGA_CODE21 = '{LGA_CODE}'").to_crs(4326)
    boundary = lga.geometry.item()
    # The source shapefile uses GDA2020. A small margin allows for the datum shift before filtering.
    candidates = gpd.read_file(INPUT / "mesh-blocks.zip", bbox=boundary.buffer(0.001).bounds,
                               columns=["MB_CODE21"]).to_crs(4326)
    workbook = load_workbook(INPUT / "mesh-block-counts.xlsx", read_only=True, data_only=True)
    try:
        counts = {code: count for code, _, _, _, count in workbook["Table 4"].iter_rows(
            min_row=8, max_col=5, values_only=True) if isinstance(count, int)}
    finally:
        workbook.close()
    features = []
    for code, polygon in candidates.sort_values("MB_CODE21").itertuples(index=False, name=None):
        point = polygon.representative_point()
        if boundary.covers(point):
            if code not in counts:
                raise ValueError(f"ABS population count missing for mesh block {code}")
            features.append({"type": "Feature", "geometry": mapping(polygon), "properties": {
                "grid_id": code, "population": counts[code], "point": [point.y, point.x],
            }})
    if not features:
        raise ValueError(f"No mesh blocks selected for Adelaide LGA {LGA_CODE}")
    return boundary, {"type": "FeatureCollection", "features": features}


def facility_class(tags):
    for key in ("amenity", "healthcare", "shop", "leisure"):
        match = CLASSIFICATIONS.get(tags.get(key))
        if match:
            return match
    return None


def adelaide_walkable(tags):
    if tags.get("motorroad") == "yes":
        return False
    if walkable(tags):
        return True
    # Model a shared street alignment when OSM has no information on a major road's sidewalk.
    return (tags.get("highway") in LARGER_WAYS
            and tags.get("sidewalk") in {None, "unknown"}
            and walkable(tags, surveyed=True))


def read_osm(bounds):
    file = INPUT / "south-australia.osm.pbf"
    nodes, node_tags, ways, points, areas = {}, {}, {}, {}, {}
    addresses, labels = [], []
    factory = osmium.geom.GeoJSONFactory()
    with osmium.io.Reader(file) as reader:
        date = reader.header().get("osmosis_replication_timestamp")
    for obj in osmium.FileProcessor(file).with_locations().with_areas():
        if obj.is_node():
            point = (obj.location.lat, obj.location.lon)
            if not inside_box(*point, bounds):
                continue
            nodes[obj.id] = point
            if not obj.tags:
                continue
            tags = dict(obj.tags)
            node_tags[obj.id] = tags
            if facility_class(tags):
                points["node", obj.id] = (tags, Point(point[1], point[0]), [])
            if tags.get("place") in {"suburb", "neighbourhood", "quarter", "square"} and tags.get("name"):
                labels.append([tags["name"], *point])
            if tags.get("addr:housenumber") and tags.get("addr:street"):
                addresses.append([f'{tags["addr:housenumber"]} {tags["addr:street"]}', *point])
        elif obj.is_way():
            if not ("highway" in obj.tags or "waterway" in obj.tags or facility_class(obj.tags)):
                continue
            refs = [node.ref for node in obj.nodes]
            local = [nodes[ref] for ref in refs if ref in nodes]
            if not local:
                continue
            tags = dict(obj.tags)
            ways[obj.id] = {"nodes": refs, "tags": tags}
            if facility_class(tags):
                point = Point(local[len(local) // 2][::-1])
                points["way", obj.id] = (tags, point, refs)
        elif obj.is_area() and facility_class(obj.tags):
            rings = list(obj.outer_rings())
            if not any(node.ref in nodes for ring in rings for node in ring):
                continue
            try:
                geometry = shape(json.loads(factory.create_multipolygon(obj)))
            except osmium.InvalidLocationError:
                continue
            key = ("way" if obj.from_way() else "relation", obj.orig_id())
            areas[key] = (dict(obj.tags), geometry, [node.ref for ring in rings for node in ring])
    return nodes, node_tags, ways, {**points, **areas}, addresses, labels, date


def collect_facilities(objects, nodes, node_tags, graph_nodes, bounds):
    graph_points = [Point(lon, lat) for lat, lon in dict.fromkeys(graph_nodes)]
    index = STRtree(graph_points)
    result = []
    for (kind, osm_id), (tags, geometry, refs) in sorted(objects.items()):
        if tags.get("access") in RESTRICTED:
            continue
        point = geometry.representative_point()
        if not inside_box(point.y, point.x, bounds):
            continue
        group, type_name = facility_class(tags)
        entrances = [nodes[ref] for ref in dict.fromkeys(refs) if ref in nodes
                     and node_tags.get(ref, {}).get("entrance") not in {None, "no", "exit", "emergency"}
                     and node_tags[ref].get("access") not in RESTRICTED]
        if not entrances and geometry.geom_type != "Point":
            # Prefer mapped paths within large amenities to routing to a park's geometric centre.
            within = (graph_points[i] for i in index.query(geometry, predicate="covers"))
            nearby = sorted(within, key=lambda candidate: (candidate.distance(point), candidate.x, candidate.y))[:1]
            entrances = [(candidate.y, candidate.x) for candidate in nearby]
        street, number = tags.get("addr:street"), tags.get("addr:housenumber")
        result.append({
            "id": f"osm-{kind}-{osm_id}", "name": tags.get("name") or tags.get("brand") or type_name,
            "group": group, "type": type_name, "point": [point.y, point.x],
            "address": f"{number} {street}" if street and number else "",
            "entrances": entrances or [(point.y, point.x)],
            "detail": "OpenStreetMap 시설 위치 또는 도로망 연결 지점 기준",
            "source": "OpenStreetMap",
            "sourceUrl": f"https://www.openstreetmap.org/{kind}/{osm_id}",
        })
    return result


def display_roads(nodes, edges):
    """Join segments for display while retaining the original routing graph separately."""
    roads, run = [], []

    def flush():
        if len(run) < 2:
            return
        line = LineString([nodes[index][::-1] for index in run]).simplify(0.000025)
        roads.append([[round(lat, 6), round(lon, 6)] for lon, lat in line.coords])

    for left, right, *_ in edges:
        if run and left == run[-1]:
            run.append(right)
        else:
            flush()
            run = [left, right]
    flush()
    return roads


def recommendation_points(nodes, edges, boundary):
    """Choose one mapped route point nearest the centre of each 150 m cell."""
    study_area = prep(boundary)
    to_grid = Transformer.from_crs(4326, 7854, always_xy=True).transform
    cells = {}
    for left, right, distance, flags in edges:
        if flags & 4:  # A staircase is not a candidate facility entrance.
            continue
        a, b = nodes[left], nodes[right]
        steps = max(1, int(distance / (CANDIDATE_SPACING_M / 2)) + 1)
        for step in range(steps):
            fraction = (step + 0.5) / steps
            lat = a[0] + (b[0] - a[0]) * fraction
            lon = a[1] + (b[1] - a[1]) * fraction
            if not study_area.covers(Point(lon, lat)):
                continue
            x, y = to_grid(lon, lat)
            row, col = int(y // CANDIDATE_SPACING_M), int(x // CANDIDATE_SPACING_M)
            centre_x = (col + 0.5) * CANDIDATE_SPACING_M
            centre_y = (row + 0.5) * CANDIDATE_SPACING_M
            candidate = ((x - centre_x) ** 2 + (y - centre_y) ** 2, round(lat, 8), round(lon, 8))
            key = row, col
            if key not in cells or candidate < cells[key]:
                cells[key] = candidate
    return [cells[key][1:] for key in sorted(cells)]


def write_adelaide_bundles(data, population):
    OUTPUT.mkdir(exist_ok=True)
    boundary = shape(data["boundary"])
    walking = {key: value for key, value in data.items() if key not in {"nodes", "edges", "bicycle"}}
    walking["bicycle"] = {key: value for key, value in data["bicycle"].items() if key not in {"nodes", "edges"}}
    walking["roads"] = display_roads(data["nodes"], data["edges"])
    write_bundle("map-data.js", "ADELAIDE_DATA", walking)
    write_bundle("population-data.js", "ADELAIDE_POPULATION", population)

    for transport, network in [("foot", data), ("bicycle", data["bicycle"])]:
        nodes, edges = network["nodes"], network["edges"]
        bundle = {"nodes": nodes, "edges": edges,
                  "recommendationPoints": recommendation_points(nodes, edges, boundary)}
        if transport == "bicycle":
            bundle["roads"] = display_roads(nodes, edges)
        write_bundle(f"{transport}-network.js", f"ADELAIDE_{transport.upper()}_NETWORK", bundle)
        print(f"{len(edges):,} {transport} links, {len(bundle['recommendationPoints']):,} candidate entrances")


def main():
    boundary, population = read_population()
    west, south, east, north = boundary.bounds
    bounds = [west - 0.044, south - 0.036, east + 0.044, north + 0.036]
    nodes, node_tags, ways, objects, addresses, labels, date = read_osm(bounds)
    foot_nodes, foot_edges, water, streets = build_network(nodes, ways, node_tags,
        bounds=bounds, walk_allowed=adelaide_walkable, water_names=("River Torrens", "River Torrens / Karrawirra Pari"),
        surveyed_stretches={})
    bike_nodes, bike_edges, _, bike_streets = build_network(nodes, ways, node_tags, bicycle=True, bounds=bounds)
    facilities = collect_facilities(objects, nodes, node_tags, foot_nodes + bike_nodes, bounds)
    if not foot_edges or not bike_edges or not facilities:
        raise ValueError("Adelaide needs walking routes, cycling routes and facilities")
    data = {
        "bounds": bounds, "nodes": foot_nodes, "edges": foot_edges, "water": water, "labels": labels,
        "boundary": mapping(boundary), "start": CENTRE, "facilities": facilities,
        "addresses": addresses + streets, "osmDates": [date] if date else [],
        "boundarySource": "Australian Bureau of Statistics, ASGS 2021 Local Government Areas",
        "bicycle": {"bounds": bounds, "nodes": bike_nodes, "edges": bike_edges, "labels": [],
                    "facilities": [], "addresses": bike_streets},
    }
    write_adelaide_bundles(data, population)
    features = population["features"]
    print(f"{len(foot_edges):,} walking links, {len(bike_edges):,} cycling links, {len(facilities):,} facilities")
    print(f"{len(features):,} mesh blocks, {sum(f['properties']['population'] for f in features):,} residents")


if __name__ == "__main__":
    main()
