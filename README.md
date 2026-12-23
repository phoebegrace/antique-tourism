# Antique: where the mountains meet the sea

A concept tourism site for the province of Antique, Philippines, by Lunatik Marketing. It is not the official tourism website.

- `docs/` is the website (GitHub Pages serves it). To run it locally: `python3 -m http.server -d docs`.
- `research/antique.json` holds the sourced facts: all 18 towns, history, Kinaray-a phrases, sights, routes, festivals and recent news, with a list of what could not be confirmed.
- `build/make_content.py` turns the research and the blog posts into `docs/content.js`.
- `build/make_map.py` turns the town boundaries into `docs/map-data.js`. Boundaries: PSA and NAMRIA via philippines-json-maps (MIT).
- `build/harvest_photos.py` collects candidate photographs from Wikipedia articles about Antique and makes contact sheets to look through. `build/photo_choices.json` lists the ones chosen and where each is used. `build/make_photos.py` reads each one's author and licence, resizes it into `docs/img/`, and writes `docs/photos.js` and `docs/img/CREDITS.md`.

## Photographs

Every photograph is from Wikimedia Commons, used under the licence shown beside it, and credited on the picture, under "Sources and credits" in the footer and in `docs/img/CREDITS.md`. Each was checked by eye against the place it is labelled as. A place without a photo that really shows it has none.

Motion uses GSAP and ScrollTrigger, kept in `docs/vendor/`.

## Live preview

Once GitHub Pages is turned on for this repository (Settings, Pages, deploy from the `main` branch and the `/docs` folder), the site is served at https://phoebegrace.github.io/antique-tourism/
