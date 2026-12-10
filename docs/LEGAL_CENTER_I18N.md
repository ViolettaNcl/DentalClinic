# Legal center redesign
- Stable /pages/legal.html and section anchors retained (privacy, terms, refunds, cookies, rights, business, accessibility).
- Five complete locales (ru, en, fr, el, ar) share core/i18n.js and site_lang. Arabic uses logical layout/RTL. Native language selection changes the entire document, request state and cookie controls without reloading.
- Public footer links, equal consent actions, cookie settings, form legal links and optional map notice are localized. Existing consent version and API routes are unchanged. The chat hint collapses when the footer is visible.
- Admin privacy queue uses the same translated vocabulary, still requires backend super-admin permission and explicit review confirmation.
- Demo notices retained; actual operator details, approved commercial refund terms and legal review remain required. Translations are engineering drafts, not counsel-approved legal texts.
- Tests: legalLocales.test.js checks parity; legal-center.spec.js checks language inheritance, RTL, switching, responsive width and consent reopening. 
