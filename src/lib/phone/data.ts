/** Who and what is on the phone of /mobile-app: example data for each kind of business (docs/plans/39-website.md, section 9). */
export type KindId = 'shop' | 'clinic' | 'institute' | 'property' | 'service';

export interface Doctor { id: string; name: string; note: string; days: { label: string; times: string[] }[] }

export interface Kind {
  business: string;
  /** Ravi: a new lead with the clock running. He answers `reply` with `back`, and `reply2` with `back2`. */
  ravi: { product: string; ask: string; reply: string; back: string; reply2: string; back2: string };
  /** Meena wrote more than a day ago, so only a template may be sent */
  meena: { product: string; us: string; said: string; back: string };
  arjun: { product: string; said: string };
  suresh: { product: string; said: string; value: string };
  /** Waiting in the queue, shortest wait first. `door` is the number they wrote to: 0 or 1 of `doors` in businesses.ts. */
  queue: { id: string; name: string; phone: string; about: string; text: string; lang?: string; door: 0 | 1; wait: number }[];
  /** The people who can be booked. Only the clinic has them until plan 40 (words for any business) is released. */
  calendar?: Doctor[];
}

const ANITA = { id: 'anita', name: 'Anita Rao', phone: '+91 98••• ••842' };
const KAVITA = { id: 'kavita', name: 'Kavita Menon', phone: '+91 99••• ••000' };
const VIKAS = { id: 'vikas', name: 'Vikas Deshmukh', phone: '+91 97••• ••219' };

export const KINDS: Record<KindId, Kind> = {
  shop: {
    business: 'Lake Road Home',
    ravi: { product: 'Sofas', ask: 'Can you deliver the grey sofa by Friday?', reply: 'Yes, on Friday before 6 pm. Shall I book the delivery?', back: 'Sounds good. I will check at home and tell you tomorrow.', reply2: 'Of course. I will write to you tomorrow.', back2: 'Thank you!' },
    meena: { product: 'Beds', us: 'The teak bed comes in two sizes.', said: 'I will measure the room first', back: 'Yes. What does the large one cost?' },
    arjun: { product: 'Tables', said: 'Let me decide after lunch' },
    suresh: { product: 'Wardrobes', said: 'We will take it. Please send the bill.', value: '38000' },
    queue: [
      { ...ANITA, about: 'Hindi · Beds', text: 'Is delivery available in Pune?', door: 1, wait: 6 },
      { ...KAVITA, about: 'Hindi · Tables', text: 'क्या कल डिलीवरी हो सकती है?', lang: 'hi', door: 0, wait: 9 },
      { ...VIKAS, about: 'English · Wardrobes', text: 'Do you make wardrobes to size?', door: 0, wait: 12 },
    ],
  },
  clinic: {
    business: 'Lake Road Clinic',
    ravi: { product: 'General physician', ask: 'Is Dr. Rohan free tomorrow morning?', reply: 'Yes, he has free times tomorrow morning. Shall I book one for you?', back: 'Yes please. Any time before noon.', reply2: 'I am booking it now. You will get the time here.', back2: 'Thank you!' },
    meena: { product: 'Health check', us: 'The health check takes about an hour.', said: 'I will look at my calendar', back: 'Yes. Is Saturday possible?' },
    arjun: { product: 'Dentist', said: 'Let me ask at work about the day' },
    suresh: { product: 'General physician', said: 'Saturday suits us. We will come.', value: '600' },
    queue: [
      { ...ANITA, about: 'Hindi · Dentist', text: 'Are you open on Sunday?', door: 1, wait: 6 },
      { ...KAVITA, about: 'Hindi · General physician', text: 'क्या कल का समय मिल सकता है?', lang: 'hi', door: 0, wait: 9 },
      { ...VIKAS, about: 'English · Health check', text: 'What is included in the health check?', door: 0, wait: 12 },
    ],
    calendar: [
      { id: 'rohan', name: 'Dr. Rohan Shetty', note: 'General physician · English, Hindi · ₹600', days: [{ label: 'Tomorrow', times: ['10:30 am', '11:00 am', '11:30 am', '4:30 pm'] }, { label: 'In 2 days', times: ['10:00 am', '5:00 pm'] }] },
      { id: 'meera', name: 'Dr. Meera Kapoor', note: 'General physician · English, Marathi · ₹500', days: [{ label: 'Tomorrow', times: ['3:00 pm', '3:30 pm'] }, { label: 'In 2 days', times: ['10:15 am', '11:15 am', '12:15 pm'] }] },
    ],
  },
  institute: {
    business: 'Lake Road Institute',
    ravi: { product: 'Spoken English', ask: 'When does the next spoken English batch start?', reply: 'On 5 January, 6 to 7 pm. Would you like to come to a trial class?', back: 'Yes. I will check my timings and tell you tomorrow.', reply2: 'Of course. I will write to you tomorrow.', back2: 'Thank you!' },
    meena: { product: 'Accounting', us: 'The accounting course runs for three months.', said: 'I will talk to my father first', back: 'Yes. Can I pay in two parts?' },
    arjun: { product: 'Computer basics', said: 'I will tell you after my exam today' },
    suresh: { product: 'Spoken English', said: 'My son will join. Where do I pay?', value: '6500' },
    queue: [
      { ...ANITA, about: 'Hindi · Accounting', text: 'Is there a weekend batch?', door: 0, wait: 6 },
      { ...KAVITA, about: 'Hindi · Spoken English', text: 'फ़ीस कितनी है?', lang: 'hi', door: 0, wait: 9 },
      { ...VIKAS, about: 'English · Computer basics', text: 'When will I get my certificate?', door: 1, wait: 12 },
    ],
  },
  property: {
    business: 'Lake Road Homes',
    ravi: { product: '2 BHK', ask: 'Is the 2 BHK at Lake Road still available?', reply: 'Yes, two are left on the fourth floor. Would Saturday suit you for a visit?', back: 'Maybe. I will ask my family and tell you tomorrow.', reply2: 'Of course. I will write to you tomorrow.', back2: 'Thank you!' },
    meena: { product: '3 BHK', us: 'The 3 BHK has two parking places.', said: 'We are looking at one more project', back: 'Yes. Can we see it on Sunday?' },
    arjun: { product: 'Rentals', said: 'I will speak to my flatmate today' },
    suresh: { product: '2 BHK', said: 'We will take the flat on the fourth floor.', value: '6500000' },
    queue: [
      { ...ANITA, about: 'Hindi · Rentals', text: 'Is the one-room flat furnished?', door: 1, wait: 6 },
      { ...KAVITA, about: 'Hindi · 3 BHK', text: 'क्या पार्किंग मिलेगी?', lang: 'hi', door: 0, wait: 9 },
      { ...VIKAS, about: 'English · 2 BHK', text: 'When is it ready to move in?', door: 0, wait: 12 },
    ],
  },
  service: {
    business: 'Lake Road Repairs',
    ravi: { product: 'AC repair', ask: 'My AC is not cooling. Can someone come today?', reply: 'Yes, between 4 and 6 pm. Please send me your address.', back: '14 Lake Road, second floor. Please ask me tomorrow if it still works.', reply2: 'Thank you. I will write to you tomorrow.', back2: 'Great, thanks!' },
    meena: { product: 'Washing machine', us: 'A new pump costs about ₹1,800.', said: 'I will think about it', back: 'Yes. Can you come on Monday?' },
    arjun: { product: 'Plumbing', said: 'I will be home after 4' },
    suresh: { product: 'AC service', said: 'It works well now. Thank you.', value: '1200' },
    queue: [
      { ...ANITA, about: 'Hindi · Fridge', text: 'The fridge makes noise again', door: 1, wait: 6 },
      { ...KAVITA, about: 'Hindi · AC repair', text: 'क्या आज कोई आ सकता है?', lang: 'hi', door: 0, wait: 9 },
      { ...VIKAS, about: 'English · Plumbing', text: 'Do you also fit water heaters?', door: 0, wait: 12 },
    ],
  },
};

