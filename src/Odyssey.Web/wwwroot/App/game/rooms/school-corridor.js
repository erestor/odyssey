import { polygon, rect } from '../../engine/paint.js';
import { area, paintOn, plane } from '../view.js';

//the school corridor, seen down its length: chemistry on the left and physics on the right, the locked geography room at the end,
//the stairs and informatics near the camera, and the way out behind it
const left = plane(130, 110, 60, 0, 180, 200),
	right = plane(190, 110, 60, 320, 180, 200),
	end = plane(130, 110, 60, 190, 110, 60),
	beside = (wall, along, dir) => {
		const [x, y] = wall(along);
		return { x: Math.round(x + (wall === left ? 18 : wall === right ? -18 : 0)), y: Math.round(y + 6), dir };
	},
	door = (id, name, wall, from, to, look, exit) => ({
		id,
		name,
		...area(wall, from, to, 0, 0.72),
		walkTo: beside(wall, (from + to) / 2, wall === left ? 'W' : wall === right ? 'E' : 'N'),
		look: g => g.say(look),
		...exit ? { exit } : { interact: tryGeography }
	});

export default {
	name: 'School corridor',
	music: 'school',
	background: paintBackground,
	walkArea: [134, 114, 186, 114, 312, 184, 316, 199, 4, 199, 8, 184],
	scaling: { top: 114, topScale: 0.5, bottom: 199, bottomScale: 1.1 },
	entries: {
		entrance: { x: 160, y: 188, dir: 'N', sound: 'door' },
		chemistry: { ...beside(left, 0.36, 'E'), sound: 'door' },
		physics: { ...beside(right, 0.36, 'W'), sound: 'door' },
		informatics: { ...beside(right, 0.8, 'W'), sound: 'door' }
	},
	objects: [
		{
			id: 'way',
			name: 'Way out',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			exit: { room: 'school', entry: 'corridor' }
		},
		door('chemistry', 'Chemistry', left, 0.26, 0.46, 'Chemistry. Something is boiling in there.', { room: 'chemistry', entry: 'door' }),
		door('physics', 'Physics', right, 0.26, 0.46, 'Physics. The chatter of students who think they know about gravity.',
			{ room: 'physics', entry: 'door' }),
		door('geography', 'Geography', end, 0.3, 0.7, 'Geography. Professor Gorodecká, says the name plate.'),
		door('informatics', 'Informatics', right, 0.7, 0.9, 'Informatics. The only room in the school with a future.', { room: 'informatics', entry: 'door' }),
		{
			id: 'stairs',
			name: 'Stairs',
			...area(left, 0.62, 0.9, 0, 0.8),
			look: g => g.say('Stairs up to the staff room. No, thank you.')
		}
	]
};

async function tryGeography(g) {
	g.sound('locked');
	await g.say('Locked. Geography is not on today.');
}

function paintBackground(context, width, height) {
	//the ceiling, the walls with their green dado, the end wall and the floor
	rect(context, 0, 0, width, height, '#e0d8c0');
	for (const wall of [left, right, end]) {
		paintOn(context, wall, 0, 1, 0, 1, wall === end ? '#c8c0a0' : '#d8d0b0', '#c8c0a0', 0.25);
		paintOn(context, wall, 0, 1, 0, 0.3, '#7a9a7a');
	}

	polygon(context, [...left(0), ...right(0), ...right(1), width, height, 0, height, ...left(1)], '#8a7a6a', '#7a6a5a', 0.3);

	//the doors, the name plate of geography and the stairs going up on the left
	for (const [wall, from, to] of [[left, 0.26, 0.46], [right, 0.26, 0.46], [end, 0.3, 0.7], [right, 0.7, 0.9]])
		paintOn(context, wall, from, to, 0, 0.72, '#6a4a2a');

	paintOn(context, end, 0.4, 0.6, 0.5, 0.58, '#e8e0c8');
	paintOn(context, left, 0.62, 0.9, 0, 0.8, '#5a5248');
	for (let step = 0; step < 6; step++)
		paintOn(context, left, 0.62 + step * 0.04, 0.9, step * 0.1, step * 0.1 + 0.1, step % 2 ? '#a8a090' : '#b8b0a0');
}
