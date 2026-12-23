// Draws a side-on character from a few numbers per pose. Facing right unless lying down.
// hip: position; lean: torso angle (0 upright, 90 face down, -90 on your back); hand/foot: where they are.
// Elbows and knees are worked out from fixed limb lengths, so proportions never change.
const TORSO = 42, UPPER = 22, FORE = 21, THIGH = 32, SHIN = 32;
const rad = d => d * Math.PI / 180;
const at = (p, deg, n) => [p[0] + n * Math.sin(rad(deg)), p[1] - n * Math.cos(rad(deg))];

function bend(a, b, l1, l2, side) {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  const real = Math.hypot(dx, dy) || 1, d = Math.min(Math.max(real, Math.abs(l1 - l2) + .1), l1 + l2 - .1);
  dx /= real; dy /= real;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * side;
  return [[a[0] + dx * m + dy * h, a[1] + dy * m - dx * h], [a[0] + dx * d, a[1] + dy * d]];
}

export function solve(p) {
  const j = { hip: p.hip, shoulder: at(p.hip, p.lean, TORSO) };
  j.head = at(j.shoulder, p.head ?? p.lean, 16);
  [j.elbow, j.hand] = bend(j.shoulder, p.hand, UPPER, FORE, -1);
  [j.knee, j.foot] = bend(p.hip, p.foot, THIGH, SHIN, 1);
  if (p.hand2) [j.elbow2, j.hand2] = bend(j.shoulder, p.hand2, UPPER, FORE, -1);
  if (p.foot2) [j.knee2, j.foot2] = bend(p.hip, p.foot2, THIGH, SHIN, 1);
  return j;
}

