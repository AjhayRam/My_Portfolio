# Ajhay Ram S — portfolio

Live at **https://ajhayram.github.io/My_Portfolio/**

Plain HTML, CSS and a little JavaScript. No build step: push to `main` and GitHub Pages publishes it.

## Structure

```
index.html                         Home: hero, work, how I build, path, projects, toolkit, contact
about.html                         Full story
work/failure-to-part-resolver.html Case study
work/context-workspace.html        Case study
404.html                           Not-found page
assets/css/site.css                All styles (colours and fonts are tokens at the top)
assets/js/site.js                  Theme toggle, mobile menu, reveal, copy email
assets/img/og-image.png            Link preview image for LinkedIn / X
```

## Updating

- **New case study:** copy `work/context-workspace.html`, change the text, then add a card to the `#work` section in `index.html`.
- **Colours / fonts:** edit the variables at the top of `assets/css/site.css`.
- **Open TODOs:** search the repo for `TODO(Ajhay)`.

## Preview locally

```
python -m http.server 8000
```

Then open http://localhost:8000.
