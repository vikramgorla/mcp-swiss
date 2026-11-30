// Trimmed copies of the real BFS federal vote exports (daten_stand 2026-11-29).
// The header keeps its UTF-8 BOM, as upstream sends it.

// National results: two votes from 2026-11-29 (provisional), the 2020 fighter jets vote, the first vote (1848, cantons only) and vote 3050 (1979).
export const mockNationalCsv = [
  "\uFEFF\"vorlage_id\",\"vorlage_titel_de\",\"vorlage_titel_fr\",\"vorlage_titel_it\",\"vorlage_titel_rm\",\"vorlage_titel_en\",\"urnengang_id\",\"urnengang_datum\",\"stimmberechtigte\",\"stimmzettel_eingelegt\",\"stimmbeteiligung\",\"stimmzettel_leer\",\"stimmzettel_ungueltig\",\"stimmen_gueltig\",\"stimmen_ja\",\"stimmen_nein\",\"ja_prozent\",\"stimmen_ohne_antwort\",\"staende_ja_ganz\",\"staende_ja_halb\",\"staende_nein_ganz\",\"staende_nein_halb\",\"staende_total_ganz\",\"staende_total_halb\",\"staende_ja\",\"staende_total\",\"staende_nein\",\"staendemehr\",\"vorlage_angenommen\",\"provisorisch\",\"daten_stand\"",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",5684264,2730274,\"48.03214629\",69017,9319,2651938,1439715,1212223,\"54.289165131\",0,16,5,4,1,20,6,\"18.5\",23,\"4.5\",,1,1,2026-11-29 16:14:21.744248",
  "6920,\"Volksinitiative «Ja zu fairen Bundessteuern auch für Ehepaare – Diskriminierung der Ehe endlich abschaffen!»\",\"Initiative populaire « Oui à des impôts fédéraux équitables pour les couples mariés – Pour enfin en finir avec la discrimination du mariage ! »\",\"Iniziativa popolare «Sì a imposte federali eque anche per i coniugi – Basta con la discriminazione del matrimonio!»\",\"Iniziativa dal pievel «Gea a taglias federalas gistas er per ils pèrs maridads – Per finalmain metter ina fin a la discriminaziun da la lètg!»\",\"Popular initiative ‘Yes to fair federal taxes for married couples, finally ending discrimination against marriage!’\",333,\"2026-11-29\",5684264,2734071,\"48.098944736\",62734,9381,2661956,1094537,1567419,\"41.117772044\",0,2,1,18,5,20,6,\"2.5\",23,\"20.5\",0,0,1,2026-11-29 16:14:21.744248",
  "6350,\"Bundesbeschluss über die Beschaffung neuer Kampfflugzeuge\",\"Arrêté fédéral relatif à l’acquisition de nouveaux avions de combat\",\"Decreto federale concernente l’acquisto di nuovi aerei da combattimento\",\"Conclus federal davart la cumpra da novs aviuns da cumbat\",\"Federal Decree on the Procurement of New Fighter Aircraft\",313,\"2020-09-27\",5493036,3264252,\"59.425279572171\",49317,11772,3203163,1605839,1597324,\"50.1329154963391\",,14,4,6,2,20,6,\"16\",23,\"7\",,1,0,2026-11-29 16:14:21.744248",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",3947890,1574500,\"39.8820635833319\",31048,4584,1556684,252531,1304153,\"16.2223675453721\",,0,0,20,6,20,6,\"0\",23,\"23\",0,0,0,2026-11-29 16:14:21.744248",
  "10,\"Totalrevision vom 12. September 1848\",\"Revision totale du 12 septembre 1848\",\"Revisione totale del 12 settembre 1848\",\"\",\"Total revision of 12th September 1848\",1,\"1848-06-06\",,,,,,,,,,,14,3,5,3,19,6,\"15.5\",22,\"6.5\",1,1,0,2026-11-29 16:14:21.744248",
  "",
].join("\n");

