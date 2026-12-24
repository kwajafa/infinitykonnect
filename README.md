# Infinitykonnect website

The company website for Infinitykonnect, Sokoto State, Nigeria. Plain HTML, CSS and JavaScript with no build step.

- `index.html`: all page content
- `css/site.css`: styles; brand colours are at the top
- `js/site.js`: hero animation, phone menu and contact form
- `assets/brand`: logo files
- `assets/fonts`: Sora and Onest, self-hosted under the SIL Open Font License

## Preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

The site is set up for GitHub Pages at https://kwajafa.github.io/infinitykonnect/, deployed from the `main` branch root (Settings, Pages).
If you move to your own domain, update `og:url` and `og:image` in `index.html` to match.

## Logo

| File | Use |
| --- | --- |
| `logo.svg`, `logo.png` | White or light backgrounds |
| `logo-white.svg` | Blue or dark backgrounds |
| `logo-mono.svg` | One-colour printing and stamps |
| `mark.svg`, `mark-white.svg` | Symbol without the name |
| `icon.svg`, `icon-1024.png` | App icon and social profile picture |

Colours: blue `#1c2fe0`, orange `#ff6033`, ink `#0a0e33`, pale `#e3e6ff`.

## Contact form

The form opens a ready-written message in the visitor's email app. It does not send anything by itself.
