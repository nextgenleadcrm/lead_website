/**
 * The routing rule of Lead Desk in small, for the live floor on the home page and the board on How it works. The real one is
 * crmservice's RoutingEngine (docs/plans/04-routing-engine.md and 35-number-routing.md): change this when that changes.
 */
export interface Rep { name: string; load: number; max: number; state: 'online' | 'break' | 'off'; numbers: number[] }

export type Why = 'number' | 'break' | 'off' | 'full' | 'tried' | 'busier' | 'chosen' | 'returning';

export interface Choice { winner: number | null; why: Why[] }

/** Who gets a lead that came in on a number. `known` is who helped this customer in the last 30 days; `tried` are those who did not reply. */
export function choose(reps: Rep[], number: number, known: number | null = null, tried: number[] = []): Choice {
  const why: Why[] = reps.map((r, i) => !r.numbers.includes(number) ? 'number' : tried.includes(i) ? 'tried'
    : r.state === 'break' ? 'break' : r.state === 'off' ? 'off' : r.load >= r.max ? 'full' : 'busier');
  const free = why.flatMap((w, i) => (w === 'busier' ? [i] : []));
  if (known !== null && free.includes(known)) { why[known] = 'returning'; return { winner: known, why }; }
  let winner: number | null = null;
  for (const i of free) if (winner === null || reps[i].load / reps[i].max < reps[winner].load / reps[winner].max) winner = i;
  if (winner !== null) why[winner] = 'chosen';
  return { winner, why };
}