// Per-canton rows: all of vote 6930, and vote 3050, where BFS lists one canton twice.
export const mockCantonCsv = [
  "\uFEFF\"vorlage_id\",\"vorlage_titel_de\",\"vorlage_titel_fr\",\"vorlage_titel_it\",\"vorlage_titel_rm\",\"vorlage_titel_en\",\"urnengang_id\",\"urnengang_datum\",\"kanton_nummer\",\"kanton_bezeichnung\",\"stimmberechtigte\",\"stimmzettel_eingelegt\",\"stimmbeteiligung\",\"stimmzettel_leer\",\"stimmzettel_ungueltig\",\"stimmen_gueltig\",\"stimmen_ja\",\"stimmen_nein\",\"ja_prozent\",\"stimmen_ohne_antwort\",\"standes_stimme\",\"standes_staerke\",\"provisorisch\",\"daten_stand\"",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",1,\"Zürich\",984242,473431,48.101076768,10287,92,463052,250464,212588,54.089821446,0,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",2,\"Bern / Berne\",749265,373454,49.842712525,9784,497,363173,187060,176113,51.507132964,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",3,\"Luzern\",290523,147643,50.819728558,3589,932,143122,83970,59152,58.670225402,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",4,\"Uri\",27364,13389,48.92925011,280,61,13048,7792,5256,59.717964439,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",5,\"Schwyz\",110015,60151,54.675271554,843,22,59286,37331,21955,62.967648349,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",6,\"Obwalden\",27995,15140,54.081085908,391,212,14537,9337,5200,64.229208227,,1,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",7,\"Nidwalden\",32292,17443,54.016474669,325,123,16995,11302,5693,66.501912327,,1,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",8,\"Glarus\",26906,11811,43.897271984,212,13,11586,6953,4633,60.012083549,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",9,\"Zug\",80580,43222,53.638620005,614,248,42360,27050,15310,63.857412653,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",10,\"Fribourg / Freiburg\",221817,102538,46.226393829,2872,381,99285,52008,47277,52.382535126,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",11,\"Solothurn\",184798,89975,48.688297492,1848,56,88071,49199,38872,55.862883355,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",12,\"Basel-Stadt\",115303,57272,49.670867193,1450,44,55778,23222,32556,41.632901861,,0,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",13,\"Basel-Landschaft\",193807,94053,48.529206891,2346,1485,90222,48003,42219,53.205426614,,1,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",14,\"Schaffhausen\",55171,37669,68.276812093,2954,15,34700,18567,16133,53.507204611,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",15,\"Appenzell Ausserrhoden\",39643,20663,52.122695053,294,181,20188,11919,8269,59.040023777,,1,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",16,\"Appenzell Innerrhoden\",12494,6009,48.095085641,116,81,5812,3681,2131,63.334480385,,1,0.5,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",17,\"St. Gallen\",335603,158984,47.372639696,3033,24,155927,94198,61729,60.411602865,0,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",18,\"Graubünden / Grigioni / Grischun\",143973,67822,47.107443757,1375,811,65636,37330,28306,56.874276312,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",19,\"Aargau\",452354,213246,47.141398109,4345,74,208827,121557,87270,58.209426942,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",20,\"Thurgau\",183857,91482,49.757148218,1953,1502,88027,53223,34804,60.462130937,0,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",21,\"Ticino\",227261,103748,45.651475616,2616,513,100619,48051,52568,47.75539411,,0,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",22,\"Vaud\",488707,223208,45.673174315,7972,200,215036,108442,106594,50.429695493,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",23,\"Valais / Wallis\",237406,113422,47.775540635,2450,1524,109448,62312,47136,56.932972736,,1,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",24,\"Neuchâtel\",115648,48397,41.848540398,1328,48,47021,22733,24288,48.346483486,,0,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",25,\"Genève\",287672,120605,41.924483439,5162,87,115356,52310,63046,45.346579285,,0,1,1,2026-11-29 16:14:24.168896",
  "6930,\"Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)\",\"Modification de la loi fédérale sur le matériel de guerre (LFMG)\",\"Modifica della legge federale sul materiale bellico (LMB)\",\"Lescha federala davart il material da guerra (LMG)\",\"Amendment to the War Materiel Act\",333,\"2026-11-29\",26,\"Jura\",59568,25497,42.803182917,578,93,24826,11701,13125,47.132038991,,0,1,1,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",1,\"Zürich\",701539,300691,42.861622803579,7012,108,297131,46445,250686,15.631152589262,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",3,\"Luzern\",185920,78829,42.3994191049914,1078,104,78238,9969,68269,12.7418901301158,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",21,\"Ticino\",153235,73517,47.9766371912422,1940,300,72397,13205,59192,18.2397060651684,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",20,\"Thurgau\",107973,46618,43.1756087169941,1160,36,46020,4803,41217,10.4367666232073,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",22,\"Vaud\",313570,114966,36.6635838887649,1758,192,113991,28201,85790,24.7396724302796,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",22,\"Vaud\",313516,114966,36.6698988249404,879,96,113991,28201,85790,24.7396724302796,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",2,\"Bern / Berne\",609128,201964,33.1562495895772,2878,384,200333,27327,173006,13.6407880878338,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",18,\"Graubünden / Grigioni / Grischun\",103690,41381,39.9083807503134,892,60,40905,3596,37309,8.79110133235546,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",8,\"Glarus\",22741,9534,41.9242777362473,80,14,9487,672,8815,7.08337725308317,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",7,\"Nidwalden\",19103,8159,42.7105690205727,106,36,8088,794,7294,9.81701285855588,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",15,\"Appenzell Ausserrhoden\",30461,12072,39.6310035783461,178,22,11972,1257,10715,10.4994988306047,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",6,\"Obwalden\",16395,6240,38.060384263495,46,52,6191,535,5656,8.64157648198998,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",14,\"Schaffhausen\",43399,30783,70.9302057651098,2806,34,29363,4453,24910,15.1653441405851,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",4,\"Uri\",21801,10348,47.4657125819917,252,132,10156,1029,9127,10.1319417093344,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",11,\"Solothurn\",139820,52778,37.7471034186812,718,1308,51765,6904,44861,13.3371969477446,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",16,\"Appenzell Innerrhoden\",8388,3479,41.4759179780639,64,6,3444,244,3200,7.08478513356562,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",23,\"Valais / Wallis\",138660,63857,46.052935237271,816,420,63239,8193,55046,12.9556128338525,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",10,\"Fribourg / Freiburg\",117231,45397,38.7243988364852,644,98,45026,10902,34124,24.2126771198863,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",5,\"Schwyz\",59882,22885,38.2168264253031,204,6,22780,2522,20258,11.0711150131694,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",24,\"Neuchâtel\",97381,49045,50.3640340518171,2142,114,47917,14635,33282,30.5423962268089,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",26,\"Jura\",41246,13508,32.7498424089609,324,52,13320,5903,7417,44.3168168168168,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",25,\"Genève\",184011,82822,45.0092657504171,1670,288,81843,19743,62100,24.1230160184744,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",17,\"St. Gallen\",235352,84217,35.7834222781196,660,492,83641,8426,75215,10.0740067670162,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",12,\"Basel-Stadt\",139506,50980,36.5432311155076,620,34,50653,9528,41125,18.8103369987957,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",13,\"Basel-Landschaft\",137622,53420,38.8164682972199,1188,222,52715,9481,43234,17.9853931518543,,0,0.5,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",9,\"Zug\",45252,22038,48.7006099177937,250,20,21903,2693,19210,12.2951193900379,,0,1,0,2026-11-29 16:14:24.168896",
  "3050,\"Volksinitiative «Mitenand-Initiative für eine neue Ausländerpolitik»\",\"Initiative populaire «être solidaires en faveur d'une nouvelle politique à l'égard des étrangers»\",\"Iniziativa popolare 'essere solidali per una nuova politica degli stranieri'\",\"Iniziativa dal pievel «esser solidaric, per ina nova politica dals esters»\",\"Popular initiative 'New, friendlier policy towards foreign residents'\",196,\"1981-04-05\",19,\"Aargau\",274638,94972,34.5807936265193,1562,50,94166,11071,83095,11.7568973939639,,0,1,0,2026-11-29 16:14:24.168896",
  "",
].join("\n");

