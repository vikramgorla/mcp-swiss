/**
 * BAFU forest fire layers (data.geo.admin.ch), trimmed to three regions.
 * Properties are copied from the live files of 2026-12-07; geometries are
 * simplified to boxes in LV95 around Locarno, Lugano and Zermatt.
 */
export const dangerLayer = {
  "type": "FeatureCollection",
  "name": "gefahren-waldbrand_warnung_2056",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2690000,
                1105000
              ],
              [
                2730000,
                1105000
              ],
              [
                2730000,
                1125000
              ],
              [
                2690000,
                1125000
              ],
              [
                2690000,
                1105000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2101,
        "canton": "TI",
        "level": 2,
        "name_de": "Zentraltessin (TI)",
        "name_fr": "Tessin central (TI)",
        "name_it": "Ticino centrale (TI)",
        "name_en": "Central Ticino (TI)",
        "title_de": "Mässige Gefahr",
        "title_fr": "Danger limité",
        "title_it": "Pericolo moderato",
        "title_en": "Moderate danger",
        "valid_from": "2026-12-03T12:08:06.979+01:00"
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
                2690000,
                1075000
              ],
              [
                2735000,
                1075000
              ],
              [
                2735000,
                1104999
              ],
              [
                2690000,
                1104999
              ],
              [
                2690000,
                1075000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2102,
        "canton": "TI",
        "level": 2,
        "name_de": "Sottoceneri (TI)",
        "name_fr": "Sottoceneri (TI)",
        "name_it": "Sottoceneri (TI)",
        "name_en": "Sottoceneri (TI)",
        "title_de": "Mässige Gefahr",
        "title_fr": "Danger limité",
        "title_it": "Pericolo moderato",
        "title_en": "Moderate danger",
        "valid_from": "2026-12-04T12:00:37.674+01:00"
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
                2615000,
                1085000
              ],
              [
                2640000,
                1085000
              ],
              [
                2640000,
                1110000
              ],
              [
                2615000,
                1110000
              ],
              [
                2615000,
                1085000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2427,
        "canton": "VS",
        "level": 1,
        "name_de": "Nikolai (VS)",
        "name_fr": "Nikolai (VS)",
        "name_it": "Nikolai (VS)",
        "name_en": "Nikolai (VS)",
        "title_de": "Keine oder geringe Gefahr",
        "title_fr": "Aucun ou danger faible",
        "title_it": "Pericolo debole",
        "title_en": "Low danger",
        "valid_from": "2026-11-18T12:01:42.523+01:00"
      }
    }
  ]
};

export const measuresLayer = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2690000,
                1105000
              ],
              [
                2730000,
                1105000
              ],
              [
                2730000,
                1125000
              ],
              [
                2690000,
                1125000
              ],
              [
                2690000,
                1105000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2101,
        "canton": "TI",
        "level": 1,
        "name_de": "Zentraltessin (TI)",
        "name_fr": "Tessin central (TI)",
        "name_it": "Ticino centrale (TI)",
        "name_en": "Central Ticino (TI)",
        "title_de": "Keine Massnahmen in Kraft",
        "title_fr": "Aucune mesure en vigueur",
        "title_it": "Nessuna misura in vigore",
        "title_en": "No measures in force",
        "short_title_de": "Keine Massnahmen",
        "short_title_fr": "Aucune mesure",
        "short_title_it": "Nessuna misura",
        "short_title_en": "No measures",
        "description_de": "Feuer möglich, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Il est possible de faire du feu, toujours avec la plus grande prudence",
        "description_it": "sono permessi fuochi all'aperto, ma con la dovuta prudenza",
        "description_en": "Fire possible, due caution to be exercised in all cases",
        "valid_from": "2026-08-21T12:00:00.000+02:00"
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
                2690000,
                1075000
              ],
              [
                2735000,
                1075000
              ],
              [
                2735000,
                1104999
              ],
              [
                2690000,
                1104999
              ],
              [
                2690000,
                1075000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2102,
        "canton": "TI",
        "level": 1,
        "name_de": "Sottoceneri (TI)",
        "name_fr": "Sottoceneri (TI)",
        "name_it": "Sottoceneri (TI)",
        "name_en": "Sottoceneri (TI)",
        "title_de": "Keine Massnahmen in Kraft",
        "title_fr": "Aucune mesure en vigueur",
        "title_it": "Nessuna misura in vigore",
        "title_en": "No measures in force",
        "short_title_de": "Keine Massnahmen",
        "short_title_fr": "Aucune mesure",
        "short_title_it": "Nessuna misura",
        "short_title_en": "No measures",
        "description_de": "Feuer möglich, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Il est possible de faire du feu, toujours avec la plus grande prudence",
        "description_it": "sono permessi fuochi all'aperto, ma con la dovuta prudenza",
        "description_en": "Fire possible, due caution to be exercised in all cases",
        "valid_from": "2026-08-21T12:00:00.000+02:00"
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
                2615000,
                1085000
              ],
              [
                2640000,
                1085000
              ],
              [
                2640000,
                1110000
              ],
              [
                2615000,
                1110000
              ],
              [
                2615000,
                1085000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2427,
        "canton": "VS",
        "level": 1,
        "name_de": "Nikolai (VS)",
        "name_fr": "Nikolai (VS)",
        "name_it": "Nikolai (VS)",
        "name_en": "Nikolai (VS)",
        "title_de": "Keine Massnahmen in Kraft",
        "title_fr": "Aucune mesure en vigueur",
        "title_it": "Nessuna misura in vigore",
        "title_en": "No measures in force",
        "short_title_de": "Keine Massnahmen",
        "short_title_fr": "Aucune mesure",
        "short_title_it": "Nessuna misura",
        "short_title_en": "No measures",
        "description_de": "Feuer möglich, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Il est possible de faire du feu, toujours avec la plus grande prudence",
        "description_it": "sono permessi fuochi all'aperto, ma con la dovuta prudenza",
        "description_en": "Fire possible, due caution to be exercised in all cases",
        "valid_from": "2026-11-13T14:00:00.000+01:00"
      }
    }
  ]
};

