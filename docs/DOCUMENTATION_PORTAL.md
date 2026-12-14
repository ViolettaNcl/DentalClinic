# Documentation portal

[Documentation hub](README.md) · [Architecture atlas](ARCHITECTURE_ATLAS.md) · [Cookbook](cookbook/README.md)

Material for MkDocs provides searchable English/Russian content, grouped navigation, code-copy controls, Mermaid diagrams and light/dark palettes. The portal uses curated Markdown sources, not a second hand-maintained manual. It does not modify the live clinic or access its database.

## Preview locally

Run from the repository root with Python 3.12, Node.js 22 and Git:

```bash
python -m venv .venv-docs
source .venv-docs/bin/activate
python -m pip install -r portal/requirements.txt
npm ci --prefix portal --ignore-scripts
python scripts/prepare-docs-portal.py
mkdocs serve -f .portal-mkdocs.yml
```

On Windows PowerShell, activate with `.venv-docs\Scripts\Activate.ps1`. Open http://127.0.0.1:8000. Re-run the prepare script after editing a canonical source. The build copies only selected public documents, styles and referenced images; links to unselected source and code target the Git revision. No appsettings, database or credentials are copied.

## Build and publish

```bash
python scripts/prepare-docs-portal.py
mkdocs build --strict -f .portal-mkdocs.yml
```

The [Documentation portal workflow](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/docs-portal.yml) builds on documentation pushes and pull requests and uploads a static site artifact. Public deployment is a separate manual workflow invocation with `publish=true` on main. Before enabling publication, a maintainer must select **Settings → Pages → Build and deployment → Source: GitHub Actions**. The intended project Pages URL is https://violettancl.github.io/DentalClinic/; do not treat it as live until deployment succeeds. Render is unaffected.

## Confirm actual publication

Every build contains a small, deterministic `revision.json` with schema version and exact Git checkout SHA. The build job validates it against the Actions SHA and fetches it over the local preview. After the optional Pages deployment, the separate **Verify published handbook revision** job checks the public marker, home page and search index at the canonical Pages URL. A successful local build or uploaded artifact is not a public deployment. A stale public marker fails the publication check.

To publish, first confirm the repository Pages source is GitHub Actions. Open [Documentation portal](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/docs-portal.yml), select Run workflow on main, and set publish=true. After the deploy and verification jobs both pass, record the run URL and SHA in the release evidence. No Render credentials or production database access are required. If the setting or environment approval is missing, keep the deployment gate open rather than publishing via an alternative path.

## Maintain the portal

Edit the canonical file in docs/, not the generated .portal-src/ or site-docs/. Add the page to [navigation](../portal/navigation.json) if it belongs in the searchable handbook. Review both languages, source links, mobile layout and diagram rendering. The portal does not replace the original README, Showcase or Case Study.

References: [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/), [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Browser acceptance

The workflow also checks the generated site in Chromium: home, search, all seven atlas diagrams, palette toggle, cookbook, Russian guide and mobile width. Portal screenshots are uploaded as a separate artifact.

## Local diagram runtime

Mermaid is pinned to 12.4.1 in the portal-only npm package. The staging script copies its browser distribution and license to the generated site. The custom fence renderer loads that same-origin module only on pages with diagrams, uses strict security mode and leaves the original code visible if rendering fails. No Mermaid CDN is required at runtime. Material may fetch the public repository and latest-release metadata from GitHub for its repository header; the browser check allowlists only these two external requests. Both light and dark palettes use a readable neutral diagram background. References: [Mermaid usage](https://mermaid.js.org/config/usage), [MkDocs extra JavaScript](https://www.mkdocs.org/user-guide/configuration/#extra_javascript). The direct and transitive dependencies are locked in `portal/package-lock.json`; the CI installation uses `npm ci` and integrity-checked registry packages. Browser acceptance waits for the search index to initialize and follows actual English desktop and Russian mobile search results.

## Search input compatibility

Material 9.8.2 [watches keyup rather than input](https://github.com/squidfunk/mkdocs-material/blob/9.8.2/src/templates/assets/javascripts/components/search/query/index.ts). The portal's small local bridge forwards non-composing input and composition completion to that existing pipeline. This preserves keyboard behavior (Material deduplicates unchanged values), while allowing pasted text and mobile input. The browser check deliberately uses input-only fill, waits for index readiness, and follows a real result. No test-only search implementation or forced click is used.
