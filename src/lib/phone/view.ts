/** The screens of the phone on /mobile-app as HTML, drawn after lead_mobileapp. Used at build time for the first screen, and by play.ts after every tap. */
import { t as _ } from '../../i18n/t.ts';
import { ICONS } from './icons.ts';
import { DAYS, LOST, NEXT, STAGE, TIMES, stageName, whenText, clock, first, kindOf, leadOf, open, ring, tasks, templates, type Lead, type Msg, type StageId, type State } from './model.ts';
import type { Mate, Presence } from './data.ts';

export const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`.replace('&#60;', '&lt;').replace('&#38;', '&amp;'));
const icon = (name: keyof typeof ICONS, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
/** The app's rule for the colour of a person (apptLook.js) */
const hue = (t: string) => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6; };
const face = (name: string, cls = '') => `<span class="face h${hue(name)} ${cls}" aria-hidden="true">${esc(name.replace(/^(Dr|डॉ)\. /, '').split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span>`;
const pill = (text: string, tone = '', extra = '') => `<span class="pill ${tone}" ${extra}>${text}</span>`;
const TONE: Record<StageId, string> = { NEW: 'info', CONTACTED: '', QUALIFIED: 'ok', FOLLOW_UP: 'warn' };
const mmss = (n: number) => `${Math.floor(Math.max(0, n) / 60)}:${String(Math.max(0, n) % 60).padStart(2, '0')}`;
export const leftTone = (n: number) => (n < 60 ? 'bad' : n < 120 ? 'warn' : '');
export const leftText = (n: number, long: boolean) => long ? _('{time} left', { time: mmss(n) }) : mmss(n);
const timer = (s: State, l: Lead, long = false) => (l.due === null ? '' : pill(`${icon('timer', 11)}<b data-due="${l.due}"${long ? ' data-long' : ''}>${leftText(l.due - s.sec, long)}</b>`, leftTone(l.due - s.sec)));
const load = (m: Mate) => `<span class="load"><i class="${m.load / m.max >= 0.8 ? 'warn' : ''}" style="width:${Math.round((100 * m.load) / m.max)}%"></i></span>`;

export function appView(s: State): string {
  const mark = ring(s);
  const btn = (key: string, inner: string, cls = '', label = '', extra = '') => `<button type="button" data-do="${esc(key)}" class="${cls}${mark === key ? ' ring' : ''}"${label ? ` aria-label="${esc(label)}"` : ''} ${extra}>${inner}</button>`;
  const back = () => btn('back', icon('back', 20), 'ico', _('Back'));
  const chips = (list: [key: string, label: string, n: number | null, on: boolean][]) => `<div class="chips">${list.map(([k, t, n, on]) => btn(k, `${esc(t)}${n ? ` <i>${n}</i>` : ''}`, `chip${on ? ' on' : ''}`, '', `aria-pressed="${on}"`)).join('')}</div>`;
  const page = (title: string, tools: string, body: string) => `<header class="page"><h4>${_(title)}</h4>${btn('bell', icon('bell', 19), 'ico', _('Notifications'))}${btn('menu', icon('dots', 19), 'ico', _('More'))}</header>${tools}<div class="scroll" data-scroll="${s.screen.name}">${body}</div>${tabs()}`;
  const tabs = () => {
    const at = s.screen.name, n = tasks(s).filter((t) => t.group === 1).length, v = s.visits.filter((x) => x.when.day === 0).length;
    const list: [string, keyof typeof ICONS, string, number][] = s.role === 'rep'
      ? [['inbox', 'inbox', 'Inbox', 0], ['tasks', 'tasks', 'Tasks', n], ['visits', 'calendar', 'Visits', v], ['me', 'user', 'Me', 0]]
      : [['inbox', 'inbox', 'Inbox', 0], ['queue', 'list', 'Queue', s.queue.length], ['team', 'users', 'Team', 0], ['contacts', 'contact', 'Contacts', 0], ['me', 'user', 'Me', 0]];
    return `<nav class="tabs" aria-label="${_('Tabs of the app')}">${list.map(([k, i, name, c]) => [k, i, _(name), c] as const).map(([k, i, t, c]) => btn(`tab:${k}`, `<span>${icon(i, 19)}${c ? `<b class="badge">${c}</b>` : ''}</span>${t}`, at === k ? 'on' : '', c ? `${t}, ${c}` : '', at === k ? 'aria-current="page"' : '')).join('')}</nav>`;
  };

  let body = '';
  const at = s.screen, l = leadOf(s), k = kindOf(s);
  if (at.name === 'inbox') {
    const all = open(s), n = (f: string) => all.filter((x) => x.stage === f).length;
    body = page('Inbox', `<label class="find">${icon('search', 15)}<input data-search value="${esc(s.search)}" placeholder="${_('Search name or number')}" aria-label="${_('Search name or number')}" autocomplete="off" /></label>`
      + chips([['filter:ALL', _('All'), all.length, s.filter === 'ALL'], ...(Object.keys(STAGE) as StageId[]).map((f): [string, string, number, boolean] => [`filter:${f}`, stageName(f), n(f), s.filter === f])]), `<div id="rows">${rows(s)}</div>`);
  } else if (at.name === 'tasks') {
    const list = tasks(s), n = (g: number) => list.filter((t) => t.group === g).length, shown = list.filter((t) => t.group === s.group);
    body = page('Tasks', chips([['group:0', _('Overdue'), n(0), s.group === 0], ['group:1', _('Today'), n(1), s.group === 1], ['group:2', _('Upcoming'), n(2), s.group === 2]]),
      `<p class="note">${_('Follow-ups and callbacks on your open leads')}</p>${shown.map(({ lead: x }) => `<div class="row act">${btn(`open:${x.id}`, `${face(x.name)}<span class="two"><b>${esc(x.name)}</b><small>${x.missed ? `${icon('callback', 12)} ${_('Call them back: missed call')}` : esc(x.msgs.at(-1)?.text ?? _('Follow-up'))}</small></span>`, 'main')}<span class="side"><small class="warn">${x.missed ? _('Callback due') : x.follow!.day ? whenText(x.follow!) : x.follow!.time}</small>${btn(`done:${x.id}`, `${icon('check', 13)} ${_('Done')}`, 'pb ok', _('Mark {n} as done', { n: x.name }))}</span></div>`).join('') || `<p class="empty">${icon('tasks', 26)}${s.group === 2 ? _('Nothing planned after today.') : _('No tasks due. Nice.')}</p>`}`);
  } else if (at.name === 'visits') {
    const list = s.visits.filter((v) => v.when.day === s.day);
    body = page('Visits', `<div class="days">${btn('visitday:-1', icon('left', 18), 'ico', _('Previous day'), s.day ? '' : 'disabled')}<span>${icon('calendar', 14)} ${_(DAYS[s.day])}</span>${btn('visitday:1', icon('right', 18), 'ico', _('Next day'), s.day < 3 ? '' : 'disabled')}</div>`,
      `<p class="note">${_('{n} upcoming or open, {n} in all · your leads only', { n: list.length })}</p>${list.map((v) => `<div class="visit"><div class="row">${face(v.doctor)}<span class="two"><b>${esc(v.doctor)}</b><small>${esc(v.note)}</small></span></div><div class="slot"><b>${v.when.time}</b> ${esc(v.who)} ${pill(_('Booked'), 'ok')}</div></div>`).join('') || `<p class="empty">${icon('calendar', 26)}${_('No appointments')}</p>`}`);
  } else if (at.name === 'me') {
    const me = s.team[0], rep = s.role === 'rep', who = _(rep ? 'Asha Verma' : 'Priya Nair');
    body = page('Me', '', `<div class="card row">${face(who)}<span class="two"><b>${who}</b><small>${esc(k.business)}</small>${pill(_(rep ? 'Sales rep' : 'Manager'))}</span></div>`
      + (rep ? `<div class="card meters"><div><p><small>${_('Active leads')}</small><b>${me.load}<small>/${me.max}</small></b></p>${load(me)}</div><div><p><small>${_('New this hour')}</small><b>${me.hour}<small>/8</small></b></p><span class="load"><i style="width:38%"></i></span></div></div>
        <div class="card">${btn('away', `<span class="two"><b>${_('Keep getting leads when the app is closed')}</b><small>${s.away ? _('On until 7:00 pm') : _('Off. Your shift ends at 7:00 pm.')}</small></span><i class="sw${s.away ? ' on' : ''}"></i>`, 'swrow', '', `role="switch" aria-checked="${s.away}"`)}</div>
        <div class="card"><b>${_('Your numbers')}</b><div class="tiles">${[['41', 'Leads taken'], ['2m', 'First reply'], ['1', 'SLA misses'], [`${6 + s.won}`, 'Converted'], ['9', 'Visits booked'], ['7', 'Visits attended']].map(([v, t]) => `<p><b>${/[a-z]/.test(v) ? _(v) : v}</b><small>${_(t)}</small></p>`).join('')}</div></div>` : ''));
  } else if (at.name === 'queue') {
    const vias = [...new Set(s.queue.map((q) => q.via))], list = s.queue.filter((q) => s.number === 'All' || q.via === s.number);
    body = page('Queue', chips([['number:All', _('All'), s.queue.length, s.number === 'All'], ...vias.map((v): [string, string, number, boolean] => [`number:${v}`, v, s.queue.filter((q) => q.via === v).length, s.number === v])]),
      `<p class="note">${_('Leads waiting for a rep, shortest wait first')}</p>${list.map((q) => `<div class="row act tall">${face(q.name)}<span class="two"><b>${esc(q.name)}</b><small>${esc(q.phone)} · ${esc(q.about)}</small><small${q.lang ? ` lang="${q.lang}"` : ''}>${esc(q.text)}</small>${pill(esc(_('via {number}', { number: q.via })))}</span><span class="side"><small class="${q.wait >= 10 ? 'bad' : 'warn'}">${_('{n} min', { n: q.wait + Math.floor(s.sec / 60) })}</small>${btn(`assign:${q.id}`, _('Assign'), 'pb pri', _('Assign {n}', { n: q.name }))}</span></div>`).join('') || `<p class="empty">${icon('list', 26)}${_('No leads waiting.')}</p>`}`);
  } else if (at.name === 'team') {
    const on = s.team.filter((m) => m.state === 'ONLINE').length, used = Math.round((100 * s.team.reduce((a, m) => a + m.load, 0)) / s.team.reduce((a, m) => a + (m.state === 'LEAVE' ? 0 : m.max), 0));
    body = page('Team', '', `<p class="note">${_('{on} online · 1 on break · 1 on leave · capacity used {used} %', { on, used })}</p>${s.team.map((m) => `<div class="row tall">${face(m.name)}<span class="two mate"><span class="line"><b>${esc(m.name)}</b>${status(m.state)}</span><span class="line"><small>${_('Open leads')}</small><b>${_('{n} of {max}', { n: m.load, max: m.max })} · ${Math.round((100 * m.load) / m.max)} %</b></span>${load(m)}<span class="line"><small>${_('New / hr')}</small><b>${_('{n} of {max}', { n: m.hour, max: 8 })}</b></span><span class="line"><small>${_('Oldest waiting')}</small><b class="${m.oldest.startsWith('13') ? 'bad' : ''}">${m.oldest}</b></span></span></div>`).join('')}`);
  } else if (at.name === 'contacts') {
    const all = [...s.leads.map((x) => [x.name, x.product || _('Missed call'), x.last]), ...s.queue.map((q) => [q.name, q.about.split(' · ')[1], _('{n} min ago', { n: q.wait })])];
    body = page('Contacts', '', all.map(([n, p, w]) => `<div class="row">${face(n)}<span class="two"><span class="line"><b>${esc(n)}</b><small>${w}</small></span><small>${esc(p)}</small></span></div>`).join(''));
  } else if (at.name === 'kpis') {
    const by = [...s.team].filter((m) => m.state !== 'LEAVE').sort((a, b) => b.load / b.max - a.load / a.max);
    body = `<header class="chat">${back()}<h4>${_('KPIs')}</h4></header><div class="scroll pad" data-scroll="kpis"><div class="card tiles">${[['2m 10s', 'First response', '−18 s', 'ok'], ['94 %', 'Auto-assigned', '', ''], ['3', 'SLA breaches', '1 escalated', 'bad'], ['5', 'Missed calls', '4 returned', ''], ['38', 'Leads created', '+5', ''], [String(6 + s.won), 'Converted', `+${2 + s.won}`, 'ok']].map(([v, t, n, c]) => `<p><b class="${c}">${/[a-z]/.test(v) ? _(v) : v}</b><small>${_(t)}</small><small class="${n.startsWith('+') || n.startsWith('−') ? 'ok' : ''}">${/[a-z]/.test(n) ? _(n) : n}</small></p>`).join('')}</div>
      <div class="card"><b>${_('Load per rep, now')}</b>${by.map((m) => `<div class="row slim">${face(m.name, 'sm')}<span class="two"><span class="line"><span>${esc(m.name)}</span><small>${m.load}/${m.max} · ${_('{n} free', { n: m.max - m.load })}</small></span>${load(m)}</span></div>`).join('')}</div></div>`;
  } else if (at.name === 'gone') {
    body = `<header class="chat">${back()}<h4>${_('Conversation')}</h4></header><div class="scroll"><p class="empty">${icon('user', 26)}${_('This lead is not in your inbox. It may have been reassigned.')}${btn('back', _('Back to the list'), 'bt')}</p></div>`;
  } else if (at.name === 'locked') {
    body = `<div class="locked">${lockFace(s, at.alert ? btn(`wake:${at.alert}`, alertCard('New lead', 'Reply within 5 minutes.'), 'alert') : '')}</div>`;
  } else if (at.name === 'lead' && l) {
    const live = l.status === 'open';
    const strip = live
      ? `${timer(s, l, true)}${btn('stage', `${stageName(l.stage)} ${icon('down', 13)}`, `pb ${TONE[l.stage]}`, _('Stage: {stage}', { stage: stageName(l.stage) }))}${btn('follow', `${icon('alarm', 15)}${l.follow ? ` ${whenText(l.follow)}` : ''}`, 'pb', l.follow ? '' : _('Follow-up: set date'))}${btn('book', icon('book', 15), 'pb', _('Book'))}`
      : pill(esc(l.end!), l.status === 'won' ? 'ok' : 'bad');
    const box = !live ? `<p class="note mid">${_('Closed leads are final. A manager can reopen them.')}</p>`
      : !l.msgs.length ? ''
      : l.window ? `<div class="box"><span class="field${mark === 'box' ? ' ring' : ''}" data-do="box"><textarea data-draft rows="1" maxlength="300" placeholder="${_('Type a reply…')}" aria-label="${_('Reply')}">${esc(s.draft)}</textarea>${s.draft ? '' : btn('flow', icon('flow', 17), 'ico', _('Start flow')) + btn('template', icon('template', 17), 'ico', _('Send template'))}</span>${btn('send', icon('send', 18), `round${s.draft.trim() ? ' go' : ''}`, _('Send reply'))}</div>`
      : `<div class="box">${btn('template', `<span class="field">${icon('lock', 14)} ${_('24 hours passed. Send a template.')}</span><span class="round go">${icon('template', 19)}</span>`, 'shut')}</div>`;
    body = `<header class="chat">${back()}${face(l.name, 'sm')}<span class="two"><b>${esc(l.name)}</b><small>${l.phone}</small></span>${btn('info', icon('info', 20), 'ico', _('Lead details'))}</header>
      <div class="strip"><div>${strip}</div>${btn('call', icon('phone', 16), 'pb', _('Call {n}', { n: l.name }))}</div>
      <div class="paper"><div class="scroll thread" data-scroll="lead" data-end>${l.msgs.length ? `<p class="mid">${l.id === 'meena' ? _('2 days ago') : _('Today')}</p>${l.msgs.map((m) => bubble(m, 'team')).join('')}` : `<p class="mid">${icon('missed', 12)} ${_('Missed call')} · 9:58 am</p><p class="mid">${_('This lead came from a call. There is no WhatsApp conversation yet.')}</p>`}</div>${box}</div>`;
  } else if (at.name === 'book' && l) {
    const d = k.calendar?.find((x) => x.id === s.form.doctor);
    body = `<header class="chat">${back()}<span class="two"><b>${_('Book appointment')}</b><small>${esc(l.name)}</small></span></header><div class="scroll pad" data-scroll="book"><b>${_('Doctor')}</b>${(k.calendar ?? []).map((x) => btn(`doctor:${x.id}`, `${face(x.name, 'sm')}<span class="two"><b>${x.name}</b><small>${x.note}</small></span>${s.form.doctor === x.id ? icon('check') : ''}`, `opt${s.form.doctor === x.id ? ' on' : ''}`, '', `aria-pressed="${s.form.doctor === x.id}"`)).join('')}
      ${d ? `<b>${_('Day')}</b><div class="wrapx">${d.days.map((x, i) => btn(`bookday:${i}`, `${x.label}<small>${_('{n} free', { n: x.times.length })}</small>`, `day${s.form.bookDay === i ? ' on' : ''}`, '', `aria-pressed="${s.form.bookDay === i}"`)).join('')}</div><b>${_('Time (IST)')}</b><div class="wrapx">${d.days[s.form.bookDay].times.map((t) => btn(`slot:${t}`, t, `time${s.form.slot === t ? ' on' : ''}`, '', `aria-pressed="${s.form.slot === t}"`)).join('')}</div>` : ''}</div>
      <div class="foot">${btn('notify', `<span>${_('Send confirmation on WhatsApp')}</span><i class="sw${s.form.notify ? ' on' : ''}"></i>`, 'swrow', '', `role="switch" aria-checked="${s.form.notify}"`)}${btn('savebook', `${icon('calendar', 16)} ${_('Book')}`, 'bt go', '', s.form.slot ? '' : 'disabled')}</div>`;
  }
  const locked = at.name === 'locked';
  return `<div class="status${locked ? ' inv' : ''}" aria-hidden="true"><b data-clock>${clock(s).replace(/ .m/, '')}</b><i></i><span></span></div>${body}${sheet(s, l, btn)}${s.toast ? `<p class="toast" role="status">${icon('check', 15)} ${esc(s.toast)}</p>` : ''}`;
}

/** The list of the inbox, drawn again alone while the visitor types in the search box */
export function rows(s: State): string {
  const mark = ring(s), q = s.search.trim().toLowerCase(), digits = q.replace(/\D/g, '');
  const list = open(s).filter((l) => (s.filter === 'ALL' || l.stage === s.filter) && (!q || l.name.toLowerCase().includes(q) || (digits !== '' && l.phone.replace(/\D/g, '').includes(digits))));
  return list.map((l) => {
    const m = l.msgs.at(-1 - Number(l.msgs.at(-1)?.by === 'line')), us = m && m.by !== 'customer';
    const text = l.missed ? _('Missed call · callback due') : l.stage === 'FOLLOW_UP' && l.follow ? _('Follow-up {when}', { when: whenText(l.follow) }) : m?.text ?? _('Call');
    return `<button type="button" data-do="open:${l.id}" class="row${mark === `open:${l.id}` ? ' ring' : ''}">${face(l.name)}<span class="two"><span class="line"><b>${esc(l.name)}</b><small class="${l.answered ? '' : 'new'}">${l.last}</small></span><span class="line"><small class="cut ${l.stage === 'FOLLOW_UP' ? 'warn' : ''}"${m?.lang ? ` lang="${m.lang}"` : ''}>${l.missed ? `<i class="bad">${icon('missed', 12)}</i> ` : us && l.stage !== 'FOLLOW_UP' ? `${icon('sent', 12)} ` : ''}${esc(text)}</small>${timer(s, l) || (l.answered ? '' : '<i class="dot"></i>')}${pill(stageName(l.stage), TONE[l.stage])}</span></span></button>`;
  }).join('') || `<p class="empty">${_('No leads match this filter.')}</p>`;
}

const status = (p: Presence) => `<small class="state ${p.toLowerCase()}"><i></i>${_({ ONLINE: 'Online', BREAK: 'Break', OFFLINE: 'Offline', LEAVE: 'Leave' }[p])}</small>`;
const ticks = (m: Msg) => (m.status ? `<i class="${m.status === 'read' ? 'read' : ''}">${icon(m.status === 'sent' ? 'check' : 'read', 13)}<span class="hide">${_(m.status)}</span></i>` : '');

/** One message, as the team sees it or as the customer does */
function bubble(m: Msg, side: 'team' | 'customer'): string {
  if (m.by === 'line') return side === 'team' ? `<p class="mid">${icon('owner', 12)} ${esc(m.text)} · ${m.at}</p>` : '';
  const time = (extra = '') => `<time>${extra}${m.at}${side === 'team' ? ticks(m) : ''}</time>`, lang = m.lang ? ` lang="${m.lang}"` : '';
  if (side === 'customer') {
    if (m.by === 'bot') return `<p class="msg">${esc(m.text)}${time()}</p><p class="msg mine">${esc(m.answer!)}${time()}</p>`;
    return `<p class="msg${m.by === 'customer' ? ' mine' : ''}"${lang}>${esc(m.text)}${time()}</p>`;
  }
  return `<p class="msg${m.by === 'customer' ? '' : ' mine'}"${lang}>${esc(m.text)}${m.answer ? ` → ${esc(m.answer)}` : ''}${time(m.by === 'bot' || m.by === 'auto' ? icon('bot', 13) : '')}</p>`;
}

type Btn = (key: string, inner: string, cls?: string, label?: string, extra?: string) => string;
function sheet(s: State, l: Lead | undefined, btn: Btn): string {
  if (!s.sheet) return '';
  const wrap = (title: string, body: string, foot = '') => `<div class="scrim" data-do="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h4>${esc(title)}</h4>${btn('close', icon('x', 19), 'ico', _('Close'))}</header><div class="in">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`;
  const cancel = btn('close', _('Cancel'), 'bt'), dot = (tone: string) => `<i class="big ${tone}"></i>`;
  const name = s.sheet.name;
  if (name === 'stage' && l) return wrap(_('Move to'), NEXT[l.stage].map((x) => btn(`move:${x}`, `${dot(TONE[x])}${stageName(x)}`, 'item')).join('') + '<hr />' + btn('won', `${dot('ok')}${_('Converted')}`, 'item') + btn('lost', `${dot('bad')}${_('Lost')}`, 'item bad'));
  if (name === 'won' && l) return wrap(_('Mark as converted'), `<label class="inp">${_('Deal value (₹), optional')}<input data-value inputmode="numeric" autocomplete="off" maxlength="9" value="${l.value ?? ''}" /></label>`, cancel + btn('savewon', _('Mark as converted'), 'bt go'));
  if (name === 'lost') return wrap(_('Mark as lost'), `<div role="radiogroup" aria-label="${_('Reason')}">${LOST.map((r) => btn(`reason:${r}`, `${_(r)}${s.form.reason === r ? icon('check') : ''}`, `item${s.form.reason === r ? ' on' : ''}`, '', `role="radio" aria-checked="${s.form.reason === r}"`)).join('')}</div>`, cancel + btn('savelost', _('Mark as lost'), 'bt red', '', s.form.reason ? '' : 'disabled'));
  if (name === 'follow') return wrap(_('Next follow-up'), `${l?.follow ? btn('clearfollow', `${icon('check', 15)} ${_('Mark done')}`, 'bt') : ''}<div class="pair2"><label class="inp">${_('Date')}<select data-set="day">${DAYS.map((d, i) => `<option value="${i}"${s.form.day === i ? ' selected' : ''}>${_(d)}</option>`).join('')}</select></label><label class="inp">${_('Time')}<select data-set="time">${[...new Set([...TIMES, s.form.time])].map((t) => `<option${s.form.time === t ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`, cancel + btn('savefollow', _('Save'), 'bt go'));
  if (name === 'template' && l) {
    const t = templates(s, l);
    return wrap(_('Send a template'), `<p class="note">${_('WhatsApp allows only approved messages outside the 24-hour window. The customer gets this text on WhatsApp.')}</p><div class="chips flat">${(['UTILITY', 'MARKETING'] as const).map((c) => btn(`cat:${c}`, `${_(c === 'UTILITY' ? 'Utility' : 'Marketing')} <i>1</i>`, `chip${s.form.tpl === c ? ' on' : ''}`, '', `aria-pressed="${s.form.tpl === c}"`)).join('')}</div><div class="opt on tpl"><b>${t[s.form.tpl].name}</b><p class="msg mine">${esc(t[s.form.tpl].text)}</p></div>`, cancel + btn('sendtpl', _('Send to customer'), 'bt go'));
  }
  if (name === 'assign') {
    const id = (s.sheet as { id: string }).id, q = s.queue.find((x) => x.id === id)!;
    return wrap(_('Assign {n} to…', { n: q.name }), `<div role="radiogroup" aria-label="${_('Rep')}">${[...s.team].sort((a, b) => Number(b.state === 'ONLINE') - Number(a.state === 'ONLINE') || a.load / a.max - b.load / b.max).map((m) => btn(`pick:${m.id}`, `<span class="two"><span class="line"><b>${m.name}</b>${status(m.state)}</span><span class="line">${load(m)}<small>${m.load}/${m.max}</small></span></span>${s.form.pick === m.id ? icon('check') : ''}`, `item${s.form.pick === m.id ? ' on' : ''}`, '', `role="radio" aria-checked="${s.form.pick === m.id}" ${m.state === 'LEAVE' ? 'disabled' : ''}`)).join('')}</div>`, cancel + btn('saveassign', _('Assign'), 'bt go', '', s.form.pick ? '' : 'disabled'));
  }
  const pages = s.role === 'manager' ? ['Alerts', 'Appointments', 'Templates', 'Flows', 'Broadcasts'] : ['Templates', 'Flows', 'Broadcasts'];
  return wrap(_('More'), (s.role === 'manager' ? btn('kpis', `${icon('kpi')} ${_('KPIs')}`, 'item') : '') + pages.map((p) => btn(`elsewhere:${p}`, `${icon(p === 'Appointments' ? 'calendar' : p === 'Alerts' ? 'bell' : p === 'Flows' ? 'flow' : p === 'Templates' ? 'template' : 'users')} ${_(p)}`, 'item')).join(''));
}

const alertCard = (h: string, p: string) => `<img src="/favicon.svg" alt="" width="32" height="32" /><span><b>${h}</b><small>${p}</small></span>`;
const lockFace = (s: State, alert: string) => `<b class="hour" data-clock>${clock(s).replace(/ .m/, '')}</b>${alert}`;

/** Whose phone is beside, and whether the last tap reached it */
export function otherName(s: State): string {
  const o = s.other;
  return o.kind === 'mate' ? _('{n}’s phone', { n: first(o.name) }) : _('{n}’s phone', { n: first(s.leads.find((l) => l.id === o.id)?.name ?? _('Ravi Kumar')) });
}
export function otherView(s: State): string {
  const o = s.other;
  if (o.kind === 'mate') return `<div class="locked">${lockFace(s, o.alert ? `<div class="alert pop">${alertCard(o.alert, o.text)}</div>` : '')}</div>`;
  const l = s.leads.find((x) => x.id === o.id);
  if (!l) return `<div class="locked">${lockFace(s, '')}</div>`;
  if (o.kind === 'ring') return `<div class="locked call"><p>${_('Incoming call')}</p>${face(_('Asha Verma'), 'xl')}<b>+91 90040 11873</b><small>${esc(kindOf(s).business)}</small><div aria-hidden="true"><i class="no">${icon('phone', 20)}</i><i class="yes">${icon('phone', 20)}</i></div></div>`;
  if (!l.msgs.length) return `<div class="locked">${lockFace(s, '')}</div>`;
  return `<header class="chat wa">${face(kindOf(s).business, 'sm')}<span class="two"><b>${esc(kindOf(s).business)}</b><small>${_('Business account')}</small></span></header><div class="paper"><div class="scroll thread" data-end>${l.msgs.map((m) => bubble(m, 'customer')).join('')}</div></div>`;
}
