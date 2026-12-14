/**
 * BAFU flood danger levels at gauging stations (hydrodaten.admin.ch
 * hydro_sensor_warn_level.geojson), trimmed to a few stations. Copied from the
 * live file of 2026-12-14, when every gauge was at level 1.
 */
export const stationsLayer = {
  "features": [
    {
      "type": "Feature",
      "id": 70,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2600725.0,
          1197996.0
        ]
      },
      "properties": {
        "label": "Aare - Bern, Schönau",
        "key": "2135",
        "icon": "river_level_1",
        "icon_path": "/assets/map-symbols/fluss_gs1.svg",
        "hydro_body": "Aare von Mündung Gürbe bis Mündung Saane",
        "hydro_body_name": "Aare",
        "last_value": "92",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2135/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "91",
        "max_24h": "94",
        "mean_24h": "92",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_discharge_min_24h": "91 m³/s",
        "sensor_discharge_max_24h": "94 m³/s",
        "sensor_discharge_mean_24h": "92 m³/s",
        "sensor_discharge_last_value": "92 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "502.06 m ü.M.",
        "sensor_waterlevel_max_24h": "502.10 m ü.M.",
        "sensor_waterlevel_mean_24h": "502.08 m ü.M.",
        "sensor_waterlevel_last_value": "502.07 m ü.M.",
        "wl_1": "360 m³/s",
        "wl_2": "430 m³/s",
        "wl_3": "500 m³/s",
        "wl_4": "560 m³/s",
        "threshold_customer": null,
        "kind": "river",
        "name": "Aare - Bern, Schönau",
        "hydro_station_id": 70
      }
    },
    {
      "type": "Feature",
      "id": 19,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2613235.0,
          1179279.0
        ]
      },
      "properties": {
        "label": "Aare - Thun",
        "key": "2030",
        "icon": "river_level_1",
        "icon_path": "/assets/map-symbols/fluss_gs1.svg",
        "hydro_body": "Aare vom Thunersee bis Mündung Gürbe",
        "hydro_body_name": "Aare",
        "last_value": "70",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2030/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "70",
        "max_24h": "75",
        "mean_24h": "74",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_discharge_min_24h": "70 m³/s",
        "sensor_discharge_max_24h": "75 m³/s",
        "sensor_discharge_mean_24h": "74 m³/s",
        "sensor_discharge_last_value": "70 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "548.04 m ü.M.",
        "sensor_waterlevel_max_24h": "548.10 m ü.M.",
        "sensor_waterlevel_mean_24h": "548.09 m ü.M.",
        "sensor_waterlevel_last_value": "548.04 m ü.M.",
        "wl_1": "350 m³/s",
        "wl_2": "400 m³/s",
        "wl_3": "430 m³/s",
        "wl_4": "490 m³/s",
        "threshold_customer": "260 m³/s",
        "kind": "river",
        "name": "Aare - Thun",
        "hydro_station_id": 19
      }
    },
    {
      "type": "Feature",
      "id": 16,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2524982.0,
          1148505.0
        ]
      },
      "properties": {
        "label": "Lac Léman - St-Prex",
        "key": "2027",
        "icon": "lake_level_1",
        "icon_path": "/assets/map-symbols/see_gs1.svg",
        "hydro_body": "Genfersee",
        "hydro_body_name": "Lac Léman",
        "last_value": "372.22",
        "metric": "masl",
        "unit": "m ü.M.",
        "unit_short": "m",
        "plot": "/web/hydro/hydro_sensor_warn_level/2027/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "372.22",
        "max_24h": "372.24",
        "mean_24h": "372.23",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "372.22 m ü.M.",
        "sensor_waterlevel_max_24h": "372.24 m ü.M.",
        "sensor_waterlevel_mean_24h": "372.23 m ü.M.",
        "sensor_waterlevel_last_value": "372.22 m ü.M.",
        "wl_1": "372.35 m ü.M.",
        "wl_2": "372.55 m ü.M.",
        "wl_3": "372.65 m ü.M.",
        "wl_4": "372.90 m ü.M.",
        "threshold_customer": null,
        "kind": "lake",
        "name": "Lac Léman - St-Prex",
        "hydro_station_id": 16
      }
    },
    {
      "type": "Feature",
      "id": 119,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2629128.0,
          1140919.0
        ]
      },
      "properties": {
        "label": "Lonza - Blatten",
        "key": "2269",
        "icon": "river_missing",
        "icon_path": "/assets/map-symbols/fluss_keine_daten.svg",
        "hydro_body": "",
        "hydro_body_name": "Lonza",
        "last_value": "4.7",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2269/plots",
        "last_measured_at": "2025-05-28T15:20:00.000+02:00",
        "min_24h": "4.5",
        "max_24h": "5.8",
        "mean_24h": "5.1",
        "failure_text": "Beim Bergsturzereignis vom 28.05.2025 wurde die Messstation zerstört. Es stehen bis auf weiteres keine aktuellen Messdaten der Lonza zur Verfügung. Mehr Informationen unter \"News\".",
        "failure_valid_from": "2025-05-28T12:00:00.000+02:00",
        "sensor_discharge_measured_at": "2025-05-28T15:20:00.000+02:00",
        "sensor_discharge_min_24h": "4.5 m³/s",
        "sensor_discharge_max_24h": "5.8 m³/s",
        "sensor_discharge_mean_24h": "5.1 m³/s",
        "sensor_discharge_last_value": "4.7 m³/s",
        "sensor_waterlevel_measured_at": "2025-05-28T15:20:00.000+02:00",
        "sensor_waterlevel_min_24h": "1517.25 m ü.M.",
        "sensor_waterlevel_max_24h": "1517.33 m ü.M.",
        "sensor_waterlevel_mean_24h": "1517.29 m ü.M.",
        "sensor_waterlevel_last_value": "1517.27 m ü.M.",
        "wl_1": "35 m³/s",
        "wl_2": "50 m³/s",
        "wl_3": "60 m³/s",
        "wl_4": "70 m³/s",
        "threshold_customer": null,
        "kind": "river",
        "name": "Lonza - Blatten",
        "hydro_station_id": 119
      }
    },
    {
      "type": "Feature",
      "id": 125,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2613389.0,
          1267678.0
        ]
      },
      "properties": {
        "label": "Rhein - Basel, Rheinhalle",
        "key": "2289",
        "icon": "river_level_1",
        "icon_path": "/assets/map-symbols/fluss_gs1.svg",
        "hydro_body": "Rhein von Mündung Ergolz bis Basel",
        "hydro_body_name": "Rhein",
        "last_value": "879",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2289/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "840",
        "max_24h": "955",
        "mean_24h": "912",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_discharge_min_24h": "840 m³/s",
        "sensor_discharge_max_24h": "955 m³/s",
        "sensor_discharge_mean_24h": "912 m³/s",
        "sensor_discharge_last_value": "879 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "245.49 m ü.M.",
        "sensor_waterlevel_max_24h": "245.66 m ü.M.",
        "sensor_waterlevel_mean_24h": "245.60 m ü.M.",
        "sensor_waterlevel_last_value": "245.55 m ü.M.",
        "wl_1": "2550 m³/s",
        "wl_2": "3050 m³/s",
        "wl_3": "3700 m³/s",
        "wl_4": "4700 m³/s",
        "threshold_customer": "1800 m³/s",
        "kind": "river",
        "name": "Rhein - Basel, Rheinhalle",
        "hydro_station_id": 125
      }
    },
    {
      "type": "Feature",
      "id": 49,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2617287.0,
          1171756.0
        ]
      },
      "properties": {
        "label": "Thunersee - Spiez, Kraftwerk BKW",
        "key": "2093",
        "icon": "lake_level_1",
        "icon_path": "/assets/map-symbols/see_gs1.svg",
        "hydro_body": "Thunersee",
        "hydro_body_name": "Thunersee",
        "last_value": "557.62",
        "metric": "masl",
        "unit": "m ü.M.",
        "unit_short": "m",
        "plot": "/web/hydro/hydro_sensor_warn_level/2093/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "557.62",
        "max_24h": "557.65",
        "mean_24h": "557.63",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "557.62 m ü.M.",
        "sensor_waterlevel_max_24h": "557.65 m ü.M.",
        "sensor_waterlevel_mean_24h": "557.63 m ü.M.",
        "sensor_waterlevel_last_value": "557.62 m ü.M.",
        "wl_1": "558.00 m ü.M.",
        "wl_2": "558.15 m ü.M.",
        "wl_3": "558.30 m ü.M.",
        "wl_4": "558.55 m ü.M.",
        "threshold_customer": null,
        "kind": "lake",
        "name": "Thunersee - Spiez, Kraftwerk BKW",
        "hydro_station_id": 49
      }
    },
    {
      "type": "Feature",
      "id": 26,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2693500.0,
          1272506.0
        ]
      },
      "properties": {
        "label": "Thur - Andelfingen",
        "key": "2044",
        "icon": "river_level_1",
        "icon_path": "/assets/map-symbols/fluss_gs1.svg",
        "hydro_body": "Thur von Mündung Murg bis Mündung Rhein",
        "hydro_body_name": "Thur",
        "last_value": "51",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2044/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "45",
        "max_24h": "64",
        "mean_24h": "51",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_discharge_min_24h": "45 m³/s",
        "sensor_discharge_max_24h": "64 m³/s",
        "sensor_discharge_mean_24h": "51 m³/s",
        "sensor_discharge_last_value": "51 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "355.23 m ü.M.",
        "sensor_waterlevel_max_24h": "355.41 m ü.M.",
        "sensor_waterlevel_mean_24h": "355.29 m ü.M.",
        "sensor_waterlevel_last_value": "355.29 m ü.M.",
        "wl_1": "500 m³/s",
        "wl_2": "700 m³/s",
        "wl_3": "1150 m³/s",
        "wl_4": "1400 m³/s",
        "threshold_customer": "300 m³/s",
        "kind": "river",
        "name": "Thur - Andelfingen",
        "hydro_station_id": 26
      }
    },
    {
      "type": "Feature",
      "id": 69,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2691490.0,
          1263809.0
        ]
      },
      "properties": {
        "label": "Töss - Neftenbach",
        "key": "2132",
        "icon": "river_level_1",
        "icon_path": "/assets/map-symbols/fluss_gs1.svg",
        "hydro_body": "",
        "hydro_body_name": "Töss",
        "last_value": "8.1",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2132/plots",
        "last_measured_at": "2026-12-14T06:40:00.000+01:00",
        "min_24h": "5.8",
        "max_24h": "13",
        "mean_24h": "9.1",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_discharge_min_24h": "5.8 m³/s",
        "sensor_discharge_max_24h": "13 m³/s",
        "sensor_discharge_mean_24h": "9.1 m³/s",
        "sensor_discharge_last_value": "8.1 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "388.60 m ü.M.",
        "sensor_waterlevel_max_24h": "388.78 m ü.M.",
        "sensor_waterlevel_mean_24h": "388.69 m ü.M.",
        "sensor_waterlevel_last_value": "388.66 m ü.M.",
        "wl_1": "110 m³/s",
        "wl_2": "190 m³/s",
        "wl_3": "230 m³/s",
        "wl_4": "270 m³/s",
        "threshold_customer": null,
        "kind": "river",
        "name": "Töss - Neftenbach",
        "hydro_station_id": 69
      }
    },
    {
      "type": "Feature",
      "id": 115,
      "geometry": {
        "type": "Point",
        "coordinates": [
          2789447.0,
          1151321.0
        ]
      },
      "properties": {
        "label": "Berninabach - Pontresina",
        "key": "2262",
        "icon": "river_not_applicable",
        "icon_path": "/assets/map-symbols/fluss_keine_einordnung.svg",
        "hydro_body": "",
        "hydro_body_name": "Berninabach",
        "last_value": "0.62",
        "metric": "discharge_ms",
        "unit": "m³/s",
        "unit_short": "m³/s",
        "plot": "/web/hydro/hydro_sensor_warn_level/2262/plots",
        "last_measured_at": "2026-12-14T06:30:00.000+01:00",
        "min_24h": "0.62",
        "max_24h": "2.6",
        "mean_24h": "1.2",
        "failure_text": null,
        "failure_valid_from": null,
        "sensor_discharge_measured_at": "2026-12-14T06:30:00.000+01:00",
        "sensor_discharge_min_24h": "0.62 m³/s",
        "sensor_discharge_max_24h": "2.6 m³/s",
        "sensor_discharge_mean_24h": "1.2 m³/s",
        "sensor_discharge_last_value": "0.62 m³/s",
        "sensor_waterlevel_measured_at": "2026-12-14T06:40:00.000+01:00",
        "sensor_waterlevel_min_24h": "1804.03 m ü.M.",
        "sensor_waterlevel_max_24h": "1804.29 m ü.M.",
        "sensor_waterlevel_mean_24h": "1804.11 m ü.M.",
        "sensor_waterlevel_last_value": "1804.03 m ü.M.",
        "wl_1": "40 m³/s",
        "wl_2": "80 m³/s",
        "wl_3": "120 m³/s",
        "wl_4": "180 m³/s",
        "threshold_customer": null,
        "kind": "river",
        "name": "Berninabach - Pontresina",
        "hydro_station_id": 115
      }
    }
  ]
};

