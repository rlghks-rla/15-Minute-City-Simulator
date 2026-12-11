# 15-Minute City Simulator

[한국어](README.md) · **English**

**[Launch the simulator](https://rlghks-rla.github.io/15-Minute-City-Simulator/?lang=en)** · [Open Adelaide](https://rlghks-rla.github.io/15-Minute-City-Simulator/?region=adelaide&lang=en) · [Gemini API setup](#gemini-api-setup)

A web simulator for exploring **which everyday facilities are reachable within 15 minutes on foot or by bicycle** in Gwanak, Seoul, and Adelaide, Australia. Use the map to identify access gaps and compare how proposed facilities would change travel times and the number of residents with access.

## Project credits

**Gwanak · Team project**

[@rlghks-rla](https://github.com/rlghks-rla), 김민지 and [@gkswlals104](https://github.com/gkswlals104) jointly developed the Gwanak simulator for Gachon University's P-Practicum project. [Original Gwanak team repository](https://github.com/gkswlals104/P-project)

**Adelaide and multi-region features · Independent extension**

After the team project, [@rlghks-rla](https://github.com/rlghks-rla) independently sourced and processed Adelaide's public data and implemented its accessibility analysis and site recommendations. The region and language selectors, region-specific data loading and faster initial rendering of the Adelaide map were also part of this independent work.

## Getting started

Run the local server with Python 3 from the cloned or downloaded repository folder. The browser application and analysis data are in `dist/`.

**macOS and Linux**

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

**Windows PowerShell**

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

1. [Open the simulator](http://127.0.0.1:8000/) and choose Gwanak or Adelaide under **Region**. [Open Adelaide directly](http://127.0.0.1:8000/?region=adelaide&lang=en)
2. Choose Korean or English under **Language**. The selection carries over when you change regions. You can also specify the language in the URL with `lang=ko` or `lang=en`.
3. In **Explore**, search for a starting point or click the map. In **Access gaps**, select a facility type and a grid cell or population area. In **Compare sites**, choose a facility type and place candidate entrances or request recommendations.

The online basemap and Gwanak's Gemini features require an internet connection. You can open `dist/index.html` directly to preview the map. Import a CSV in the region where it was saved to rerun the analysis. CSV results can be imported in either language. Gwanak place names and addresses displayed in Latin script can also be searched in Hangul. [KOROMAN romanisation library](https://github.com/gerosyab/koroman)

## Gemini API setup

The Gwanak **AI** assistant runs in your local copy of the simulator with your own Gemini API key. Map exploration, access gaps and site comparisons are available in the public simulator without setup.

1. **Get the code.** Clone this repository or download and extract it using **Code → Download ZIP** on GitHub. If you already cloned it, run `git pull --ff-only` from the repository folder.
2. **Create an API key.** Sign in with your Google account, select a project and choose **Create API key**. Copy your key. [Google AI Studio API keys](https://aistudio.google.com/apikey)
3. **Create the local configuration file.** Run the commands from the repository folder. If `dist/agent-config.js` already exists, open that file.

   **macOS and Linux**

   ```sh
   test -e dist/agent-config.js || cp dist/agent-config.example.js dist/agent-config.js
   ```

   Open `dist/agent-config.js` in a text editor. On macOS, you can run `open -e dist/agent-config.js`.

   **Windows PowerShell**

   ```powershell
   if (-not (Test-Path .\dist\agent-config.js)) {
       Copy-Item .\dist\agent-config.example.js .\dist\agent-config.js
   }
   notepad .\dist\agent-config.js
   ```

4. **Save your key.** Paste your key between the quotes in `apiKey: ''` and save the file. Use the model and API URL settings from the example.

   ```js
   apiKey: 'YOUR_GEMINI_API_KEY',
   ```

5. **Try the assistant.** Start the local server using the command in [Getting started](#getting-started). Select Gwanak in the browser and click **AI** in the upper-right corner. Select a populated cell and ask “How long does it take to walk to the nearest library from the selected cell?” You can follow up with “What about the nearest pharmacy? Show foot traffic too.” [Open Gwanak locally](http://127.0.0.1:8000/?lang=en)

Keep your actual key in the Git-ignored `dist/agent-config.js` file on your computer. Avoid committing it to GitHub or sharing it in chat.

| What you see | What to check |
| --- | --- |
| API key missing | Check that you opened the local address, entered and saved `apiKey` in `dist/agent-config.js`, then reload the page. |
| AI connection error | Check your internet connection and the project settings for the key in Google AI Studio. |
| Rate limit or server overload | Wait briefly and try again. Request limits depend on the model and your project's usage tier. |

[Gemini API key guide](https://ai.google.dev/gemini-api/docs/api-key) · [Gemini API rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)

## Gwanak · Team project

### Features

| View | What it does |
| --- | --- |
| **Explore** | Search addresses, facilities or apartment complexes, or select a starting point on the map. View roads and facilities within 15 minutes on foot or by bicycle. Set travel speed and exclude stairs. Walking times account for slope by road segment. |
| **Access gaps** | Check whether a facility type can be reached within 15 minutes from populated 100 m grid cells. Search for a place to find overlapping cells, then select a cell to see a radar chart and a breakdown of service gaps. |
| **Map layers** | Display the 100 m resident population grid and estimated pedestrian trips by road segment. Both layers can be shown together. |
| **Compare sites** | Select a study area and facility type, place candidates manually or request up to two recommendations. Compare travel times, residents and grid cells that gain 15-minute access, nearby estimated walking trips, parcel information, zoning and road frontage. |
| **CSV export and import** | Save comparison results and settings as a CSV, then reimport it to rerun the analysis. |
| **AI assistant** | Ask about grid-level access, travel times, routes between places and candidate comparisons. Continue a question using a previously identified complex or grid ID, show subway exits and routes, or change travel settings and layers. |

### Data sources

- OpenStreetMap for the road network, facilities and subway entrances.
- Health Insurance Review and Assessment Service (HIRA) listings for healthcare facilities.
- Korea's Address Information Portal for entrances and building outlines.
- `dist/population-data.js` contains 2,954 cells whose centres fall within the project boundary. It preserves both zero counts and missing values (`null`). [SGIS 2024 population](https://portal.esrikr.com/arcgis/rest/services/POP_2024/ImageServer) · [100 m grid boundaries](https://portal.esrikr.com/arcgis/rest/services/Hosted/SGIS_GRID/FeatureServer/0)

### Population accessibility

For each facility type, the simulator calculates the shortest journey from a representative grid origin to an existing entrance, then repeats the calculation with one proposed site added. Most cells use their centres. Where some centres cannot be linked to the walk network, the analysis uses a mapped starting point near homes. Around Gwangsin-gil, paved paths and crossings checked against aerial imagery and road view supplement those links. Travel along these links is counted for the residents of the relevant cell and displayed as a dashed line in the access-gaps map. [Seoul pedestrian network](https://data.seoul.go.kr/dataList/OA-21208/S/1/datasetView.do) · [Gwangsin-gil road view](https://map.kakao.com/link/roadview/37.4632279,126.9270606)

Step-free routes use access links checked against Seoul pedestrian network and OSM stair and access tags, with selected crossings checked on road view. For cycling, the system counts walking the bicycle along verified access links until reaching the cycling network. Where the nearest road is isolated and a verified residential access link exists, that link takes priority. The two mapped walking links in Bongcheon-dong and on the Seoul Trail are included in the cycling graph at walking speed. [Bongcheon-dong footpath](https://www.openstreetmap.org/way/1230724637) · [Seoul Trail footpath](https://www.openstreetmap.org/way/1585733338)

New access is the population of cells that first come within 15 minutes when a candidate is added. The calculation uses the selected travel mode, speed and stair settings. Cells with missing counts or unverified links to the road network are excluded from population totals. Cells that cross the district boundary retain their original population count.

The access-gaps map shows cells with a positive population count and classifies access for the selected facility type. The radar chart covers shopping, healthcare, education and childcare, culture and recreation, and public and social services. Health services include public health centres, and public services include police facilities. Recreation includes parks and playgrounds, libraries, cultural venues and sports. A service type counts as reached when at least one of its facilities is within 15 minutes. Category scores are percentages of the service types reached and are omitted when access cannot be evaluated.

The diagnosis displays up to three services beyond the 15-minute threshold. It prioritises public services such as libraries and police facilities, then the longest time overruns. It shows the slope delay when the same walk on flat ground would take 15 minutes or less, and compares route and straight-line distances when the route is at least 1.5 times longer. The site comparison shortcut carries over the selected grid cell and facility type.

### Walking slope adjustment

Within Gwanak the team used a 5 m elevation grid interpolated from National Geographic Information Institute contour and elevation points. Outside the district it used adjusted AWS Terrain Tiles elevation data at approximately 30 m resolution. The heights inside mapped bridges and tunnels are interpolated from their endpoints. For unusually steep grades above 60% on ordinary paths or 100% on stairs, the team used its cleaned elevation estimates. Grades are estimates and are especially sensitive around structures, short segments and the district boundary.

Each segment's grade is derived from the elevation difference between its endpoints and limited to the range ±30% for the timing calculation. Tobler's walking time factors are applied in each direction. The walking speed setting represents flat ground. Cycling and off-network connections use unadjusted times.

After updating the road network, regenerate the elevation data from a spreadsheet aligned with it using `python3 build_walk_grades.py <segment-elevation.xlsx>`.

### Pedestrian trips and parcels

- The team counted road links classified as walking in CAMUS Lab's mobile trip records for 10–16 February 2025, including walking segments within multimodal trips. It counts each trip once per link per day and excludes likely stationary records represented by a single link. The map shows the observed sample within Gwanak and up to 250 m beyond its boundary.
- The comparison uses the highest-count road link within 100 m of each candidate and reports its distance from the candidate. A trip can count on multiple links, so the comparison uses a single link's estimate rather than summing adjacent links.
- The parcel view shows zoning and greenbelt overlaps of at least 1 m². It displays estimated road frontage when a parcel has at least 2 m of boundary within 0.5 m of a road parcel. The area and frontage figures support preliminary site assessment. [National cadastral polygons](https://www.data.go.kr/data/15045882/fileData.do) · [Seoul zoning](https://data.seoul.go.kr/dataList/OA-21136/A/1/datasetView.do) · [Seoul greenbelt areas](https://data.seoul.go.kr/dataList/OA-21123/A/1/datasetView.do)
- Regenerate the comparison data with `python3 build_candidate_data.py <trip-data-folder> <site-data.gpkg>` using `pyarrow`, `geopandas`, `shapely` and `pyogrio`. Raw records with individual routes or trip IDs are kept with the original course data.

### Automatic site recommendations

- The study area consists of Gwanak cells within 15 minutes of the selected starting point under the current travel settings. Candidates are ranked by the residents who would gain access in the study area. Ties are resolved using district-wide gains and then observed walking trips. The second candidate prioritises additional residents beyond those served by the first or is shown as an alternative. Where other conditions are equal, proposed entrances at least 250 m apart are favoured.
- The team checks parcel category, greenbelt overlap, road frontage, minimum area by facility type, zoning and connection to the current road network. Building records help exclude sites whose current use makes them unsuitable under the project criteria. Vehicle access, site availability and actual planning approval require further checks.
- Generate recommendation entrances and building-use data with `python3 build_recommendation_data.py <Seoul-building-register.csv>`. The script uses `map-data.js`, `parcel-data.js`, `numpy`, `pyproj` and `shapely`.

### Places and addresses

Search for apartment complexes, neighbourhoods, registered shops and buildings, station names and street addresses. Where a mapped road crosses an OSM apartment boundary, it provides a possible entry point. You can also choose an entrance on the map when an access route is unavailable. Addresses matched to parcels use parcel representative points. [Gwanak apartment records](https://www.data.go.kr/data/15039534/fileData.do) · [Korea Real Estate Board apartment IDs](https://www.data.go.kr/data/15106861/fileData.do)

## Adelaide · Independent extension

The study area is **City of Adelaide (LGA 40070)**, including the city centre and North Adelaide. The simulator includes surrounding roads and facilities so paths can continue beyond the city boundary. [Australian Bureau of Statistics area profile](https://www.abs.gov.au/census/find-census-data/community-profiles/2021/LGA40070)

### Features

| View | What it does |
| --- | --- |
| **Explore** | Find a facility, street or address, or place the starting point on the map. Set travel speed and stair preferences to see roads and facilities within 15 minutes on foot or by bicycle. |
| **Population and access gaps** | Display resident counts and facility accessibility across 586 ABS 2021 Mesh Blocks. Select a block to see accessibility scores by category and the services with the largest gaps. |
| **Compare sites** | Place up to two proposed entrances or request population-based recommendations. Compare travel times, residents who gain 15-minute access, and areas where the two candidates' benefits overlap. |
| **CSV export and import** | Save settings and candidate coordinates to rerun the analysis. Citywide population comparisons can also be saved without a starting point. |

Try **Compare sites → Load Adelaide example**. It compares travel times from Adelaide Central Markets to an existing hospital and proposed entrances around Light Square and Whitmore Square.

### From public data to analysis

1. **Prepare roads and facilities**

   Extract the relevant roads, paths and everyday facilities from Geofabrik's South Australia OpenStreetMap extract. Build separate walk and cycle networks with OSM access restrictions, stairs and direction of travel, then connect mapped facility locations or known entrances to the network. Adelaide walking times use the selected speed without a slope adjustment.
2. **Join population and boundaries**

   Select City of Adelaide from the ABS 2021 LGA boundary file. Join Mesh Block counts to the population area boundaries by code. Calculate shortest travel times from a representative point within each Mesh Block to facility entrances.
3. **Calculate the population gaining access at each site**

   Sample a representative road-network point per 150 m grid cell within the city boundary. Add a hypothetical entrance at each point and sum the residents of Mesh Blocks that would gain access within 15 minutes. Site 1 maximises the citywide gain. Among locations at least 250 m from Site 1, Site 2 prioritises the greatest additional gain for residents who would still lack access with Site 1. The recommendation is based on access gains and represents a location for analysis.
4. **Separate display from routing data**

   Load the files for the selected region. In Adelaide the display geometry loads first, and the larger walk or cycle graph is loaded when that analysis begins. The saved road map is usable while the online basemap loads.

### Data sources and rebuild

| Input file | Source |
| --- | --- |
| `south-australia.osm.pbf` | [Geofabrik South Australia extract](https://download.geofabrik.de/australia-oceania/australia/south-australia/index.html) · © [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright) |
| `lga.zip`, `mesh-blocks.zip` | [ABS ASGS Edition 3 — 2021 GDA2020 shapefiles for LGAs and Mesh Blocks](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files) |
| `mesh-block-counts.xlsx` | South Australia table in [ABS Census Mesh Block Counts 2021](https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/latest-release) · [ABS CC BY 4.0 notice](https://www.abs.gov.au/website-privacy-copyright-and-disclaimer) |

Save the input files under the names above in `source/adelaide/.cache/`. With `geopandas`, `openpyxl`, `osmium`, `pyproj` and `shapely` installed, run the following command to regenerate the map, population, walking and cycling bundles in `dist/adelaide/`.

```sh
python3 build_adelaide_data.py
```

## Repository layout

- `dist/` contains the browser application and region-specific analysis data.
- `dist/adelaide/` holds the Adelaide display, population, walking and cycling bundles.
- `source/` holds input data used for preprocessing.
- `build_*.py` scripts in the repository root regenerate the analysis data.
