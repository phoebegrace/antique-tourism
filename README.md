# Antique: where the mountains meet the sea

A concept tourism site for the province of Antique, Philippines, by Lunatik Marketing. It is not the official tourism website.

- `docs/` is the website (GitHub Pages serves it). To run it locally: `python3 -m http.server -d docs`.
- `research/antique.json` holds the sourced facts: all 18 towns, history, Kinaray-a phrases, sights, routes, festivals and recent news, with a list of what could not be confirmed.
- `build/make_content.py` turns the research and the blog posts into `docs/content.js`.
- `build/make_map.py` turns the town boundaries into `docs/map-data.js`. Boundaries: PSA and NAMRIA via philippines-json-maps (MIT).
- `research/towns/<town>.json` holds, for each of the 18 towns, the mayor and vice mayor elected in May 2025, the town's history, and every barangay with its 2020 population and, where one was published, its history. Every entry carries its source. Published histories were found for 159 of the 590 barangays; the rest show name and population only.
- `build/make_barangays.py` turns those files and the barangay boundaries in `build/barangays/` (PSA and NAMRIA via philippines-json-maps, MIT) into one small file per town, `docs/brgy/<town>.js`, loaded only when that town is opened on the map. It prints every barangay whose name is spelled differently in the two sources and fails to hide none: all 590 pair up. `build/projection.py` is the one projection both map scripts share.
- `build/harvest_photos.py` collects candidate photographs from Wikipedia articles about Antique and makes contact sheets to look through. `build/photo_choices.json` lists the ones chosen and where each is used. `build/make_photos.py` reads each one's author and licence, resizes it into `docs/img/`, and writes `docs/photos.js` and `docs/img/CREDITS.md`.

## Places I have been

Every town (in its panel), every See and do place (on its card) and every barangay (in its list row and under the zoomed map) has an "I have been here" toggle. Each marked place gets a cobalt pin on the map, drawn in `docs/app.js`: towns and sights on the province view, barangays on the zoomed town view, and a town with marked barangays shows a dark pin for "been to part". The research has no surveyed position for the sights, so a sight's pin stands beside its town's pin and the list says so. The tally under the map opens the list, where each place can be shown on the map or removed, and "Clear all" asks inside the page. Marks are saved in `localStorage` under `antique-been`, apart from the trip (`antique-trip`), and last for the visit when storage is closed.

## Weaving

The bands, frames and card edges are patadyong checks drawn in CSS (`docs/style.css`, under "patadyong check"): one set of hard-edged stripes laid twice, upright and across. The patadyong is Antique's own tube skirt, worn like a malong. The weaving section uses only facts from `research/antique.json`.

## Photographs

Every photograph is from Wikimedia Commons, used under the licence shown beside it, and credited on the picture, under "Sources and credits" in the footer and in `docs/img/CREDITS.md`. Each was checked by eye against the place it is labelled as. A place without a photo that really shows it has none.

Motion uses GSAP and ScrollTrigger, kept in `docs/vendor/`.

## Live preview

Once GitHub Pages is turned on for this repository (Settings, Pages, deploy from the `main` branch and the `/docs` folder), the site is served at https://phoebegrace.github.io/antique-tourism/
