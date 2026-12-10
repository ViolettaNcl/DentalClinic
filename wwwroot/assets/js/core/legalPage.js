import { installPrivacyCenter } from './privacyCenter.js';
installPrivacyCenter();
document.getElementById('legal-cookie-settings')?.addEventListener('click', () => document.dispatchEvent(new CustomEvent('dc:privacy-open')));
// Do not infer a privacy contact from a general clinic address. A verified
// controller contact must be configured before real deployment.
