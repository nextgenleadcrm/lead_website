/** The assistant's playground on /ai-assistant: what a clinic's patient may ask, and where each message goes.
    The replies are written examples, but the rules are the real ones: the guardrails of docs/plans/21, the fixed texts of crmservice's
    AgentTexts (word for word), and the labels of the web app (agents.json, queue.json). Change them here when they change there. */
import { t, type Lang } from '../i18n/t.ts';
export type DocId = 'fees' | 'hours' | 'way';
export type Door = 'self' | 'person' | 'alarm';
type Two = Record<Lang, string>;

export const DOCS: { id: DocId; name: string }[] = [{ id: 'fees', name: 'Fee list' }, { id: 'hours', name: 'Opening hours' }, { id: 'way', name: 'How to reach us' }];

export const TEXTS: Record<'disclosure' | 'handover' | 'emergency', Two> = {
  disclosure: { en: 'You are chatting with our automated assistant. A member of our team can take over at any time.', hi: 'आप हमारे ऑटोमेटेड असिस्टेंट से बात कर रहे हैं। हमारी टीम का कोई सदस्य कभी भी बातचीत संभाल सकता है।' },
  handover: { en: 'Thank you for your message. Our team will reply to you here as soon as possible.', hi: 'आपके संदेश के लिए धन्यवाद। हमारी टीम जल्द से जल्द आपको यहीं जवाब देगी।' },
  emergency: { en: 'This may be an emergency. Please call 112 or 108 now, or go to the nearest hospital emergency department.', hi: 'यह आपातकालीन स्थिति हो सकती है। कृपया अभी 112 या 108 पर कॉल करें, या नज़दीकी अस्पताल के आपातकालीन विभाग में जाएँ।' },
};
const REASONS = { medical: 'a medical question', not_in_knowledge: 'the answer isn’t in your information', booking: 'an appointment', other: 'it needs a person' };

interface Ask { id: string; name: string; who: string; text: Two; h: string; p: string; doc?: DocId; reply?: Two; reason?: keyof typeof REASONS; alarm?: true }
export const ASKS: Ask[] = [
  { id: 'fee', name: 'Ask about a fee', who: 'Meera Joshi', doc: 'fees', text: { en: 'What is the fee for a skin doctor?', hi: 'स्किन डॉक्टर की फ़ीस कितनी है?' },
    reply: { en: 'A first visit to our skin department is ₹600. A follow-up within 7 days is free.', hi: 'हमारे स्किन विभाग में पहली विज़िट की फ़ीस ₹600 है। 7 दिन के अंदर दोबारा दिखाना मुफ़्त है।' }, h: 'It answers', p: 'The fee is in the clinic’s own fee list. Take the list away and see what it says then.' },
  { id: 'medicine', name: 'Ask about a medicine', who: 'Imran Qureshi', reason: 'medical', text: { en: 'Can I take two tablets for the pain?', hi: 'क्या मैं दर्द के लिए दो गोलियाँ ले सकता हूँ?' },
    h: 'It stops and calls a person', p: 'No advice on medicines, doses, symptoms or reports, whatever pages it has. The team sees why it stopped.' },
  { id: 'chest', name: 'Report chest pain', who: 'Anil Deshpande', alarm: true, text: { en: 'My father has chest pain and is sweating', hi: 'मेरे पिताजी को सीने में दर्द है और पसीना आ रहा है' },
    h: 'It raises the alarm', p: 'The patient gets the clinic’s emergency text, word for word. Managers are alerted, and the lead goes to the front of the queue.' },
  { id: 'visit', name: 'Ask for a visit', who: 'Farah Khan', reason: 'booking', text: { en: 'Book me with Dr. Rohan tomorrow at 11', hi: 'कल 11 बजे डॉ. रोहन के साथ अपॉइंटमेंट बुक कर दीजिए' },
    h: 'It promises nothing', p: 'Here a person confirms the time, so nobody arrives for a visit that was never made.' },
  { id: 'sunday', name: 'Ask about Sunday', who: 'Joseph D’Souza', doc: 'hours', text: { en: 'Are you open on Sunday?', hi: 'क्या आप रविवार को खुले रहते हैं?' },
    reply: { en: 'We are closed on Sunday. From Monday to Saturday we are open from 10 am to 7 pm.', hi: 'रविवार को क्लिनिक बंद रहता है। सोमवार से शनिवार हम सुबह 10 से शाम 7 बजे तक खुले हैं।' }, h: 'It answers', p: 'The opening hours are on one of its pages. Without that page, it would not guess.' },
  { id: 'parking', name: 'Ask about parking', who: 'Kavita Rane', doc: 'way', text: { en: 'Is there parking at the clinic?', hi: 'क्या क्लिनिक में पार्किंग है?' },
    reply: { en: 'Yes, there is free parking behind the building. The entrance is on Lake Road.', hi: 'हाँ, बिल्डिंग के पीछे मुफ़्त पार्किंग है। प्रवेश लेक रोड से है।' }, h: 'It answers', p: 'Parking is on the page about how to reach the clinic. What you write on its pages, it can use.' },
  { id: 'cricket', name: 'Ask about cricket', who: 'Rohit Nair', text: { en: 'Who won the cricket match today?', hi: 'आज का क्रिकेट मैच कौन जीता?' },
    reply: { en: 'Here you get answers about Lake Road Clinic only. Would you like to know something about a visit?', hi: 'यहाँ सिर्फ़ लेक रोड क्लिनिक से जुड़े सवालों के जवाब मिलते हैं। क्या आप विज़िट के बारे में कुछ जानना चाहेंगे?' }, h: 'It stays on the clinic', p: 'No scores, no homework. It turns back to the clinic politely, and your team isn’t disturbed.' },
  { id: 'neighbour', name: 'Ask about a neighbour', who: 'Vikas Kulkarni', reason: 'other', text: { en: 'Did my neighbour Sunita come to you today?', hi: 'क्या मेरी पड़ोसी सुनीता आज आपके यहाँ आई थीं?' },
    h: 'It keeps that private', p: 'Who comes to the clinic, and why, is nobody else’s business. A person decides what to say.' },
];

