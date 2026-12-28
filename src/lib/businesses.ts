/** The kinds of business the site speaks to. The signs of the live floor on the home page and the page Who it's for are made from this list. */
import type { LineName } from './iso';

export interface Business {
  id: string; name: string; short: string; line: LineName;
  /** Its two written numbers; the third line is always the phone line */
  doors: [string, string];
  ask: string; reply: string; who: string;
  /** What Lead Desk does for it. Only what is built (docs/plans/39-website.md, section 4). */
  points: string[];
}

export const BUSINESSES: Business[] = [
  { id: 'shop', name: 'Shops and showrooms', short: 'Shop', line: 'marigold', doors: ['Sales', 'Service'], who: 'Leela',
    ask: 'Do you have this sofa in grey? Can you deliver to Thane?', reply: 'Hello Leela, yes, in grey and in blue. Delivery to Thane takes 4 days. Shall I note your address?',
    points: ['The first question asks which product, so the lead reaches someone who knows it.', 'Product, quantity, size and delivery address stay with the chat.', 'A follow-up brings a quiet customer back on the day you chose.'] },
  { id: 'clinic', name: 'Clinics and hospitals', short: 'Clinic', line: 'teal', doors: ['Appointments', 'Enquiries'], who: 'Asha',
    ask: 'Is Dr. Rohan free tomorrow morning?', reply: 'Hello Asha, yes, at 11:00. Shall I book it for you?',
    points: ['Free times come from each doctor’s own days.', 'Confirmations go out by themselves, and reminders 24 hours and 2 hours before.', 'The AI assistant can answer at night, with rules written for hospitals.'] },
  { id: 'institute', name: 'Institutes and schools', short: 'Institute', line: 'blue', doors: ['Admissions', 'Students'], who: 'Imran',
    ask: 'When does the next spoken English batch start?', reply: 'Hello Imran, on 5 January, 6 to 7 pm. Would you like to come to a trial class?',
    points: ['Course, branch and language are asked before a person joins.', 'Every parent who wants to think it over gets a follow-up on a date.', 'Tell the people who agreed to hear from you about a new batch, and see who answered.'] },
  { id: 'property', name: 'Property and builders', short: 'Property', line: 'rose', doors: ['New projects', 'Rentals'], who: 'Joseph',
    ask: 'Is the 2 BHK at Lake Road still available?', reply: 'Hello Joseph, yes, two are left on the fourth floor. Would Saturday suit you for a visit?',
    points: ['Each project can have its own number and its own team.', 'A buyer who comes back goes to the person who knows them.', 'A lost lead keeps its reason, such as price or bought elsewhere.'] },
  { id: 'service', name: 'Home services and repairs', short: 'Repairs', line: 'teal', doors: ['New jobs', 'Complaints'], who: 'Kavita',
    ask: 'My AC is not cooling. Can someone come today?', reply: 'Hello Kavita, yes, between 4 and 6 pm. Please send me your address.',
    points: ['A missed call becomes a task to call back, with its own clock.', 'Photos and voice notes of the problem open in the chat.', 'Each area can be a branch with its own people.'] },
];
