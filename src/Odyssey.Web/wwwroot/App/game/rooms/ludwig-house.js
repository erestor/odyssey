import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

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
			x: 170,
			y: 96,
			width: 30,
			height: 60,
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
			x: 206,
			y: 116,
			width: 8,
			height: 16,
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
	gradient(context, 0, 0, width, 60, ['#8a9ab8', '#b0bccc']);
	gradient(context, 0, 60, width, streetFloor - 60, ['#a0a8b0', '#90989c']);
	dither(context, 110, 30, 140, streetFloor - 30, '#d8c8a8', '#c8b898', 0.3);
	rect(context, 104, 24, 152, 8, '#7a3a2a');
	rect(context, 170, 96, 30, 60, '#5a3a20');
	rect(context, 206, 116, 8, 16, '#c8c8c0');
	rect(context, 124, 50, 20, 24, '#4a5a7a');
	rect(context, 216, 50, 20, 24, '#4a5a7a');
	paintPavement(context, width, height);
}
