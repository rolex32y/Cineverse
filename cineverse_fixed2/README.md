
# CineVerse — Fixed Build

**What changed (to fix your issue):**
- **Preloader disabled by default** so the page never looks blank even if JS fails.
- **Cache-busting** on CSS/JS (`?v=4`) to avoid old cached files.
- Verified **relative paths** from `/html` to `/css` and `/js` are correct (`../css/styles.css`, `../js/*.js`).

## Run
Unzip, then open: `CineVerse_fixed/html/index.html` in your browser.
For best results, run a tiny static server (optional):
```
cd CineVerse_fixed/html
python -m http.server 8000
```
