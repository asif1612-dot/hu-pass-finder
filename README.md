# Which pass? Hungary location-based transport pass finder
OpenLayers web map. Pick a passenger category, search a place (and optionally a destination) or click the map; the counties involved are highlighted and valid passes are ranked by price.

**Why it is unique:** the answer depends on both *where* and *who*. Example: a 945 Ft discounted Pest county pass also works on BKK, undercutting the 3,450 Ft Budapest student pass.

No MapServer: 20 static polygons need no map server.

## Data sources (checked 27 Dec 2026)
| Data | Source | Type |
|---|---|---|
| Budapest pass prices | https://bkk.hu/en/tickets-and-passes/prices/ | official |
| Hungary pass coverage, 100E exclusion | https://bkk.hu/en/tickets-and-passes/prices/hungary-pass-full-price/ | official |
| Seat reservations, pass FAQ | https://www.mavcsoport.hu/en/mav-szemelyszallitas/domestic-travels/faq-domestic-travel | official |
| County/Hungary pass terms | https://doktar.mavcsoport.hu/print/pdf/node/614 | official (2025 extract) |
| 2027 prices 9,450 / 18,900 / 945 / 1,890 | https://officina.hu/belfoeld/477-orszagberlet-megyeberlet | secondary |
| Day tickets, foreign student ID rule | https://www.ujtarifa.hu/en | secondary |
| Base map, geocoding | OpenStreetMap, Nominatim (ODbL) | open |
| County boundaries | @amcharts/amcharts4-geodata (https://www.amcharts.com, linkware licence) | third party |

## Limits
Straight-line county detection, not real routing. Town-network acceptance and annual passes are not modelled.

## Run and publish
Local: `python -m http.server`, open http://localhost:8000 (opening the file directly will not load the counties).
GitHub Pages: create a public repo, upload all files to its root, then Settings > Pages > Deploy from a branch > main, /(root). Submit `https://<username>.github.io/<repo>/`.
