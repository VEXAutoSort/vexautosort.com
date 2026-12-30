# vexautosort.com

The VEXAutoSort landing page. One screen: logo, team, simulation link, mentors.
Plain HTML and CSS, no build step and no dependencies apart from Google Fonts.

| File | What it is |
|------|------------|
| `index.html` | The page |
| `styles.css` | All styling |
| `logo.png` | Logo, also the favicon |
| `shawn.jpg`, `jeff.jpg` | Mentor photos |
| `avatar-blank.svg` | Fallback if a photo fails to load |
| `CNAME` | Custom domain for GitHub Pages |
| `.nojekyll` | Tells Pages to serve the files as-is |

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Edit, save, refresh.

## Deploy

GitHub Pages serves `main` from the repo root, and `CNAME` points it at
vexautosort.com. Pushing to `main` is the whole deploy. If the CSS looks stale
after a change, bump the `?v=` on the stylesheet link in `index.html`.
