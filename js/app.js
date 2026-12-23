// Screens and taps. Every button carries data-act (what to do) and data-v (with what).
import { AREAS, DUE_AFTER, coverage, suggest, buildSession, progress, sessionAreas, unresolved, parseNumber, addDays, daysBetween, isoDate, entryAreas } from './coach.js';
import { load, save, parseBackup, emptyState } from './store.js';
import { EXERCISES, WARMUPS } from './data/exercises.js';
import { GUIDE } from './data/guide.js';
import { figure } from './figures.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const byId = id => EXERCISES.find(e => e.id === id);
const today = () => isoDate(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const AREA_NAME = { legs: 'Legs', push: 'Push', pull: 'Pull', core: 'Core' };
const AREA_HINT = { legs: 'Thighs, bum', push: 'Chest, shoulders', pull: 'Back', core: 'Stomach' };
const FOCUS = { upper: 'Upper body', lower: 'Lower body', full: 'Full body', cardio: 'Cardio or core' };

let S = load(localStorage);
const ui = { tab: 'today', page: null, preview: null, workout: !!S.active, sheetDate: null };

// ---- Saving and small helpers
let warned = false;
function commit() {
  if (!save(localStorage, S) && !warned) { warned = true; toast("Your phone couldn't save that. Free up some storage."); }
}
let toastTimer, toastAction;
function hideToast() { clearTimeout(toastTimer); toastAction = null; $('toast').innerHTML = ''; }
function toast(text, label, action) {
  clearTimeout(toastTimer);
  toastAction = action;
  $('toast').innerHTML = `<div><span>${esc(text)}</span>${label ? `<button class="text" data-act="toast">${label}</button>` : ''}</div>`;
  toastTimer = setTimeout(hideToast, 5000);
}
function dayName(date) {
  const d = daysBetween(today(), date);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  return new Date(date + 'T12:00').toLocaleDateString('en-GB', Math.abs(d) < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'short' });
}
const entryName = e => (e.kind === 'run' ? 'Run' : e.kind === 'class' ? `ToneLAB: ${FOCUS[e.type].toLowerCase()}` : e.focus ? `Gym: ${FOCUS[e.focus].toLowerCase()}` : 'Gym');
const target = (ex, n) => `${n} sets of ${ex.reps[0]}-${ex.reps[1]} ${ex.unit === 'secs' ? 'seconds' : 'reps'}`;
const points = list => `<ul class="points">${list.map(t => `<li>${t}</li>`).join('')}</ul>`;
const back = label => `<div class="top"><button class="text" data-act="back">${label}</button></div>`;
const demo = ex => `<a class="secondary" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' how to beginner form')}">Watch a demo on YouTube</a>`;
const exerciseRow = (ex, sub, act, v) => `<li class="tap"><button class="item" data-act="${act}" data-v="${v}"><i class="dot ${ex.area || ''}"></i><span><b>${ex.name}</b><small>${sub}</small></span></button></li>`;