/** Same regions, with Sottoceneri under a conditional fire ban (texts copied from a live level-3 region). */
export const measuresWithBan = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "MultiPolygon",
        "coordinates": [
          [
            [
              [
                2690000,
                1105000
              ],
              [
                2730000,
                1105000
              ],
              [
                2730000,
                1125000
              ],
              [
                2690000,
                1125000
              ],
              [
                2690000,
                1105000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2101,
        "canton": "TI",
        "level": 1,
        "name_de": "Zentraltessin (TI)",
        "name_fr": "Tessin central (TI)",
        "name_it": "Ticino centrale (TI)",
        "name_en": "Central Ticino (TI)",
        "title_de": "Keine Massnahmen in Kraft",
        "title_fr": "Aucune mesure en vigueur",
        "title_it": "Nessuna misura in vigore",
        "title_en": "No measures in force",
        "short_title_de": "Keine Massnahmen",
        "short_title_fr": "Aucune mesure",
        "short_title_it": "Nessuna misura",
        "short_title_en": "No measures",
        "description_de": "Feuer möglich, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Il est possible de faire du feu, toujours avec la plus grande prudence",
        "description_it": "sono permessi fuochi all'aperto, ma con la dovuta prudenza",
        "description_en": "Fire possible, due caution to be exercised in all cases",
        "valid_from": "2026-08-21T12:00:00.000+02:00"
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
                2690000,
                1075000
              ],
              [
                2735000,
                1075000
              ],
              [
                2735000,
                1104999
              ],
              [
                2690000,
                1104999
              ],
              [
                2690000,
                1075000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2102,
        "canton": "TI",
        "level": 3,
        "name_de": "Sottoceneri (TI)",
        "name_fr": "Sottoceneri (TI)",
        "name_it": "Sottoceneri (TI)",
        "name_en": "Sottoceneri (TI)",
        "title_de": "Bedingtes Feuerverbot im Wald und in Waldesnähe/im Freien",
        "title_fr": "Interdiction partielle de faire du feu en forêt ou à proximité / en plein air",
        "title_it": "Divieto parziale di accendere fuochi nel bosco e nelle sue vicinanze / all'aperto",
        "title_en": "Conditional ban on fires in the forest and in the proximity of the forest / in the open",
        "short_title_de": "Bedingtes Feuerverbot",
        "short_title_fr": "Interdiction partielle",
        "short_title_it": "Divieto parziale",
        "short_title_en": "Conditional ban on fires",
        "description_de": "Feuer nur auf festeingerichteten Feuerstellen toleriert, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Les feux ne sont tolérés que sur des places à feu fixes aménagées, toujours avec la plus grande prudence",
        "description_it": "sono tollerati fuochi accesi su focolari fissi, ma con la dovuta prudenza",
        "description_en": "Fires only allowed in permanent campfire sites, due caution to be exercised in all cases",
        "valid_from": "2026-08-21T12:00:00.000+02:00"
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
                2615000,
                1085000
              ],
              [
                2640000,
                1085000
              ],
              [
                2640000,
                1110000
              ],
              [
                2615000,
                1110000
              ],
              [
                2615000,
                1085000
              ]
            ]
          ]
        ]
      },
      "properties": {
        "region_id": 2427,
        "canton": "VS",
        "level": 1,
        "name_de": "Nikolai (VS)",
        "name_fr": "Nikolai (VS)",
        "name_it": "Nikolai (VS)",
        "name_en": "Nikolai (VS)",
        "title_de": "Keine Massnahmen in Kraft",
        "title_fr": "Aucune mesure en vigueur",
        "title_it": "Nessuna misura in vigore",
        "title_en": "No measures in force",
        "short_title_de": "Keine Massnahmen",
        "short_title_fr": "Aucune mesure",
        "short_title_it": "Nessuna misura",
        "short_title_en": "No measures",
        "description_de": "Feuer möglich, jeweils mit der angebrachten Vorsicht",
        "description_fr": "Il est possible de faire du feu, toujours avec la plus grande prudence",
        "description_it": "sono permessi fuochi all'aperto, ma con la dovuta prudenza",
        "description_en": "Fire possible, due caution to be exercised in all cases",
        "valid_from": "2026-11-13T14:00:00.000+01:00"
      }
    }
  ]
};

/** SearchServer answer for "Locarno" with sr=2056 (trimmed). */
export const searchLocarno = {
  "results": [
    {
      "attrs": {
        "detail": "locarno ti",
        "label": "<b>Locarno (TI)</b>",
        "origin": "gg25",
        "x": 1113566.625,
        "y": 2711536.0
      },
      "id": 1555,
      "weight": 100
    }
  ]
};

/** SearchServer fuzzy answer for nonsense text (trimmed). */
export const searchFuzzy = {
  "fuzzy": "true",
  "results": [
    {
      "attrs": {
        "detail": "geissgasse zweisimmen",
        "label": "<b>Geissgasse</b> (BE) - Zweisimmen",
        "origin": "gazetteer",
        "x": 1158749.75,
        "y": 2595672.5
      },
      "id": 8470
    }
  ]
};

export const searchEmpty = { results: [] };
