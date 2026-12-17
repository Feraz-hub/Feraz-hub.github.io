# Feranmi Adenaya

Computer Science student at Babcock University, web developer and Zentor co-founder. I build web interfaces and explore how software can solve everyday problems.

**[View my portfolio](https://feraz-hub.github.io/)** · **[Explore Zentor](https://zentor.ink/)** · **[Contact](https://feraz-hub.github.io/#contact)**

Open to a six-month **SIWES placement, January–June 2027**, preferably in Abuja or Lagos, in software development or IT.

## Start here

| Project | Focus | Explore |
| --- | --- | --- |
| **Zentor** | Collaborative attendance-management product | [Product website](https://zentor.ink/) · [My portfolio](https://feraz-hub.github.io/#work) |
| **Developer portfolio** | Project gallery, attendance planner and contrast checker | [Live site](https://feraz-hub.github.io/) · [Source](./index.html) |
| **Multi-step form** | Form navigation, subscription options and summary UI | [Repository](https://github.com/Feraz-hub/multi-step-form-main) |
| **Sneaker product page** | Product gallery and cart interactions | [Repository](https://github.com/Feraz-hub/e-commerce) |
| **Country Explorer** | External API data, search and filtering; early project | [Repository](https://github.com/Feraz-hub/Country-API) |
| **Bean Scene** | Coffee-shop landing-page study | [Repository](https://github.com/Feraz-hub/bean_scene) |

## Tools I work with

- **Web development:** JavaScript, React, Vue, HTML and CSS.
- **Backend and programming:** Node.js, PHP, Python and Java.
- **Creative work:** Blender and Roblox asset studies.

Earlier repositories include practice challenges and experiments. Each featured README explains its scope and current limitations.

---

# Portfolio development guide

A responsive, buildless portfolio featuring Zentor, Blender studies, all public Feraz-hub repositories, and two interactive experiments. Designed for GitHub Pages.

## Preview

With Node.js installed, run `node scripts/serve.cjs` and open [the portfolio preview](http://127.0.0.1:4174/). Set the PORT environment variable to use another port.

The preview reads the current working directory on every request. Reload the browser after edits. The artwork, character engine, quest map and repository snapshot are local. Weather and external demos require a connection.

Pip uses a fixed physics step in `trail.js`, path planning in `movement.js` and measured surfaces in `footing.js`. The autonomous scheduler lives in `mind.js`. Saved progress is stored locally under `pip.world.1`. For a visual walkthrough, open [How Pip works](./pip.html).

## Hosting

Publish the contents of this folder to a public repository named `Feraz-hub.github.io`. In Settings → Pages select “Deploy from a branch”, `main`, and `/ (root)`. The portfolio URL will be https://feraz-hub.github.io/ once GitHub finishes deploying.

## Update content

- Main content and contacts: `index.html`.
- Layout, colors and responsive styles: `style.css`.
- Repository summaries and interactive tools: `app.js`.
- Public repository snapshot: `repos.json`. Refresh with `node scripts/refresh-repos.mjs`.
- Assets and gallery captures: `assets/`.

The repository archive includes public repositories only. Forks and empty repositories are labeled. It does not expose private repository source or metadata. The snapshot was taken in October 2026.

## Evidence & attribution

Zentor is a collaborative project. Its public website lists Adenaya Samuel Oluwaferanmi as co-founder, and Adenubi Greatness Ayomide as founder. The portfolio identifies Feranmi’s contribution from his supplied development notes without attributing the entire platform solely to him.

Zentor lecturer, student and parent screenshots were taken from publicly published product images at https://zentor.ink/marketing/. Website captures were taken from the public site. These demonstrate the public presentation, rather than independently validating every advertised feature.

Blender pictures are user-supplied viewport captures, labeled as studies or work in development. Historical project inventories informed the biography but were not treated as verified completed projects. AI assistance was used to build this portfolio and its two new demos; their source is included here.

The attendance planner calculates the minimum additional classes needed to meet an end-of-term attendance percentage. It is an estimate, not institution policy. The contrast checker uses WCAG relative luminance and contrast formulas.

Contact information is available through the live portfolio's contact section.

No secrets, account credentials or private contact source files are included. Google Fonts is used for DM Sans and Manrope, with system font fallbacks.