// ---- Today
function plate(area, { days, due }) {
  const R = 38, C = 2 * Math.PI * R;
  const left = days === null ? 0 : Math.max(0, 1 - days / DUE_AFTER);
  const when = days === null ? 'Not logged' : days === 0 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`;
  return `<div class="plate ${due ? 'due' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="${R}"/>
    ${left ? `<circle cx="50" cy="50" r="${R}" style="stroke:var(--${area})" stroke-dasharray="${left * C} ${C}" transform="rotate(-90 50 50)"/>` : ''}
    <text x="50" y="61">${due ? '!' : days === null ? '?' : days}</text></svg>
    <b>${AREA_NAME[area]}</b><span>${due ? `Due<br>${days === null ? '' : when}` : when}</span></div>`;
}

function headline(c) {
  if (!S.entries.some(e => e.status === 'done')) return ["Let's see where you stand", 'Log your last few ToneLAB classes. Then I can spot what they\'re missing.'];
  const due = AREAS.filter(a => c[a].due);
  if (!due.length) return ["You're covered", 'Nothing is overdue. Go to the gym if you fancy it, or rest.'];
  if (due.length === 4) return ['Everything is due', 'Any class or a full-body gym session will sort that.'];
  const names = due.includes('push') && due.includes('pull') ? ['Upper body', ...due.filter(a => a === 'legs' || a === 'core').map(a => AREA_NAME[a].toLowerCase())]
    : due.map((a, i) => (i ? AREA_NAME[a].toLowerCase() : AREA_NAME[a]));
  const verb = names.length > 1 || due[0] === 'legs' ? 'are' : 'is';
  return [`${names.join(' and ')} ${verb} due`, 'Look for a class that covers it, or do it at the gym.'];
}

function viewToday() {
  const t = today(), c = coverage(S.entries, t), [title, sub] = headline(c);
  const ask = unresolved(S.entries, t);
  const next = S.entries.filter(e => e.status === 'planned' && (e.date === t || e.date === addDays(t, 1))).sort((a, b) => (a.date < b.date ? -1 : 1));
  const tips = GUIDE.filter(g => ['etiquette', 'weight', 'tonelab'].includes(g.id)).flatMap(g => g.items);
  const tip = tips[daysBetween('2026-01-01', t) % tips.length];
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  return `<div class="top"><span>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</span><button class="text" data-act="page" data-v="settings">Settings</button></div>
    <h1>${title}</h1><p class="soft">${sub}</p>
    <div class="plates">${AREAS.map(a => plate(a, c[a])).join('')}</div>
    ${ask.map(e => `<div class="card"><h3>Did you make it?</h3><p class="soft">${dayName(e.date)}, ${entryName(e)}</p><div class="row"><button class="primary" style="margin:0" data-act="done" data-v="${e.id}">Yes</button><button class="secondary" data-act="missed" data-v="${e.id}">No</button></div></div>`).join('')}
    ${next.length ? `<h2>Coming up</h2><ul class="list">${next.map(e => `<li>${entryHtml(e, dayName(e.date) + ', ')}</li>`).join('')}</ul>` : ''}
    <div class="stack" style="margin-top:24px"><button class="primary" data-act="gym">I'm going to the gym</button><button class="secondary" data-act="log">Log a class or run</button></div>
    ${installed || S.seen.install ? '' : `<div class="note"><b>Add this to your Home Screen first</b>In Safari, tap Share, then Add to Home Screen, and open it from there. Anything you log in Safari stays in Safari.<br><button class="text" data-act="hide-install">Got it</button></div>`}
    <h2>Good to know</h2><div class="card"><h3>${tip[0]}</h3><p class="soft">${tip[1]}</p></div>`;
}

function entryHtml(e, prefix = '') {
  const b = (act, label) => `<button class="text" data-act="${act}" data-v="${e.id}">${label}</button>`;
  const past = e.date <= today();
  let acts;
  if (e.status === 'done') acts = b('remove', 'Remove');
  else if (e.kind === 'gym') acts = (e.date === today() ? b('gym', "See today's session") : '') + b('remove', 'Remove');
  else acts = (past ? b('done', 'Done it') : '') + (e.kind === 'class' ? b('missed', "Can't make it") : b('remove', 'Remove'));
  const likely = e.kind === 'gym' && e.status === 'planned' ? `<small>Likely ${FOCUS[suggest(S.entries, e.date).focus].toLowerCase()}</small>` : '';
  return `<div class="entry"><b style="font-weight:600">${prefix}${entryName(e)}</b>${likely}<div class="acts">${acts}</div></div>`;
}

// ---- Week
function viewWeek() {
  const t = today();
  const days = Array.from({ length: 8 }, (_, i) => addDays(t, i));
  const on = d => S.entries.filter(e => e.date === d);
  const past = S.entries.filter(e => e.date < t && e.status === 'done').sort((a, b) => (a.date > b.date ? -1 : 1)).slice(0, 40);
  const label = d => { const x = new Date(d + 'T12:00'); return `<time datetime="${d}">${d === t ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' })}<small>${x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small></time>`; };
  return `<h1>Your week</h1><p class="soft">Add the classes and runs you have planned, so gym sessions fit around them.</p>
    <ul class="list" style="margin-top:20px">${days.map(d => `<li class="day">${label(d)}<div>${on(d).map(e => entryHtml(e)).join('') || '<span class="soft">Nothing yet</span>'}</div><button class="text" data-act="plan" data-v="${d}" aria-label="Add to ${dayName(d)}">Add</button></li>`).join('')}</ul>
    <h2>Done so far</h2>${past.length ? `<ul class="list">${past.map(e => `<li class="day">${label(e.date)}<div>${entryHtml(e)}</div></li>`).join('')}</ul>` : '<p class="soft">Classes, runs and gym sessions you finish will show up here.</p>'}
    <div style="margin-top:16px"><button class="secondary" data-act="log">Log something you did</button></div>`;
}

// ---- Exercises
function viewExercises() {
  const group = (title, list) => `<h2>${title}</h2><ul class="list">${list.map(e => exerciseRow(e, e.equipment + (e.familiar ? '. You may know it from class' : ''), 'exercise', e.id)).join('')}</ul>`;
  return `<h1>Exercises</h1><p class="soft">Everything your sessions can include. Have a look before you go.</p>
    ${AREAS.map(a => group(`${AREA_NAME[a]}: ${AREA_HINT[a].toLowerCase()}`, EXERCISES.filter(e => e.area === a))).join('')}${group('Arms', EXERCISES.filter(e => !e.area))}`;
}
const howTo = (ex, open) => `<details ${open ? 'open' : ''}><summary>Set up</summary>${points(ex.setup)}</details><details ${open ? 'open' : ''}><summary>How to do it</summary>${points(ex.cues)}</details><details><summary>Common mistakes</summary>${points(ex.mistakes)}</details>`;
function viewExercise(ex) {
  const lift = S.lifts[ex.id];
  return `${back('Back to exercises')}<h1>${ex.name}</h1><p class="soft">${ex.what}</p>${figure(ex)}
    <dl class="facts"><dt>Equipment</dt><dd>${ex.equipment}</dd><dt>You'll feel it in</dt><dd>${ex.feel}</dd><dt>Aim for</dt><dd>${target(ex, 3)}</dd>${lift ? `<dt>Next time</dt><dd>${esc(lift.message)}</dd>` : ''}</dl>
    ${howTo(ex, true)}<div class="note"><b>Gym tip</b>${ex.tip}</div>${demo(ex)}`;
}

// ---- Guide
const viewGuide = () => `<h1>Gym guide</h1><p class="soft">Short answers to the things nobody explains.</p>
  <ul class="list" style="margin-top:20px">${GUIDE.map(g => `<li class="tap"><button class="item" data-act="topic" data-v="${g.id}"><i hidden></i><span><b>${g.title}</b><small>${g.intro}</small></span></button></li>`).join('')}</ul>`;
const viewTopic = g => `${back('Back to guide')}<h1>${g.title}</h1><p class="soft">${g.intro}</p><ul class="list" style="margin-top:20px">${g.items.map(([h, t]) => `<li><h3>${h}</h3><p class="soft">${t}</p></li>`).join('')}</ul>`;

function viewSettings() {
  return `${back('Back to today')}<h1>Settings</h1>
    <h2>Backup</h2><p class="soft">Your log is only on this phone. Save a copy now and then in case you lose or change it.${S.lastBackup ? ` Last backup: ${dayName(S.lastBackup)}.` : ''}</p>
    <div class="stack" style="margin-top:14px"><button class="primary" data-act="backup">Save a backup</button><button class="secondary" data-act="pick-file">Restore a backup</button><input type="file" id="file" accept=".json,application/json" tabindex="-1" aria-hidden="true"></div>
    <h2>Start over</h2><p class="soft">Deletes your classes, runs, workouts and weights from this phone.</p><div style="margin-top:14px"><button class="secondary" data-act="ask-erase">Delete everything</button></div>`;
}

// ---- Before a workout
function makePreview(focus) {
  const s = suggest(S.entries, today());
  const chosen = focus || s.focus;
  const busy = (chosen !== 'upper' && s.legsBusy) || (chosen !== 'lower' && s.upperBusy);
  return { focus: chosen, light: busy, reason: chosen === s.focus ? s.reason : busy ? "You picked this yourself. It overlaps with a class or workout around today, so I've cut the sets." : 'You picked this yourself.',
    lightLegs: s.lightLegs, items: buildSession({ focus: chosen, light: busy, lightLegs: s.lightLegs }, EXERCISES) };
}
function viewPreview(p) {
  const legsCut = p.lightLegs && !p.light && p.focus !== 'upper';
  return `${back('Back to today')}<h1>${FOCUS[p.focus]}</h1><p class="soft">${p.reason}${legsCut ? " There's a run close to today, so there's a little less leg work." : ''}</p>
    <div class="seg">${['upper', 'lower', 'full'].map(f => `<button data-act="focus" data-v="${f}" aria-pressed="${f === p.focus}">${FOCUS[f]}</button>`).join('')}</div>
    <ul class="list">${p.items.map((i, n) => exerciseRow(byId(i.exId), `${target(byId(i.exId), i.sets)}. ${byId(i.exId).equipment}`, 'swap-preview', n)).join('')}</ul>
    <p class="soft small" style="margin-top:10px">About ${p.light ? 30 : 45} minutes with a warm-up. Tap an exercise to see what it is or swap it.</p>
    <div style="margin-top:20px"><button class="primary" data-act="start">Start workout</button></div>`;
}

// ---- Workout
const weighted = ex => ex.unit === 'kg' || ex.unit === 'hand';
function makeItem({ exId, slot, sets }) {
  const ex = byId(exId), kg = weighted(ex) ? S.lifts[exId]?.kg ?? null : null;
  return { exId, slot, feedback: null, sets: Array.from({ length: sets }, () => ({ kg, reps: ex.reps[0], done: false })) };
}
const doneSets = i => i.sets.filter(s => s.done).length;

function workoutTop(a) {
  return `<div class="top"><button class="text" data-act="leave">Leave</button><div class="steps" role="img" aria-label="Step ${a.index + 2} of ${a.items.length + 2}">${[...a.items, 0, 0].map((_, n) => `<i class="${n <= a.index + 1 ? 'on' : ''}"></i>`).join('')}</div></div>`;
}
function viewWorkout() {
  const a = S.active;
  if (a.index === -1) return `${workoutTop(a)}<h1>Warm up</h1><p class="soft">About 5 minutes. You should feel warm, not tired.</p>
    <ul class="list" style="margin-top:20px">${WARMUPS[a.focus].map(w => `<li>${w}</li>`).join('')}</ul>
    <div class="note"><b>Hard is fine, pain isn't</b>Stop an exercise if you feel sharp or joint pain. If you have chest pain, feel faint or struggle to breathe, stop and get help.</div>`;
  if (a.index === a.items.length) return viewSummary(a);

  const item = a.items[a.index], ex = byId(item.exId), lift = S.lifts[ex.id];
  const unit = { kg: 'kg', hand: 'kg each', body: '', secs: '' }[ex.unit], measure = ex.unit === 'secs' ? 'seconds' : 'reps';
  const all = item.sets.every(s => s.done);
  return `${workoutTop(a)}<h1>${ex.name}</h1><p class="soft">${ex.what}</p>${lift ? '' : figure(ex)}
    <p class="target">${target(ex, item.sets.length)}</p>
    <p class="soft">${lift ? `Today: ${esc(lift.message)}` : weighted(ex) ? 'First time: start with one of the lightest weights and go up until the last few reps feel slow.' : 'Go slowly and stop when your form slips.'}</p>
    <table class="sets"><thead><tr><th>Set</th>${weighted(ex) ? `<th>${unit}</th>` : ''}<th>${measure}</th><th></th></tr></thead><tbody>
    ${item.sets.map((s, n) => `<tr class="${s.done ? 'done' : ''}"><td>${n + 1}</td>${weighted(ex) ? `<td><input inputmode="decimal" data-field="kg" data-n="${n}" value="${s.kg ?? ''}" placeholder="0" aria-label="Set ${n + 1} weight"></td>` : ''}<td><input inputmode="numeric" data-field="reps" data-n="${n}" value="${s.reps ?? ''}" aria-label="Set ${n + 1} ${measure}"></td><td><button class="tick" data-act="tick" data-v="${n}" aria-pressed="${s.done}" aria-label="Set ${n + 1} done">Done</button></td></tr>`).join('')}</tbody></table>
    ${doneSets(item) ? `<div class="card" style="margin-bottom:16px"><h3>How did ${all ? 'that' : 'it'} feel?</h3><div class="feel">${[['easy', 'Easy'], ['good', 'Good'], ['hard', 'Too hard']].map(([k, l]) => `<button data-act="feel" data-v="${k}" aria-pressed="${item.feedback === k}">${l}</button>`).join('')}</div>${item.feedback ? `<p style="margin-top:12px" id="advice">Next time: ${progress(ex, item.sets, item.feedback).message}</p>` : ''}</div>` : ''}
    <button class="secondary" data-act="swap">Swap: it's taken or not for me</button>
    ${lift ? figure(ex) : ''}${howTo(ex, !lift)}
    <dl class="facts"><dt>Equipment</dt><dd>${ex.equipment}</dd><dt>You'll feel it in</dt><dd>${ex.feel}</dd></dl>
    <div class="note"><b>Gym tip</b>${ex.tip}</div>${demo(ex)}`;
}
function viewSummary(a) {
  const done = a.items.filter(doneSets), areas = sessionAreas(a.items, EXERCISES);
  if (!done.length) return `${workoutTop(a)}<h1>Nothing ticked off</h1><p class="soft">You didn't mark any sets as done, so this won't count as a workout. Go back if you forgot to tick them.</p>`;
  return `${workoutTop(a)}<h1>Good work</h1><p class="soft">${areas.length ? `This counts towards ${areas.map(x => AREA_NAME[x].toLowerCase()).join(', ')}.` : 'Two finished sets of an exercise are needed to count towards an area, but your weights are saved.'}</p>
    <h2>Next time</h2><ul class="list">${done.map(i => `<li><h3>${byId(i.exId).name}</h3><p class="soft">${progress(byId(i.exId), i.sets, i.feedback || 'good').message}</p></li>`).join('')}</ul>
    <div class="note"><b>Before you go</b>Put your weights back, wipe down your last machine and drink some water.</div>`;
}
function workoutBar(a) {
  const last = a.index === a.items.length, none = !a.items.some(doneSets);
  const next = a.index === -1 ? "I'm warm, let's start" : last ? (none ? 'Close without saving' : 'Save workout') : a.index === a.items.length - 1 ? 'Finish' : `Next: ${byId(a.items[a.index + 1].exId).name}`;
  return `<div class="dock">${a.restEnds ? '<div class="rest"><strong id="clock"></strong><span id="clock-note"></span><button class="text" data-act="more-rest">+30s</button><button class="text" data-act="skip-rest">Skip</button></div>' : ''}
    <div class="row">${a.index > -1 ? '<button class="secondary" style="flex:.45" data-act="prev">Back</button>' : ''}<button class="primary" data-act="next">${next}</button></div></div>`;
}

// ---- Rest timer. Stores the finish time, so it stays right if the phone locks or the app closes.
let audio, rang = false;
function tickClock() {
  const ends = S.active?.restEnds, el = $('clock');
  if (!ends || !el) return;
  const left = Math.ceil((ends - Date.now()) / 1000);
  el.textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Go';
  $('clock-note').textContent = left > 0 ? 'Rest' : 'Rest is over';
  if (left > 0) rang = false;
  else if (!rang) { rang = true; if (left > -3) beep(); }
}
function beep() {
  if (!audio) return;
  for (const at of [0, .25]) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + at); o.stop(audio.currentTime + at + .15);
  }
}
setInterval(tickClock, 250);
let lock = null;
async function keepAwake() {
  const want = ui.workout && document.visibilityState === 'visible';
  try {
    if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen');
    else if (!want && lock) { await lock.release(); lock = null; }
  } catch { /* not supported, or low power mode: the phone locks as usual */ }
}

