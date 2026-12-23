// Coaching rules. Pure functions: no screen, no storage, no clock.

export const AREAS = ['legs', 'push', 'pull', 'core'];
export const CLASS_AREAS = { upper: ['push', 'pull'], lower: ['legs'], full: AREAS, cardio: ['core'] };
export const DUE_AFTER = 7;

export const SLOTS = {
  full: ['squat', 'chest', 'row', 'hinge', 'shoulders', 'core'],
  upper: ['chest', 'pulldown', 'shoulders', 'row', 'arms', 'core'],
  lower: ['squat', 'hinge', 'single-leg', 'hamstrings', 'calves', 'core'],
};

// ---- Dates are 'YYYY-MM-DD' strings in local time; arithmetic is done in UTC so clock changes can't shift a day.
export const isoDate = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
export const addDays = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

export const parseNumber = text => {
  const t = String(text ?? '').trim().replace(',', '.');
  return /^\d+(\.\d*)?$/.test(t) ? Number(t) : null;
};

export const entryAreas = e => (e.kind === 'class' ? CLASS_AREAS[e.type] : e.kind === 'gym' ? e.areas || [] : []);

export function coverage(entries, today) {
  const done = entries.filter(e => e.status === 'done' && e.date <= today);
  const history = Math.max(0, ...done.map(e => daysBetween(e.date, today)));
  return Object.fromEntries(AREAS.map(area => {
    const ages = done.filter(e => entryAreas(e).includes(area)).map(e => daysBetween(e.date, today));
    const days = ages.length ? Math.min(...ages) : null;
    return [area, { days, due: (days ?? history) >= DUE_AFTER }];
  }));
}

export const unresolved = (entries, today) =>
  entries.filter(e => e.status === 'planned' && e.kind !== 'gym' && e.date < today).sort((a, b) => (a.date < b.date ? -1 : 1));

export function suggest(entries, today) {
  const near = (e, before, after) => {
    const d = daysBetween(today, e.date);
    return e.status === 'done' ? d <= 0 && d >= -before : d >= 0 && d <= after;
  };
  const close = entries.filter(e => near(e, 1, 1));
  const busy = area => close.filter(e => entryAreas(e).includes(area));
  const legsBusy = busy('legs');
  const upperBusy = [...busy('push'), ...busy('pull')];
  const lightLegs = close.some(e => e.kind === 'run');
  const make = (focus, reason, light = false) => ({ focus, light, lightLegs, reason, legsBusy: legsBusy.length > 0, upperBusy: upperBusy.length > 0 });
  const cause = list => (list.some(e => e.status === 'planned') ? 'you have a class coming up that works them' : 'you worked them in the last day');

  if (legsBusy.length && upperBusy.length)
    return make('full', 'Your whole body is already busy around today, so this is a short, light session. Resting is a good choice too.', true);
  if (legsBusy.length) return make('upper', `Upper body today. Your legs get a break because ${cause(legsBusy)}.`);
  if (upperBusy.length) return make('lower', `Legs today. Your arms, chest and back get a break because ${cause(upperBusy)}.`);

  const c = coverage(entries, today);
  const age = area => c[area].days ?? 99;
  const upper = Math.max(age('push'), age('pull'));
  const upperDue = c.push.due || c.pull.due;
  const span = days => (days === 99 ? 'none logged yet' : `last trained ${days} days ago`);

  if (upperDue && !c.legs.due) return make('upper', `Your classes have been missing upper body (${span(upper)}).`);
  if (c.legs.due && !upperDue) return make('lower', `Your classes have been missing legs (${span(age('legs'))}).`);
  if (c.legs.due && upperDue) return make('full', "It's been a week or more for both legs and upper body, so this covers everything.");
  if (upper - age('legs') >= 2) return make('upper', `Upper body has waited longest (${span(upper)}).`);
  if (age('legs') - upper >= 2) return make('lower', `Legs have waited longest (${span(age('legs'))}).`);
  return make('full', 'Nothing is lagging behind, so this is a balanced full-body session.');
}

export function buildSession({ focus, light = false, lightLegs = false }, exercises) {
  return SLOTS[focus].map(slot => {
    const e = exercises.find(x => x.slot === slot);
    return { exId: e.id, slot, sets: light || (lightLegs && e.area === 'legs') ? 2 : 3 };
  });
}

export function progress(exercise, sets, feedback) {
  const done = sets.filter(s => s.done);
  const [min, max] = exercise.reps;
  const weighted = exercise.unit === 'kg' || exercise.unit === 'hand';
  const kg = weighted && done.length ? done[done.length - 1].kg : null;
  if (kg === null || kg === undefined) {
    const word = exercise.unit === 'secs' ? 'seconds' : 'reps';
    const message = feedback === 'hard' ? `Do fewer ${word} if you need to. Stop while your form is still good.`
      : `Try a few more ${word}, up to ${max} per set.`;
    return { kg: null, message };
  }
  const working = done.filter(s => s.kg === kg);
  const all = n => working.length >= 2 && working.every(s => s.reps >= n);
  if (feedback === 'hard') {
    if (!working.some(s => s.reps < min)) return { kg, message: `Stay at ${kg} kg and let it get easier.` };
    const lower = Math.max(Math.min(kg, exercise.step), kg - exercise.step);
    return { kg: lower, message: lower < kg ? `Drop to ${lower} kg. That's normal while you find your weight.` : `Stay at ${kg} kg, with fewer reps.` };
  }
  if (all(feedback === 'easy' ? min : max)) return { kg: kg + exercise.step, message: `Go up to ${kg + exercise.step} kg.` };
  return { kg, message: `Stay at ${kg} kg and aim for ${max} reps in every set.` };
}

export function sessionAreas(items, exercises) {
  const areas = items.filter(i => i.sets.filter(s => s.done).length >= 2)
    .map(i => exercises.find(e => e.id === i.exId)?.area).filter(Boolean);
  return AREAS.filter(a => areas.includes(a));
}
