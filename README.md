# Antique: where the mountains meet the sea

A concept tourism site for the province of Antique, Philippines, by Lunatik Marketing. It is not the official tourism website.

- `docs/` is the website (GitHub Pages serves it). To run it locally: `python3 -m http.server -d docs`.
- `research/antique.json` holds the sourced facts: all 18 towns, history, Kinaray-a phrases, sights, routes, festivals and recent news, with a list of what could not be confirmed.
- `build/make_content.py` turns the research and the blog posts into `docs/content.js`.
- `build/make_map.py` turns the town boundaries into `docs/map-data.js`. Boundaries: PSA and NAMRIA via philippines-json-maps (MIT).

Motion uses GSAP and ScrollTrigger, kept in `docs/vendor/`.