// ---- Drawing
function render(scroll) {
  const inWorkout = ui.workout && S.active;
  const page = ui.page && { exercise: () => viewExercise(byId(ui.page.v)), topic: () => viewTopic(GUIDE.find(g => g.id === ui.page.v)), settings: viewSettings, preview: () => viewPreview(ui.preview) }[ui.page.name];
  $('view').innerHTML = inWorkout ? viewWorkout() : page ? page() : { today: viewToday, week: viewWeek, exercises: viewExercises, guide: viewGuide }[ui.tab]();
  $('bar').innerHTML = inWorkout ? workoutBar(S.active) : `<nav>${[['today', 'Today'], ['week', 'Week'], ['exercises', 'Exercises'], ['guide', 'Guide']].map(([k, l]) => `<button data-act="tab" data-v="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>`;
  if (!inWorkout && S.active && ui.tab === 'today' && !page) $('view').insertAdjacentHTML('afterbegin', '<div class="card" style="margin-bottom:16px"><h3>You have a workout in progress</h3><button class="primary" data-act="resume">Continue</button></div>');
  if (scroll) scrollTo(0, 0);
  tickClock(); keepAwake();
}
function sheet(html) { $('sheet').innerHTML = html; if (!$('sheet').open) $('sheet').showModal(); }
const closeSheet = () => { if ($('sheet').open) $('sheet').close(); };
const cancel = '<button class="secondary" data-act="close" style="margin-top:16px">Cancel</button>';