/** SearchServer answers copied from the live API on 2026-12-14. */
export const searchWinterthur = {
  "results": [
    {
      "attrs": {
        "detail": "winterthur zh",
        "featureId": "230",
        "geom_quadindex": "030010",
        "geom_st_box2d": "BOX(2691753.7760000005 1256219.1559999995,2703343.734000001 1267195.546)",
        "label": "<b>Winterthur (ZH)</b>",
        "lat": 47.49905014038086,
        "lon": 8.720227241516113,
        "num": 1,
        "objectclass": "",
        "origin": "gg25",
        "rank": 2,
        "x": 1261709.875,
        "y": 2696563.25,
        "zoomlevel": 4294967295
      },
      "id": 139,
      "weight": 100
    }
  ]
};

export const searchZermatt = {
  "results": [
    {
      "attrs": {
        "detail": "3920",
        "featureId": "2305",
        "geom_quadindex": "023",
        "geom_st_box2d": "BOX(2610565.579999998 1085105.8079999983,2636417.223000001 1101447.7089999989)",
        "label": "<b>3920 - Zermatt</b>",
        "lat": 45.99043273925781,
        "lon": 7.742079257965088,
        "num": 1,
        "objectclass": "",
        "origin": "zipcode",
        "rank": 1,
        "x": 1093252.875,
        "y": 2623512.25,
        "zoomlevel": 4294967295
      },
      "id": 2305,
      "weight": 100
    }
  ]
};

export const searchEmpty = { results: [] };
