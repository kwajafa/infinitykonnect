# InfinityKonnect website

The company website for InfinityKonnect, Sokoto State, Nigeria. Plain HTML, CSS and JavaScript with no build step.

- `index.html`: all page content
- `css/site.css`: styles; brand colours are at the top
- `js/site.js`: dot-screen pictures, invoice demo, idea picker, phone menu and contact form
- `assets/brand`: logo files
- `assets/fonts`: Red Hat Display and Red Hat Text, self-hosted under the SIL Open Font License. `naira.woff2` holds only the ₦ sign, which those fonts lack

## Preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

The site is live at https://infinitykonnect.ng through GitHub Pages, deployed from the `main` branch root.
Keep the `CNAME` file: it connects the domain. Every push to `main` goes live within a few minutes.

## Logo

| File | Use |
| --- | --- |
| `logo.svg`, `logo.png` | White or light backgrounds |
| `logo-white.svg` | Dark backgrounds |
| `logo-mono.svg` | One-colour printing and stamps |
| `mark.svg`, `mark-white.svg` | Symbol without the name |
| `icon.svg`, `icon-1024.png` | App icon and social profile picture |

Colours: ink `#101312`, lime `#c8f542`, green `#4c9900` (use in place of lime on white), mist `#eef2e6`.

When you change a logo, style or script file, raise the `?v=` number after its name in `index.html` so visitors get the new one.

## Contact form

The form opens a ready-written message in the visitor's email app. It does not send anything by itself.
