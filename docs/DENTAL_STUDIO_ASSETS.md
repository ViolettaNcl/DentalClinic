# Dental Studio premium update

The approved concept is implemented as a dark teal editorial hero and six module cards. Smile Meter is intentionally not duplicated: both navigation and feature card link to the original Cosmetic Treatments anchor. Existing cosmetic page is unchanged.

## Real 3D assets
Eight representative anatomical tooth-type models (four upper, four lower) are copied unchanged from [dental-3d-models](https://github.com/sameralseedbth-Dental/dental-3d-models). Each GLB was checked for glTF 2.0 header, matching byte length, embedded author/license/source, absence of external buffer/image URIs and identical Git blob hash after copying. Author: [University of Dundee, School of Dentistry](https://sketchfab.com/DundeeDental), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The upstream models were optimized using glTF-Transform. Full original source per asset and hash in [manifest](../wwwroot/assets/models/dental-studio/manifest.json).

[Google model-viewer](https://github.com/google/model-viewer) Apache-2.0, pinned 4.1.0, loaded from jsDelivr only after an explicit click. Draco decoding may also contact the public decoder CDN. No paid keys, no patient uploads. On failure the original educational schematic is available. Model variants represent types, not unique left/right teeth or individually accurate anatomy; layer controls affect only the separate schematic, not the original GLB.

Current artwork is reused from existing repository assets; the hero is a crown illustration. The separately generated cutaway hero illustration is not yet in the repository because this session cannot transfer the generated binary to GitHub. Do not claim that it has been published. The twin remains conceptual, analytics and Vision Lab remain synthetic. No external clinical agent or unverified model has been installed.
