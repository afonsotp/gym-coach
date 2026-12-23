// The first exercise in each slot is the default; the others are swap options.
// unit: kg = machine/cable weight, hand = weight of one dumbbell, body = bodyweight, secs = timed hold.
// familiar: moves circuit classes commonly use.
const e = (id, name, slot, area, equipment, unit, reps, rest, step, familiar, text) =>
  ({ id, name, slot, area, equipment, unit, reps, rest, step, familiar, ...text });

export const EXERCISES = [
  // ---- Squat
  e('leg-press', 'Leg press', 'squat', 'legs', 'Machine', 'kg', [8, 12], 90, 5, false, {
    what: 'You sit in a seat and push a big plate away with your feet. It works the same muscles as a squat, with your back supported.',
    feel: 'Front of your thighs and your bum',
    setup: ['Put your feet flat on the plate, hip-width apart, around the middle.', 'Move the seat so your knees start bent at about 90 degrees.', 'Keep your back and bum pressed into the pad.'],
    cues: ['Push through your whole foot.', 'Straighten your legs, but keep a slight bend at the top.', 'Take about 2 seconds to come back.'],
    mistakes: ['Snapping your knees straight at the top.', 'Going so deep that your lower back curls off the pad.'],
    tip: 'If the machine uses loose plates, take yours off when you finish. The next person may not be able to lift them.' }),
  e('goblet-squat', 'Goblet squat', 'squat', 'legs', 'One dumbbell', 'kg', [8, 12], 90, 2, true, {
    what: 'A squat while holding one dumbbell upright against your chest.',
    feel: 'Front of your thighs and your bum',
    setup: ['Hold one end of the dumbbell in both hands, close to your chest.', 'Stand with your feet a bit wider than your hips, toes slightly out.'],
    cues: ['Sit down between your knees.', 'Keep your chest up and your heels down.', 'Push the floor away to stand.'],
    mistakes: ['Letting your knees cave inwards.', 'Letting the dumbbell drift away from your chest.'],
    tip: 'Take the dumbbell a few steps back from the rack so other people can still reach the weights.' }),

  // ---- Hinge
  e('db-rdl', 'Dumbbell Romanian deadlift', 'hinge', 'legs', 'Two dumbbells', 'hand', [8, 12], 90, 2, true, {
    what: 'You push your hips back while lowering two dumbbells down your thighs, then stand tall. Often written as "RDL".',
    feel: 'A stretch in the back of your thighs, then your bum',
    setup: ['Stand with your feet hip-width apart, dumbbells in front of your thighs.', 'Bend your knees slightly and keep them there.'],
    cues: ['Push your hips back as if closing a car door.', 'Keep the dumbbells close to your legs.', 'Stop around mid-shin, or when your back wants to round.'],
    mistakes: ['Turning it into a squat by bending your knees more.', 'Rounding your back to reach lower.'],
    tip: 'Mirrors are useful here. Stand side-on and check that your back stays flat.' }),
  e('hip-thrust-machine', 'Hip thrust machine', 'hinge', 'legs', 'Machine', 'kg', [8, 12], 90, 5, false, {
    what: 'You lean back on a pad and lift a padded weight with your hips. Also called a glute drive.',
    feel: 'Your bum',
    setup: ['Rest your upper back on the pad and fasten the belt or lower the pad over your hips.', 'Place your feet so your shins are upright at the top.'],
    cues: ['Drive through your heels.', 'Squeeze your bum for a second at the top.', 'Keep your chin slightly tucked.'],
    mistakes: ['Arching your lower back to get higher.', 'Bouncing at the bottom.'],
    tip: 'Not every gym has one. If you can\'t find it, swap it rather than hunting around.' }),
  e('glute-bridge', 'Glute bridge', 'hinge', 'legs', 'Mat', 'body', [10, 15], 60, 0, true, {
    what: 'Lying on your back with your knees bent, you lift your hips off the floor.',
    feel: 'Your bum and the back of your thighs',
    setup: ['Lie on a mat with your knees bent and feet flat.', 'Bring your heels close enough to almost touch with your fingertips.'],
    cues: ['Push through your heels.', 'Pause for a second at the top.', 'Lower slowly.'],
    mistakes: ['Pushing through your toes.', 'Arching your lower back at the top.'],
    tip: 'The stretching area is usually the calmest place in the gym and a good base on your first visit.' }),

  // ---- Single leg
  e('split-squat', 'Split squat', 'single-leg', 'legs', 'Two dumbbells', 'hand', [8, 12], 90, 2, true, {
    what: 'A lunge that stays in one place. Do all your reps on one side, then switch. That is one set.',
    feel: 'Front thigh and bum of the front leg',
    setup: ['Take a long step forward and keep both feet planted.', 'Try it with no dumbbells first.'],
    cues: ['Drop your back knee straight down.', 'Keep most of your weight on the front foot.', 'Stay tall.'],
    mistakes: ['Standing on a tightrope: keep your feet hip-width apart.', 'Pushing mostly off the back foot.'],
    tip: 'Wobbly? Hold a rack or wall with one hand. Plenty of regulars do.' }),
  e('step-up', 'Step-up', 'single-leg', 'legs', 'Box or bench', 'hand', [8, 12], 90, 2, true, {
    what: 'You step onto a box with one leg and lower yourself back down. Do all reps on one side, then switch.',
    feel: 'Front thigh and bum of the leg on the box',
    setup: ['Use a box at about knee height or lower.', 'Put your whole foot on the box.'],
    cues: ['Lean slightly forward and push through the foot on the box.', 'Lower yourself slowly.'],
    mistakes: ['Jumping off the back foot.', 'Using a box that is too high.'],
    tip: 'Check the box is steady and has space around it before you load it up.' }),

  // ---- Hamstrings
  e('leg-curl', 'Seated leg curl', 'hamstrings', 'legs', 'Machine', 'kg', [10, 15], 75, 2.5, false, {
    what: 'You sit down and pull a pad under you by bending your knees.',
    feel: 'Back of your thighs',
    setup: ['Line your knees up with the machine\'s pivot point.', 'Set the ankle pad just above your heels.', 'Lower the thigh pad until it is snug.'],
    cues: ['Pull your heels down and back.', 'Return slowly, over about 2 seconds.'],
    mistakes: ['Letting the weight stack crash down.', 'Lifting your hips off the seat.'],
    tip: 'Most machines have a small diagram showing the setup and muscles. Everyone reads them.' }),
  e('lying-leg-curl', 'Lying leg curl', 'hamstrings', 'legs', 'Machine', 'kg', [10, 15], 75, 2.5, false, {
    what: 'The same movement as the seated leg curl, lying on your front.',
    feel: 'Back of your thighs',
    setup: ['Lie down with your knees just off the edge of the pad.', 'Set the ankle pad just above your heels.'],
    cues: ['Curl your heels towards your bum.', 'Keep your hips pressed down.'],
    mistakes: ['Lifting your hips to help.', 'Dropping the weight quickly.'],
    tip: 'Wipe the pad when you finish, since your face and arms were on it.' }),

  // ---- Calves
  e('calf-raise-machine', 'Calf raise machine', 'calves', 'legs', 'Machine', 'kg', [10, 15], 60, 5, false, {
    what: 'You rise up onto your toes against a weight. Useful for runners.',
    feel: 'Your calves',
    setup: ['Put the balls of your feet on the edge of the step.', 'Let your heels hang off.'],
    cues: ['Rise as high as you can and pause.', 'Lower until you feel a stretch.'],
    mistakes: ['Bouncing through short reps.', 'Bending your knees to help.'],
    tip: 'Calves can be very sore after the first time. Start lighter than you think, especially before a run.' }),
  e('calf-raise', 'Standing calf raise', 'calves', 'legs', 'A step', 'body', [10, 15], 60, 0, true, {
    what: 'You rise up onto your toes on the edge of a step.',
    feel: 'Your calves',
    setup: ['Stand with the balls of your feet on a step.', 'Hold something for balance.'],
    cues: ['Rise as high as you can and pause.', 'Lower slowly below the step.'],
    mistakes: ['Rushing.', 'Rolling onto the outside of your feet.'],
    tip: 'Use a step box rather than the stairs, so you are not in anyone\'s way.' }),

  // ---- Chest
  e('chest-press', 'Chest press machine', 'chest', 'push', 'Machine', 'kg', [8, 12], 90, 2.5, false, {
    what: 'You sit and push two handles away from your chest, like a push-up in a chair.',
    feel: 'Your chest and the back of your arms',
    setup: ['Move the seat so the handles line up with the middle of your chest.', 'Keep your back against the pad and feet flat.'],
    cues: ['Pull your shoulders back and down first.', 'Push until your arms are almost straight.', 'Come back slowly.'],
    mistakes: ['Shrugging your shoulders towards your ears.', 'Setting the seat too low, so you press from your neck.'],
    tip: 'If someone is resting on the machine, ask "How many sets do you have left?" It is a completely normal question.' }),
  e('db-bench', 'Dumbbell bench press', 'chest', 'push', 'Bench and two dumbbells', 'hand', [8, 12], 90, 2, true, {
    what: 'Lying on a bench, you push two dumbbells up from your chest.',
    feel: 'Your chest and the back of your arms',
    setup: ['Sit with the dumbbells on your thighs, then lie back and bring them with you.', 'Plant your feet on the floor.'],
    cues: ['Lower until your elbows are just below the bench.', 'Keep your elbows at about 45 degrees to your body.', 'Push up and slightly together.'],
    mistakes: ['Flaring your elbows straight out.', 'Dropping the dumbbells to the floor when you finish.'],
    tip: 'To finish, bring the dumbbells to your thighs and sit up with them. No need to drop them.' }),
  e('push-up', 'Push-up', 'chest', 'push', 'Mat or bench', 'body', [6, 12], 90, 0, true, {
    what: 'You know this one. Put your hands on a bench to make it easier.',
    feel: 'Your chest, the back of your arms and your core',
    setup: ['Put your hands slightly wider than your shoulders.', 'Make a straight line from head to heels, or head to knees.'],
    cues: ['Lower your chest between your hands.', 'Keep your bum in line with your body.'],
    mistakes: ['Letting your hips sag.', 'Only doing half the movement: raise your hands higher instead.'],
    tip: 'A great swap when the machines are full. You need about a mat of space.' }),

  // ---- Shoulders
  e('shoulder-press-machine', 'Shoulder press machine', 'shoulders', 'push', 'Machine', 'kg', [8, 12], 90, 2.5, false, {
    what: 'You sit and push two handles overhead.',
    feel: 'Your shoulders and the back of your arms',
    setup: ['Move the seat so the handles start at about shoulder height.', 'Keep your back against the pad.'],
    cues: ['Push up without shrugging.', 'Keep your ribs down.', 'Lower to about chin height.'],
    mistakes: ['Arching your lower back.', 'Starting too heavy: shoulders are smaller muscles.'],
    tip: 'Expect a much lower number here than on the chest press. That is normal for everyone.' }),
  e('db-shoulder-press', 'Dumbbell shoulder press', 'shoulders', 'push', 'Bench and two dumbbells', 'hand', [8, 12], 90, 2, true, {
    what: 'Sitting upright, you push two dumbbells overhead.',
    feel: 'Your shoulders and the back of your arms',
    setup: ['Set the bench almost upright, one notch back.', 'Start with the dumbbells at ear height, palms forward.'],
    cues: ['Push up and slightly together.', 'Squeeze your stomach so your back stays still.'],
    mistakes: ['Leaning back as it gets hard.', 'Banging the dumbbells together at the top.'],
    tip: 'To change a bench angle, look for a pin or handle under the seat. Staff can show you in a few seconds.' }),

  // ---- Pulldown
  e('lat-pulldown', 'Lat pulldown', 'pulldown', 'pull', 'Cable machine', 'kg', [8, 12], 90, 2.5, false, {
    what: 'You sit and pull a wide bar down to your upper chest. It builds towards pull-ups.',
    feel: 'The sides of your back, under your armpits',
    setup: ['Set the thigh pad snug so you don\'t lift off.', 'Hold the bar a bit wider than your shoulders.'],
    cues: ['Pull your elbows down towards your back pockets.', 'Bring the bar to your collarbone.', 'Let it rise slowly.'],
    mistakes: ['Pulling the bar behind your neck.', 'Swinging backwards to move the weight.'],
    tip: 'Stand up to return the bar. Letting go of it sends the weight stack crashing down.' }),
  e('assisted-pull-up', 'Assisted pull-up machine', 'pulldown', 'pull', 'Machine', 'body', [6, 10], 90, 0, false, {
    what: 'A pull-up with a platform that pushes you up. More weight on this machine means more help.',
    feel: 'The sides of your back and your arms',
    setup: ['Pick plenty of help to start, around half your bodyweight.', 'Hold the handles, then put one knee on the pad at a time.'],
    cues: ['Pull your elbows down.', 'Lower until your arms are nearly straight.'],
    mistakes: ['Choosing a low number thinking it is easier: it is harder.', 'Stepping off while the platform is down. It springs up.'],
    tip: 'This is the one machine where a bigger number makes it easier.' }),

  // ---- Row
  e('cable-row', 'Seated cable row', 'row', 'pull', 'Cable machine', 'kg', [8, 12], 90, 2.5, false, {
    what: 'You sit and pull a handle to your stomach.',
    feel: 'Between your shoulder blades',
    setup: ['Put your feet on the plates with your knees slightly bent.', 'Sit tall with your arms straight.'],
    cues: ['Pull your elbows straight back.', 'Squeeze your shoulder blades together.', 'Reach forward slowly.'],
    mistakes: ['Rocking back and forth.', 'Shrugging up towards your ears.'],
    tip: 'Handles clip on and off. Put yours back on the hook when you are done.' }),
  e('db-row', 'One-arm dumbbell row', 'row', 'pull', 'Bench and one dumbbell', 'hand', [8, 12], 75, 2, true, {
    what: 'Leaning on a bench, you pull a dumbbell to your hip. Do all reps on one side, then switch.',
    feel: 'The side of your back',
    setup: ['Put one hand and one knee on the bench.', 'Keep your back flat like a table.'],
    cues: ['Pull towards your hip, not your chest.', 'Lower until your arm is straight.'],
    mistakes: ['Twisting your body to lift it.', 'Rounding your back.'],
    tip: 'Leave a towel or bottle on the bench if you walk off for water, so people know it is taken.' }),
  e('chest-supported-row', 'Chest-supported row', 'row', 'pull', 'Machine', 'kg', [8, 12], 90, 2.5, false, {
    what: 'You lean your chest on a pad and pull handles towards you. The pad stops you swinging.',
    feel: 'Between your shoulder blades',
    setup: ['Set the seat so the handles are at mid-chest height.', 'Keep your chest on the pad.'],
    cues: ['Pull your elbows back.', 'Pause for a second.', 'Return slowly.'],
    mistakes: ['Lifting your chest off the pad.', 'Using only your arms.'],
    tip: 'A good swap when the cable row is busy.' }),

  // ---- Arms (extra work: doesn't count towards push or pull)
  e('triceps-pushdown', 'Triceps pushdown', 'arms', null, 'Cable machine', 'kg', [10, 15], 60, 2.5, false, {
    what: 'Standing at a cable, you push a rope or bar down until your arms are straight.',
    feel: 'The back of your arms',
    setup: ['Set the pulley above head height.', 'Tuck your elbows into your sides.'],
    cues: ['Move only your forearms.', 'Straighten fully, then return slowly.'],
    mistakes: ['Letting your elbows drift forward.', 'Leaning your bodyweight onto it.'],
    tip: 'Cable stations often have two sides. It is fine to use the free side.' }),
  e('db-curl', 'Dumbbell curl', 'arms', null, 'Two dumbbells', 'hand', [10, 15], 60, 1, true, {
    what: 'You bend your elbows to lift two dumbbells to your shoulders.',
    feel: 'The front of your upper arms',
    setup: ['Stand tall with your palms facing forward.', 'Keep your elbows by your sides.'],
    cues: ['Lift without swinging.', 'Lower slowly, all the way down.'],
    mistakes: ['Rocking your body to get the weight up.', 'Only doing the top half.'],
    tip: 'Never curl in a squat rack. It is the most famous unwritten rule in the gym.' }),

  // ---- Core
  e('plank', 'Plank', 'core', 'core', 'Mat', 'secs', [20, 45], 45, 0, true, {
    what: 'You hold a straight line on your forearms and toes.',
    feel: 'Your stomach',
    setup: ['Put your elbows under your shoulders.', 'Drop to your knees if you need to.'],
    cues: ['Squeeze your bum and stomach.', 'Keep breathing.'],
    mistakes: ['Letting your hips sag.', 'Holding on after your form goes.'],
    tip: 'Wipe down shared mats before and after. Bringing your own towel helps.' }),
  e('dead-bug', 'Dead bug', 'core', 'core', 'Mat', 'body', [8, 12], 45, 0, true, {
    what: 'Lying on your back, you lower your opposite arm and leg, then switch. Count each side as one rep.',
    feel: 'Deep in your stomach',
    setup: ['Lie down with your arms up and knees bent above your hips.', 'Press your lower back into the mat.'],
    cues: ['Move slowly.', 'Breathe out as you lower.'],
    mistakes: ['Letting your back arch off the mat.', 'Rushing.'],
    tip: 'Nobody is watching you. People at the gym are mostly thinking about their own workout.' }),
  e('pallof-press', 'Pallof press', 'core', 'core', 'Cable machine', 'kg', [10, 12], 45, 2.5, false, {
    what: 'You stand side-on to a cable and push the handle straight out, resisting the twist. Do both sides.',
    feel: 'The sides of your stomach',
    setup: ['Set the cable at chest height.', 'Hold the handle at your chest and take a step away.'],
    cues: ['Push straight out and pause.', 'Don\'t let the cable turn you.'],
    mistakes: ['Going too heavy and twisting.', 'Standing with your feet too close together.'],
    tip: 'Cables are popular. If there is a queue, swap this for a plank.' }),
];

export const WARMUPS = {
  full: ['3-5 minutes on a treadmill, bike or rower, easy enough to chat', '10 bodyweight squats', '10 arm circles each way', '5 slow push-ups against a wall or bench'],
  upper: ['3-5 minutes on a rower or cross-trainer, easy enough to chat', '10 arm circles each way', '10 shoulder blade squeezes', '5 slow push-ups against a wall or bench'],
  lower: ['3-5 minutes on a treadmill or bike, easy enough to chat', '10 bodyweight squats', '10 glute bridges', '8 leg swings each side, holding on to something'],
};