// Type and themes.
export const mockMetaCsv = [
  "\uFEFF\"vorlage_id\",\"typ_bfs_id\",\"typ_bfs_name_de\",\"typ_bfs_name_fr\",\"typ_bfs_name_it\",\"typ_bfs_name_en\",\"thema1_id\",\"thema1_level\",\"thema1_parent\",\"thema1_name_de\",\"thema1_name_fr\",\"thema1_name_it\",\"thema1_name_rm\",\"thema1_name_en\",\"thema2_id\",\"thema2_level\",\"thema2_parent\",\"thema2_name_de\",\"thema2_name_fr\",\"thema2_name_it\",\"thema2_name_rm\",\"thema2_name_en\",\"thema3_id\",\"thema3_level\",\"thema3_parent\",\"thema3_name_de\",\"thema3_name_fr\",\"thema3_name_it\",\"thema3_name_rm\",\"thema3_name_en\"",
  "6930,2,\"Fakultatives Referendum\",\"Référendum facultatif\",\"Referendum facoltativo\",\"Optional referendum\",260,2,200,\"Aussenwirtschaftspolitik\",\"Politique économique extérieure\",\"Politica economica esterna\",\"Politica d'economia da l'exteriur\",\"Foreign trade policy\",323,3,320,\"Rüstung\",\"Armement\",\"Armamento\",\"Armament\",\"Armament\",,,,,,,,",
  "3050,3,\"Volksinitiative\",\"Initiative populaire\",\"Iniziativa popolare\",\"Popular initiative\",1031,3,1030,\"Migrations- und Integrationspolitik\",\"Politique en matière de migration et d’intégration\",\"Politica migratoria e politica d’integrazione\",\"Politica da migraziun e d'integraziun\",\"Migration and integration policy\",424,3,420,\"Beschäftigungspolitik\",\"Politique de l’emploi\",\"Politica dell’occupazione\",\"Politica d'occupaziun\",\"Employment policy\",,,,,,,,",
  "",
].join("\n");