function logSheet(date, title) {
  const future = date > today();
  sheet(`<h2>${title}</h2><div class="date"><label for="when">When</label><input type="date" id="when" value="${date}"></div>
    <p class="soft small" style="margin-bottom:10px">ToneLAB class, by what it trained</p>
    <div class="types">${[['upper', 'Upper body', 'Arms, chest, back'], ['lower', 'Lower body', 'Legs, bum'], ['full', 'Full body', 'A bit of everything'], ['cardio', 'Cardio or core', 'Sweaty, not strength']].map(([k, l, s]) => `<button data-act="add" data-v="${k}">${l}<small>${s}</small></button>`).join('')}</div>
    <p class="soft small" style="margin:16px 0 10px">Something else</p><div class="types"><button data-act="add" data-v="run">Run<small>Any distance</small></button><button data-act="add" data-v="gym" id="gym-choice" ${future || ui.planning ? '' : 'hidden'}>Gym day<small>Session picked on the day</small></button></div>${cancel}`);
}
function swapSheet(item, act, explain) {
  const ex = byId(item.exId);
  const options = EXERCISES.filter(e => e.slot === item.slot && e.id !== item.exId);
  sheet(`${explain ? `<h2>${ex.name}</h2><p>${ex.what}</p>${figure(ex)}${demo(ex)}<h3 style="margin:22px 0 10px">Or swap it for</h3>` : `<h2>Swap ${ex.name.toLowerCase()}</h2><p class="soft" style="margin-bottom:12px">These work the same muscles.</p>`}<ul class="list">${options.map(e => exerciseRow(e, e.equipment, act, e.id)).join('')}</ul>${cancel}`);
}

