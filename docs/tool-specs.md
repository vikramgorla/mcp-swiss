# mcp-swiss Tool Specifications

> Complete human + machine-readable specification for all 99 MCP tools.
> Generated from source

> **Tool listing:** by default the server lists a search tool and a few everyday tools, and the model searches for the rest. Use `--modules transport,weather`, `--preset commuter` or `--mode full` to list tools directly. See [How tools are listed](../README.md#how-tools-are-listed).

---

## Table of Contents

- [Transport Module (5 tools)](#transport-module)
- [Weather & Hydrology Module (11 tools)](#weather--hydrology-module)
- [Geodata Module (6 tools)](#geodata-module)
- [Companies Module (5 tools)](#companies-module)
- [Holidays Module (3 tools)](#holidays-module)
- [Parliament Module (9 tools)](#parliament-module)
- [Avalanche Module (2 tools)](#avalanche-module)
- [Air Quality Module (2 tools)](#air-quality-module)
- [Swiss Post Module (4 tools)](#swiss-post-module)
- [Energy Prices Module (3 tools)](#energy-prices)
- [Statistics / BFS Module (3 tools)](#statistics--bfs)
- [SNB Exchange Rates Module (3 tools)](#snb-exchange-rates)
- [Recycling / Waste Collection Module (3 tools)](#recycling--waste-collection)
- [Swiss News Module (2 tools)](#swiss-news)
- [Voting Module (4 tools)](#voting)
- [Dams & Reservoirs Module (3 tools)](#dams--reservoirs)
- [Hiking / Trail Closures Module (2 tools)](#hiking--trail-closures)
- [Real Estate Module (3 tools)](#real-estate)
- [Traffic / ASTRA Module (3 tools)](#traffic)
- [Earthquakes / SED Module (3 tools)](#earthquakes)
- [Snow Conditions / SLF Module (3 tools)](#snow-conditions)
- [Pollen / MeteoSwiss Module (3 tools)](#pollen)
- [Map Layers / geo.admin (3 tools)](#map-layers)
- [MeteoSwiss OGD (3 tools)](#meteoswiss-ogd)
- [Open Data Catalogue (3 tools)](#open-data-catalogue)
- [SBB Open Data (3 tools)](#sbb-open-data)

---

## Transport Module

**Base API:** `https://transport.opendata.ch/v1`  
**Docs:** http://transport.opendata.ch/docs.html  
**Auth:** None required

---

## `search_stations`

**Module:** Transport  
**API source:** `https://transport.opendata.ch/v1/locations`  
**Description:** Search for Swiss public transport stations/stops by name or coordinates.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ⬜ | Station name to search for |
| x | number | ⬜ | Longitude (WGS84) |
| y | number | ⬜ | Latitude (WGS84) |
| type | string | ⬜ | Filter: `all`, `station`, `poi`, `address` |

> At least one of `query`, or both `x`+`y` should be provided.

### Output

```json
[
  {
    "id": "8503000",
    "name": "Zürich HB",
    "score": null,
    "coordinate": {
      "type": "WGS84",
      "x": 8.540192,
      "y": 47.378177
    },
    "distance": null
  }
]
```

### Notes

- Returns an array of matching stations
- Use `type=station` to exclude addresses and POIs
- `id` is the SBB/UIC station code (can be used in stationboard queries)

---

## `get_connections`

**Module:** Transport  
**API source:** `https://transport.opendata.ch/v1/connections`  
**Description:** Get train/bus/tram connections between two Swiss locations.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| from | string | ✅ | Departure station or address |
| to | string | ✅ | Arrival station or address |
| date | string | ⬜ | Date in `YYYY-MM-DD` format (default: today) |
| time | string | ⬜ | Time in `HH:MM` format (default: now) |
| limit | number | ⬜ | Number of connections to return (1–16, default: 4) |
| isArrivalTime | boolean | ⬜ | If `true`, the time is treated as arrival time |

### Output

```json
[
  {
    "from": {
      "station": { "id": "8503000", "name": "Zürich HB" },
      "arrival": null,
      "departure": "2024-03-07T10:02:00+0100",
      "delay": 0,
      "platform": "7"
    },
    "to": {
      "station": { "id": "8501008", "name": "Bern" },
      "arrival": "2024-03-07T10:58:00+0100",
      "departure": null,
      "delay": 0,
      "platform": "5"
    },
    "duration": "00d00:56:00",
    "transfers": 0,
    "sections": [...]
  }
]
```

### Notes

- Supports all Swiss public transport: trains, buses, trams, ships
- `sections` array contains each leg with vehicle details (line, direction, operator)
- `delay` is in minutes; `null` means no delay info available
- Use `isArrivalTime: true` to plan arrival at a specific time

---

## `get_departures`

**Module:** Transport  
**API source:** `https://transport.opendata.ch/v1/stationboard`  
**Description:** Get live departures from a Swiss transport station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station name (e.g. "Zürich HB", "Bern") |
| limit | number | ⬜ | Number of departures to return (default: 10) |
| datetime | string | ⬜ | DateTime in `YYYY-MM-DDTHH:MM` format (default: now) |

### Output

```json
{
  "station": {
    "id": "8503000",
    "name": "Zürich HB",
    "coordinate": { "type": "WGS84", "x": 8.540192, "y": 47.378177 }
  },
  "departures": [
    {
      "stop": { "departure": "2024-03-07T10:00:00+0100", "delay": 2, "platform": "7" },
      "name": "IC 1",
      "category": "IC",
      "number": "1",
      "operator": "SBB",
      "to": "Genève-Aéroport"
    }
  ]
}
```

### Notes

- `delay` is in minutes; `null` if no real-time data available
- `platform` may be `null` for some transport types (bus, tram)
- Covers all modes: IC, IR, RE, S-Bahn, Bus, Tram

---

## `get_arrivals`

**Module:** Transport  
**API source:** `https://transport.opendata.ch/v1/stationboard`  
**Description:** Get live arrivals at a Swiss transport station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station name |
| limit | number | ⬜ | Number of arrivals to return (default: 10) |
| datetime | string | ⬜ | DateTime in `YYYY-MM-DDTHH:MM` format (default: now) |

### Output

```json
{
  "station": {
    "id": "8503000",
    "name": "Zürich HB"
  },
  "arrivals": [
    {
      "stop": { "arrival": "2024-03-07T10:58:00+0100", "delay": 0, "platform": "5" },
      "name": "IC 1",
      "category": "IC",
      "operator": "SBB",
      "to": "Zürich HB"
    }
  ]
}
```

### Notes

- Same API as `get_departures` but uses `type=arrival`
- `to` field shows the final destination of the vehicle

---

## `get_nearby_stations`

**Module:** Transport  
**API source:** `https://transport.opendata.ch/v1/locations`  
**Description:** Find Swiss public transport stations near given WGS84 coordinates.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| x | number | ✅ | Longitude (WGS84), e.g. `8.5401` |
| y | number | ✅ | Latitude (WGS84), e.g. `47.3782` |
| limit | number | ⬜ | Number of results (default: 10) |
| distance | number | ⬜ | Maximum search radius in meters |

### Output

```json
[
  {
    "id": "8503000",
    "name": "Zürich HB",
    "coordinate": { "type": "WGS84", "x": 8.540192, "y": 47.378177 },
    "distance": 42
  },
  {
    "id": "8503090",
    "name": "Zürich, Bahnhofquai/HB",
    "distance": 185
  }
]
```

### Notes

- Results sorted by distance ascending
- `distance` is in meters from the query point
- Only returns stations (not addresses or POIs)

---

## Weather & Hydrology Module

**Base API:** `https://api.existenz.ch/apiv1`  
**Docs:** https://api.existenz.ch  
**Data sources:** MeteoSwiss (weather) + BAFU (hydrology)  
**Auth:** None required

### Common Weather Station Codes

| Code | Location |
|------|----------|
| BER | Bern / Zollikofen |
| SMA | Zürich / Fluntern |
| KLO | Zürich / Kloten (airport) |
| LUG | Lugano |
| GVE | Geneva |
| REH | Zürich / Affoltern |

### Weather Parameter Codes

| Code | Meaning | Unit |
|------|---------|------|
| tt | Temperature | °C |
| rr | Precipitation | mm |
| ss | Sunshine duration | min/h |
| rh | Relative humidity | % |
| ff | Wind speed | km/h |
| fu | Wind gust speed | km/h |
| p0 | Atmospheric pressure | hPa |

---

## `get_weather`

**Module:** Weather  
**API source:** `https://api.existenz.ch/apiv1/smn/latest`  
**Description:** Get current weather conditions at a Swiss MeteoSwiss station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station code (e.g. `BER`, `SMA`, `LUG`, `GVE`, `KLO`) |

### Output

```json
{
  "payload": [
    {
      "loc": "BER",
      "date": "2024-03-07T09:00:00Z",
      "par": "tt",
      "val": 8.4
    },
    {
      "loc": "BER",
      "date": "2024-03-07T09:00:00Z",
      "par": "rr",
      "val": 0.2
    },
    {
      "loc": "BER",
      "date": "2024-03-07T09:00:00Z",
      "par": "ff",
      "val": 12.6
    }
  ]
}
```

### Notes

- Returns multiple measurement records (one per parameter)
- `par` codes: `tt`=temperature, `rr`=precipitation, `ss`=sunshine, `rh`=humidity, `ff`=wind, `fu`=gusts, `p0`=pressure
- Data is updated every 10 minutes
- Station list: use `list_weather_stations` to find available codes

---

## `list_weather_stations`

**Module:** Weather  
**API source:** `https://api.existenz.ch/apiv1/smn/locations`  
**Description:** List all available MeteoSwiss weather stations in Switzerland (~160 stations).

### Input

No parameters required.

### Output

```json
{
  "payload": [
    {
      "code": "BER",
      "name": "Bern / Zollikofen",
      "altitude": 552,
      "lat": 46.9908,
      "lon": 7.4633,
      "canton": "BE"
    },
    {
      "code": "SMA",
      "name": "Zürich / Fluntern",
      "altitude": 556,
      "lat": 47.3775,
      "lon": 8.5660,
      "canton": "ZH"
    }
  ]
}
```

### Notes

- Returns ~160 MeteoSwiss observation stations across Switzerland
- Includes altitude and canton for each station
- Use `code` field with `get_weather` and `get_weather_history`

---

## `get_weather_history`

**Module:** Weather  
**API source:** `https://api.existenz.ch/apiv1/smn/daterange`  
**Description:** Get historical weather data for a Swiss MeteoSwiss station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station code (e.g. `BER`) |
| start_date | string | ✅ | Start date in `YYYY-MM-DD` format |
| end_date | string | ✅ | End date in `YYYY-MM-DD` format |

### Output

```json
{
  "payload": [
    {
      "loc": "BER",
      "date": "2024-03-01T00:00:00Z",
      "par": "tt",
      "val": 5.2
    },
    {
      "loc": "BER",
      "date": "2024-03-01T00:00:00Z",
      "par": "rr",
      "val": 1.4
    }
  ]
}
```

### Notes

- Returns daily values for all parameters in the date range
- Maximum range is typically 1 year; use shorter ranges for performance
- Historical data available from approximately 1980 onwards (varies by station)

---

## `get_water_level`

**Module:** Weather / Hydrology  
**API source:** `https://api.existenz.ch/apiv1/hydro/latest`  
**Description:** Get current river or lake water level and temperature at a Swiss BAFU hydrological station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Hydro station ID (e.g. `2135` for Aare/Bern, `2243` for Rhine/Basel) |

### Output

```json
{
  "payload": [
    {
      "loc": "2135",
      "date": "2024-03-07T09:00:00Z",
      "par": "AbflussMittelwert",
      "val": 148.3
    },
    {
      "loc": "2135",
      "date": "2024-03-07T09:00:00Z",
      "par": "Wassertemperatur",
      "val": 9.1
    },
    {
      "loc": "2135",
      "date": "2024-03-07T09:00:00Z",
      "par": "Pegel",
      "val": 124.5
    }
  ]
}
```

### Notes

- **Popular station IDs:** `2135`=Aare/Bern, `2243`=Rhine/Basel
- Parameters include: `Pegel` (water level, cm), `Wassertemperatur` (water temperature, °C), `AbflussMittelwert` (mean discharge, m³/s)
- Use `list_hydro_stations` to discover all 400+ station IDs
- Water temperature is key for the Swiss tradition of Aare swimming in Bern!

---

## `list_hydro_stations`

**Module:** Weather / Hydrology  
**API source:** `https://api.existenz.ch/apiv1/hydro/locations`  
**Description:** List all available BAFU hydrological monitoring stations (rivers and lakes) in Switzerland.

### Input

No parameters required.

### Output

```json
{
  "payload": [
    {
      "code": "2135",
      "name": "Aare - Bern, Schönau",
      "altitude": 490,
      "lat": 46.9368,
      "lon": 7.4500,
      "canton": "BE"
    },
    {
      "code": "2243",
      "name": "Rhein - Basel, Rheinhalle",
      "altitude": 245,
      "lat": 47.5553,
      "lon": 7.5924,
      "canton": "BS"
    }
  ]
}
```

### Notes

- Returns 400+ BAFU monitoring stations across Switzerland
- Covers rivers (Aare, Rhine, Rhône, Inn, Ticino) and lakes
- Use `code` field with `get_water_level` and `get_water_history`

---

## `get_water_history`

**Module:** Weather / Hydrology  
**API source:** `https://api.existenz.ch/apiv1/hydro/daterange`  
**Description:** Get historical river/lake water level data for a Swiss hydrological station.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Hydro station ID (e.g. `2135`) |
| start_date | string | ✅ | Start date in `YYYY-MM-DD` format |
| end_date | string | ✅ | End date in `YYYY-MM-DD` format |

### Output

```json
{
  "payload": [
    {
      "loc": "2135",
      "date": "2024-08-01T00:00:00Z",
      "par": "Wassertemperatur",
      "val": 21.3
    },
    {
      "loc": "2135",
      "date": "2024-08-01T00:00:00Z",
      "par": "Pegel",
      "val": 118.2
    }
  ]
}
```

### Notes

- Same parameter set as `get_water_level` but over a date range
- Useful for seasonal analysis (e.g., summer swimming conditions year over year)
- Data typically available from the early 2000s onwards

---

## `get_weather_forecast`

**Module:** Weather / Hydrology  
**API source:** `https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-local-forecasting` (MeteoSwiss local forecast, Open Government Data)  
**Description:** The official MeteoSwiss local forecast (the same one the MeteoSwiss app shows) for a Swiss postcode, town, weather station or coordinates: up to 9 days of daily high and low temperature, rain and expected weather, or an hour-by-hour forecast for the next 48 hours.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| location | string | ❌ | Postcode (`1860`), town (`Aigle`), weather station code (`AIG`) or mountain point name. Required unless `lat`/`lon` are given |
| lat | number | ❌ | Latitude; uses the nearest postcode centre or station |
| lon | number | ❌ | Longitude, with `lat` |
| days | number | ❌ | Days to return, today included (1–9, default 5) |
| hours | number | ❌ | Hour-by-hour forecast for the next N hours (1–48) instead of days |
| language | string | ❌ | Weather descriptions in `en` (default), `de`, `fr` or `it` |

### Output

```json
{
  "location": { "name": "Aigle", "type": "postcode", "postcode": "1860", "height_m": 402, "lat": 46.317703, "lon": 6.961572 },
  "forecast_issued": "2026-11-23T15:00:00Z",
  "days": [
    { "date": "2026-11-23", "weather": "very cloudy, intermittent rain", "symbol_code": 17, "temp_max_c": 8.5, "temp_min_c": 4.1, "precipitation_mm": 16 }
  ],
  "note": "Days are Swiss local calendar days. ...",
  "source": "Source: MeteoSwiss (local forecast, Open Government Data)"
}
```

### Notes

- About 5,800 forecast points: every postcode centre, ~170 SwissMetNet stations and selected mountain points. A town name resolves to its postcode centre first.
- Uses the newest hourly run that has all four daily files (`tre200px`, `tre200pn`, `rka150p0`, `jp2000d0`); files are cached until the next run, so the first call takes a few seconds and later ones are instant.
- With `hours`, the response has `hours` instead of `days`: `{ "time": "2026-11-30 06:00", "weather": "slightly overcast", "symbol_code": 102, "temp_c": 4.2, "precipitation_mm": 0 }` per hour, starting with the current hour. Times are Swiss local time; temperature is the hourly mean and precipitation the total for the hour ending at that time. The hourly files (`tre200h0`, `rre150h0`, `jww003i0`) are ~30 MB each, so they are streamed, only the asked point's next 48 hours are kept, and reading stops once those are found (about 1–2 s for the first call, then cached per run and point).
- `symbol_code` is the MeteoSwiss weather symbol (1–42 day, 101–142 night). Descriptions are the official MeteoSwiss texts (BSD 3-Clause, © MeteoSwiss); the MeteoSwiss pictograms themselves may not be reused.

---

## `get_climate_normals`

**Module:** Weather / Hydrology  
**API source:** `https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn/{station}/ogd-nbcn_{station}_m.csv` (MeteoSwiss climate stations, homogeneous monthly series, Open Government Data, collection `ch.meteoschweiz.ogd-nbcn`); towns via the MeteoSwiss forecast point list, then `https://api3.geo.admin.ch/rest/services/api/SearchServer` and `https://api3.geo.admin.ch/rest/services/height`  
**Description:** Typical weather by month at the best-matching of MeteoSwiss's 29 climate stations: the 1991–2020 average temperature, daily high and low, rain, rainy days, sunshine, frost and summer days, plus how recent months compared with normal.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| location | string | ❌ | Town, postcode, or climate station name or code (`Lugano`, `3920`, `Davos`, `SMA`). Required unless `lat`/`lon` are given |
| lat | number | ❌ | Latitude (WGS84), instead of location |
| lon | number | ❌ | Longitude (WGS84), with lat |
| month | number | ❌ | Only this month (1–12); `recent` then lists the same month in past years |
| recent | number | ❌ | Recent months to compare with normal (0–24, default 6); with `month`, past years of that month (default 5) |

### Output

```json
{
  "place": "3800 Interlaken",
  "place_altitude_m": 570,
  "station": { "abbr": "MER", "name": "Meiringen", "canton": "BE", "altitude_m": 589, "distance_km": 24.3 },
  "period": "1991-2020",
  "normals": [
    { "month": 1, "name": "January", "mean_temp_c": -1.1, "high_c": 2.3, "low_c": -5, "rain_mm": 83, "rain_days": 10, "sunshine_hours": null, "frost_days": 28.1, "summer_days": 0 }
  ],
  "recent": [
    { "month": "2026-01", "mean_temp_c": -0.4, "temp_vs_normal_c": 0.7, "rain_mm": 24.6, "rain_percent_of_normal": 30, "sunshine_hours": null, "sunshine_percent_of_normal": null }
  ],
  "data_until": "2026-11",
  "note": "The closest-matching climate station is 24.3 km away at 589 m (the place is at about 570 m); the place's own climate can differ, above all with altitude.",
  "source": { "provider": "Source: MeteoSwiss, climate stations, homogeneous data series (Open Government Data)", "more": "https://www.meteoswiss.admin.ch/services-and-publications/service/open-data.html" }
}
```

Without `month`, `normals` has all 12 months and a `year` object adds the annual mean temperature and totals of rain, rainy days, sunshine, frost and summer days.

### Notes

- 29 stations (Swiss National Basic Climatological Network). A station name or code is used directly; a town resolves through the MeteoSwiss forecast points (postcode centres and stations, which carry the town's height), then swisstopo search and the height service. The station is chosen by distance plus altitude difference (100 m counts as 2.5 km), so Interlaken gets Meiringen, not the nearer Jungfraujoch. A `note` warns when the station is over 20 km away or 300 m higher or lower.
- Normals are the 1991–2020 averages of the homogenised monthly values, MeteoSwiss's norm 9120; a month needs 25 of the 30 years. `temp_vs_normal_c`, `rain_percent_of_normal` and `sunshine_percent_of_normal` are MeteoSwiss's own deviation columns (`th9120mv`, `rh9120mv`, `sh9120mv`).
- High-altitude stations have no rain series (`null`), and some have no sunshine. Files are about 200 KB per station and cached for 12 hours; the newest month appears early in the following month.

---

## `get_fire_danger`

**Module:** Weather / Hydrology  
**API source:** `https://data.geo.admin.ch/ch.bafu.gefahren-waldbrand_warnung/…_2056.geojson` and `https://data.geo.admin.ch/ch.bafu.gefahren-waldbrand_praeventionsmassnahmen_kantone/…_2056.geojson` (FOEN/BAFU, geo.admin.ch open data); places via `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** Today's forest fire danger (level 1 low to 5 very high) and the fire measures the canton has in force (none, a warning, or a ban on fires in or near the forest), for a town, postcode, coordinates or canton. With no place, a national summary of the regions with raised danger or measures in force.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| location | string | ❌ | Town, postcode or place (`Locarno`, `3920`, `Monte Generoso`) |
| lat | number | ❌ | Latitude (WGS84), instead of `location` |
| lon | number | ❌ | Longitude, with `lat` |
| canton | string | ❌ | Two-letter canton code (`TI`, `VS`, also `FL`) to list all its warning regions |
| language | string | ❌ | Region names and texts in `en` (default), `de`, `fr` or `it` |

### Output

For a place or coordinates:

```json
{
  "place": "Locarno (TI)",
  "region": { "id": 2101, "name": "Central Ticino (TI)", "canton": "TI" },
  "danger": { "level": 2, "label": "Moderate danger" },
  "fire_measures": { "level": 1, "in_force": false, "label": "No measures in force", "details": "Fire possible, due caution to be exercised in all cases" },
  "valid_from": "2026-12-03T12:08:06.979+01:00",
  "source": { "provider": "Source: FOEN/BAFU forest fire danger and cantonal fire measures (map.geo.admin.ch)", "more": "https://www.waldbrandgefahr.ch" }
}
```

With `canton`: `{ canton, highest_level, measures_in_force, regions: [{ name, canton, danger_level, measures }] }`, highest danger first. With nothing: `{ scope, highest_level, regions_by_level, raised_or_restricted: [...], note }`, listing only regions above level 1 or with measures in force.

### Notes

- About 140 warning regions covering Switzerland and Liechtenstein. Both layers share region ids and are cached for 30 minutes; BAFU updates them at most a few times a day.
- Measure levels come from the cantons: 1 no measures, 2 warning to take care with fires, 3 conditional ban on fires in or near the forest, and higher levels for stricter bans. `label` and `details` are the official texts in the asked language.
- Places are matched by swisstopo search in LV95. When there is no exact match the answer carries a `note` naming the closest place found.
- A point outside every region (abroad, or on a lake) returns an error suggesting a nearby town or a canton.

---

## `get_flood_danger`

**Module:** Weather / Hydrology  
**API source:** `https://www.hydrodaten.admin.ch/web-hydro-maps/hydro_sensor_warn_level.geojson` (FOEN/BAFU hydrological data, the "danger levels" map on hydrodaten.admin.ch); places via `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** The current flood danger level (1 no or minor danger to 5 very high) at BAFU river and lake gauging stations, with the latest measurement and the station's thresholds, for a river, lake, town or station id. With nothing given, a national summary listing any gauges above level 1.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| location | string | ❌ | River, lake, town or place (`Aare`, `Thunersee`, `Lake Geneva`, `Rhine Basel`, `Winterthur`). Gauges whose name, river or lake starts with each word are returned; if none match, gauges within 15 km of the place |
| station | string | ❌ | BAFU station id (`2135` = Aare, Bern), the same ids as `get_water_level` |

### Output

For a station (and for each entry of `stations` when searching):

```json
{
  "id": "2135",
  "station": "Aare - Bern, Schönau",
  "water": "Aare",
  "kind": "river",
  "danger_level": 1,
  "danger": "no or minor danger",
  "measured": { "value": 92, "unit": "m³/s", "at": "2026-12-14T06:40:00.000+01:00" },
  "thresholds": { "level_2_from": "360 m³/s", "level_3_from": "430 m³/s", "level_4_from": "500 m³/s", "level_5_from": "560 m³/s" },
  "source": { "provider": "Source: FOEN/BAFU hydrological data, flood danger levels at gauging stations (hydrodaten.admin.ch)", "more": "https://www.hydrodaten.admin.ch/en/current-situation" }
}
```

With `location`: `{ query, highest_level, matches, stations: [...] }`, highest danger first and at most 10; for gauges found near a place instead, `place`, a `distance_km` per station (nearest first, at most 5) and a `note`. With nothing: `{ scope, highest_level, stations_by_level, raised: [{ id, station, water, danger_level }], note }`.

### Notes

- About 177 gauges have flood danger levels. The level is BAFU's own, set from the latest measurement (discharge for rivers, level in m a.s.l. for lakes) against each station's four thresholds. The layer updates every 10 minutes and is cached for 10 minutes.
- Labels follow the Swiss natural hazards scale: 1 no or minor, 2 moderate, 3 considerable, 4 high, 5 very high danger.
- `danger_level` is `null` with a `note` when a gauge has no current measurement or BAFU sets no levels for it; `station_notice` passes on BAFU's notice when a station is damaged or disturbed.
- Gauge names are local (`Rhein`, `Lac Léman`, `Vierwaldstättersee`); common English and other-language names (`Rhine`, `Lake Geneva`, `Lake Lucerne`, `Lake Constance`, `Genfersee`) are mapped onto them.
- This is the measured situation at gauges, not BAFU's regional flood warnings or forecasts; see hydrodaten.admin.ch for those.

---

## `get_drought_danger`

**Module:** Weather / Hydrology  
**API source:** `https://data.geo.admin.ch/ch.bafu.trockenheitswarnkarte/trockenheitswarnkarte/trockenheitswarnkarte_2056.json` (FOEN/BAFU drought warning map, layer `ch.bafu.trockenheitswarnkarte`); places via `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** This week's drought danger (level 1 none or minor, 2 moderate, 4 high) for the drought warning region around a place, coordinates or a named region. With nothing given, a national summary listing any regions above level 1.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| location | string | ❌ | Town, postcode, place or drought region name (`Sion`, `8400`, `Sottoceneri`, `Goms`, `Plateau bernois`). A region name in any national language or English is used directly; anything else is geocoded |
| lat | number | ❌ | Latitude (WGS84), instead of location |
| lon | number | ❌ | Longitude (WGS84), with lat |
| language | string | ❌ | `en` (default), `de`, `fr` or `it` for region names and labels |

### Output

```json
{
  "place": "Sion (VS)",
  "region": { "id": 59, "name": "Northern Valais" },
  "danger": { "level": 1, "label": "No or minor danger" },
  "valid_from": "2026-12-17T00:00:00+0000",
  "issued": "2026-12-17T17:00",
  "source": { "provider": "Source: FOEN/BAFU drought warning map (trockenheit.admin.ch)", "more": "https://www.trockenheit.admin.ch" }
}
```

With nothing: `{ scope, highest_level, regions_by_level, raised: [{ id, name, level, label }], note, issued, valid_from }`, highest danger first.

### Notes

- 38 regions. The level comes from a weekly expert assessment by MeteoSwiss and FOEN of rain, soil moisture and river flow, for the current situation and the outlook. Only levels 1, 2 and 4 are issued; 3 and 5 are not used for drought.
- `issued` is when BAFU published the map (Swiss local time); `valid_from` is the start of the assessment week. The map is cached for 3 hours.
- Cantonal measures such as bans on taking water from rivers are not in this layer; see the canton's website or trockenheit.admin.ch.

---

## Geodata Module

**Base API:** `https://api3.geo.admin.ch`  
**Docs:** https://api3.geo.admin.ch/api/doc.html  
**Data source:** swisstopo (Federal Office of Topography)  
**Auth:** None required

---

## `geocode`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** Convert a Swiss address or place name to WGS84 coordinates using swisstopo.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| address | string | ✅ | Swiss address or place name (e.g. "Bundesplatz 3, Bern") |

### Output

```json
{
  "results": [
    {
      "id": 1234567,
      "weight": 1,
      "attrs": {
        "label": "Bundesplatz 3, 3003 Bern",
        "lat": 46.9469,
        "lon": 7.4442,
        "x": 2600539,
        "y": 1199774,
        "geom_st_box2d": "BOX(2600489 1199724,2600589 1199824)"
      }
    }
  ]
}
```

### Notes

- Returns results in both WGS84 (`lat`, `lon`) and Swiss LV95 (`x`, `y`) coordinates
- Searches Swiss federal address register (GWR/EWID)
- Up to 10 results returned by default
- `label` contains the formatted address

---

## `reverse_geocode`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** Convert WGS84 coordinates to the nearest Swiss address or location name.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude (WGS84), e.g. `46.9469` |
| lng | number | ✅ | Longitude (WGS84), e.g. `7.4442` |

### Output

```json
{
  "results": [
    {
      "id": 1234567,
      "attrs": {
        "label": "Bundesplatz, 3003 Bern",
        "lat": 46.9469,
        "lon": 7.4442
      }
    }
  ]
}
```

### Notes

- Uses swisstopo SearchServer with coordinate-based search
- Returns nearest address(es) to the given point
- Accuracy may vary in rural areas and mountains

---

## `search_places`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** Search Swiss place names, localities, mountains, rivers, and geographic features.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Place name to search (e.g. "Matterhorn", "Thuner See") |
| type | string | ⬜ | Search type: `locations` (default) or `featuresearch` |

### Output

```json
{
  "results": [
    {
      "id": 9876543,
      "attrs": {
        "label": "Matterhorn",
        "lat": 45.9763,
        "lon": 7.6586,
        "detail": "Matterhorn, Zermatt, Visp, VS",
        "origin": "gg25"
      }
    }
  ]
}
```

### Notes

- `type=locations` searches the Swiss National Map place name database (SwissNAMES3D)
- Covers peaks, passes, lakes, rivers, districts, localities
- `origin` field indicates data source (e.g. `gg25`=swissBOUNDARIES3D, `gg25`=SwissNAMES3D)

---

## `get_solar_potential`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/all/MapServer/identify`  
**Description:** Get rooftop solar energy potential for a location in Switzerland (SFOE data).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude (WGS84) |
| lng | number | ✅ | Longitude (WGS84) |

### Output

```json
{
  "results": [
    {
      "layerName": "ch.bfe.solarenergie-eignung-daecher",
      "attributes": {
        "gstrahlung": 1245,
        "klasse": "sehr gut geeignet",
        "klasse_de": "sehr gut geeignet",
        "klasse_fr": "très bien adapté",
        "flaeche": 124.5,
        "stromertrag": 21456
      }
    }
  ]
}
```

### Notes

- Data from SFOE (Swiss Federal Office of Energy) solar cadastre
- `gstrahlung`: annual solar irradiation in kWh/m²
- `stromertrag`: estimated annual electricity yield in kWh
- `klasse`: suitability class (sehr gut=very good, gut=good, geeignet=suitable)
- Returns results for rooftops at the specified coordinate
- May return empty results in rural areas without mapped buildings

---

## `identify_location`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/all/MapServer/identify`  
**Description:** Identify geographic features and data layers at a specific Swiss location.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude (WGS84) |
| lng | number | ✅ | Longitude (WGS84) |
| layers | string | ⬜ | Comma-separated swisstopo layer IDs (default: all visible layers) |

### Output

```json
{
  "results": [
    {
      "layerId": "ch.swisstopo.swissboundaries3d-gemeinde-flaeche.fill",
      "layerName": "swissBOUNDARIES3D Gemeindegrenzen",
      "attributes": {
        "gemname": "Bern",
        "bfsnr": 351,
        "kanton": "BE",
        "bezirk": "Bern-Mittelland"
      }
    }
  ]
}
```

### Notes

- Queries all swisstopo map layers at the given point
- `layers` parameter accepts swisstopo layer IDs (see https://api3.geo.admin.ch/api/faq/index.html)
- Useful for finding municipality boundaries, land use, protected areas, noise zones, etc.
- Tolerance of 5 pixels is applied; narrow the layers for more precise queries

---

## `get_municipality`

**Module:** Geodata  
**API source:** `https://api3.geo.admin.ch/rest/services/api/SearchServer`  
**Description:** Get information about a Swiss municipality (Gemeinde) by name.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | ✅ | Municipality name (e.g. "Zermatt", "Davos", "Küsnacht") |

### Output

```json
{
  "results": [
    {
      "id": 7777,
      "attrs": {
        "label": "Zermatt",
        "lat": 46.0207,
        "lon": 7.7491,
        "detail": "Zermatt, Visp, VS",
        "origin": "gg25",
        "num": 6130
      }
    }
  ]
}
```

### Notes

- Returns municipalities from swissBOUNDARIES3D
- `num` is the official BFS municipality number (Gemeindenummer)
- Results may include multiple matches for common names

---

## Companies Module

**Base API:** `https://www.zefix.admin.ch/ZefixREST/api/v1`  
**Docs:** https://www.zefix.admin.ch/ZefixREST/swagger-ui.html  
**Data source:** Federal Commercial Register (ZEFIX)  
**Auth:** None required for search; some endpoints return 403

---

## `search_companies`

**Module:** Companies  
**API source:** `https://www.zefix.admin.ch/ZefixREST/api/v1/firm/search.json`  
**Description:** Search the Swiss federal company registry (ZEFIX) by name, canton, or legal form. Returns up to 700K+ registered companies.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | ✅ | Company name or partial name to search |
| canton | string | ⬜ | Canton abbreviation (e.g. `ZH`, `BE`, `GE`, `ZG`) |
| legal_form | number | ⬜ | ZEFIX legal form id (`3` = AG, `4` = GmbH). From `list_legal_forms`, not the old `0106` codes |
| limit | number | ⬜ | Maximum results (default: 20) |

### Output

```json
{
  "companies": [
    {
      "ehraid": 119283,
      "name": "Nestlé S.A.",
      "uid": "CHE-116.281.788",
      "legalSeat": "Vevey",
      "legalFormCode": "0105",
      "cantonAbbreviation": "VD",
      "sogcDate": "2024-01-15",
      "deleteDate": null,
      "status": "ACTIVE"
    }
  ],
  "hasMoreResults": false
}
```

### Notes

- `ehraid` is the **ZEFIX internal integer ID** — use this with `get_company` (NOT the CHE-xxx.xxx.xxx UID)
- `uid` is the official UID (CHE-xxx.xxx.xxx) for reference only
- `deleteDate` is non-null for dissolved/deleted companies
- Canton and legal form are real filters. The canton is resolved to ZEFIX registry-office ids; the legal form is the numeric id from `list_legal_forms` (`3` = AG, `4` = GmbH). The old `cantonAbbreviation` / `0106`-style codes were ignored by the search endpoint.
- Unknown canton or legal form values are rejected instead of being silently dropped.

---

## `get_company`

**Module:** Companies  
**API source:** `https://www.zefix.admin.ch/ZefixREST/api/v1/firm/{ehraid}.json`  
**Description:** Get full details of a Swiss company by its ZEFIX internal ID (`ehraid`). Includes registered address, purpose, capital, directors, and journal entries.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| ehraid | number | ✅ | ZEFIX internal integer ID (e.g. `119283`). **Get this from `search_companies`** — NOT the CHE-xxx.xxx.xxx UID format. |

### Output

```json
{
  "ehraid": 119283,
  "name": "Nestlé S.A.",
  "uid": "CHE-116.281.788",
  "legalFormCode": "0105",
  "legalSeat": "Vevey",
  "cantonAbbreviation": "VD",
  "address": {
    "street": "Avenue Nestlé",
    "houseNumber": "55",
    "swissZipCode": "1800",
    "town": "Vevey"
  },
  "purpose": "Société holding. La Société a pour but la gestion d'un groupe international...",
  "capitalNominal": 322000000,
  "capitalCurrency": "CHF",
  "status": "ACTIVE",
  "sogcDate": "2024-01-15",
  "deleteDate": null,
  "shabDate": "2024-01-15"
}
```

### Notes

- ⚠️ **Use `ehraid` (integer), NOT the CHE-xxx.xxx.xxx UID format**
- `ehraid` is returned by `search_companies` in the `ehraid` field
- `purpose` is the official registered purpose from the commercial register
- `capitalNominal` is share capital in CHF (for AG/GmbH)
- For dissolved companies, `deleteDate` and `status: "DELETED"` are set

---

## `search_companies_by_locality`

**Module:** Companies  
**API source:** `https://www.zefix.admin.ch/ZefixREST/api/v1/firm/search.json`  
**Description:** Companies whose registered legal seat is in a commune or town. ZEFIX has no street-address search; a street is rejected with an explanation.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| locality | string | ✅ | Commune or town, accent-insensitive (`Zug`, `Geneve`) |
| name | string | ⬜ | Optional company-name filter |
| limit | number | ⬜ | Maximum results (default: 20, max 100) |

### Notes

- The locality is resolved to ZEFIX community ids (including alternate names) and sent as `legalSeatId`.
- Replaces `search_companies_by_address`, which sent the address as the company name and did not filter by place.

---

## `list_cantons`

**Module:** Companies  
**API source:** Hardcoded (ZEFIX `/cantons` endpoint returns 403)  
**Description:** List all 26 Swiss cantons with their official abbreviation codes.

### Input

No parameters required.

### Output

```json
[
  { "code": "AG", "name": "Aargau" },
  { "code": "AI", "name": "Appenzell Innerrhoden" },
  { "code": "AR", "name": "Appenzell Ausserrhoden" },
  { "code": "BE", "name": "Bern" },
  { "code": "BL", "name": "Basel-Landschaft" },
  { "code": "BS", "name": "Basel-Stadt" },
  { "code": "FR", "name": "Fribourg" },
  { "code": "GE", "name": "Geneva" },
  { "code": "GL", "name": "Glarus" },
  { "code": "GR", "name": "Graubünden" },
  { "code": "JU", "name": "Jura" },
  { "code": "LU", "name": "Lucerne" },
  { "code": "NE", "name": "Neuchâtel" },
  { "code": "NW", "name": "Nidwalden" },
  { "code": "OW", "name": "Obwalden" },
  { "code": "SG", "name": "St. Gallen" },
  { "code": "SH", "name": "Schaffhausen" },
  { "code": "SO", "name": "Solothurn" },
  { "code": "SZ", "name": "Schwyz" },
  { "code": "TG", "name": "Thurgau" },
  { "code": "TI", "name": "Ticino" },
  { "code": "UR", "name": "Uri" },
  { "code": "VD", "name": "Vaud" },
  { "code": "VS", "name": "Valais" },
  { "code": "ZG", "name": "Zug" },
  { "code": "ZH", "name": "Zürich" }
]
```

### Notes

- Returns hardcoded data — the ZEFIX `/cantons` API endpoint returns HTTP 403
- Use `code` values with `search_companies` `canton` parameter
- All 26 cantons included (full/half cantons treated as separate entries)

---

## `list_legal_forms`

**Module:** Companies  
**API source:** Live `legalForm.json` (cached, expiring)  
**Description:** Legal forms with the numeric ids `search_companies` actually filters on. `3` = AG, `4` = GmbH.

### Input

No parameters required.

### Output

```json
[
  { "id": 3, "abbr": "AG", "name": "Aktiengesellschaft", "nameEn": "Company limited by shares" },
  { "id": 4, "abbr": "GmbH", "name": "Gesellschaft mit beschränkter Haftung", "nameEn": "Limited liability company" }
]
```

### Notes

- Ids come from ZEFIX, not the old invented `0101`–`0114` list
- Pass `id` as `legal_form` to `search_companies`

---

---

## Holidays Module

**Base API:** `https://openholidaysapi.org`  
**Auth:** None required  
**Data source:** openholidaysapi.org (aggregates official cantonal holiday data)

---

## `get_public_holidays`

**Module:** Holidays  
**API source:** `https://openholidaysapi.org/PublicHolidays`  
**Description:** Get Swiss public holidays for a given year, optionally filtered by canton (e.g. ZH, BE, GE). Returns national and canton-specific holidays.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| year | number | ✅ | Year (e.g. 2026) |
| canton | string | ⬜ | Two-letter canton code (e.g. ZH, BE, GE, BS, TI). If omitted, returns all Swiss holidays. |

### Output

```json
{
  "year": 2026,
  "canton": "ZH",
  "count": 12,
  "holidays": [
    {
      "date": "2026-01-01",
      "name": "New Year's Day",
      "type": "Public",
      "nationwide": true
    },
    {
      "date": "2026-08-01",
      "name": "Swiss National Day",
      "type": "Public",
      "nationwide": true
    }
  ],
  "source": "openholidaysapi.org"
}
```

### Notes

- Nationwide holidays appear in all canton-filtered responses
- Canton-specific holidays (e.g. Berchtoldstag in ZH) are included when canton is specified
- `type` values: `Public`, `Optional`

---

## `get_school_holidays`

**Module:** Holidays  
**API source:** `https://openholidaysapi.org/SchoolHolidays`  
**Description:** Get Swiss school holidays for a given year, optionally filtered by canton. Returns holiday periods (start/end dates) by canton.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| year | number | ✅ | Year (e.g. 2026) |
| canton | string | ⬜ | Two-letter canton code (e.g. ZH, BE, GE, BS, TI). If omitted, returns school holidays for all cantons. |

### Output

```json
{
  "year": 2026,
  "canton": "ZH",
  "count": 6,
  "holidays": [
    {
      "date": "2026-02-09/2026-02-20",
      "name": "Winter holidays",
      "type": "School",
      "nationwide": false,
      "cantons": ["ZH"]
    }
  ],
  "source": "openholidaysapi.org"
}
```

### Notes

- `date` is `YYYY-MM-DD/YYYY-MM-DD` for multi-day periods
- School holiday dates vary significantly by canton — always filter by canton for accurate results

---

## `is_holiday_today`

**Module:** Holidays  
**API source:** `https://openholidaysapi.org/PublicHolidays`  
**Description:** Check whether today is a Swiss public holiday, optionally for a specific canton. Returns the holiday name if it is one.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ⬜ | Two-letter canton code (e.g. ZH, BE, GE). If omitted, checks nationwide holidays only. |

### Output

```json
{
  "date": "2026-08-01",
  "is_holiday": true,
  "holiday": "Swiss National Day",
  "type": "Public",
  "nationwide": true,
  "canton": "ZH"
}
```

Or if not a holiday:

```json
{
  "date": "2026-03-08",
  "is_holiday": false,
  "canton": "all"
}
```

### Notes

- Uses today's date in UTC; time zone edge cases may cause discrepancy on midnight
- Prefers nationwide holidays over canton-specific when both apply

---

## Parliament Module

**Base API:** `https://api.openparldata.ch/v1`  
**Auth:** None required  
**Data source:** [OpenParlData.ch](https://openparldata.ch) (CC BY 4.0)  
**Protocol:** REST/JSON

---

## `search_parliament_business`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/affairs/`  
**Description:** Search Swiss Parliament political affairs — bills, motions, interpellations, postulates, questions, and initiatives. Uses OpenParlData.ch full-text search across the Federal Assembly.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Search term (e.g. 'Klimaschutz', 'AHV', 'Neutralität') |
| limit | number | ⬜ | Max results (default: 5, max: 20) |

### Output

```json
{
  "count": 2,
  "total": 96,
  "query": "AHV",
  "affairs": [
    {
      "id": 296480,
      "number": "26.7028",
      "title": "Unterstützung der Schweiz für die Klimaschutz-Resolution",
      "type": "Fragestunde. Frage",
      "typeCategory": "Fragestunde",
      "status": "Eingereicht",
      "date": "2026-03-03",
      "url": "https://www.parlament.ch/de/ratsbetrieb/suche-curia-vista/geschaeft?AffairId=20267028"
    }
  ]
}
```

### Notes

- Returns results in German (DE) by default
- `total` shows the full number of matching records in OpenParlData
- `id` is the OpenParlData affair ID — use it with `get_parliament_votes`, `search_parliament_speeches`, `get_parliamentary_documents`

---

## `get_parliament_members`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/persons/`  
**Description:** List current or past Swiss Parliament members (National Council and Council of States). Filter by canton or party.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ⬜ | Canton name in German (e.g. 'Zürich', 'Bern', 'Genf') |
| party | string | ⬜ | Party name or abbreviation (e.g. 'SVP', 'SP', 'FDP') |
| active | boolean | ⬜ | Only active members (default: true) |
| limit | number | ⬜ | Max results (default: 10, max: 50) |

### Output

```json
{
  "count": 2,
  "total": 253,
  "members": [
    {
      "id": 18579,
      "name": "Cyril Aellen",
      "party": "FDP-Liberale",
      "partyFull": "FDP.Die Liberalen",
      "canton": "Genf",
      "council": "NR",
      "group": "Fraktion RL",
      "occupation": "Advokat/in",
      "gender": "m",
      "active": true,
      "url": "https://www.parlament.ch/de/biografie/cyril-aellen/10803"
    }
  ]
}
```

### Notes

- `id` is the OpenParlData person ID — use it with `get_politician_interests`
- `council`: NR = Nationalrat (200 seats), SR = Ständerat (46 seats)
- Canton filter uses German canton name (e.g. 'Zürich', not 'ZH')

---

## `get_parliament_votes`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/affairs/{id}/votings/`  
**Description:** Get voting results for a specific parliamentary affair. Returns all recorded votes with yes/no/abstain counts.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| affair_id | number | ✅ | OpenParlData affair ID (from `search_parliament_business`) |

### Output

```json
{
  "count": 2,
  "affairId": 296480,
  "votes": [
    {
      "id": 5001,
      "affairId": 296480,
      "subject": "Gesamtabstimmung",
      "meaningYes": "Annahme der Motion",
      "meaningNo": "Ablehnung der Motion",
      "yes": 102,
      "no": 88,
      "abstain": 5,
      "absent": 5,
      "date": "2026-03-10"
    }
  ]
}
```

### Notes

- Not all affairs have recorded votes — some return empty arrays
- `meaningYes` / `meaningNo` explain what each vote outcome means

---

## `get_session_schedule`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/meetings/`  
**Description:** Get upcoming and recent Swiss parliament sessions (Sessionen). Shows session names, dates and types.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| limit | number | ⬜ | Number of sessions to return (default: 5, max: 20) |

### Output

```json
{
  "count": 2,
  "total": 182,
  "sessions": [
    {
      "id": 30011,
      "name": "Frühjahrssession 2026",
      "abbreviation": "FS 26",
      "type": "Ordentliche Sessionen (je 3 Wochen)",
      "startDate": "2026-03-02",
      "endDate": "2026-03-20",
      "url": "https://www.parlament.ch/de/ratsbetrieb/sessionen/aktuelle-session"
    }
  ]
}
```

### Notes

- Swiss Parliament meets in 4 ordinary sessions per year: spring, summer, autumn, winter
- Sorted by most recent first

---

## `search_parliament_speeches`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/affairs/{id}/speeches/`  
**Description:** Get debate speeches and contributions for a specific parliamentary affair. Returns speaker info and speech text.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| affair_id | number | ✅ | OpenParlData affair ID (from `search_parliament_business`) |
| limit | number | ⬜ | Max speeches to return (default: 5, max: 20) |

### Output

```json
{
  "count": 2,
  "total": 3,
  "affairId": 296480,
  "speeches": [
    {
      "id": 90001,
      "speaker": "Pierre-Yves Maillard",
      "personId": 18600,
      "party": "SP",
      "type": "Debattenbeitrag",
      "text": "Herr Präsident, geschätzte Kolleginnen und Kollegen...",
      "time": "2026-03-10T14:35:00",
      "durationSeconds": 180
    }
  ]
}
```

### Notes

- Speech text is truncated to 500 characters per speech for response size
- Not all affairs have speech records

---

## `get_politician_interests`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/persons/{id}/interests/`  
**Description:** Get declared interests and mandates of a Swiss parliament member — board memberships, consulting roles, organizations.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| person_id | number | ✅ | OpenParlData person ID (from `get_parliament_members`) |

### Output

```json
{
  "count": 2,
  "personId": 18579,
  "interests": [
    {
      "id": 17747,
      "name": "Kalis Sàrl",
      "type": "Gesellschaft mit beschränkter Haftung",
      "role": "Gesellschafter(in)",
      "payment": "Bezahlt",
      "category": "Keine Angaben",
      "url": null
    }
  ]
}
```

### Notes

- Declared interests are mandatory for Swiss parliament members
- `payment`: "Bezahlt" (paid), "Ehrenamtlich" (honorary/unpaid)

---

## `search_cantonal_affairs`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/affairs/`  
**Description:** Search political affairs across Swiss cantonal parliaments (Kantonsräte). Covers all 26 cantons via OpenParlData.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ✅ | Canton abbreviation: ZH, BE, LU, UR, SZ, OW, NW, GL, ZG, FR, SO, BS, BL, SH, AR, AI, SG, GR, AG, TG, TI, VD, VS, NE, GE, JU |
| query | string | ⬜ | Search term (e.g. 'Bildung', 'Verkehr') |
| limit | number | ⬜ | Max results (default: 5, max: 20) |

### Output

```json
{
  "count": 1,
  "total": 18979,
  "canton": "ZH",
  "query": "Verkehr",
  "affairs": [
    {
      "id": 350001,
      "number": "KR-Nr. 123/2026",
      "title": "Verkehrsberuhigung in Wohngebieten",
      "type": "Postulat",
      "typeCategory": "Postulat",
      "status": "Eingereicht",
      "date": "2026-02-15",
      "canton": "ZH",
      "url": "https://www.kantonsrat.zh.ch/geschaefte/123-2026"
    }
  ]
}
```

### Notes

- Coverage varies by canton — some have more data than others
- Without `query`, returns most recent affairs for the canton

---

## `get_parliamentary_documents`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/affairs/{id}/docs/`  
**Description:** Get official documents for a parliamentary affair — reports, committee opinions, federal council statements.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| affair_id | number | ✅ | OpenParlData affair ID (from `search_parliament_business`) |
| limit | number | ⬜ | Max documents to return (default: 5, max: 20) |

### Output

```json
{
  "count": 2,
  "total": 2,
  "affairId": 296480,
  "documents": [
    {
      "id": 80001,
      "title": "Bericht der Kommission für Umwelt, Raumplanung und Energie",
      "type": "Kommissionsbericht",
      "url": "https://www.parlament.ch/centers/documents/report.pdf",
      "filename": "report.pdf",
      "date": "2026-02-28"
    }
  ]
}
```

### Notes

- Not all affairs have associated documents
- URLs link to official PDF documents on parlament.ch

---

## `get_committee_meetings`

**Module:** Parliament  
**API source:** `https://api.openparldata.ch/v1/meetings/`  
**Description:** Get Swiss parliament committee/commission meeting schedule. Optionally filter by committee group ID.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| group_id | number | ⬜ | Committee group ID (omit for all committees) |
| limit | number | ⬜ | Max meetings to return (default: 5, max: 20) |

### Output

```json
{
  "count": 2,
  "total": 3293,
  "meetings": [
    {
      "id": 30069,
      "name": "Sechste Sitzung",
      "date": "2026-03-10",
      "endDate": null,
      "state": "draft",
      "groupId": 1664,
      "url": null
    }
  ]
}
```

### Notes

- Meetings are sorted by most recent first
- `groupId` can be used to filter subsequent queries to a specific committee

---

## Avalanche Module

**Base API:** `https://aws.slf.ch` (bulletins) / `https://whiterisk.ch` (interactive map)  
**Auth:** None required for PDF bulletins and map; JSON API requires auth  
**Data source:** SLF – WSL Institute for Snow and Avalanche Research

---

## `get_avalanche_bulletin`

**Module:** Avalanche  
**API source:** `https://aws.slf.ch/api/bulletin/document/full/<lang>` (PDF links)  
**Description:** Get the current Swiss avalanche danger bulletin from SLF. Returns current bulletin URLs, danger level descriptions, and links to the interactive map. Published daily at ~08:00 and updated at ~17:00 Swiss time (October–May).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| region | string | ⬜ | Region ID (e.g. CH-9 for Central Graubünden) or name. Use `list_avalanche_regions` for options. |
| language | string | ⬜ | Language for bulletin links: `de`, `en`, `fr`, `it` (default: en) |

### Output

```json
{
  "date": "2026-01-15",
  "source": "SLF – WSL Institute for Snow and Avalanche Research",
  "bulletin_url": {
    "interactive_map": "https://whiterisk.ch/en/conditions",
    "pdf_full": "https://aws.slf.ch/api/bulletin/document/full/en",
    "pdf_regions": {
      "de": "https://aws.slf.ch/api/bulletin/document/full/de",
      "en": "https://aws.slf.ch/api/bulletin/document/full/en",
      "fr": "https://aws.slf.ch/api/bulletin/document/full/fr",
      "it": "https://aws.slf.ch/api/bulletin/document/full/it"
    }
  },
  "danger_scale": {
    "1": "Low (1/5) — No special precautions needed",
    "2": "Moderate (2/5) — Careful route selection on steep slopes",
    "3": "Considerable (3/5) — Careful assessment required; natural and human-triggered avalanches possible",
    "4": "High (4/5) — Very careful assessment; spontaneous avalanches likely",
    "5": "Very High (5/5) — Extraordinary situation; avoid all avalanche terrain"
  },
  "schedule": {
    "morning_bulletin": "~08:00 CET/CEST",
    "afternoon_update": "~17:00 CET/CEST",
    "season": "October to May (daily). Summer bulletins are occasional."
  },
  "region": {
    "id": "CH-9",
    "name": "Central Graubünden",
    "canton": "GR",
    "typical_elevation_m": 2500,
    "bulletin_link": "https://whiterisk.ch/en/conditions#region=CH-9"
  }
}
```

### Notes

- The SLF JSON API (used by White Risk app) requires authentication — this tool returns PDF/map URLs instead
- Interactive map at whiterisk.ch shows real-time danger levels by region
- Bulletin season: October–May daily; summer bulletins are occasional
- For programmatic access to raw JSON data, contact SLF at lawinfo@slf.ch

---

## `list_avalanche_regions`

**Module:** Avalanche  
**API source:** Hardcoded (official SLF/EAWS region definitions)  
**Description:** List all Swiss avalanche warning regions as defined by SLF/EAWS. Returns region IDs, names, cantons, and typical elevations.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ⬜ | Filter regions by canton abbreviation (e.g. GR, VS, BE). Optional. |

### Output

```json
{
  "count": 22,
  "source": "SLF/EAWS Swiss Avalanche Warning Regions",
  "regions": [
    { "id": "CH-1",  "name": "Jura",                   "canton": "JU/NE/VD",    "typical_elevation_m": 800  },
    { "id": "CH-6",  "name": "Bernese Alps North",      "canton": "BE",          "typical_elevation_m": 2000 },
    { "id": "CH-7",  "name": "Bernese Alps South",      "canton": "BE/VS",       "typical_elevation_m": 2500 },
    { "id": "CH-9",  "name": "Central Graubünden",      "canton": "GR",          "typical_elevation_m": 2500 },
    { "id": "CH-10", "name": "Prättigau & Davos",       "canton": "GR",          "typical_elevation_m": 2000 }
  ],
  "usage": "Pass region ID (e.g. 'CH-9') to get_avalanche_bulletin for region-specific bulletin link",
  "bulletin_map": "https://whiterisk.ch/en/conditions"
}
```

### Notes

- 22 official Swiss avalanche warning regions (CH-1 through CH-22)
- Region IDs follow the EAWS (European Avalanche Warning Services) naming scheme
- Filter by canton to narrow to a specific area

---

## Air Quality Module

**Base API:** `https://api3.geo.admin.ch/rest/services/api/MapServer/ch.bafu.nabelstationen`  
**Auth:** None required  
**Data source:** BAFU (Swiss Federal Office for the Environment) / EMPA — NABEL network

---

## `list_air_quality_stations`

**Module:** Air Quality  
**API source:** Hardcoded + geo.admin.ch `ch.bafu.nabelstationen` layer  
**Description:** List all official Swiss NABEL (Nationales Beobachtungsnetz für Luftfremdstoffe) air quality monitoring stations operated by BAFU/EMPA.

### Input

No parameters required.

### Output

```json
{
  "count": 14,
  "network": "NABEL — Nationales Beobachtungsnetz für Luftfremdstoffe",
  "operator": "BAFU (Swiss Federal Office for the Environment) / EMPA",
  "source": "geo.admin.ch ch.bafu.nabelstationen",
  "data_portal": "https://www.bafu.admin.ch/bafu/en/home/topics/air/state/data/nabel.html",
  "stations": {
    "BAS": "Basel-Binningen (BS) — urban",
    "BER": "Bern-Bollwerk (BE) — urban",
    "DAV": "Davos (GR) — alpine",
    "ZUE": "Zürich-Kaserne (ZH) — urban"
  }
}
```

### Notes

- 14 NABEL monitoring stations covering all major Swiss regions
- Environment types: `urban`, `suburban`, `rural`, `rural-roadside`, `rural-elevated`, `alpine`
- Use station codes (e.g. BER, ZUE) with `get_air_quality`

---

## `get_air_quality`

**Module:** Air Quality  
**API source:** `https://api3.geo.admin.ch/rest/services/api/MapServer/ch.bafu.nabelstationen/{code}`  
**Description:** Get information about a Swiss NABEL air quality monitoring station, including location, environment type, Swiss legal limits (LRV), and a direct link to the BAFU live data portal.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | NABEL station code (e.g. BER, ZUE, LUG, BAS, DAV). Use `list_air_quality_stations` for all codes. |

### Output

```json
{
  "station": "BER",
  "name": "Bern-Bollwerk",
  "canton": "BE",
  "coordinates": { "lat": 46.950993, "lon": 7.440866 },
  "altitude_m": 540,
  "environment": "urban",
  "network": "NABEL",
  "operator": "BAFU / EMPA",
  "source": "geo.admin.ch — ch.bafu.nabelstationen",
  "data_note": "Live NABEL measurements (PM10, PM2.5, O3, NO2, SO2) are published on the BAFU data portal.",
  "live_data_portal": "https://www.bafu.admin.ch/bafu/en/home/topics/air/state/data/nabel.html",
  "swiss_legal_limits_lrv": {
    "PM10":  { "annual_mean_µg_m3": 20, "daily_mean_µg_m3": 50, "who_note": "WHO 2021 guideline: 15 µg/m³ annual, 45 µg/m³ daily" },
    "PM2_5": { "annual_mean_µg_m3": 10, "who_note": "WHO 2021 guideline: 5 µg/m³ annual" },
    "O3":    { "hourly_mean_µg_m3": 120, "who_note": "Peak season 8h: 60 µg/m³ (WHO 2021)" },
    "NO2":   { "annual_mean_µg_m3": 30, "hourly_mean_µg_m3": 100, "who_note": "WHO 2021 guideline: 10 µg/m³ annual" },
    "SO2":   { "annual_mean_µg_m3": 30, "daily_mean_µg_m3": 100 }
  },
  "limits_reference": "LRV (Luftreinhalteordnung / Swiss Clean Air Act, Annex 7)"
}
```

### Notes

- Live measurement data is NOT available via public REST API — the BAFU portal link is provided instead
- `swiss_legal_limits_lrv` contains Swiss Immissionsgrenzwerte (IGW) in µg/m³
- Station data optionally enriched from live geo.admin.ch API (non-blocking fallback)

---

## Swiss Post Module

**Base API:** `https://api3.geo.admin.ch` (postcodes) / `https://service.post.ch` (tracking URL)  
**Auth:** None required  
**Data source:** swisstopo — Amtliches Ortschaftenverzeichnis (PLZ)

---

## `lookup_postcode`

**Module:** Swiss Post  
**API source:** `https://api3.geo.admin.ch/rest/services/api/MapServer/find` + SearchServer  
**Description:** Look up a Swiss postcode (PLZ) to get locality name, canton, and coordinates.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| postcode | string | ✅ | Swiss postal code (PLZ), e.g. "8001" or "3000" |

### Output

```json
{
  "found": true,
  "postcode": 3920,
  "locality": "Zermatt",
  "canton": { "code": "VS", "name": "Valais" },
  "coordinates": { "lat": 46.0207, "lon": 7.7491 },
  "source": "swisstopo — Amtliches Ortschaftenverzeichnis"
}
```

### Notes

- Must be exactly 4 digits
- Returns `found: false` if postcode is not in the official registry
- Canton is identified via reverse-geocoding the PLZ centroid
- Coordinates are the centroid of the PLZ area

---

## `search_postcode`

**Module:** Swiss Post  
**API source:** `https://api3.geo.admin.ch/rest/services/api/MapServer/find`  
**Description:** Search Swiss postcodes by city or locality name. Returns all PLZ entries matching the name.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| city_name | string | ✅ | City or locality name, e.g. "Zürich", "Bern", "Locarno" |

### Output

```json
{
  "query": "Zermatt",
  "count": 1,
  "results": [
    { "postcode": 3920, "locality": "Zermatt" }
  ],
  "source": "swisstopo — Amtliches Ortschaftenverzeichnis"
}
```

### Notes

- Partial name matching supported (e.g. "Bern" returns Bern, Bern-Bümpliz, etc.)
- Deduplicates by PLZ number (multiple registry entries may share one PLZ)
- Uses the `langtext` (official locality name) field

---

## `list_postcodes_in_canton`

**Module:** Swiss Post  
**API source:** `https://api3.geo.admin.ch/rest/services/api/MapServer/find` + identify  
**Description:** List all Swiss postcodes (PLZ) in a given canton. Accepts 2-letter canton codes or full names.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ✅ | Canton code (e.g. "ZH", "BE", "GR") or full name (e.g. "Zürich", "Graubünden") |

### Output

```json
{
  "canton": { "code": "VS", "name": "Valais" },
  "count": 158,
  "postcodes": [
    { "postcode": 1870, "locality": "Monthey" },
    { "postcode": 1890, "locality": "St-Maurice" },
    { "postcode": 3900, "locality": "Brig" },
    { "postcode": 3920, "locality": "Zermatt" }
  ],
  "source": "swisstopo — Amtliches Ortschaftenverzeichnis"
}
```

### Notes

- Accepts full German/French/Italian canton names as well as 2-letter codes
- Results sorted by postcode number ascending
- Deduplicates by PLZ; cross-border entries near canton edges may be included
- API may cap results at ~200; a `note` field is added when this limit is reached

---

## `track_parcel`

**Module:** Swiss Post  
**API source:** `https://service.post.ch/ekp-web/ui/entry/shipping/1/parcel/detail`  
**Description:** Generate a Swiss Post parcel tracking URL for a given tracking number. Swiss Post does not provide a public tracking API; this returns the official tracking page URL.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| tracking_number | string | ✅ | Swiss Post tracking number, e.g. "99.00.123456.12345678" for parcels or "RI 123456789 CH" for registered mail |

### Output

```json
{
  "tracking_number": "99.00.123456.12345678",
  "tracking_url": "https://service.post.ch/ekp-web/ui/entry/shipping/1/parcel/detail?parcelId=99.00.123456.12345678",
  "note": "Swiss Post does not provide a public tracking API. This URL opens the official Swiss Post tracking page for your parcel. No authentication required to view tracking status in browser.",
  "formats": "Swiss Post tracking number formats: \"99.xx.xxxxxx.xxxxxxxx\" for standard parcels (e.g. 99.00.123456.12345678), \"RI xxxxxxxxx CH\" for registered mail, \"RR xxxxxxxxx CH\" for registered parcels."
}
```

### Notes

- Swiss Post does not offer a public REST API for parcel tracking
- The returned URL opens directly in any browser — no authentication required
- Supported formats: standard parcels (`99.xx.xxxxxx.xxxxxxxx`), registered mail (`RI xxxxxxxxx CH`, `RR xxxxxxxxx CH`)

---

---

## `get_electricity_tariff`

**Module:** Energy Prices  
**API source:** `https://www.strompreis.elcom.admin.ch/api/graphql` (ElCom — Swiss Federal Electricity Commission)  
**Description:** Get Swiss electricity tariff (price in Rappen/kWh) for a municipality from ElCom. Returns total price and component breakdown (energy, grid, taxes). Valid years: 2011–2026.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| municipality | string | ✅ | Municipality BFS number (e.g. '261' for Zürich, '351' for Bern). Use `search_municipality_energy` to find the ID. |
| category | string | ❌ | Electricity category: H1–H8 (household), C1–C7 (commercial). Default: H4 (~4500 kWh/year) |
| year | string | ❌ | Tariff year (2011–2026). Default: 2026 |

### Output

```json
{
  "municipality": "261",
  "municipalityLabel": "Zürich",
  "canton": "ZH",
  "cantonLabel": "Zürich",
  "operator": "EWZ",
  "category": "H4",
  "year": "2026",
  "total_rp_kwh": 22.5,
  "components": {
    "energy": 8.2,
    "gridusage": 9.1,
    "charge": 1.8,
    "aidfee": 0.23,
    "fixcosts": 2.1,
    "meteringrate": 0.8,
    "annualmeteringcost": 0.27
  },
  "category_description": "Household ~4'500 kWh/year (4-5 room apartment, default)",
  "source": "ElCom — Swiss Federal Electricity Commission",
  "source_url": "https://www.strompreis.elcom.admin.ch"
}
```

---

## `compare_electricity_tariffs`

**Module:** Energy Prices  
**API source:** `https://www.strompreis.elcom.admin.ch/api/graphql` (ElCom)  
**Description:** Compare Swiss electricity tariffs across multiple municipalities side-by-side. Returns prices sorted from cheapest to most expensive.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| municipalities | array of strings | ✅ | Array of BFS municipality numbers (2–20 entries, e.g. ['261', '351', '6621']) |
| category | string | ❌ | Electricity category (H1–H8, C1–C7). Default: H4 |
| year | string | ❌ | Tariff year (2011–2026). Default: 2026 |

### Output

```json
{
  "category": "H4",
  "year": "2026",
  "comparison": [
    { "municipality": "351", "label": "Bern", "canton": "BE", "total_rp_kwh": 20.1 },
    { "municipality": "261", "label": "Zürich", "canton": "ZH", "total_rp_kwh": 22.5 },
    { "municipality": "6621", "label": "Genève", "canton": "GE", "total_rp_kwh": 25.3 }
  ],
  "cheapest": { "municipality": "351", "label": "Bern" },
  "most_expensive": { "municipality": "6621", "label": "Genève" },
  "source": "ElCom — Swiss Federal Electricity Commission",
  "source_url": "https://www.strompreis.elcom.admin.ch"
}
```

---

## `search_municipality_energy`

**Module:** Energy Prices  
**API source:** `https://www.strompreis.elcom.admin.ch/api/graphql` (ElCom)  
**Description:** Search for Swiss municipality IDs needed for electricity tariff lookup. Returns BFS municipality numbers.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | ✅ | Municipality name to search (e.g. 'Zürich', 'Bern', 'Basel') |

### Output

```json
{
  "query": "Zürich",
  "results": [
    { "id": "261", "name": "Zürich" },
    { "id": "62", "name": "Zürich (Kreis 1)" }
  ],
  "source": "ElCom — Swiss Federal Electricity Commission",
  "source_url": "https://www.strompreis.elcom.admin.ch"
}
```

---

## `get_population`

**Module:** Statistics / BFS  
**API source:** `https://www.pxweb.bfs.admin.ch/api/v1/en` (BFS PxWeb — STATPOP)  
**Description:** Get Swiss population data from the Federal Statistical Office (FSO/BFS). Returns population figures for Switzerland, a canton, or all cantons.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Canton name or 2-letter code (e.g. 'ZH', 'Zürich', 'Geneva'). Omit for Switzerland total. Use 'all' for all cantons. |
| year | number | ❌ | Year of data (2010–2024). Default: 2024 |

### Output

```json
{
  "location": "Zug",
  "canton_code": "ZG",
  "year": 2024,
  "population": 132000,
  "population_type": "Permanent resident population",
  "source": "Federal Statistical Office (FSO/BFS) — STATPOP",
  "source_url": "https://www.bfs.admin.ch/bfs/en/home/statistics/population.html"
}
```

---

## `search_statistics`

**Module:** Statistics / BFS  
**API source:** `https://ckan.opendata.swiss/api/3/action` (opendata.swiss CKAN)  
**Description:** Search Swiss Federal Statistical Office (BFS/OFS/UST) datasets on opendata.swiss. Returns matching dataset titles, IDs, and descriptions.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Search query (e.g. 'unemployment', 'GDP', 'housing prices', 'birth rate') |
| limit | number | ❌ | Max results (1–20, default 10) |

### Output

```json
{
  "query": "unemployment",
  "total_matches": 42,
  "returned": 10,
  "results": [
    {
      "id": "bevolkerungsstatistik-einwohner",
      "title": "Unemployment statistics",
      "description": "Monthly unemployment rates by canton...",
      "keywords": ["unemployment", "labour market"],
      "modified": "2024-03-15"
    }
  ],
  "source": "opendata.swiss — Federal Statistical Office (BFS/OFS)",
  "source_url": "https://opendata.swiss/en/organization/bundesamt-fur-statistik-bfs"
}
```

---

## `get_statistic`

**Module:** Statistics / BFS  
**API source:** `https://ckan.opendata.swiss/api/3/action` (opendata.swiss CKAN)  
**Description:** Fetch details and resource links for a specific BFS/OFS dataset by its opendata.swiss identifier. Use `search_statistics` first to find dataset IDs.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| dataset_id | string | ✅ | Dataset identifier from opendata.swiss (e.g. 'bevolkerungsstatistik-einwohner') |

### Output

```json
{
  "id": "bevolkerungsstatistik-einwohner",
  "title": "Population statistics",
  "description": "Permanent resident population by canton...",
  "keywords": ["population", "demography"],
  "issued": "2020-01-01",
  "modified": "2024-03-15",
  "organization": "Federal Statistical Office BFS",
  "contact": { "name": "BFS", "email": "info@bfs.admin.ch" },
  "resources": [
    { "name": "Data CSV", "format": "CSV", "url": "https://..." }
  ],
  "source": "opendata.swiss",
  "source_url": "https://opendata.swiss/en/dataset/bevolkerungsstatistik-einwohner"
}
```

---

## SNB Exchange Rates

### `list_currencies`

List all currencies available from the Swiss National Bank (SNB) for CHF exchange rate data.

**Input:** *(no parameters)*

**Output:** JSON array of currency objects with `code`, `name`, `region`, and `seriesId`.

---

### `get_exchange_rate`

Get the current CHF exchange rate for a currency from the Swiss National Bank.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| currency | string | ✅ | ISO 4217 currency code (e.g. 'EUR', 'USD', 'GBP') |

### Output

```json
{
  "currency": "EUR",
  "name": "Euro",
  "rate": 0.9423,
  "date": "2026-02",
  "source": "Swiss National Bank (SNB)"
}
```

---

### `get_exchange_rate_history`

Get historical monthly CHF exchange rates for a currency.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| currency | string | ✅ | ISO 4217 currency code (e.g. 'EUR', 'USD') |
| from | string | ❌ | Start date in YYYY-MM format |
| to | string | ❌ | End date in YYYY-MM format |

---

## Recycling / Waste Collection

### `get_waste_collection`

Get next waste collection dates for a Zurich ZIP code and waste type.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| zip | string | ✅ | Zurich ZIP code (e.g. '8001') |
| waste_type | string | ✅ | Waste type (waste, cardboard, paper, organic, textile, special, mobile) |
| limit | number | ❌ | Max results (default: 5) |

---

### `list_waste_types`

List all supported waste types with descriptions.

**Input:** *(no parameters)*

---

### `get_waste_calendar`

Get full upcoming waste collection calendar for a Zurich ZIP code.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| zip | string | ✅ | Zurich ZIP code (e.g. '8001') |
| days | number | ❌ | Days ahead to look (default: 30) |

---

## Swiss News

### `get_swiss_news`

Get the latest Swiss news headlines from SRF.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| category | string | ❌ | 'switzerland', 'international', or 'economy' (default: 'switzerland') |
| limit | number | ❌ | Number of articles to return (default: 10, max: 50) |

---

### `search_swiss_news`

Search SRF Swiss news by keyword.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Search keyword or phrase |
| limit | number | ❌ | Max results (default: 5, max: 20) |

---

## Voting

**API source:** Federal Statistical Office (BFS), federal popular vote exports on [opendata.swiss](https://opendata.swiss/en/dataset/eidgenossische-abstimmungsresultate): national results (`dam-api.bfs.admin.ch/hub/api/dam/assets/33707795/master`), per-canton results (`…/33707737/master`, ~10 MB) and vote types and themes (`…/33707794/master`). Approach ported from [netadvanced/mcp-swiss-ng](https://github.com/netadvanced/mcp-swiss-ng) by Pierre Christen.

Every national popular vote since 1848 (referendums, initiatives, counter-proposals), with per-canton results since 1866. BFS replaces the files in place after each vote, with provisional results on the evening of the vote (`provisional: true`), so the newest vote appears within hours. Files are cached for 6 hours; the canton file is only downloaded by `get_vote_details`. Every response carries `as_of` (the files' data date).

### `get_voting_results`

National popular votes, newest first: whether each passed, yes share, counts, turnout and the cantonal tally.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| year | number | ❌ | Filter by year (e.g. 2024; 1848 onwards) |
| limit | number | ❌ | Max results (default: 10, max: 50) |
| lang | string | ❌ | Title language: `en` (default), `de`, `fr`, `it` or `rm` (falls back to German where a title is missing) |

### Output

```json
{
  "count": 1,
  "votes": [
    {
      "id": 6930, "title": "Amendment to the War Materiel Act", "date": "2026-11-29", "accepted": true,
      "yes_percent": 54.29, "yes_count": 1439715, "no_count": 1212223, "turnout_percent": 48.03,
      "eligible_voters": 5684264, "cantons_yes": 18.5, "cantons_no": 4.5, "cantonal_majority": null, "provisional": true
    }
  ],
  "as_of": "2026-11-29",
  "source": "Federal Statistical Office (BFS), federal popular votes",
  "data_url": "https://opendata.swiss/en/dataset/eidgenossische-abstimmungsresultate"
}
```

- `cantonal_majority` is `true` or `false` when a majority of the cantons was required (constitutional amendments, initiatives), and `null` when it wasn't (laws, optional referendums). Canton counts are fractional because of the half cantons.
- Votes before 1866 have cantonal figures only, so the popular-vote fields are `null`.

---

### `search_votes`

Search national popular votes by a title keyword, matched against the official titles in German, French, Italian, Romansh and English (case and accents ignored).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Title keyword, e.g. `AHV`, `CO2`, `Kampfflugzeuge` (max 200 characters) |
| limit | number | ❌ | Max results (default: 5, max: 20) |
| lang | string | ❌ | Title language, as above |

Returns `query`, `count`, `total_matches` and `votes` in the same shape as `get_voting_results`.

---

### `get_vote_details`

One national vote in detail: national totals, the BFS vote type, up to three themes and the result in each canton.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | number | ❌ | Vote id from `search_votes` or `get_voting_results` |
| vote_title | string | ❌ | Partial title in any official language |
| date | string | ❌ | Vote date, `YYYY-MM-DD` |
| municipality | string | ❌ | Municipality (Gemeinde) name, e.g. `Aigle` or `Buchs (SG)`: adds its result as `municipality` (votes since June 1981) |
| lang | string | ❌ | Language of title, type and themes, as above |

At least one of `id`, `vote_title` or `date` is required. When several votes match (for example a date with four votes), the response lists up to 20 `matches` with their ids instead.

### Output

```json
{
  "id": 6930, "title": "Amendment to the War Materiel Act", "date": "2026-11-29",
  "type": "Optional referendum", "themes": ["Foreign trade policy", "Armament"],
  "national": { "id": 6930, "accepted": true, "yes_percent": 54.29, "...": "as in get_voting_results" },
  "cantons": [
    { "canton": "Zürich", "accepted": true, "yes_percent": 54.09, "yes_count": 250464, "no_count": 212588, "turnout_percent": 48.1, "eligible_voters": 984242 }
  ],
  "as_of": "2026-11-29",
  "source": "Federal Statistical Office (BFS), federal popular votes"
}
```

- With `municipality`, the response adds `{ "name": "Aigle", "canton": "Vaud", "counted": true, "accepted": true, "yes_percent": 54.02, "yes_count": 1170, "no_count": 996, "turnout_percent": 41.87, "eligible_voters": 5433 }`. It comes from the VoteInfo vote-day file for that date (Federal Chancellery and BFS, [opendata.swiss](https://opendata.swiss/en/dataset/echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen), one 2–4 MB JSON per vote day since 14 June 1981, listed via the CKAN API). Names match without accents or case, an exact name wins, then a unique prefix; an ambiguous name ("Buchs") lists the choices. Municipalities are named as they were on the vote day, so merged ones appear under their old name. Only a slim copy of the last six vote days is cached.
- For 102 votes between 1960 and 1981 BFS lists some cantons twice; the tool keeps one row per canton, the variant that adds up to the national result. If neither does, a `note` says to trust `national`.

---

### `get_live_vote_results`

Today's or the next federal voting Sunday from the VoteInfo vote-day file: what is on the ballot and, while the cantons count, the live national and canton results. The file is republished every few minutes on a voting Sunday and cached for one minute (six hours for past days). For past votes, `get_voting_results` and `get_vote_details` are the better fit.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | string | ❌ | Vote day, `YYYY-MM-DD`. Default: today's vote day, else the next published one, else the most recent |
| lang | string | ❌ | Title language: `en` (default), `de`, `fr`, `it` or `rm` |

### Output

```json
{
  "vote_day": "2026-11-29",
  "status": "counting",
  "previous_vote_day": "2026-09-27",
  "count": 4,
  "votes": [
    {
      "id": 6930, "title": "Amendment to the War Materiel Act", "status": "counting", "accepted": null,
      "yes_percent": 54.1, "yes_count": 1201544, "no_count": 1020876, "turnout_percent": 47.9,
      "cantonal_majority_required": false, "cantons_yes": 14, "cantons_no": 3, "cantons_counted": 18, "cantons_total": 26,
      "cantons": [ { "canton": "Zürich", "counted": true, "yes_percent": 54.09 } ]
    }
  ],
  "data_timestamp": "2026-11-29T15:25:57",
  "source": "VoteInfo vote-day file (Federal Chancellery, BFS); updated every few minutes on a voting Sunday"
}
```

- `status` per vote and for the day: `not_started` (the ballot is known, nothing counted yet; no `cantons` list), `counting`, or `complete`. `accepted` is `null` until the vote is decided; `provisional` stays `true` until the official result.
- `next_vote_day` and `previous_vote_day` name the neighbouring vote days. The Federal Chancellery lists an upcoming vote day a few weeks ahead; until then, the default is the most recent day and a `hint` says so.
- `main_vote_id` links a counter-proposal or tie-break question to its initiative.

---

## Dams & Reservoirs

### `search_dams`

Search Swiss federal dams by name or keyword (SFOE federal supervision registry).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Dam name or keyword |

---

### `get_dams_by_canton`

List all federal dams in a Swiss canton.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ✅ | Canton abbreviation (e.g. 'VS', 'GR', 'BE') |

---

### `get_dam_details`

Get detailed info on a specific dam (height, volume, purpose, operation year).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Dam name to look up |

---

## Hiking / Trail Closures

### `get_trail_closures`

Get current Swiss trail closures and hiking alerts from swisstopo.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Filter by canton abbreviation (e.g. 'VS') |
| limit | number | ❌ | Max results (default: 20) |

---

### `get_trail_closures_nearby`

Get trail closures near given coordinates.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude (WGS84) |
| lon | number | ✅ | Longitude (WGS84) |
| radius | number | ❌ | Search radius in metres (default: 10000) |

---

## Real Estate

### `get_property_price_index`

Swiss property price index from BFS Immo-Monitoring.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Canton abbreviation to filter (e.g. 'ZH') |
| property_type | string | ❌ | 'apartment', 'house', or 'all' (default: 'all') |

---

### `search_real_estate_data`

Search BFS real estate datasets on opendata.swiss.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ✅ | Search term for real estate datasets |
| limit | number | ❌ | Max results (default: 10) |

---

### `get_rent_index`

Swiss rent index and housing cost data from BFS.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Canton abbreviation (e.g. 'ZH') |
| year | number | ❌ | Reference year (e.g. 2024) |

---

---

## Traffic

### `get_traffic_count`

Traffic counting station data from ASTRA — daily volumes and heavy traffic share.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station_id | string | ✅ | ASTRA counting station ID |

---

### `get_traffic_by_canton`

List ASTRA traffic counting stations filtered by canton.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ✅ | Canton abbreviation (e.g. 'ZH') |

---

### `get_traffic_nearby`

Find ASTRA traffic counting stations near given coordinates.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude (WGS84) |
| lon | number | ✅ | Longitude (WGS84) |
| radius | number | ❌ | Search radius in metres (default: 5000) |

---

---

## Earthquakes

### `get_recent_earthquakes`

Recent seismic events in and around Switzerland from the Swiss Seismological Service (SED) at ETH Zürich.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| days | number | ❌ | Number of past days to search (default: 30, max: 365) |
| min_magnitude | number | ❌ | Minimum magnitude filter (default: 0.5) |
| limit | number | ❌ | Maximum number of results (default: 20) |
| include_blasts | boolean | ❌ | Include quarry blasts (default: false) |

---

### `get_earthquake_details`

Full details for a specific seismic event by SED event ID.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| event_id | string | ✅ | SED event ID (e.g. 'smi:ch.ethz.sed/sc25a/Event/2026errxzt') |

---

### `search_earthquakes_by_location`

Search for earthquakes near given coordinates using the SED FDSN API.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude of center point (decimal degrees) |
| lon | number | ✅ | Longitude of center point (decimal degrees) |
| radius_km | number | ❌ | Search radius in kilometres (default: 50, max: 500) |
| days | number | ❌ | Number of past days to search (default: 90, max: 365) |
| min_magnitude | number | ❌ | Minimum magnitude filter (default: 0.5) |
| limit | number | ❌ | Maximum number of results (default: 20, max: 100) |

---

---

## Snow Conditions

### `get_snow_conditions`

Get current snow conditions across Switzerland from SLF (WSL Institute for Snow and Avalanche Research). Returns snow depth and new snow (24h) for IMIS stations, sorted by snow depth. Data updated daily.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Filter by canton abbreviation (e.g. GR, VS, BE, UR, TI) |
| min_altitude | number | ❌ | Minimum station altitude in metres (e.g. 2000) |
| limit | number | ❌ | Maximum number of stations to return (default: 20, max: 100) |

---

### `list_snow_stations`

List all SLF snow measurement stations in Switzerland (IMIS automatic stations and manual study plots). Returns station code, name, altitude, canton, and type. Sorted by elevation descending.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Filter by canton abbreviation (e.g. GR, VS, BE) |
| type | string | ❌ | Station type: "imis" (automatic) or "study-plot" (manual). Returns both by default |
| limit | number | ❌ | Maximum number of stations to return (default: 20, max: 200) |

---

### `get_snow_measurements`

Get detailed snow and weather measurements for a specific SLF station. IMIS stations return 30-min data (snow depth, temperature, humidity, wind, radiation). Study plots return daily data (snow depth, new snow, water equivalent).

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station_code | string | ✅ | Station code (e.g. DAV2, WFJ2, 4AO0). Use list_snow_stations to find codes |
| type | string | ❌ | Station type: "imis" (default) or "study-plot". Determines which API endpoint to query |

---

## Pollen

### `get_pollen_current`

Get current hourly pollen concentrations at a MeteoSwiss pollen monitoring station. Returns the most recent hours of data for 7 pollen types: Alder, Birch, Hazel, Beech, Ash, Oak, and Grasses. Source: MeteoSwiss.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station code (e.g. "PZH" for Zürich, "PBE" for Bern, "PBS" for Basel). Use list_pollen_stations for all codes |

---

### `get_pollen_daily`

Get daily pollen concentration averages at a MeteoSwiss pollen monitoring station. Returns daily readings for 7 pollen types over the requested number of days. Source: MeteoSwiss.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station code (e.g. "PZH" for Zürich, "PBE" for Bern). Use list_pollen_stations for all codes |
| days | number | ❌ | Number of recent days to return (default: 7, max: 90) |

---

### `list_pollen_stations`

List all 16 MeteoSwiss automatic pollen monitoring stations in Switzerland. Returns station codes, names, cantons, altitude, and coordinates. Source: MeteoSwiss.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| canton | string | ❌ | Filter by canton abbreviation (e.g. ZH, BE, GE, TI) |

---

## Map Layers

**Base API:** `https://api3.geo.admin.ch/rest/services/ech/MapServer`  
**Docs:** https://api3.geo.admin.ch/api/doc.html  
**Auth:** None required

These tools are generic across the ech MapServer catalogue. The existing geodata module still covers geocoding, solar potential, and a fixed identify helper.

### `search_map_layers`

Search or list federal map layers. Returns layer ids for the identify and find tools.
## MeteoSwiss OGD

**Base API:** `https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-smn`  
**Docs:** https://www.meteoswiss.admin.ch/services-and-publications/service/open-data.html  
**Auth:** None required

Station lists and measurements are CSV assets linked from the STAC collection. Times are Swiss local time. Collection aliases: `smn`, `smn-precip`, `smn-tower`, `nime`, `nbcn`, `nbcn-precip`, `obs`, `phenology`, `tot`.

### `list_ogd_stations`

List stations in one MeteoSwiss OGD collection. Defaults to SwissMetNet (`smn`).

## Open Data Catalogue

**Base API:** `https://ckan.opendata.swiss/api/3/action`  
**Docs:** https://opendata.swiss/en  
**Auth:** None required

The public `opendata.swiss/api` host returns 403 to scripted clients. These tools call `ckan.opendata.swiss` instead.

### `search_opendata`

Search the Swiss open data catalogue for datasets. Returns titles, publishers, and dataset ids.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| query | string | ❌ | Words matched against the layer id, name, owner, and abstract |
| owner | string | ❌ | Data-owner filter such as swisstopo or BAFU |
| limit | number | ❌ | Maximum layers (default 15, max 40) |

### `identify_map_layer`

Features at a WGS84 point on one layer. Time-series layers return the current feature unless `include_historical` is true.
| collection | string | ❌ | Collection alias or full STAC id (default `smn`) |
| canton | string | ❌ | Canton abbreviation such as BE or ZH |
| query | string | ❌ | Case-insensitive station code or name |
| limit | number | ❌ | Maximum stations (default 30, max 150) |

### `get_ogd_recent`

Latest measurements for one station from the now or recent CSV asset.
| query | string | ✅ | Full-text search (e.g. weather, population) |
| organization | string | ❌ | Publisher slug, e.g. `bundesamt-fur-statistik-bfs` |
| limit | number | ❌ | Maximum datasets to return (default 10, max 20) |

### `get_opendata_dataset`

Get metadata for one opendata.swiss dataset by catalogue name or UUID.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| layer | string | ✅ | Layer id, e.g. `ch.swisstopo.swissboundaries3d-gemeinde-flaeche.fill` |
| lat | number | ✅ | Latitude, WGS84 |
| lng | number | ✅ | Longitude, WGS84 |
| tolerance | number | ❌ | Pixel tolerance (default 5, max 50). `0` stays inside polygons |
| lang | string | ❌ | `en` (default), `de`, `fr`, `it`, or `rm` |
| include_historical | boolean | ❌ | Keep historical versions (default false) |
| limit | number | ❌ | Maximum features (default 10, max 25) |

### `find_map_features`

Find features by an attribute value. Example: `search_field=gemname`, `search_text=Bern`.
| station | string | ✅ | Station code such as BER, SMA, or LUG |
| collection | string | ❌ | Collection alias (default `smn`) |
| granularity | string | ❌ | `t` 10-minute, `h` hourly (default), `d` daily, `m` monthly, `y` yearly |
| parameters | string | ❌ | Comma-separated parameter codes, or `all` |
| limit | number | ❌ | Most recent rows (default 24, max 168) |

### `get_ogd_history`

Measurements for an inclusive date range. Hourly requests are limited to 14 days. Current-year daily data is read from the smaller recent file.
| dataset_id | string | ✅ | Dataset name or id (e.g. `weather-station-klosters`) |

### `list_opendata_resources`

List downloadable resources for a dataset, with an optional format filter.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| layer | string | ✅ | Layer id from `search_map_layers` |
| search_field | string | ✅ | Attribute name |
| search_text | string | ✅ | Value to search for |
| contains | boolean | ❌ | Substring match (default true). `false` matches the whole value |
| include_historical | boolean | ❌ | Keep historical versions (default false) |
| limit | number | ❌ | Maximum features (default 10, max 25) |
| station | string | ✅ | Station code such as BER |
| start_date | string | ✅ | First day `YYYY-MM-DD` |
| end_date | string | ✅ | Last day `YYYY-MM-DD` |
| collection | string | ❌ | Collection alias (default `smn`) |
| granularity | string | ❌ | `t`, `h`, `d` (default), `m`, or `y` |
| parameters | string | ❌ | Comma-separated parameter codes |
| limit | number | ❌ | Maximum rows (default 31, max 100) |
| dataset_id | string | ✅ | Dataset name or id from `search_opendata` |
| format | string | ❌ | Format filter such as CSV, JSON, XML, WMS, or ZIP |
| limit | number | ❌ | Maximum resources to return (default 20, max 50) |

## Buildings Module (GWR)

**Base API:** `https://api3.geo.admin.ch` layer `ch.bfs.gebaeude_wohnungs_register`  
**Data source:** Federal Register of Buildings and Dwellings (BFS), no API key  
**Requested in:** [#142](https://github.com/vikramgorla/mcp-swiss/issues/142) by khashashin

## `search_buildings`

Find buildings by address text. Returns EGID, address, coordinates, category, and construction year for `get_building`.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| address | string | ✅ | Street, number, locality |
| limit | number | ⬜ | Max results (default 5, max 20) |

## `get_building`

Full decoded record for one EGID: category, class, status, year, floors, areas, heating and hot water, parcel/EGRID, entrances, and dwellings.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| egid | number | ✅ | Federal building id |
| max_dwellings | number | ⬜ | Dwellings to include (default 50, max 500; 0 = summary only) |

## `buildings_near`

Buildings around a WGS84 point, closest first. Radius is capped at 250 metres.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| lat | number | ✅ | Latitude |
| lon | number | ✅ | Longitude |
| radius | number | ⬜ | Metres (default 50, max 250) |
| limit | number | ⬜ | Max results (default 10, max 50) |

---

## SBB Open Data

**Base API:** `https://data.sbb.ch/api/explore/v2.1/`  
**Docs:** https://data.sbb.ch/  
**Auth:** None required

Journey planning stays in the transport module (`transport.opendata.ch`). This module reads the SBB Open Data portal.

### `get_station_passengers`

Average boardings and alightings from the `passagierfrequenz` dataset. Newest year first.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station name, e.g. Bern or Zürich HB |
| year | number | ❌ | Keep one year, e.g. 2024 |
| contains | boolean | ❌ | Match names that contain the text (default false) |
| limit | number | ❌ | Maximum rows (default 10, max 30) |

### `get_station_punctuality`

Previous operating day from `ist-daten-sbb`: stop counts, delay flags, cancellations, and a sample of delayed arrivals.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Stop name, e.g. Bern |
| line | string | ❌ | Line filter such as IC1 or IR15 |
| contains | boolean | ❌ | Match stop names that contain the text (default false) |
| limit | number | ❌ | Delayed-arrival samples (default 5, max 15) |

### `get_station_accessibility`

Platforms from the `perron` dataset, including length and rail-free access (no track crossing required). The `rail_free_access` flag does not establish step-free or wheelchair accessibility. Use the [SBB accessible journey planner](https://www.sbb.ch/de/reiseinformationen/individuelle-beduerfnisse/reisen-eingeschraenkte-mobilitaet/reiseplanung.html) to check travel accessibility.

### Input

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| station | string | ✅ | Station name, e.g. Bern |
| contains | boolean | ❌ | Match names that contain the text (default false) |
| limit | number | ❌ | Maximum platforms (default 30, max 80) |

---

*Specification generated from mcp-swiss source code.*  
*API sources: transport.opendata.ch, api.existenz.ch, api3.geo.admin.ch, zefix.admin.ch, openholidaysapi.org, ws.parlament.ch, aws.slf.ch/whiterisk.ch, geo.admin.ch (NABEL), service.post.ch, strompreis.elcom.admin.ch, pxweb.bfs.admin.ch, opendata.swiss, data.snb.ch, openerz.metaodi.ch, srf.ch, data.bs.ch, geo.admin.ch (SFOE dams), geo.admin.ch (hiking), api3.geo.admin.ch (ASTRA traffic), arclink.ethz.ch (SED earthquakes), measurement-api.slf.ch (SLF snow), data.geo.admin.ch (MeteoSwiss pollen), api3.geo.admin.ch (GWR / RegBL), data.sbb.ch*