// VoteInfo: the opendata.swiss dataset listing, trimmed to three vote days (one old BFS DAM asset).
export const mockVoteInfoPackage = {
  "success": true,
  "result": {
    "name": "echtzeitdaten-am-abstimmungstag-zu-eidgenoessischen-abstimmungsvorlagen",
    "resources": [
      {
        "title": {
          "de": "Volksabstimmung vom 29.11.2026– Eidgenössische Vorlagen",
          "fr": "Votation populaire du 29.11.2026– objets fédéraux",
          "it": "Votazione popolare del 29.11.2026– oggetti federali",
          "en": "Popular vote on 29.11.2026– federal proposals"
        },
        "download_url": "https://ogd-static.voteinfo-app.ch/v1/ogd/sd-t-17-02-20261129-eidgAbstimmung.json",
        "format": "JSON"
      },
      {
        "title": {
          "de": "Volksabstimmung vom 27.09.2026– Eidgenössische Vorlagen",
          "fr": "Votation populaire du 27.09.2026– objets fédéraux",
          "it": "Votazione popolare del 27.09.2026– oggetti federali",
          "en": "Popular vote on 27.09.2026– federal proposals"
        },
        "download_url": "https://ogd-static.voteinfo-app.ch/v1/ogd/sd-t-17-02-20260927-eidgAbstimmung.json",
        "format": "JSON"
      },
      {
        "title": {
          "de": "Volksabstimmung vom 14.06.1981– Eidgenössische Vorlagen",
          "fr": "Votation populaire du 14.06.1981– objets fédéraux",
          "it": "Votazione popolare del 14.06.1981– oggetti federali",
          "en": "Popular vote on 14.06.1981– federal proposals"
        },
        "download_url": "https://dam-api.bfs.admin.ch/hub/api/dam/assets/7686199/master",
        "format": "JSON"
      }
    ]
  }
};

