# Yesbol Zholdasbay — portfolio

Personal portfolio site of a System Administrator / DevOps Engineer.
Built with [Astro](https://astro.build), published on GitHub Pages:
**https://xodnd99.github.io/MY-FLO/** (Russian) and **https://xodnd99.github.io/MY-FLO/en/** (English).

## Commands

Requires Node.js 22.12 or newer.

| Command               | What it does                                             |
| :-------------------- | :------------------------------------------------------- |
| `npm install`         | Install dependencies                                     |
| `npm run dev`         | Dev server at `http://localhost:4321/MY-FLO/`            |
| `npm run build`       | Build the site into `dist/`                              |
| `npm run preview`     | Serve the built `dist/` locally                          |
| `npm run check`       | Type-check the code and templates                        |
| `npm run check:links` | Check `dist/` for broken internal links (after a build)  |
| `npm run og`          | Regenerate `public/og-image.png`, the link preview image |

## Project structure

```text
src/
├── i18n/            texts: ru.ts (main) and en.ts — edit content here
├── data/site.ts     contacts, links, form endpoint, CV path
├── components/      one component per page section; Portfolio.astro assembles the page
├── layouts/         <head>: SEO, Open Graph, structured data
├── pages/           index.astro (/), en/index.astro (/en/), sitemap.xml, robots.txt
├── scripts/         client code: main.ts (form, modal, menu, scroll reveal),
│                    terminal.ts (interactive terminal), effects.ts (cursor light, counters, tilt…)
├── styles/          global.css
└── assets/images/   photos and logos, optimized at build time
public/              files served as is: CV, favicon, og-image.png
scripts/             helper scripts (link check, preview image)
```

### Common edits

- **Change a text, a job or a project:** edit `src/i18n/ru.ts` and the same place in `src/i18n/en.ts`.
  The English dictionary is type-checked against the Russian one, so a missing key fails `npm run check`.
- **Replace the CV:** put the new file at `public/cv/Yesbol-Zholdasbay-CV.pdf`.
- **Change the key technologies** (stack tiles, running line, terminal `stack`): `coreStack` in `src/data/site.ts`.
- **Replace the photo:** replace `src/assets/images/profile.jpg`, then run `npm run og`.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: type-check, build, link check, and publish to GitHub Pages.
Dependabot (`.github/dependabot.yml`) opens pull requests for dependency updates.