// ---- Equipment. h = hand position, j = all joints.
const line = (...n) => `<path class="eq" d="M${n[0]} ${n[1]}L${n.slice(2).join(' ')}"/>`;
const pad = (x1, y1, x2, y2) => `<path class="pad" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const cable = (a, b) => `<path class="cable" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`;
const wheel = (x, y, r = 5) => `<circle class="eq" cx="${x}" cy="${y}" r="${r}"/>`;
const end = ([x, y]) => `<circle class="weight" cx="${x}" cy="${y}" r="7"/><circle class="hole" cx="${x}" cy="${y}" r="2"/>`;
const flat = ([x, y]) => `<path class="weight" d="M${x - 5} ${y - 2}h10v4h-10zM${x - 13} ${y - 7}h8v14h-8zM${x + 5} ${y - 7}h8v14h-8z"/>`;
const tall = ([x, y]) => `<path class="weight" d="M${x - 2} ${y - 5}h4v10h-4zM${x - 7} ${y - 13}h14v8h-14zM${x - 7} ${y + 5}h14v8h-14z"/>`;
const grip = ([x, y]) => `<path class="weight" d="M${x - 2} ${y - 8}h4v16h-4z"/>`;
const bar = ([x, y]) => `<circle class="weight" cx="${x}" cy="${y}" r="4"/>`;

const seat = (hip, back) => pad(hip[0] - 8, hip[1] + 11, hip[0] + 18, hip[1] + 11) + pad(hip[0] - 13, hip[1] + 2, back[0] - 12, back[1] - 2) + line(hip[0] + 4, hip[1] + 14, hip[0] + 4, 138);

// behind/front draw equipment behind or in front of the character. work = coloured muscles. arrow = the movement.
export const FIGURES = {
  'leg-press': { top: 44, work: ['thighF', 'glute'], arrow: [118, 116, 136, 110],
    poses: [{ hip: [45, 106], lean: -35, foot: [88, 90], hand: [49, 102], toe: [-3, -11] }, { hip: [45, 106], lean: -35, foot: [104, 85], hand: [49, 102], toe: [-3, -11] }],
    behind: j => pad(38, 117, 60, 117) + pad(31, 107, 10, 77) + line(46, 120, 46, 138), front: j => pad(j.foot[0] + 11, j.foot[1] + 8, j.foot[0] + 3, j.foot[1] - 20) },
  'goblet-squat': { labels: ['Start', 'Bottom'], work: ['thighF', 'glute'], arrow: [112, 60, 112, 92],
    poses: [{ hip: [70, 69.5], lean: 0, foot: [70, 133], hand: [84, 42] }, { hip: [54, 106], lean: 24, foot: [70, 133], hand: [87, 80] }], front: j => tall(j.hand) },
  'db-rdl': { labels: ['Start', 'Bottom'], work: ['thighB', 'glute'], arrow: [40, 66, 22, 66],
    poses: [{ hip: [70, 69.5], lean: 0, foot: [70, 133], hand: [80, 68] }, { hip: [53, 74], lean: 68, foot: [70, 133], hand: [86, 100] }], front: j => end(j.hand) },
  'hip-thrust-machine': { top: 50, work: ['glute', 'thighB'], arrow: [92, 92, 92, 70],
    poses: [{ hip: [71, 125], lean: -52, head: -35, foot: [112, 133], hand: [70, 112] }, { hip: [80, 99], lean: -90, head: -65, foot: [112, 133], hand: [77, 88] }],
    behind: () => pad(30, 110, 46, 110) + line(38, 113, 38, 138), front: j => pad(j.hip[0] - 1, j.hip[1] - 11, j.hip[0] + 13, j.hip[1] - 11) },
  'glute-bridge': { top: 60, work: ['glute', 'thighB'], arrow: [64, 104, 64, 82],
    poses: [{ hip: [80, 130], lean: -90, foot: [106, 133], hand: [80, 131] }, { hip: [76.6, 113.6], lean: -113, head: -90, foot: [106, 133], hand: [80, 131] }], behind: () => pad(8, 141, 122, 141) },
  'split-squat': { labels: ['Start', 'Bottom'], work: ['thighF', 'glute'], arrow: [122, 62, 122, 90],
    poses: [{ hip: [75, 74.5], lean: 0, foot: [98, 133], foot2: [48, 130], hand: [77, 75], toe2: [6, 7] }, { hip: [72, 100], lean: 4, foot: [98, 133], foot2: [40, 126], hand: [77, 100], toe2: [4, 10] }], front: j => flat(j.hand) },
  'step-up': { top: -24, work: ['thighF', 'glute'], arrow: [34, 70, 34, 42],
    poses: [{ hip: [66, 75], lean: 8, foot: [96, 113], foot2: [60, 133], hand: [74, 75] }, { hip: [96, 49.5], lean: 0, foot: [96, 113], hand: [98, 50] }], behind: () => '<path class="pad fill" d="M82 121h42v17H82z"/>', front: j => flat(j.hand) },
  'leg-curl': { top: 14, work: ['thighB'], arrow: [128, 100, 112, 122],
    poses: [{ hip: [50, 88], lean: -12, foot: [111, 84], hand: [68, 77] }, { hip: [50, 88], lean: -12, foot: [78, 116], hand: [68, 77] }],
    behind: j => seat([50, 88], [41, 47]), front: j => pad(74, 73, 84, 73) + (j.foot[0] > 100 ? wheel(101, 95, 6) : wheel(67, 113, 6)) },
  'lying-leg-curl': { top: 36, work: ['thighB'], arrow: [16, 72, 26, 50],
    poses: [{ hip: [80, 88], lean: 90, foot: [18, 88], hand: [118, 110] }, { hip: [80, 88], lean: 90, foot: [50, 57], hand: [118, 110] }],
    behind: () => pad(56, 101, 138, 101) + line(96, 104, 96, 138) + line(76, 138, 118, 138), front: j => (j.foot[1] > 80 ? wheel(23, 76, 6) : wheel(61, 60, 6)) },
  'calf-raise-machine': { top: -20, work: ['calf'], arrow: [34, 116, 34, 96],
    poses: [{ hip: [68, 62.5], lean: 0, foot: [68, 126], hand: [84, 22], toe: [12, -4] }, { hip: [70, 46.5], lean: 0, foot: [70, 110], hand: [86, 6], toe: [10, 12] }],
    behind: j => line(112, -14, 112, 138) + line(j.shoulder[0], j.shoulder[1] - 9, 112, j.shoulder[1] - 9) + '<path class="pad fill" d="M74 126h34v12H74z"/>', front: j => pad(j.shoulder[0] - 5, j.shoulder[1] - 9, j.shoulder[0] + 9, j.shoulder[1] - 9) },
  'calf-raise': { top: -20, work: ['calf'], arrow: [34, 116, 34, 96],
    poses: [{ hip: [68, 62.5], lean: 0, foot: [68, 126], hand: [100, 38], toe: [12, -4] }, { hip: [70, 46.5], lean: 0, foot: [70, 110], hand: [100, 26], toe: [10, 12] }],
    behind: () => line(102, 0, 102, 138) + '<path class="pad fill" d="M74 126h34v12H74z"/>' },
  'chest-press': { work: ['chest', 'triceps'], arrow: [104, 46, 124, 46],
    poses: [{ hip: [52, 96], lean: -5, foot: [84, 133], hand: [68, 66] }, { hip: [52, 96], lean: -5, foot: [84, 133], hand: [90, 60] }],
    behind: j => seat([52, 96], [48, 54]) + line(j.hand[0], j.hand[1], 100, 112, 100, 138), front: j => grip(j.hand) },
  'db-bench': { top: 36, work: ['chest', 'triceps'], arrow: [80, 72, 80, 50],
    poses: [{ hip: [90, 96], lean: -90, foot: [114, 133], hand: [62, 78] }, { hip: [90, 96], lean: -90, foot: [114, 133], hand: [50, 54] }],
    behind: () => pad(24, 108, 98, 108) + line(38, 111, 38, 138) + line(84, 111, 84, 138), front: j => end(j.hand) },
  'push-up': { top: 60, labels: ['Start', 'Bottom'], work: ['chest', 'triceps'], arrow: [138, 90, 138, 110],
    poses: [{ hip: [71.1, 105.2], lean: 68.1, foot: [12, 129], hand: [111, 132], toe: [5, 8] }, { hip: [75.4, 122.4], lean: 84, foot: [12, 129], hand: [111, 134], toe: [5, 8] }] },
  'shoulder-press-machine': { work: ['shoulder', 'triceps'], arrow: [92, 44, 92, 22],
    poses: [{ hip: [56, 96], lean: -2, foot: [88, 133], hand: [73, 48] }, { hip: [56, 96], lean: -2, foot: [88, 133], hand: [66, 14] }],
    behind: j => seat([56, 96], [54, 48]) + line(j.hand[0], j.hand[1], 112, j.hand[1] + 14, 112, 138), front: j => bar(j.hand) },
  'db-shoulder-press': { work: ['shoulder', 'triceps'], arrow: [92, 44, 92, 22],
    poses: [{ hip: [56, 96], lean: -2, foot: [88, 133], hand: [73, 48] }, { hip: [56, 96], lean: -2, foot: [88, 133], hand: [66, 14] }], behind: () => seat([56, 96], [54, 48]), front: j => end(j.hand) },
  'lat-pulldown': { top: -16, work: ['back', 'biceps'], arrow: [92, 18, 92, 42],
    poses: [{ hip: [54, 98], lean: -6, foot: [86, 133], hand: [66, 18] }, { hip: [54, 98], lean: -14, foot: [86, 133], hand: [62, 60] }],
    behind: j => pad(46, 109, 72, 109) + line(58, 112, 58, 138) + line(66, -10, 118, -10, 118, 138) + cable([66, -10], j.hand), front: j => line(84, 90, 118, 90) + pad(72, 90, 84, 90) + bar(j.hand) },
  'assisted-pull-up': { work: ['back', 'biceps'], arrow: [36, 72, 36, 48],
    poses: [{ hip: [70, 98], lean: 0, foot: [42, 127], hand: [84, 16] }, { hip: [70, 72], lean: 0, foot: [42, 101], hand: [84, 16] }],
    behind: j => line(84, 16, 120, 16, 120, 138) + line(76, j.foot[1] + 13, 120, j.foot[1] + 13) + pad(56, j.foot[1] + 13, 84, j.foot[1] + 13), front: j => bar(j.hand) },
  'cable-row': { top: 40, work: ['back', 'biceps'], arrow: [116, 66, 94, 66],
    poses: [{ hip: [46, 110], lean: 4, foot: [102, 108], toe: [1, -11], hand: [87, 82] }, { hip: [46, 110], lean: -4, foot: [102, 108], toe: [1, -11], hand: [60, 90] }],
    behind: j => pad(30, 122, 72, 122) + line(50, 125, 50, 138) + line(138, 60, 138, 138) + cable(j.hand, [138, 88]) + wheel(138, 88), front: j => pad(111, 118, 111, 92) + grip(j.hand) },
  'db-row': { top: 34, work: ['back', 'biceps'], arrow: [140, 98, 140, 74],
    poses: [{ hip: [54, 74], lean: 78, foot: [50, 133], foot2: [36, 100], hand: [94, 106], hand2: [108, 102] }, { hip: [54, 74], lean: 78, foot: [50, 133], foot2: [36, 100], hand: [80, 80], hand2: [108, 102] }],
    behind: () => pad(30, 111, 126, 111) + line(66, 114, 66, 138) + line(116, 114, 116, 138), front: j => flat(j.hand) },
  'chest-supported-row': { work: ['back', 'biceps'], arrow: [122, 56, 102, 56],
    poses: [{ hip: [50, 102], lean: 12, foot: [80, 133], hand: [96, 74] }, { hip: [50, 102], lean: 12, foot: [80, 133], hand: [74, 78] }],
    behind: j => pad(40, 113, 66, 113) + line(54, 116, 54, 138) + pad(72, 62, 66, 88) + line(70, 78, 112, 100, 112, 138) + line(j.hand[0], j.hand[1], 112, 100), front: j => grip(j.hand) },
  'triceps-pushdown': { top: -12, color: 'push', work: ['triceps'], arrow: [92, 42, 92, 66],
    poses: [{ hip: [59, 69.5], lean: 6, foot: [59, 133], hand: [79, 40] }, { hip: [59, 69.5], lean: 6, foot: [59, 133], hand: [68, 70] }],
    behind: j => line(98, -6, 118, -6, 118, 138) + cable([92, -4], j.hand) + wheel(94, -4), front: j => bar(j.hand) },
  'db-curl': { color: 'pull', work: ['biceps'], arrow: [92, 66, 92, 42],
    poses: [{ hip: [62, 69.5], lean: 0, foot: [62, 133], hand: [67, 71] }, { hip: [62, 69.5], lean: 0, foot: [62, 133], hand: [78, 38] }], front: j => end(j.hand) },
  plank: { top: 76, labels: ['Hold this', 'Easier: on knees'], work: ['core'],
    poses: [{ hip: [71.7, 118.9], lean: 79.1, foot: [9, 131], hand: [134, 133], toe: [4, 6] }, { hip: [76.5, 123.5], lean: 72.7, foot: [15, 125], hand: [138, 133] }], behind: () => pad(6, 142, 150, 142) },
  'dead-bug': { top: 68, work: ['core'], arrow: [128, 88, 146, 104],
    poses: [{ hip: [90, 130], lean: -90, foot: [122, 98], foot2: [122, 98], hand: [48, 88], hand2: [48, 88] }, { hip: [90, 130], lean: -90, foot: [149, 109], foot2: [122, 98], hand: [48, 88], hand2: [9, 116] }], behind: () => pad(8, 141, 120, 141) },
  'pallof-press': { note: 'The cable pulls from your side, not from behind you.', work: ['core'], arrow: [112, 40, 132, 40],
    poses: [{ hip: [62, 69.5], lean: 0, foot: [62, 133], hand: [76, 44] }, { hip: [62, 69.5], lean: 0, foot: [62, 133], hand: [102, 42] }],
    behind: j => line(36, 0, 36, 138) + cable([36, 44], j.hand) + wheel(36, 44), front: j => bar(j.hand) },
};

// ---- Drawing
const n = v => Math.round(v * 10) / 10;
const path = (cls, ...pts) => `<path class="${cls}" d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}"/>`;
const limb = (cls, ...pts) => path('halo ' + cls, ...pts) + path(cls, ...pts);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// A coloured strip along part of a limb. side: 1 = front of the body, -1 = back.
function muscle(a, b, from, to, side, width = 5) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, off = side * 2.6, nx = (b[1] - a[1]) / l * off, ny = -(b[0] - a[0]) / l * off;
  const [p, q] = [mix(a, b, from), mix(a, b, to)];
  return `<path class="work" style="stroke-width:${width}" d="M${n(p[0] + nx)} ${n(p[1] + ny)}L${n(q[0] + nx)} ${n(q[1] + ny)}"/>`;
}
const MUSCLES = {
  chest: j => muscle(j.shoulder, j.hip, .08, .4, 1, 7), back: j => muscle(j.shoulder, j.hip, .08, .55, -1, 7), core: j => muscle(j.shoulder, j.hip, .5, .92, 1, 7),
  glute: j => muscle(j.shoulder, j.hip, .97, 1.02, -1, 10), shoulder: j => muscle(j.shoulder, j.elbow, 0, .15, 1, 9),
  biceps: j => muscle(j.shoulder, j.elbow, .3, .85, 1), triceps: j => muscle(j.shoulder, j.elbow, .3, .85, -1),
  thighF: j => muscle(j.hip, j.knee, .2, .88, 1), thighB: j => muscle(j.hip, j.knee, .2, .88, -1), calf: j => muscle(j.knee, j.foot, .15, .6, -1, 6),
};
const ARM = ['biceps', 'triceps', 'shoulder'];