export type Presence = 'ONLINE' | 'BREAK' | 'OFFLINE' | 'LEAVE';
export interface Mate { id: string; name: string; load: number; max: number; hour: number; state: Presence; oldest: string }
/** The team. Asha is the visitor. Neha is the least busy one online, so what Asha misses goes to her. */
export const TEAM: Mate[] = [
  { id: 'asha', name: 'Asha Verma', load: 18, max: 30, hour: 3, state: 'ONLINE', oldest: '1 min' },
  { id: 'kiran', name: 'Kiran Rao', load: 0, max: 30, hour: 0, state: 'LEAVE', oldest: 'None' },
  { id: 'neha', name: 'Neha Joshi', load: 6, max: 15, hour: 2, state: 'ONLINE', oldest: 'None' },
  { id: 'rahul', name: 'Rahul Mehta', load: 9, max: 30, hour: 0, state: 'OFFLINE', oldest: '13 min' },
  { id: 'vikram', name: 'Vikram Singh', load: 25, max: 30, hour: 4, state: 'BREAK', oldest: 'None' },
];

export type StopId = 'reply' | 'follow' | 'template' | 'call' | 'book' | 'close' | 'closed' | 'late' | 'queue' | 'team' | 'kpis';
export const STOPS: { id: StopId; role: 'rep' | 'manager'; name: string }[] = [
  { id: 'reply', role: 'rep', name: 'Reply before the clock runs out' },
  { id: 'follow', role: 'rep', name: 'Plan a follow-up' },
  { id: 'template', role: 'rep', name: 'Write after 24 hours' },
  { id: 'call', role: 'rep', name: 'Return a missed call' },
  { id: 'book', role: 'rep', name: 'Book a visit' },
  { id: 'close', role: 'rep', name: 'Close a sale' },
  { id: 'closed', role: 'rep', name: 'Get leads with the app closed' },
  { id: 'late', role: 'rep', name: 'Let the clock run out' },
  { id: 'queue', role: 'manager', name: 'Give a waiting lead to someone' },
  { id: 'team', role: 'manager', name: 'See who is getting full' },
  { id: 'kpis', role: 'manager', name: 'Read the day in numbers' },
];
