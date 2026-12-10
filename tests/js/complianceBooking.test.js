import test from 'node:test';
import assert from 'node:assert/strict';
import {buildChatAppointmentPayload} from '../../wwwroot/assets/js/core/chatBookingTransport.js';
import {VERSION} from '../../wwwroot/assets/js/core/privacyPreferences.js';
import {LEGAL_LOCALES} from '../../wwwroot/assets/js/core/legalLocales.js';
test('chat never fabricates acknowledgment and only sends a current version after both affirmations',()=>{
 for(const b of [{},{termsAccepted:true},{adultConfirmed:true},{termsAccepted:"true",adultConfirmed:true}])assert.equal(buildChatAppointmentPayload(b).legalVersion,undefined);
 const data=buildChatAppointmentPayload({termsAccepted:true,adultConfirmed:true,comment:'x'.repeat(300)},{viaChatTag:'chat'});
 assert.equal(data.legalVersion,VERSION);assert.equal(data.termsAccepted,true);assert.equal(data.adultConfirmed,true);assert.equal(data.comment.length,200);
});
test('all supported languages have booking acknowledgment copy',()=>{for(const d of Object.values(LEGAL_LOCALES))for(const k of ['chatTerms','chatAdult','chatConsentError','completedVisit'])assert.ok(d[k]?.trim());});