function foot(p, knee, ankle, toe) {
  if (!toe && ankle[1] >= 132.5) toe = [11, 4];
  if (!toe) { const v = [(ankle[0] - knee[0]) / SHIN, (ankle[1] - knee[1]) / SHIN]; toe = [v[1] * 11 + v[0] * 4, -v[0] * 11 + v[1] * 4]; }
  return [ankle[0] + toe[0], ankle[1] + toe[1]];
}
function drawPose(f, p) {
  const j = solve(p), work = keys => f.work.filter(k => keys(k)).map(k => MUSCLES[k](j)).join('');
  const [hx, hy] = j.head;
  return (f.behind?.(j) ?? '')
    + (p.foot2 ? limb('leg far', j.hip, j.knee2, j.foot2, foot(p, j.knee2, j.foot2, p.toe2)) : '')
    + (p.hand2 ? limb('arm far', j.shoulder, j.elbow2, j.hand2) : '')
    + limb('torso', j.shoulder, j.hip) + `<circle class="head" cx="${n(hx)}" cy="${n(hy)}" r="8.5"/>`
    + limb('leg', j.hip, j.knee, j.foot, foot(p, j.knee, j.foot, p.toe)) + work(k => !ARM.includes(k))
    + limb('arm', j.shoulder, j.elbow, j.hand) + work(k => ARM.includes(k)) + (f.front?.(j) ?? '');
}
function drawArrow([x1, y1, x2, y2]) {
  const a = Math.atan2(y2 - y1, x2 - x1), tip = s => `${n(x2 - 7 * Math.cos(a + s))} ${n(y2 - 7 * Math.sin(a + s))}`;
  return `<path class="arrow" d="M${x1} ${y1}L${x2} ${y2}M${tip(.6)}L${x2} ${y2}L${tip(-.6)}"/>`;
}

export function figure(ex) {
  const f = FIGURES[ex.id], top = f.top ?? 0, labels = f.labels ?? ['Start', 'Finish'];
  return `<figure class="demo" style="--work:var(--${f.color ?? ex.area})" role="img" aria-label="Drawing of ${ex.name}: ${labels.join(', then ').toLowerCase()}">${f.poses.map((p, i) =>
    `<div><svg viewBox="0 ${top} 160 ${146 - top}" aria-hidden="true">${path('floor', [2, 139.5], [158, 139.5])}${drawPose(f, p)}${i === 0 && f.arrow ? drawArrow(f.arrow) : ''}</svg><span>${labels[i]}</span></div>`).join('')}<figcaption>The coloured parts are where you should feel it.${f.note ? ' ' + f.note : ''}</figcaption></figure>`;
}
