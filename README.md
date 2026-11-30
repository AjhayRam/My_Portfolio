# Ajhay Ram S — portfolio

Live at **https://ajhayram.github.io/My_Portfolio/**

Plain HTML, CSS and a little JavaScript. No build step: push to `main` and GitHub Pages publishes it.

## Structure

```
index.html                         Home: the mess → how I think → proof → assembly → your mess
about.html                         Full story
work/failure-to-part-resolver.html Case study
work/context-workspace.html        Case study
404.html                           Not-found page
assets/css/site.css                All styles (colours and fonts are tokens at the top)
assets/js/site.js                  Shared: theme, "Show my thinking", menu, reveal, case-study trace
assets/js/home.js                  Home: noise field, "How I think" sequence, exploded path, contact box
assets/img/og-image.png            Link preview image for LinkedIn / X
```

## Updating

- **New case study:** copy `work/context-workspace.html`, change the text, then add a card to the `#work` section in `index.html`.
- **Colours / fonts:** edit the variables at the top of `assets/css/site.css`. Rule of the design: cold = unresolved, hot = resolved.
- **"Show my thinking" notes:** add `<aside class="think"><strong>Why …?</strong><span>…</span></aside>` anywhere.
- **New problem in "How I think":** copy one `.spec` block in `index.html`, give it a new `data-domain`, add a tab, and add a matching selector in `site.css` (search `data-domain="hc"`).
- **Open TODOs:** search the repo for `TODO(Ajhay)`.

## Preview locally

```
python -m http.server 8000
```

Then open http://localhost:8000.
