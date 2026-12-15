import { dither, rect } from '../../engine/paint.js';

//the school corridor: chemistry, physics and the locked geography room at the back, informatics far right
const floor = 150,
	door = (id, name, x, look, exit) => ({
		id,
		name,
		x,
		y: 86,
		width: 30,
		height: 64,
		walkTo: { x: x + 15, y: 160, dir: 'N' },
		look: g => g.say(look),
		...exit ? { exit } : { interact: tryGeography }
	});

export default {
	name: 'School corridor',
	music: 'school',
	background: paintBackground,
	walkArea: [0, floor, 320, floor, 320, 199, 0, 199],
	scaling: { top: floor, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		entrance: { x: 30, y: 182, dir: 'E', sound: 'door' },
		chemistry: { x: 75, y: 164, dir: 'S', sound: 'door' },
		physics: { x: 145, y: 164, dir: 'S', sound: 'door' },
		informatics: { x: 290, y: 170, dir: 'W', sound: 'door' }
	},
	objects: [
		{
			id: 'way',
			name: 'Way out',
			polygon: [0, floor, 14, floor, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'school', entry: 'corridor' }
		},
		door('chemistry', 'Chemistry', 60, 'Chemistry. Something is boiling in there.', { room: 'chemistry', entry: 'door' }),
		door('physics', 'Physics', 130, 'Physics. The chatter of students who think they know about gravity.', { room: 'physics', entry: 'door' }),
		door('geography', 'Geography', 200, 'Geography. Professor Gorodecká, says the name plate.'),
		{
			id: 'informatics',
			name: 'Informatics',
			polygon: [292, 80, 316, 70, 316, 158, 292, 150],
			walkTo: { x: 300, y: 166, dir: 'E' },
			look: g => g.say('Informatics. The only room in the school with a future.'),
			exit: { room: 'informatics', entry: 'door' }
		},
		{
			id: 'stairs',
			name: 'Stairs',
			x: 246,
			y: 80,
			width: 36,
			height: 70,
			look: g => g.say('Stairs up to the staff room. No, thank you.')
		}
	]
};

async function tryGeography(g) {
	g.sound('locked');
	await g.say('Locked. Geography is not on today.');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, floor, '#d8d0b0', '#c8c0a0', 0.25);
	rect(context, 0, 110, width, 40, '#7a9a7a');
	for (const x of [60, 130, 200])
		rect(context, x, 86, 30, 64, '#6a4a2a');

	rect(context, 206, 100, 18, 6, '#e8e0c8');
	for (let step = 0; step < 7; step++)
		rect(context, 246 + step * 5, 150 - step * 10, 36 - step * 5, 10, '#a8a090');

	rect(context, 292, 80, 24, 70, '#6a4a2a');
	dither(context, 0, floor, width, height - floor, '#8a7a6a', '#7a6a5a', 0.3);
}