// VoteInfo vote-day file for 2026-11-29, trimmed to vote 6930, three cantons and four municipalities.
export const mockVoteDay = {
  "abstimmtag": "20261129",
  "timestamp": "2026-11-29T15:25:57",
  "schweiz": {
    "vorlagen": [
      {
        "vorlagenId": 6930,
        "reihenfolgeAnzeige": 6930,
        "vorlagenTitel": [
          {
            "langKey": "de",
            "text": "Änderung des Bundesgesetzes über das Kriegsmaterial (KMG)"
          },
          {
            "langKey": "fr",
            "text": "Modification de la loi fédérale sur le matériel de guerre (LFMG)"
          },
          {
            "langKey": "it",
            "text": "Modifica della legge federale sul materiale bellico (LMB)"
          },
          {
            "langKey": "rm",
            "text": "Lescha federala davart il material da guerra (LMG)"
          },
          {
            "langKey": "en",
            "text": "Amendment to the War Materiel Act"
          }
        ],
        "vorlageBeendet": true,
        "provisorisch": true,
        "vorlageAngenommen": true,
        "vorlagenArtId": 2,
        "hauptvorlagenId": null,
        "reserveInfoText": null,
        "doppeltesMehr": false,
        "staende": {
          "jaStaendeGanz": 16,
          "neinStaendeGanz": 4,
          "anzahlStaendeGanz": 20,
          "jaStaendeHalb": 5,
          "neinStaendeHalb": 1,
          "anzahlStaendeHalb": 6
        },
        "resultat": {
          "gebietAusgezaehlt": true,
          "jaStimmenInProzent": 54.289165131,
          "jaStimmenAbsolut": 1439715,
          "neinStimmenAbsolut": 1212223,
          "stimmbeteiligungInProzent": 48.03214629,
          "eingelegteStimmzettel": 2730274,
          "anzahlStimmberechtigte": 5684264,
          "gueltigeStimmen": 2651938
        },
        "kantone": [
          {
            "geoLevelnummer": "1",
            "geoLevelname": "Zürich",
            "resultat": {
              "vorlageBeendet": true,
              "gebietAusgezaehlt": true,
              "jaStimmenInProzent": 54.089821446,
              "jaStimmenAbsolut": 250464,
              "neinStimmenAbsolut": 212588,
              "stimmbeteiligungInProzent": 48.101076768,
              "eingelegteStimmzettel": 473431,
              "anzahlStimmberechtigte": 984242,
              "gueltigeStimmen": 463052
            },
            "gemeinden": [
              {
                "geoLevelnummer": "83",
                "geoLevelname": "Buchs (ZH)",
                "geoLevelParentnummer": "104",
                "resultat": {
                  "gebietAusgezaehlt": true,
                  "jaStimmenInProzent": 60.764099454,
                  "jaStimmenAbsolut": 1002,
                  "neinStimmenAbsolut": 647,
                  "stimmbeteiligungInProzent": 43.060860708,
                  "eingelegteStimmzettel": 1691,
                  "anzahlStimmberechtigte": 3927,
                  "gueltigeStimmen": 1649
                }
              },
              {
                "geoLevelnummer": "261",
                "geoLevelname": "Zürich",
                "geoLevelParentnummer": "112",
                "resultat": {
                  "gebietAusgezaehlt": true,
                  "jaStimmenInProzent": 41.42687761,
                  "jaStimmenAbsolut": 46819,
                  "neinStimmenAbsolut": 66197,
                  "stimmbeteiligungInProzent": 48.396235918,
                  "eingelegteStimmzettel": 115305,
                  "anzahlStimmberechtigte": 238252,
                  "gueltigeStimmen": 113016
                }
              }
            ]
          },
          {
            "geoLevelnummer": "17",
            "geoLevelname": "St. Gallen",
            "resultat": {
              "vorlageBeendet": true,
              "gebietAusgezaehlt": true,
              "jaStimmenInProzent": 60.411602865,
              "jaStimmenAbsolut": 94198,
              "neinStimmenAbsolut": 61729,
              "stimmbeteiligungInProzent": 47.372639696,
              "eingelegteStimmzettel": 158984,
              "anzahlStimmberechtigte": 335603,
              "gueltigeStimmen": 155927
            },
            "gemeinden": [
              {
                "geoLevelnummer": "3271",
                "geoLevelname": "Buchs (SG)",
                "geoLevelParentnummer": "1724",
                "resultat": {
                  "gebietAusgezaehlt": true,
                  "jaStimmenInProzent": 58.228755826,
                  "jaStimmenAbsolut": 1624,
                  "neinStimmenAbsolut": 1165,
                  "stimmbeteiligungInProzent": 44.474097331,
                  "eingelegteStimmzettel": 2833,
                  "anzahlStimmberechtigte": 6370,
                  "gueltigeStimmen": 2789
                }
              }
            ]
          },
          {
            "geoLevelnummer": "22",
            "geoLevelname": "Vaud",
            "resultat": {
              "vorlageBeendet": true,
              "gebietAusgezaehlt": true,
              "jaStimmenInProzent": 50.429695493,
              "jaStimmenAbsolut": 108442,
              "neinStimmenAbsolut": 106594,
              "stimmbeteiligungInProzent": 45.673174315,
              "eingelegteStimmzettel": 223208,
              "anzahlStimmberechtigte": 488707,
              "gueltigeStimmen": 215036
            },
            "gemeinden": [
              {
                "geoLevelnummer": "5401",
                "geoLevelname": "Aigle",
                "geoLevelParentnummer": "2221",
                "resultat": {
                  "gebietAusgezaehlt": true,
                  "jaStimmenInProzent": 54.016620499,
                  "jaStimmenAbsolut": 1170,
                  "neinStimmenAbsolut": 996,
                  "stimmbeteiligungInProzent": 41.873734585,
                  "eingelegteStimmzettel": 2275,
                  "anzahlStimmberechtigte": 5433,
                  "gueltigeStimmen": 2166
                }
              }
            ]
          }
        ]
      }
    ]
  }
};
