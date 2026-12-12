# Approved Dental Studio layout

> Historical implementation checkpoint. Where this record differs from the [current Studio guide](DENTAL_STUDIO.md) ([Русский](DENTAL_STUDIO.ru.md)), the current guide takes precedence. Artwork is now present, the overview uses image-led 3/2/1 cards with hidden full workspaces, and the active viewer uses local Three.js and layered GLBs. See [release evidence](FINAL_RELEASE.md) for verification status.


The layout follows the approved teal/gold hero and six white editorial cards. Real widgets are mounted in the cards; none are full-card screenshots. Desktop two-column grid, single-column responsive layout, five languages. The Smile Meter remains the canonical link on Cosmetic Treatments. Synthetic data is labeled inside relevant modules. Clinical predictions shown in concept artwork are not implemented or claimed.

## Local art
The original generated photo renders should be placed at `wwwroot/assets/images/dental-studio/molar-hero.webp` and `wwwroot/assets/images/dental-studio/clinic-twin.webp`. They are separate images, not cropped mockup screenshots. The page probes these files and falls back to existing local artwork / SVG floor plan when absent; the photography files are not included in this commit because the generated binary files could not be transferred through the GitHub connector. After installing the art, the photo floor plan uses interactive labeled buttons linked to the simulated room data. It is not a real 3D building model. The generated molar render is a concept, not a medical reference. The decorative wave background is independently authored SVG.

## Real WebGL
Three.js and Meshopt are served from the repository. Eight representative layered tooth models from Dental Scope/BodyParts3D are attributed in assets/models/dental-studio/layers/ATTRIBUTION.txt. Interior tissues are modeled and approximate. Actual local WebGL renders load when the anatomy card intersects the viewport. Drag, zoom, sliders, cutaway and individual tissue switches modify the geometry. A failed viewer shows a clearly separate fallback. No CDN requests are required. The source mapping is representative by arch and tooth type, not 32 unique scans.

## Verification
Static source checks only in the connector environment. The local browser and Render deployment were not reachable through available tooling; full WebGL runtime and screenshot parity are not claimed. Run `npm run test:js` and `DC_STUDIO_PREVIEW=1 npx playwright test tests/e2e/dental-studio-preview.spec.js` against a running site. Check the browser console and real WebGL canvas. The saved MLP model still operates on synthetic phantoms only.
