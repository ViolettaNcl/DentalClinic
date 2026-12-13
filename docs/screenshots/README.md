# Screenshot provenance

The original screenshots and the earlier animated SVGs remain historical archives. They are no longer displayed as the current product. The English/Russian README and case study display current browser captures from docs/showcase/; earlier SVGs and screenshots are retained only as historical archives.

## Refresh the active showcase

[Portfolio showcase capture](https://github.com/ViolettaNcl/DentalClinic/actions/workflows/portfolio-showcase.yml) runs manually, or when this workflow file is updated on main. It opens the public site in Chromium with English desktop and mobile contexts, checks live HTML and selected static files against the checked-out source, captures seven public routes plus the Studio module gallery, and attempts the five Studio workspaces and the segmentation experiment. The script makes the normal essential-only privacy choice and waits for visible images and the privacy stylesheet before capture. It saves the actual screenshots, animated SVG and a provenance manifest in docs/showcase/. It does not authenticate, mock APIs or fabricate screens.

```sh
npm install
npx playwright install chromium
node scripts/capture-showcase.mjs
```

Source parity is not proof of the complete backend revision. If required pages or static sources differ, the current capture is not published. Optional workspace failures are recorded in the manifest. The workflow uploads artifacts and publishes the scoped documentation commit only if main has not moved; there is no force push. Inspect captures for visual quality. Authenticated screenshots require a separate synthetic account and are not captured by this public workflow.

Current [case study](../CASE_STUDY.md) · [documentation design](../DOCUMENTATION_STYLE.md).
