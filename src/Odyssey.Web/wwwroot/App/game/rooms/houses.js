import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { leaveNote, startMeeting } from '../pirate.js';

//Shadow's and the Pirate's houses, round the corner from the Street. Shadow ignores everybody except Dolphine, who minds his house at four.
//the joke: the Pirate lives next door, and Marinel has been standing in front of his house all the time
const letIn = g => g.flag('letIn');

export default {
	name: 'Shadow\'s house',
	...streetRoom,
	background: paintBackground,
	entries: {
		street: { x: 30, y: 182, dir: 'E' },
		shadow: { x: 96, y: 170, dir: 'S' }
	},
	onEnter: async g => {
		const shadow = g.actor('shadow');
		if (!letIn(g)) {
			shadow.room = 'houses';
			shadow.visible = true;
		}
		else if (shadow.room === 'houses')
			shadow.visible = false;

		await startMeeting(g);
	},
	objects: [
		sideExit('street', 'Street', 'left', 'street', 'houses'),
		{
			id: 'shadowDoor',
			name: 'Shadow\'s door',
			x: 84,
			y: 100,
			width: 26,
			height: 56,
			walkTo: { x: 96, y: 166, dir: 'N' },
			look: g => g.say(letIn(g) ? 'Shadow\'s door. Dolphine has the run of the house.' : 'Shadow\'s door, open. Shadow stands in it like a feathered bouncer.'),
			interact: g => letIn(g) ? g.goTo('shadowHall', 'door') : g.say('Shadow is standing in it. Shadow does not move.')
		},
		{
			id: 'calendar',
			name: 'Calendar',
			x: 100,
			y: 112,
			width: 8,
			height: 10,
			visible: g => !letIn(g),
			draw: context => {
				rect(context, 100, 112, 8, 10, '#f0f0e8');
				rect(context, 100, 112, 8, 2, '#c02020');
			},
			walkTo: { x: 104, y: 166, dir: 'N' },
			look: readCalendar,
			interact: readCalendar
		},
		{
			id: 'pirateDoor',
			name: 'Door next door',
			x: 214,
			y: 100,
			width: 26,
			height: 56,
			walkTo: { x: 226, y: 166, dir: 'N' },
			look: g => g.say(g.flag('knowsPirate') ? 'The Pirate\'s door. Next door to Shadow. All this time.' : 'The door of the house next to Shadow\'s.'),
			interact: knockPirate,
			useItem: {
				leafNote: leaveNote
			}
		},
		{
			id: 'pirateBell',
			name: 'Bell',
			x: 244,
			y: 122,
			width: 6,
			height: 8,
			walkTo: { x: 240, y: 166, dir: 'N' },
			look: readBell,
			interact: readBell
		},
		{
			id: 'leaf',
			name: 'Leaf',
			x: 222,
			y: 120,
			width: 10,
			height: 6,
			visible: g => g.flag('leftNote') && !g.flag('pirateLocked'),
			draw: context => rect(context, 222, 120, 10, 6, '#a87030'),
			look: g => g.say('My leaf. "Your hundred blank disks have arrived." Irresistible.')
		},
		rain
	]
};

async function knockPirate(g) {
	if (g.flag('arrested')) {
		await g.goTo('pirateLair', 'door');
		return;
	}

	if (!g.flag('knowsPirate')) {
		await g.say('Nobody answers. I don\'t even know who lives here.');
		return;
	}

	await g.say(g.flag('pirateLocked') ? 'Locked, and he won\'t open. Not to the police, anyway.' : 'Locked. The Pirate is not home.');
}

//the name on the Pirate's bell is the one to look up in the phone directory
async function readBell(g) {
	if (!g.flag('knowsPirate')) {
		await g.say('A bell with a name I don\'t know.');
		return;
	}

	await g.say('A name on the bell. The Pirate\'s name, in plain sight. The phone directory will have his number.');
	g.setFlag('readPirateBell');
}

async function readCalendar(g) {
	await g.say('A calendar on a shelf behind him. "16:00. Appointment. Dolphine minds the house."');
	g.setFlag('sawCalendar');
}

//the dolphin mask passes for Dolphine at four o'clock: Shadow lets Marinel in and leaves for his appointment, and it starts to rain
export async function wearMask(g) {
	if (!g.flag('afternoon')) {
		await g.say('shadow', 'Dolphine? You\'re early. Four o\'clock, it says. Come back at four.');
		return;
	}

	const shadow = g.actor('shadow');
	await g.cutscene(async () => {
		await g.narrate('Marinel puts on the dolphin mask.');
		await g.say('I\'m Dolphine.');
		await g.say('shadow', 'Dolphine! Come in. Mind the house, I\'ll be back before dark.');
		await g.walk(330, 180, 'shadow');
		shadow.visible = false;
		g.setFlag('letIn');
		g.setFlag('raining');
		await g.narrate('It starts to rain.');
	});
	await g.goTo('shadowHall', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#7a8aa8', '#98a4b8', '#b0b8c0']);
	dither(context, 40, 40, 110, streetFloor - 40, '#c8b8a0', '#b8a890', 0.3);
	dither(context, 170, 36, 110, streetFloor - 36, '#b0b8a0', '#a0a890', 0.3);
	rect(context, 84, 100, 26, 56, '#2a2020');
	rect(context, 214, 100, 26, 56, '#4a3a2a');
	rect(context, 114, 122, 6, 8, '#c8a848');
	rect(context, 244, 122, 6, 8, '#c8a848');
	for (const x of [54, 128, 184, 254])
		rect(context, x, 60, 16, 20, '#3a4a6a');

	paintPavement(context, width, height);
}
