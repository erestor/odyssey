import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the house is seen square on from across the street
const front = plane(96, streetFloor - 8, 132, 264, streetFloor - 8, 132);

//Ludwig's house past Cejl: he comes down in a bathrobe when Marinel rings, and stays at the door until Marinel leaves.
//he talks to nobody until the water pistol is pointed at him
export default {
	name: 'Ludwig\'s house',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		cejl: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: (g, { firstVisit }) => {
		g.actor('ludwig').visible = false;
		if (firstVisit)
			return g.say('Ludwig\'s house. Past Cejl. Lovely neighbourhood, I hear.');
	},
	objects: [
		sideExit('cejl', 'Cejl', 'left', 'cejl', 'ludwig'),
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.44, 0.62, 0, 0.46),
			walkTo: { x: 170, y: 172, dir: 'N' },
			look: g => g.say('A solid door. The publisher of Excalibur lives well.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There are doorbells.');
			}
		},
		{
			id: 'doorbells',
			name: 'Doorbells',
			...area(front, 0.655, 0.705, 0.18, 0.3),
			walkTo: { x: 200, y: 172, dir: 'N' },
			look: g => g.say('Doorbells. "M. Ludwig, publisher."'),
			interact: ring
		}
	]
};

async function ring(g) {
	const ludwig = g.actor('ludwig');
	if (ludwig.visible) {
		await g.say('He is right here.');
		return;
	}

	g.sound('doorbell');
	await g.say('(ring)');
	await g.wait(1000);
	ludwig.visible = true;
	ludwig.face(g.player);
	await g.say('ludwig', 'Who rings at this hour? I am in my bathrobe!');
	await talkToLudwig(g);
}

//before the threat he only sends Marinel away; after it, he talks
export async function talkToLudwig(g) {
	if (g.flag('threatenedLudwig')) {
		await g.dialog('ludwig');
		return;
	}

	await g.say('I\'d like to talk about Excalibur.');
	await g.say('ludwig', ['I talk to nobody about Excalibur. Not in my bathrobe.', 'Go away.']);
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 60, ['#6a82b0', '#b0bccc']);
	gradient(context, 0, 60, width, streetFloor - 60, ['#a0a8b0', '#90989c']);
	paintOn(context, front, 0, 1, 0, 1, '#d8c8a8', '#c8b898', 0.3);
	paintOn(context, front, -0.04, 1.04, 0.95, 1.02, '#7a3a2a');
	paintOn(context, front, 0.44, 0.62, 0, 0.46, '#5a3a20');
	paintOn(context, front, 0.655, 0.705, 0.18, 0.3, '#c8c8c0');
	for (const along of [0.08, 0.72]) {
		paintOn(context, front, along, along + 0.16, 0.6, 0.82, '#4a5a7a');
		paintOn(context, front, along, along + 0.16, 0.14, 0.36, '#4a5a7a');
	}

	//the steps up to the door
	for (let step = 0; step < 4; step++)
		rect(context, 164 - step * 5, streetFloor - 8 + step * 2, 42 + step * 10, 2, step % 2 ? '#a8a090' : '#b8b0a0');

	paintPavement(context, width, height);
}
