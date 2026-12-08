# saikirangoudvennachad.github.io

Static portfolio served by GitHub Pages from `main`. No runtime dependencies.

## Editing

- Content lives in `index.html`; behaviour in `assets/site.js`.
- Styles are Tailwind, compiled ahead of time. After changing classes, rebuild and commit the output:

  ```bash
  npm install
  npm run build:css   # writes assets/site.css
  ```

- `resume.pdf` is the page's own print output. After editing the resume section, open the site,
  press Cmd/Ctrl+P and "Save as PDF" over `resume.pdf` (Letter, default margins, one page).
- The page sets a strict Content-Security-Policy: no inline scripts or `style=""` attributes.
  Put new behaviour in `assets/site.js` and new styles in `src/input.css`.

Project figures (vertex counts, IoU, latency, the mask and detection images) come from each
linked repository's own sample run; update them here if the repos change.
