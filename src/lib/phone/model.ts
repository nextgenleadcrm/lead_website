/**
 * What every tap on the phone of /mobile-app does. No page code here, so it can be tested (model.test.ts). The rules are the app's:
 * change them when lead_mobileapp or crmservice's routing changes (docs/plans/39-website.md, section 9).
 */
import { language, t as _, tAll } from '../../i18n/t.ts';
import { BUSINESSES } from '../businesses.ts';
import { KINDS, STOPS, TEAM, type Doctor, type Kind, type KindId, type Mate, type StopId } from './data.ts';

export type Role = 'rep' | 'manager';
export type StageId = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'FOLLOW_UP';
export interface Msg { by: 'customer' | 'bot' | 'agent' | 'auto' | 'line'; text: string; at: string; status?: 'sent' | 'delivered' | 'read'; lang?: string; answer?: string }
export interface When { day: number; time: string }
export interface Lead {
  id: string; name: string; phone: string; product: string; via: string; stage: StageId; status: 'open' | 'won' | 'lost'; end?: string;
  msgs: Msg[]; last: string;
  /** The second (State.sec) at which the five minutes end. null: answered, or no clock. */
  due: number | null;
  answered: boolean; window: boolean; missed: boolean; follow: When | null; heard: number; value?: string; lang?: string;
}
export interface Waiting { id: string; name: string; phone: string; about: string; text: string; lang?: string; via: string; wait: number }
export interface Visit { id: string; who: string; doctor: string; note: string; when: When }
export type Screen = { name: 'inbox' | 'tasks' | 'visits' | 'me' | 'queue' | 'team' | 'contacts' | 'kpis' } | { name: 'lead' | 'book'; id: string } | { name: 'gone' } | { name: 'locked'; alert: string };
export type Sheet = null | { name: 'stage' | 'follow' | 'won' | 'lost' | 'template' | 'menu' } | { name: 'assign'; id: string };
export interface Say { h: string; p: string; next?: StopId; toClinic?: boolean }
/** The phone beside: a customer's chat, a customer's phone ringing, or a colleague's locked phone */
export type Other = { kind: 'chat' | 'ring'; id: string } | { kind: 'mate'; name: string; alert: string; text: string };

export interface State {
  kind: KindId; role: Role; sec: number; screen: Screen; from: Screen; sheet: Sheet;
  leads: Lead[]; queue: Waiting[]; team: Mate[]; visits: Visit[]; won: number;
  filter: string; search: string; draft: string; group: number; number: string; day: number;
  form: { day: number; time: string; reason: string; pick: string; doctor: string; slot: string; bookDay: number; tpl: 'UTILITY' | 'MARKETING'; notify: boolean };
  away: boolean; called: boolean;
  stop: StopId | null; done: StopId[]; say: Say; other: Other;
  /** Does the other person notice the last tap? */
  reaches: boolean;
  /** Something runs along the line: to the other phone, or from it. play.ts shows it and clears it. */
  line: 'out' | 'in' | null;
  toast: string;
}
export type Later = [ms: number, key: string];

export const kindOf = (s: Pick<State, 'kind'>): Kind => tAll(KINDS[s.kind]);
const doors = (kind: KindId) => tAll(BUSINESSES.find((b) => b.id === kind)!.doors);
export const first = (name: string) => name.split(' ')[0];
export const STAGE: Record<StageId, string> = { NEW: 'New', CONTACTED: 'Contacted', QUALIFIED: 'Qualified', FOLLOW_UP: 'Follow-up' };
export const stageName = (x: StageId) => _(STAGE[x]);
export const NEXT: Record<StageId, StageId[]> = { NEW: ['CONTACTED'], CONTACTED: ['QUALIFIED'], QUALIFIED: ['FOLLOW_UP'], FOLLOW_UP: ['QUALIFIED'] };
export const LOST = ['Price too high', 'No response', 'Bought elsewhere', 'Not eligible', 'Other'];
export const DAYS = ['Today', 'Tomorrow', 'In 2 days', 'In 3 days'];
export const TIMES = ['10:00 am', '11:30 am', '2:00 pm', '4:00 pm', '6:00 pm'];