function addEntry(kind) {
  const date = $('when').value || today();
  const planned = date > today() || (ui.planning && date === today());
  if (kind === 'gym' && !planned) return toast('Use "I\'m going to the gym" to record a gym session.');
  const e = { id: uid(), kind: ['run', 'gym'].includes(kind) ? kind : 'class', date, status: planned ? 'planned' : 'done' };
  if (e.kind === 'class') e.type = kind;
  S.entries.push(e); commit(); closeSheet(); render();
  toast(`${planned ? 'Planned' : 'Logged'}: ${entryName(e)}, ${dayName(date).toLowerCase()}`, 'Undo', () => removeEntry(e.id));
}
function removeEntry(id) { S.entries = S.entries.filter(e => e.id !== id); commit(); render(); }

function finishWorkout() {
  const a = S.active, items = a.items.filter(doneSets);
  if (items.length) {
    for (const i of items) {
      const r = progress(byId(i.exId), i.sets, i.feedback || 'good');
      S.lifts[i.exId] = { ...r, date: a.date };
    }
    S.entries = S.entries.filter(e => !(e.kind === 'gym' && e.status === 'planned' && e.date === a.date));
    S.entries.push({ id: uid(), kind: 'gym', date: a.date, status: 'done', focus: a.focus, areas: sessionAreas(items, EXERCISES), items });
  }
  endWorkout();
  if (items.length) toast('Workout saved');
}
function endWorkout() { S.active = null; Object.assign(ui, { workout: false, page: null, tab: 'today' }); commit(); closeSheet(); render(true); }