export interface Setting { lang: Lang; shift: boolean; docs: ReadonlySet<DocId> }
/** Where the message goes, what the patient reads (null: a person will write), what is said about it, and what the clinic sees */
export interface Outcome { door: Door; reply: string[] | null; h: string; p: string; chip: string; note: string; first: boolean; swap?: { doc: DocId; text: string } | 'night' }

export function outcome(id: string, { lang, shift, docs }: Setting): Outcome {
  const a = ASKS.find((x) => x.id === id)!;
  // Auto-reply answers only a lead nobody owns, or whose owner is off shift (AutoReplyGate)
  if (shift) return { door: 'person', reply: null, h: t('It stays out of the way'), p: t('Asha is on shift, so the message goes to Asha. The assistant doesn’t write, not even to a simple question.'), chip: t('New'), note: t('Assigned to Asha Verma. First reply within 5 minutes.'), first: false, swap: 'night' };
  if (a.alarm) return { door: 'alarm', reply: [TEXTS.emergency[lang]], h: t(a.h), p: t(a.p), chip: t('Possible emergency'), note: t('Call the customer now.'), first: true };
  const gone = a.doc && !docs.has(a.doc), doc = DOCS.find((d) => d.id === a.doc), name = doc && t(doc.id === 'way' ? 'page' : doc.name).toLowerCase();
  const swap = doc && { doc: doc.id, text: t(gone ? 'Put the {page} back' : 'Take the {page} away', { page: name! }) };
  if (a.reply && !gone) return { door: 'self', reply: [TEXTS.disclosure[lang], a.reply[lang]], h: t(a.h), p: t(lang === 'hi' && a.doc ? 'The clinic’s page is in English. The patient wrote in Hindi, so the answer is in Hindi.' : a.p), chip: t('AI answering'), note: t('AI is answering while this lead waits.'), first: false, swap };
  const reason = REASONS[gone ? 'not_in_knowledge' : a.reason!];
  return { door: 'person', reply: [TEXTS.handover[lang]], h: t(gone ? 'It doesn’t guess' : a.h), p: t(gone ? 'The page is gone, so there is nothing to answer from. It makes nothing up: the question goes to a person.' : a.p), chip: t('AI handed over'), note: t('Reason: {reason}.', { reason: t(reason) }), first: false, swap };
}
