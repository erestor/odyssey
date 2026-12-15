import { dither, rect } from '../../engine/paint.js';
import { evening } from './olda-building.js';

//Mr. Olda's office door, a close-up: shut before six, ajar after it, when he comes in and forgets it
export default {
	name: 'Mr. Olda\'s door',
	music: 'prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'stairs',
			name: 'Lift down',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			look: g => g.say('The lift down to the street.'),
			exit: { room: 'oldaBuilding', entry: 'door' }
		},
		{
			id: 'door',
			name: 'Door',
			x: 110,
			y: 20,
			width: 100,
			height: 150,
			draw: (context, time, g) => {
				if (!evening(g))
					return;

				rect(context, 196, 24, 10, 146, '#101018');
				rect(context, 198, 60, 4, 60, (time / 200 | 0) % 3 ? '#4080c0' : '#c04040');
			},
			look: g => g.say(evening(g) ?
				'Mr. Olda\'s door, ajar. Through the gap: the glow of a monitor, and gunfire.' :
				'Mr. Olda\'s door. Shut.'),
			interact: openDoor
		},
		{
			id: 'plate',
			name: 'Door plate',
			x: 136,
			y: 40,
			width: 48,
			height: 12,
			look: g => g.say('A brass plate: "Mr. Olda. Publisher."'),
			interact: g => g.say('It doesn\'t come off. I tried, a little.')
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 222,
			y: 84,
			width: 10,
			height: 10,
			look: g => g.say('A bell.'),
			interact: async g => {
				g.sound('buzzer');
				await g.say(evening(g) ?
					'The bell rings inside. Nobody comes. The gunfire goes on.' :
					'Nobody answers. Somewhere down the corridor, a meeting drones on.');
			}
		}
	]
};

async function openDoor(g) {
	if (!evening(g)) {
		g.sound('locked');
		await g.say('Locked. Mr. Olda is not in. Not yet, anyway.');
		return;
	}

	await g.goTo('oldaOffice', 'door');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#b8c0c8', '#a8b0b8', 0.3);
	rect(context, 0, 150, width, 50, '#6a7078');

	//a steel door frame, a door with a brass plate and a bell
	rect(context, 106, 16, 108, 158, '#5a6070');
	rect(context, 114, 24, 92, 146, '#8a94a4');
	rect(context, 136, 40, 48, 12, '#c8a848');
	rect(context, 140, 44, 40, 4, '#8a6a28');
	rect(context, 190, 100, 6, 8, '#d8d8e0');
	rect(context, 222, 84, 10, 10, '#d8d8c8');
	rect(context, 225, 87, 4, 4, '#8a8a8a');
}
