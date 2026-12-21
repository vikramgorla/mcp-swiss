/**
 * BAFU drought warning map (data.geo.admin.ch, ch.bafu.trockenheitswarnkarte),
 * trimmed to four regions. Properties are copied from the live file of
 * 2026-12-17 (every region at level 1 that week); geometries are simplified
 * to each region's bounding box in LV95.
 */
export const droughtMap = 
{
  "type": "FeatureCollection",
  "mapname": "ch.bafu.trockenheitswarnkarte",
  "creation_time": "17.12.2026 17:00",
  "crs": {
    "type": "name",
    "properties": {
      "name": "EPSG:2056"
    }
  },
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2704540.0,
                1075312.0
              ],
              [
                2728169.0,
                1075312.0
              ],
              [
                2728169.0,
                1111913.0
              ],
              [
                2704540.0,
                1111913.0
              ],
              [
                2704540.0,
                1075312.0
              ]
            ]
          ]
        ]
      },
      "properties": {
        "ID": 65,
        "warnlevel": 1,
        "name_de": "Sottoceneri",
        "name_en": "Sottoceneri",
        "name_fr": "Sottoceneri",
        "name_it": "Sottoceneri",
        "name_rm": "Sottoceneri",
        "info_de": "Keine oder geringe Gefahr",
        "info_en": "No or minor danger",
        "info_fr": "Aucun ou faible danger",
        "info_it": "pericolo nullo o debole",
        "info_rm": "pitschen privel u nagin privel",
        "valid_from": "2026-12-17T00:00:00+0000",
        "w-type": "Drought",
        "ws-class": "Drought.1"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2582765.0,
                1163624.0
              ],
              [
                2615304.0,
                1163624.0
              ],
              [
                2615304.0,
                1209059.0
              ],
              [
                2582765.0,
                1209059.0
              ],
              [
                2582765.0,
                1163624.0
              ]
            ]
          ]
        ]
      },
      "properties": {
        "ID": 34,
        "warnlevel": 1,
        "name_de": "Berner Mittelland",
        "name_en": "Bernese Plateau",
        "name_fr": "Plateau bernois",
        "name_it": "Mittelland bernese",
        "name_rm": "Planira Bernaisa",
        "info_de": "Keine oder geringe Gefahr",
        "info_en": "No or minor danger",
        "info_fr": "Aucun ou faible danger",
        "info_it": "pericolo nullo o debole",
        "info_rm": "pitschen privel u nagin privel",
        "valid_from": "2026-12-17T00:00:00+0000",
        "w-type": "Drought",
        "ws-class": "Drought.1"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2658955.0,
                1244801.0
              ],
              [
                2756717.0,
                1244801.0
              ],
              [
                2756717.0,
                1295843.0
              ],
              [
                2658955.0,
                1295843.0
              ],
              [
                2658955.0,
                1244801.0
              ]
            ]
          ]
        ]
      },
      "properties": {
        "ID": 42,
        "warnlevel": 1,
        "name_de": "östliches Mittelland",
        "name_en": "Eastern Swiss Plateau",
        "name_fr": "Plateau partie est",
        "name_it": "Altipiano orientale",
        "name_rm": "Svizra Bassa da l'ost",
        "info_de": "Keine oder geringe Gefahr",
        "info_en": "No or minor danger",
        "info_fr": "Aucun ou faible danger",
        "info_it": "pericolo nullo o debole",
        "info_rm": "pitschen privel u nagin privel",
        "valid_from": "2026-12-17T00:00:00+0000",
        "w-type": "Drought",
        "ws-class": "Drought.1"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2571384.0,
                1107751.0
              ],
              [
                2644395.0,
                1107751.0
              ],
              [
                2644395.0,
                1149695.0
              ],
              [
                2571384.0,
                1149695.0
              ],
              [
                2571384.0,
                1107751.0
              ]
            ]
          ]
        ]
      },
      "properties": {
        "ID": 59,
        "warnlevel": 1,
        "name_de": "nördliches Wallis",
        "name_en": "Northern Valais",
        "name_fr": "Valais partie nord",
        "name_it": "Vallese settentrionale",
        "name_rm": "Vallais dal nord",
        "info_de": "Keine oder geringe Gefahr",
        "info_en": "No or minor danger",
        "info_fr": "Aucun ou faible danger",
        "info_it": "pericolo nullo o debole",
        "info_rm": "pitschen privel u nagin privel",
        "valid_from": "2026-12-17T00:00:00+0000",
        "w-type": "Drought",
        "ws-class": "Drought.1"
      }
    }
  ]
}
;

/** The same map in a dry summer week: Sottoceneri high (4), Northern Valais moderate (2). */
export const droughtMapRaised = {
  ...droughtMap,
  features: droughtMap.features.map((f) =>
    f.properties.ID === 65
      ? { ...f, properties: { ...f.properties, warnlevel: 4, info_en: "High danger", info_de: "Grosse Gefahr", "ws-class": "Drought.4" } }
      : f.properties.ID === 59
        ? { ...f, properties: { ...f.properties, warnlevel: 2, info_en: "Moderate danger", info_de: "Mässige Gefahr", "ws-class": "Drought.2" } }
        : f
  ),
};

/** SearchServer (LV95) answers. */
export const searchSion = {
  results: [{ attrs: { label: "<b>Sion (VS)</b>", x: 1120100, y: 2593950 } }],
};
export const searchFuzzy = {
  fuzzy: "true",
  results: [{ attrs: { label: "<b>Lugano (TI)</b>", x: 1096000, y: 2717500 } }],
};
export const searchEmpty = { results: [] };