/** The day on the phone starts at 10:02 and runs in real seconds */
export function clock(s: Pick<State, 'sec'>): string {
  const min = 10 * 60 + 2 + Math.floor(s.sec / 60), h = Math.floor(min / 60) % 24;
  return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
export const whenText = (w: When) => `${_(DAYS[w.day])} ${w.time}`;
export const leadOf = (s: State): Lead | undefined => ('id' in s.screen ? s.leads.find((l) => l.id === (s.screen as { id: string }).id) : undefined);
export const open = (s: State) => s.leads.filter((l) => l.status === 'open');
export const tasks = (s: State) => open(s).filter((l) => l.missed || l.follow).map((l) => ({ lead: l, group: l.missed ? 1 : l.follow!.day === 0 ? 1 : 2 }));
export function templates(s: State, l: Lead) {
  const b = kindOf(s).business, n = first(l.name);
  return { UTILITY: { name: _('Follow-up check-in'), text: _('Hi {n}, this is {b}. You asked us about {p}. Would you like to go on? Just reply here.', { n, b, p: l.product }) },
    MARKETING: { name: _('New this week'), text: _('Hi {n}, there is something new for {p} at {b}. Reply here to hear more.', { n, b, p: l.product }) } };
}
/** The example written into the empty reply box */
export function example(s: State, l: Lead): string {
  const k = kindOf(s);
  if (l.id === 'ravi') return l.heard === 0 ? k.ravi.reply : l.heard === 1 ? k.ravi.reply2 : _('You are welcome.');
  if (l.id === 'meena') return _('Happy to help. I will send you the details now.');
  return _('Hello, thank you for writing to us. How can I help?');
}

function ravi(s: Pick<State, 'kind' | 'sec'>, secs = 252): Lead {
  const k = kindOf(s).ravi;
  return { id: 'ravi', name: _('Ravi Kumar'), phone: '+91 98765 43321', product: k.product, via: doors(s.kind)[0], stage: 'NEW', status: 'open', due: s.sec + secs, answered: false, window: true, missed: false, follow: null, heard: 0, last: clock(s),
    msgs: [{ by: 'bot', text: _('Which language?'), answer: language() === 'hi' ? 'हिन्दी' : 'English', at: '10:00 am' }, { by: 'bot', text: _('What is it about?'), answer: k.product, at: '10:00 am' }, { by: 'customer', text: k.ask, at: '10:01 am' }, { by: 'line', text: _('Assigned to you · New lead'), at: '10:01 am' }] };
}
function meena(s: Pick<State, 'kind' | 'sec'>): Lead {
  const k = kindOf(s).meena;
  return { id: 'meena', name: _('Meena Sharma'), phone: '+91 98200 11224', product: k.product, via: doors(s.kind)[0], stage: 'CONTACTED', status: 'open', due: null, answered: true, window: false, missed: false, follow: null, heard: 0, last: _('2 days ago'),
    msgs: [{ by: 'agent', text: k.us, at: '5:10 pm', status: 'read' }, { by: 'customer', text: k.said, at: '5:12 pm' }] };
}
function fatima(s: Pick<State, 'kind' | 'sec'>): Lead {
  return { id: 'fatima', name: _('Fatima Shaikh'), phone: '+91 99300 55178', product: '', via: _('Phone line'), stage: 'NEW', status: 'open', due: null, answered: false, window: false, missed: true, follow: null, heard: 0, last: '9:58 am', msgs: [] };
}
function suresh(s: Pick<State, 'kind' | 'sec'>): Lead {
  const k = kindOf(s).suresh;
  return { id: 'suresh', name: _('Suresh Iyer'), phone: '+91 97400 61830', product: k.product, via: doors(s.kind)[1], stage: 'QUALIFIED', status: 'open', due: null, answered: true, window: true, missed: false, follow: null, heard: 0, last: '9:40 am', value: k.value,
    msgs: [{ by: 'agent', text: _('Good morning Suresh. Have you decided?'), at: '9:31 am', status: 'read' }, { by: 'customer', text: k.said, at: '9:40 am' }] };
}
function arjun(s: Pick<State, 'kind' | 'sec'>): Lead {
  const k = kindOf(s).arjun;
  return { id: 'arjun', name: _('Arjun Patel'), phone: '+91 98110 40275', product: k.product, via: doors(s.kind)[1], stage: 'FOLLOW_UP', status: 'open', due: null, answered: true, window: true, missed: false, follow: { day: 0, time: '4:00 pm' }, heard: 0, last: '9:15 am',
    msgs: [{ by: 'customer', text: k.said, at: '9:15 am' }, { by: 'agent', text: _('No hurry. I will ask you at 4.'), at: '9:16 am', status: 'read' }] };
}
const MAKE = { ravi, meena, fatima, suresh, arjun };
/** Puts a lead back as it was, when a stop needs it and it has moved on */
function fresh(s: State, id: keyof typeof MAKE, secs?: number): Lead {
  const lead = id === 'ravi' ? ravi(s, secs) : MAKE[id](s);
  const at = s.leads.findIndex((l) => l.id === id);
  if (at < 0) s.leads.unshift(lead); else s.leads[at] = lead;
  return lead;
}

/** Ravi after the first reply and his answer: where a follow-up or a visit starts */
function talked(s: State): void {
  const k = kindOf(s).ravi, l = fresh(s, 'ravi');
  Object.assign(l, { due: null, answered: true, stage: 'CONTACTED', heard: 1 });
  l.msgs.push({ by: 'agent', text: k.reply, at: '10:01 am', status: 'read' }, { by: 'customer', text: k.back, at: clock(s) });
}

const emptyForm = (): State['form'] => ({ day: 1, time: '10:00 am', reason: '', pick: '', doctor: '', slot: '', bookDay: 0, tpl: 'UTILITY', notify: true });

export function start(kind: KindId = 'shop', role: Role = 'rep', done: StopId[] = []): State {
  const base = { kind, sec: 0 }, k = kindOf(base);
  return {
    ...base, role, screen: { name: role === 'rep' ? 'inbox' : 'queue' }, from: { name: 'inbox' }, sheet: null,
    leads: [ravi(base), fatima(base), suresh(base), arjun(base), meena(base)],
    queue: k.queue.map(({ door, ...q }) => ({ ...q, about: q.about.split(' · ').map((x) => _(x)).join(' · '), via: doors(kind)[door] })),
    team: TEAM.map((m) => ({ ...m, name: _(m.name), oldest: _(m.oldest) })), won: 0,
    visits: k.calendar ? [{ id: 'v1', who: _('Arjun Patel'), doctor: k.calendar[1].name, note: _('General physician'), when: { day: 0, time: '4:00 pm' } }] : [],
    filter: 'ALL', search: '', draft: '', group: 1, number: 'All', day: 0, form: emptyForm(), away: false, called: false,
    stop: role === 'rep' ? 'reply' : 'queue', done, reaches: true, line: null, toast: '',
    say: role === 'rep'
      ? { h: _('You are Asha. Ravi is waiting.'), p: _('He wrote to the {door} number, and Lead Desk gave him to you. You have five minutes for a first reply. Tap his message.', { door: doors(kind)[0] }) }
      : { h: _('You are Priya, the manager'), p: _('These people wrote while everybody was busy. Lead Desk gives them out as soon as someone is free. You can also do it yourself: tap Assign.') },
    other: role === 'rep' ? { kind: 'chat', id: 'ravi' } : { kind: 'mate', name: _('Neha Joshi'), alert: '', text: '' },
  };
}

/** The control to mark with a ring: the next tap of the stop the visitor is at. null: nothing to tap. */
export function ring(s: State): string | null {
  const at = s.screen, l = leadOf(s), sheet = s.sheet?.name;
  if (!s.stop || s.done.includes(s.stop)) return null;
  const go = (id: string) => (at.name === 'lead' ? (l?.id === id ? '' : 'back') : at.name === 'inbox' ? `open:${id}` : at.name === 'book' ? 'back' : 'tab:inbox');
  switch (s.stop) {
    case 'reply': return go('ravi') || (s.draft ? 'send' : 'box');
    case 'follow': return go('ravi') || (sheet === 'follow' ? 'savefollow' : 'follow');
    case 'template': return go('meena') || (sheet === 'template' ? 'sendtpl' : 'template');
    case 'close': return go('suresh') || (sheet === 'won' ? 'savewon' : sheet === 'stage' ? 'won' : 'stage');
    case 'call':
      if (at.name === 'lead') return l?.id === 'fatima' && !s.called ? 'call' : 'back';
      return at.name === 'tasks' ? (s.called ? 'done:fatima' : 'open:fatima') : 'tab:tasks';
    case 'book': {
      if (!kindOf(s).calendar) return null;
      if (at.name !== 'book') return go('ravi') || 'book';
      return !s.form.doctor ? 'doctor:rohan' : !s.form.slot ? `slot:${kindOf(s).calendar!.find((d) => d.id === s.form.doctor)!.days[s.form.bookDay].times[0]}` : 'savebook';
    }
    case 'closed': return at.name === 'locked' ? (at.alert ? `wake:${at.alert}` : null) : at.name === 'me' ? (s.away ? null : 'away') : at.name === 'lead' || at.name === 'book' ? 'back' : 'tab:me';
    case 'queue': return sheet === 'assign' ? (s.form.pick ? 'saveassign' : 'pick:neha') : at.name === 'queue' ? (s.queue[0] ? `assign:${s.queue[0].id}` : null) : at.name === 'kpis' || at.name === 'lead' ? 'back' : 'tab:queue';
    case 'team': return at.name === 'kpis' || at.name === 'lead' ? 'back' : 'tab:team';
    case 'kpis': return sheet === 'menu' ? 'kpis' : at.name === 'lead' ? 'back' : 'menu';
    default: return null;
  }
}

/** One tap, or something that happens by itself. `value` is what was typed or chosen. Gives back what has to happen later. */
export function act(s: State, key: string, value = ''): Later[] {
  const [verb, ...rest] = key.split(':'), arg = rest.join(':');
  const later: Later[] = [], k = kindOf(s), l = leadOf(s), now = clock(s);
  /** The English texts, with what is filled into both */
  const say = (h: string, p: string, vars: Record<string, string> = {}, more: Partial<Say> = {}) => { s.say = { h: _(h, vars), p: _(p, vars), ...more }; };
  const toast = (text: string, vars?: Record<string, string>) => { s.toast = _(text, vars); };
  const finish = (id: StopId) => {
    if (!s.done.includes(id)) s.done.push(id);
    const next = STOPS.find((x) => x.role === s.role && !s.done.includes(x.id)) ?? STOPS.find((x) => !s.done.includes(x.id));
    if (next) s.say.next = next.id;
  };
  const customer = (id: string, reaches: boolean, line: State['line'] = null) => { s.other = { kind: 'chat', id }; s.reaches = reaches; s.line = line; };
  const quiet = () => { s.reaches = false; };
  const add = (lead: Lead, m: Omit<Msg, 'at'>) => { lead.msgs.push({ ...m, at: now }); lead.last = now; };
  const top = (lead: Lead) => { s.leads = [lead, ...s.leads.filter((x) => x !== lead)]; };

  switch (verb) {
    case 'tick': {
      s.sec++;
      const late = open(s).find((x) => x.due !== null && x.due <= s.sec);
      if (!late) return [];
      s.leads = s.leads.filter((x) => x !== late);
      if (s.team[0].load) s.team[0].load--;
      const neha = s.team.find((m) => m.id === 'neha')!;
      neha.load++;
      if ('id' in s.screen && s.screen.id === late.id) { s.screen = { name: 'gone' }; s.sheet = null; }
      if (s.role === 'rep') {
        say('{n} moved to Neha', 'Five minutes passed without a first reply, so Lead Desk gave the lead to the next free person. After two such moves a manager gets an alert.', { n: first(late.name) });
        finish('late');
        s.stop = s.stop === 'late' || s.stop === 'reply' ? null : s.stop;
      }
      s.other = { kind: 'mate', name: neha.name, alert: 'New lead', text: 'Reply within 5 minutes.' };
      s.reaches = true; s.line = 'out';
      return [];
    }
    case 'tab': {
      s.screen = { name: arg as 'inbox' }; s.sheet = null; quiet();
      const T: Record<string, [string, string]> = {
        inbox: ['Your inbox', s.role === 'rep' ? 'Only your own leads, newest message first. The timer shows how long you have for the first reply.' : 'A manager sees every open lead of their branches here, also the ones nobody owns yet.'],
        tasks: ['Today’s work, in one list', 'Follow-ups you planned and calls you missed. Tap a line to open the lead, or Done to take it off.'],
        visits: ['Who comes, and when', k.calendar ? 'The visits of your own leads, day by day. You can move or cancel one here, and the customer is told on WhatsApp.' : 'The visits booked for your leads. The booking calendar is made for clinics today, so this list is empty here.'],
        me: ['Your day, and when leads reach you', 'Leads come while you use the app. With the switch here they also come when it is closed, until your shift ends.'],
        queue: ['Who is still waiting', 'Everybody was busy when these people wrote. Every 30 seconds Lead Desk looks for a free person and gives out the lead that has waited longest.'],
        team: ['Who is getting full', 'Vikram has 25 of 30 leads and is on a break. New leads go to the person with the most room, so Neha is next.'],
        contacts: ['Everyone who ever wrote', 'Contacts lists all customers with their last message. It is in the app, and not in this copy.'],
      };
      if (T[arg]) say(...T[arg]);
      if (arg === 'visits' && !k.calendar) s.say.toClinic = true;
      if (arg === 'team') { s.stop = 'team'; finish('team'); }
      if (arg === 'contacts') s.screen = { name: 'contacts' };
      return [];
    }
    case 'open': {
      const lead = s.leads.find((x) => x.id === arg);
      if (!lead) return [];
      s.from = 'id' in s.screen ? s.from : s.screen; s.screen = { name: 'lead', id: arg }; s.sheet = null; s.draft = '';
      const n = first(lead.name);
      customer(arg, false);
      if (lead.missed) say('{n} called, and nobody could answer', 'A missed call becomes a lead too, with a task to call back. There is no chat yet. Tap the phone sign.', { n });
      else if (lead.due !== null) say('{n}’s conversation', 'The two questions at the top were asked by the bot, so you know the language and the subject before you start. Tap the reply box and we write an example for you.', { n });
      else if (!lead.window) say('The reply box is locked', '{n} last wrote two days ago. After 24 hours WhatsApp allows only messages it has approved, called templates. Tap the locked line to send one.', { n });
      else say('{n}’s conversation', 'Everything about this customer is in one place: messages, stage, follow-up and visit. The next colleague sees it too.', { n });
      return [];
    }
    case 'back': s.screen = s.screen.name === 'book' ? { name: 'lead', id: s.screen.id } : s.screen.name === 'kpis' || s.screen.name === 'gone' ? { name: s.role === 'rep' ? 'inbox' : 'queue' } : s.from; s.sheet = null; s.draft = ''; return [];
    case 'filter': s.filter = arg; quiet(); say('One stage at a time', 'The chips show how many leads are at each stage. Nothing is hidden: All brings them back.'); return [];
    case 'search': s.search = value; return [];
    case 'number': s.number = arg; quiet(); say('One number at a time', 'Each business number has its own team. The chips show how many people wait on each.'); return [];
    case 'group': s.group = +arg; return [];
    case 'draft': s.draft = value; return [];
    case 'box': if (l && !s.draft) { s.draft = example(s, l); quiet(); say('Written for you', 'In the app you type here, in any language. Change the text if you like, then send it.'); } return [];
    case 'send': {
      const text = s.draft.trim();
      if (!l || !text || !l.window) return [];
      const firstReply = !l.answered, n = first(l.name);
      add(l, { by: 'agent', text, status: 'sent' });
      s.draft = ''; l.answered = true; l.due = null; l.missed = false;
      if (l.stage === 'NEW') l.stage = 'CONTACTED';
      top(l); customer(l.id, true, 'out');
      if (firstReply) { say('The clock stops', '{n} has your reply on WhatsApp, from the business number and not from yours. The lead moved from New to Contacted by itself.', { n }); finish('reply'); } else say('Sent', '{n} gets it on WhatsApp. One tick is sent, two are delivered, two blue ones are read.', { n });
      later.push([900, `status:${l.id}:delivered`], [1700, `status:${l.id}:read`]);
      if (l.id === 'ravi' && l.heard < 2) later.push([3600, `hear:${l.id}`]);
      return later;
    }
    case 'status': {
      const [id, status] = rest, lead = s.leads.find((x) => x.id === id);
      lead?.msgs.forEach((m) => { if (m.by === 'agent' && m.status !== 'read') m.status = status as 'read'; });
      return [];
    }
    case 'hear': {
      const lead = s.leads.find((x) => x.id === arg);
      if (!lead || lead.status !== 'open') return [];
      const text = arg === 'ravi' ? (lead.heard ? k.ravi.back2 : k.ravi.back) : arg === 'meena' ? k.meena.back : _('Thank you!');
      const wasShut = !lead.window;
      add(lead, { by: 'customer', text }); lead.heard++; lead.window = true; top(lead);
      if (s.other.kind === 'chat' && s.other.id === arg) { s.reaches = true; s.line = 'in'; }
      if (wasShut) { const next = s.say.next; say('{n} answered, and the box is open again', 'Her message starts a new 24 hours. Until then you can write anything you like.', { n: first(lead.name) }, { next }); }
      return [];
    }
    case 'stage': s.sheet = { name: 'stage' }; quiet(); say('Where does this lead stand?', 'Only the steps that make sense now are offered. Your manager sees the same stages in the day’s numbers.'); return [];
    case 'move': if (l) { l.stage = arg as StageId; s.sheet = null; customer(l.id, false); say('Now at {stage}', 'Only your team sees the stage. {n} is not told.', { stage: stageName(l.stage), n: first(l.name) }); } return [];
    case 'won': s.sheet = { name: 'won' }; say('What was it worth?', 'The amount is optional. It goes into the reports, so you see what your messages earn.'); return [];
    case 'lost': s.sheet = { name: 'lost' }; s.form.reason = ''; say('Why did it not work out?', 'A reason is needed. After a month you know whether it was the price or a slow reply.'); return [];
    case 'reason': s.form.reason = arg; return [];
    case 'savewon': case 'savelost': {
      if (!l || (verb === 'savelost' && !s.form.reason)) return [];
      const won = verb === 'savewon', amount = Number((value || '').replace(/[^\d]/g, ''));
      l.status = won ? 'won' : 'lost'; l.end = won ? `${_('Converted')}${amount ? ` · ₹${amount.toLocaleString('en-IN')}` : ''}` : `${_('Lost')} · ${_(s.form.reason)}`;
      l.follow = null; l.missed = false; l.due = null; s.sheet = null; toast(won ? 'Marked as converted' : 'Marked as lost');
      s.visits = s.visits.filter((v) => won || v.who !== l.name);
      if (s.team[0].load) s.team[0].load--;
      if (won) s.won++;
      customer(l.id, false);
      if (won) { say('Closed, and counted', 'It leaves your inbox, makes room for a new lead and is in your manager’s numbers at once. If {n} writes again within 30 days, they come back to you.', { n: first(l.name) }); finish('close'); } else say('Closed, with its reason', 'It leaves your inbox. A manager can open it again if the customer comes back.');
      return [];
    }
    case 'follow': s.sheet = { name: 'follow' }; s.form.day = l?.follow?.day ?? 1; s.form.time = l?.follow?.time ?? '10:00 am'; quiet(); say('When will you ask again?', 'Pick a day and a time. Tomorrow at 10 is filled in already.'); return [];
    case 'day': s.form.day = +value; return [];
    case 'time': s.form.time = value; return [];
    case 'savefollow': if (l) {
      l.follow = { day: s.form.day, time: s.form.time }; s.sheet = null; toast('Follow-up set: {when}', { when: whenText(l.follow) }); customer(l.id, false);
      say('Lead Desk remembers it for you', 'It is in your Tasks for {day} at {time}. {n} sees nothing of this. Look at the Tasks tab.', { day: _(DAYS[s.form.day]).toLowerCase(), time: s.form.time, n: first(l.name) }); finish('follow');
    } return [];
    case 'clearfollow': if (l) { l.follow = null; s.sheet = null; toast('Follow-up done'); quiet(); } return [];
    case 'done': {
      const lead = s.leads.find((x) => x.id === arg);
      if (!lead) return [];
      const call = lead.missed;
      lead.missed = false; if (!call) lead.follow = null;
      toast(call ? 'Call-back marked done' : 'Follow-up done'); customer(arg, false);
      if (call) { say('Off your list', 'The call was made from your own phone, so you tell the app with Done. {n} stays your lead.', { n: first(lead.name) }); finish('call'); } else say('Off your list', 'The date is gone and the lead stays open. You can plan the next one in the conversation.');
      return [];
    }
    case 'template': s.sheet = { name: 'template' }; quiet(); say('Messages WhatsApp has approved', 'Your admin writes them once and Meta checks them. The name and the subject are filled in for each customer.'); return [];
    case 'cat': s.form.tpl = arg as 'UTILITY'; return [];
    case 'sendtpl': if (l) {
      add(l, { by: 'agent', text: templates(s, l)[s.form.tpl].text, status: 'sent' }); s.sheet = null; toast('Template sent'); top(l); customer(l.id, true, 'out');
      say('A polite way back in', '{n} gets an ordinary WhatsApp message. As soon as she answers, you can write freely again. Wait a moment.', { n: first(l.name) }); finish('template');
      later.push([900, `status:${l.id}:delivered`], [1700, `status:${l.id}:read`]);
      if (!l.window) later.push([3800, `hear:${l.id}`]);
    } return later;
    case 'call': if (l) {
      if (l.id === 'fatima') s.called = true;
      s.other = { kind: 'ring', id: l.id }; s.reaches = true; s.line = 'out';
      say('{n}’s phone rings', l.missed ? 'Your phone’s dialler opens with the number filled in, so nobody copies a number by hand. Afterwards go back and tap Done.' : 'Your phone’s dialler opens with the number filled in, so nobody copies a number by hand.', { n: first(l.name) });
    } return [];
    case 'flow': quiet(); say('Let the bot ask', 'From here you start a set of questions the bot asks by itself, such as the address or the size. It is in the app, and not in this copy.'); return [];
    case 'info': quiet(); say('Everything about the lead', 'Product, quantity, address, notes, and who had the lead before. It is in the app, and not in this copy.'); return [];
    case 'bell': quiet(); say('Alerts you missed', 'The bell keeps them while you are busy. A tap opens the lead.'); return [];
    case 'menu': s.sheet = { name: 'menu' }; quiet(); say('The other pages', s.role === 'rep' ? 'Templates, flows and broadcasts to look up. Setting them up is done on a computer.' : 'Reports, alerts, templates and more. Setting them up is done on a computer.'); return [];
    case 'elsewhere': s.sheet = null; quiet(); say(arg, 'This page is in the app, and not in this copy. Ask us to show it in a demo.'); return [];
    case 'kpis': s.screen = { name: 'kpis' }; s.sheet = null; s.stop = 'kpis'; quiet(); say('The day in numbers', 'How fast the team replies, how many missed calls were returned and how many leads were won. A sale you close on the team member’s phone counts here.'); finish('kpis'); return [];
    case 'book': if (l) {
      if (!k.calendar) { quiet(); say('Booking is made for clinics today', 'The calendar of the app speaks of doctors and their free times. Switch to the clinic to try it.', {}, { toClinic: true }); return []; }
      s.screen = { name: 'book', id: l.id }; s.sheet = null; s.form = { ...emptyForm() }; quiet(); say('Free times only', 'The times come from each doctor’s own days, without the ones already taken. Choose a doctor.');
    } return [];
    case 'doctor': s.form.doctor = arg; s.form.slot = ''; s.form.bookDay = 0; say('Choose a time', 'Two people can’t take the same time: the first one to book gets it.'); return [];
    case 'bookday': s.form.bookDay = +arg; s.form.slot = ''; return [];
    case 'slot': s.form.slot = arg; say('Ready to book', 'The confirmation is switched on, so the customer hears it from Lead Desk and you write nothing.'); return [];
    case 'notify': s.form.notify = !s.form.notify; return [];
    case 'savebook': {
      const d: Doctor | undefined = k.calendar?.find((x) => x.id === s.form.doctor);
      if (!l || !d || !s.form.slot) return [];
      const when: When = { day: s.form.bookDay + 1, time: s.form.slot }, n = first(l.name);
      s.visits = [...s.visits.filter((v) => v.who !== l.name), { id: `v${s.sec}`, who: l.name, doctor: d.name, note: d.note.split(' · ')[0], when }];
      l.stage = 'QUALIFIED'; l.follow = when; s.day = when.day; s.screen = { name: 'lead', id: l.id }; toast('Appointment booked');
      customer(l.id, s.form.notify, s.form.notify ? 'out' : null);
      if (s.form.notify) add(l, { by: 'auto', text: _('Hi {n}, your appointment with {doctor} at {b} is booked for {day}, {time}. Ref LD-2041.', { n, doctor: d.name, b: k.business, day: _(DAYS[when.day]).toLowerCase(), time: when.time }) });
      say(s.form.notify ? 'Booked, and the customer knows' : 'Booked', s.form.notify ? '{n} has the confirmation. Reminders follow 24 hours and 2 hours before. The lead is now Qualified, and the visit is in your Visits tab.' : 'You switched the confirmation off, so tell the customer yourself. The lead is now Qualified, and the visit is in your Visits tab.', { n }); finish('book');
      return [];
    }
    case 'visitday': s.day = Math.max(0, Math.min(3, s.day + Number(arg))); return [];
    case 'away':
      s.away = !s.away; quiet();
      if (!s.away) { say('Only while the app is open', 'New leads now come only while you use the app.'); return []; }
      say('Now put the phone away', 'You stay online until your shift ends at 7:00 pm. Watch what happens when a customer writes.');
      return s.queue.length ? [[2200, 'sleep']] : [];
    case 'sleep': if (s.away && s.screen.name === 'me') { s.screen = { name: 'locked', alert: '' }; return [[1500, 'alert']]; } return [];
    case 'alert': {
      const q = s.queue.at(-1);
      if (s.screen.name !== 'locked' || !q) return [];
      s.screen = { name: 'locked', alert: q.id };
      say('A lead reaches you on the locked phone', 'The alert says that there is work, and not who wrote or what. A stranger at the table learns nothing. Tap it.');
      return [];
    }
    case 'wake': {
      const q = s.queue.find((x) => x.id === arg);
      if (!q) return [];
      s.queue = s.queue.filter((x) => x !== q); s.team[0].load++;
      s.leads.unshift({ id: q.id, name: q.name, phone: q.phone, product: q.about.split(' · ')[1], via: q.via, stage: 'NEW', status: 'open', due: s.sec + 290, answered: false, window: true, missed: false, follow: null, heard: 2, last: now,
        msgs: [{ by: 'customer', text: q.text, lang: q.lang, at: '9:50 am' }, { by: 'line', text: _('Assigned to you · Picked up from the queue'), at: now }] });
      s.from = { name: 'inbox' }; s.screen = { name: 'lead', id: q.id }; s.draft = ''; customer(q.id, false);
      say('Straight to {n}', 'One tap from the locked phone to the conversation, with most of the five minutes left. Miss a lead, and the switch turns itself off.', { n: first(q.name) }); finish('closed');
      return [];
    }
    case 'assign': s.sheet = { name: 'assign', id: arg }; s.form.pick = ''; quiet(); say('Who has room?', 'You see who is online and how full everybody is. Kiran is on leave and can’t be chosen.'); return [];
    case 'pick': s.form.pick = arg; return [];
    case 'saveassign': {
      const sheet = s.sheet, mate = s.team.find((m) => m.id === s.form.pick);
      if (sheet?.name !== 'assign' || !mate) return [];
      const q = s.queue.find((x) => x.id === sheet.id)!;
      s.queue = s.queue.filter((x) => x !== q); mate.load++; mate.hour++; s.sheet = null; toast('Assigned to {n}', { n: mate.name });
      s.other = { kind: 'mate', name: mate.name, alert: 'New lead', text: 'Reply within 5 minutes.' }; s.reaches = true; s.line = 'out';
      say('{n}’s phone rings', 'The five minutes start for {n} now. The alert on a locked phone doesn’t say who wrote or what.', { n: first(mate.name) }); finish('queue');
      return [];
    }
    case 'close': s.sheet = null; return [];
    case 'stop': {
      const id = arg as StopId;
      s.stop = id; s.done = s.done.filter((x) => x !== id); s.sheet = null; s.toast = ''; s.draft = ''; s.search = ''; s.filter = 'ALL'; s.number = 'All'; s.form = emptyForm();
      const role = STOPS.find((x) => x.id === id)!.role;
      s.screen = { name: role === 'rep' ? 'inbox' : 'queue' };
      if (role === 'rep') { s.team[0].state = 'ONLINE'; customer('ravi', false); }
      const has = s.leads.some((x) => x.id === 'ravi' && x.status === 'open' && x.answered);
      if (id === 'reply') { fresh(s, 'ravi'); say('Ravi is waiting', 'Five minutes for a first reply, and the clock is running. Tap his message.'); }
      if (id === 'follow') { if (!has) talked(s); say('Ravi wants to think about it', 'So you ask again tomorrow. Open his conversation and tap the alarm clock.'); }
      if (id === 'template') { fresh(s, 'meena'); customer('meena', false); say('Meena went quiet two days ago', 'WhatsApp no longer lets you write to her freely. Open her conversation at the end of the list.'); }
      if (id === 'call') { fresh(s, 'fatima'); s.called = false; customer('fatima', false); say('Fatima called and got no answer', 'Missed calls wait in Tasks, so that nobody forgets them. Tap Tasks.'); }
      if (id === 'close') { fresh(s, 'suresh'); customer('suresh', false); say('Suresh said yes', 'Open his conversation, tap the stage and choose Converted.'); }
      if (id === 'book') { if (k.calendar) { if (!has) talked(s); s.visits = s.visits.filter((v) => v.who !== _('Ravi Kumar')); say('Ravi asks for a time', 'Open his conversation and tap the calendar sign.'); } else act(s, 'askclinic'); }
      if (id === 'closed') { s.away = false; s.queue = start(s.kind).queue; s.leads = s.leads.filter((x) => !s.queue.some((q) => q.id === x.id)); say('You are on your way to a customer', 'The phone is in your pocket and the app is closed. Leads can still reach you. Tap Me.'); }
      if (id === 'late') { fresh(s, 'ravi', 9); say('Don’t touch anything', 'We turned the clock forward: nine seconds are left for Ravi. See what happens when nobody replies.'); }
      if (id === 'queue') { if (!s.queue.length) s.queue = start(s.kind).queue; s.other = { kind: 'mate', name: _('Neha Joshi'), alert: '', text: '' }; quiet(); say('Three people are waiting', 'Lead Desk gives them out as soon as someone is free. You can also do it yourself: tap Assign.'); }
      if (id === 'team') { quiet(); say('Is somebody drowning?', 'Tap Team to see everybody’s open leads.'); }
      if (id === 'kpis') { quiet(); say('How was today?', 'Tap the three dots at the top, then KPIs.'); }
      return [];
    }
    case 'askclinic': quiet(); say('Booking is made for clinics today', 'The calendar of the app speaks of doctors and their free times. Switch to the clinic to try it.', {}, { toClinic: true }); return [];
    default: return [];
  }
}