async function backup() {
  const text = JSON.stringify({ ...S, lastBackup: today() });
  const file = new File([text], `gym-coach-${today()}.json`, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    S.lastBackup = today(); commit(); render();
  } catch (err) { if (err.name !== 'AbortError') toast("The backup couldn't be saved. Try again."); }
}

// ---- Taps
let restoring = null;
const go = (name, v) => { ui.page = { name, v }; render(true); };
const actions = {
  tab: v => { ui.tab = v; ui.page = null; render(true); },
  page: v => go(v), exercise: v => go('exercise', v), topic: v => go('topic', v),
  back: () => { ui.page = null; render(true); },
  toast: () => { const act = toastAction; hideToast(); act?.(); },
  close: closeSheet,
  log: () => { ui.planning = false; logSheet(today(), 'What did you do?'); },
  plan: v => { ui.planning = true; logSheet(v, 'What\'s the plan?'); },
  add: addEntry,
  'hide-install': () => { S.seen.install = true; commit(); render(); },
  done: v => { S.entries.find(e => e.id === v).status = 'done'; commit(); render(); toast('Logged. Nice one.'); },
  remove: v => { const e = S.entries.find(x => x.id === v); removeEntry(v); toast('Removed', 'Undo', () => { S.entries.push(e); commit(); render(); }); },
  missed: v => {
    const e = S.entries.find(x => x.id === v);
    removeEntry(v);
    if (e.date === today() && e.kind === 'class' && !S.active) { actions.gym(); toast("No problem. Here's a gym session instead.", 'Undo', () => { S.entries.push(e); commit(); actions.back(); }); }
    else if (e.date > today()) toast('Class removed', 'Go to the gym instead', () => { S.entries.push({ id: uid(), kind: 'gym', date: e.date, status: 'planned' }); commit(); render(); });
    else toast('No problem, removed.', 'Undo', () => { S.entries.push(e); commit(); render(); });
  },
  gym: () => { if (S.active) return actions.resume(); ui.preview = makePreview(); go('preview'); },
  focus: v => { ui.preview = makePreview(v); render(); },
  'swap-preview': v => { ui.swap = Number(v); swapSheet(ui.preview.items[v], 'use-preview', true); },
  'use-preview': v => { ui.preview.items[ui.swap].exId = v; closeSheet(); render(); },
  start: () => { S.active = { date: today(), focus: ui.preview.focus, index: -1, restEnds: null, items: ui.preview.items.map(makeItem) }; ui.workout = true; ui.page = null; commit(); render(true); },
  resume: () => { ui.workout = true; render(true); },
  next: () => { const a = S.active; if (a.index === a.items.length) return finishWorkout(); a.index++; a.restEnds = null; commit(); render(true); },
  prev: () => { S.active.index--; S.active.restEnds = null; commit(); render(true); },
  tick: v => {
    const a = S.active, item = a.items[a.index], n = Number(v), s = item.sets[n];
    s.done = !s.done;
    if (s.done) {
      s.reps ??= byId(item.exId).reps[0];
      item.sets.slice(n + 1).forEach(x => { if (!x.done) x.kg = s.kg; });
      a.restEnds = item.sets.every(x => x.done) ? null : Date.now() + byId(item.exId).rest * 1000;
      try { audio ??= new AudioContext(); audio.resume(); } catch { /* no sound: the timer still shows */ }
    } else { a.restEnds = null; if (!doneSets(item)) item.feedback = null; }
    commit(); render();
  },
  feel: v => { const a = S.active; a.items[a.index].feedback = v; commit(); render(); },
  swap: () => swapSheet(S.active.items[S.active.index], 'use-swap'),
  'use-swap': v => { const a = S.active, i = a.items[a.index]; a.items[a.index] = makeItem({ exId: v, slot: i.slot, sets: i.sets.length }); a.restEnds = null; commit(); closeSheet(); render(true); },
  'more-rest': () => { S.active.restEnds = Math.max(S.active.restEnds, Date.now()) + 30000; commit(); tickClock(); },
  'skip-rest': () => { S.active.restEnds = null; commit(); render(); },
  leave: () => sheet(`<h2>Leave the workout?</h2><div class="stack"><button class="primary" data-act="pause">Pause and come back later</button><button class="secondary" data-act="end">Finish now</button><button class="secondary" data-act="discard">Delete this workout</button><button class="secondary" data-act="close">Keep going</button></div>`),
  pause: () => { closeSheet(); ui.workout = false; ui.tab = 'today'; render(true); },
  end: () => { S.active.index = S.active.items.length; S.active.restEnds = null; commit(); closeSheet(); render(true); },
  discard: () => { const a = S.active; endWorkout(); toast('Workout deleted', 'Undo', () => { S.active = a; ui.workout = true; commit(); render(true); }); },
  backup, 'pick-file': () => $('file').click(),
  restore: () => { S = restoring; ui.workout = false; commit(); closeSheet(); actions.tab('today'); toast('Backup restored'); },
  'ask-erase': () => sheet(`<h2>Delete everything?</h2><p class="soft">This can't be undone. Save a backup first if you might want it back.</p><div class="stack" style="margin-top:16px"><button class="primary" data-act="erase">Delete everything</button><button class="secondary" data-act="close">Cancel</button></div>`),
  erase: () => { S = emptyState(); commit(); closeSheet(); actions.tab('today'); },
};
document.addEventListener('click', e => {
  if (e.target === $('sheet')) return closeSheet();
  const b = e.target.closest('[data-act]');
  if (!b) return;
  if (b.dataset.act !== 'toast') hideToast(); // an old Undo must not outlive the next tap
  actions[b.dataset.act](b.dataset.v);
});
document.addEventListener('input', e => {
  const { field, n } = e.target.dataset;
  if (field) { const v = parseNumber(e.target.value); S.active.items[S.active.index].sets[n][field] = field === 'reps' && v !== null ? Math.round(v) : v; commit();
    // Update only the advice: redrawing here would swallow a tap on the next button.
    const i = S.active.items[S.active.index]; if (i.feedback) $('advice').textContent = 'Next time: ' + progress(byId(i.exId), i.sets, i.feedback).message; }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'when') { $('gym-choice').hidden = !(e.target.value > today() || (ui.planning && e.target.value === today())); return; }
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try {
    const next = parseBackup(await e.target.files[0].text());
    if ([...next.entries.flatMap(x => x.items || []), ...(next.active?.items || [])].some(i => !byId(i.exId))) throw new Error('Unknown exercise');
    restoring = next;
    sheet(`<h2>Restore this backup?</h2><p class="soft">It has ${next.entries.length} logged or planned ${next.entries.length === 1 ? 'item' : 'items'}. It replaces everything in the app now.</p><div class="stack" style="margin-top:16px"><button class="primary" data-act="restore">Replace and restore</button><button class="secondary" data-act="close">Cancel</button></div>`);
  } catch { toast("That file isn't a Gym Coach backup. Nothing was changed."); }
  e.target.value = '';
});
let shown = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && shown !== today()) { shown = today(); if (!ui.workout) { ui.page = null; closeSheet(); render(); } }
  keepAwake();
});

// ---- Start
S.entries = S.entries.filter(e => !(e.kind === 'gym' && e.status === 'planned' && e.date < today()));
render();
navigator.storage?.persist?.();
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && (!local || location.search.includes('offline'))) navigator.serviceWorker.register('sw.js');
