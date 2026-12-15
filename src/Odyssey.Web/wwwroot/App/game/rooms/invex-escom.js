import { dither, ellipse, gradient, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { hallRoom, sideExit } from '../invex.js';

//the stand is seen from above, over the heads of the crowd, to the stage at the far side
const far = 74,
	stage = 96;

//pavilion B: the ESCOM stand, where the prize draw waits for the thousandth survey ticket

export default {
	name: 'ESCOM',
	music: 'invex',
	...hallRoom,
	scaling: { top: stage, topScale: 0.6, bottom: 199, bottomScale: 1.1 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Invex', 'left', 'invexMap'),
		{
			id: 'tickets',
			name: 'Survey tickets',
			x: 54,
			y: 122,
			width: 30,
			height: 18,
			walkTo: { x: 72, y: 160, dir: 'N' },
			look: g => g.say('Survey tickets for the prize draw. "What is your favourite computer company?"'),
			interact: async g => {
				if (g.has('ticket') || g.flag('drawStarted')) {
					await g.say('One ticket is enough.');
					return;
				}

				g.give('ticket');
				await g.say('Favourite computer company: Macrospore. Obviously.');
			}
		},
		{
			id: 'aquarium',
			name: 'Aquarium',
			x: 98,
			y: 98,
			width: 44,
			height: 40,
			walkTo: { x: 120, y: 160, dir: 'N' },
			look: g => g.say(g.flag('drawStarted') ? 'An aquarium full of tickets, one of them mine.' : 'An aquarium full of survey tickets. No fish.'),
			useItem: {
				ticket: startDraw
			}
		},
		{
			id: 'stage',
			name: 'Stage',
			x: 150,
			y: 30,
			width: 162,
			height: 78,
			look: g => g.say('The stage for the prize draw. First prize: a computer.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 150,
			y: 110,
			width: 164,
			height: 40,
			look: g => g.say('Everybody is waiting for the draw.')
		},
		{
			id: 'lostWallet',
			name: 'Lost wallet',
			x: 240,
			y: 170,
			width: 10,
			height: 6,
			draw: context => rect(context, 240, 170, 10, 6, '#3a2a1a'),
			visible: g => g.flag('drawStarted') && !g.flag('foundIdCard'),
			look: g => g.say('Somebody left a wallet behind.'),
			interact: async g => {
				g.setFlag('foundIdCard');
				g.give('idCard');
				await g.say('Empty, apart from an ID card. Jiří Bezoš. The winner of the first prize.');
			}
		}
	]
};

async function startDraw(g) {
	g.take('ticket');
	g.setFlag('drawStarted');
	await g.cutscene(async () => {
		await g.say('Ticket number one thousand. Not that I can win. Macrospore staff.');
		g.sound('applause');
		await g.say('host', 'One thousand! Ladies and gentlemen, the draw begins!');
		await g.say('host', 'This may take a while.');
		await g.narrate('Some people in the crowd lose patience and leave.');
		await g.say('host', ['A T-shirt for Mrs. Dvořáková!', 'Floppy disks for Mr. Novák!', 'A sound card for Petr!',
			'And the game Odyssey for Mr. Svoboda!']);
		await g.say('host', 'And the first prize, a computer, goes to... Jiří Bezoš! Mr. Bezoš?');
		await g.wait(1000);
		await g.say('host', 'Mr. Bezoš? Anybody?');
	});
}

//the host claims the first prize with the found ID card
export async function claimPrize(g) {
	g.take('idCard');
	await g.say('I am Jiří Bezoš.');
	await g.say('host', 'Let me see the card...');
	await g.wait(1500);
	await g.say('host', 'You\'ve lost weight.');
	g.sound('applause');
	await g.say('host', 'The computer is too big to carry, so we\'ll deliver it. Here is the deed of gift.');
	g.give('deed');
	g.setFlag('wonComputer');
	await g.say('I can\'t keep it anyway. Macrospore would call it a bribe. Now who would want a bribe...');
}

function paintBackground(context, width, height) {
	const random = seeded(9);
	gradient(context, 0, 0, width, 16, ['#5a5a6a', '#7a7a8a']);
	dither(context, 0, 16, width, far - 16, '#a8c0b8', '#98b0a8', 0.25);
	dither(context, 0, far, width, height - far, '#8a8478', '#7a7468', 0.35);

	//the stage with the ESCOM sign above it
	rect(context, 180, 30, 100, 16, '#2a6a3a');
	rect(context, 196, 35, 68, 6, '#e8f0e0');
	polygon(context, [162, far + 4, 300, far + 4, 312, stage, 150, stage], '#8a5a3a');
	rect(context, 150, stage, 162, 12, '#6a3a2a');

	//the table with the survey tickets and the aquarium, both seen from above
	polygon(context, [58, 122, 82, 122, 84, 132, 54, 132], '#e8e0c8');
	rect(context, 54, 132, 30, 8, '#b8b098');
	rect(context, 98, 108, 44, 30, '#6aa0c0');
	polygon(context, [102, 98, 138, 98, 142, 108, 98, 108], '#8ac0e0');
	speckle(context, 100, 110, 40, 26, '#f0f0e0', 50, 7);

	//the crowd in front of the stage: heads and shoulders from above
	for (let y = 114; y < 150; y += 7) {
		for (let x = 154 + y % 2 * 4; x < 312; x += 9) {
			if (random() < 0.2)
				continue;

			rect(context, x - 3, y, 8, 5, random() > 0.5 ? '#4a3a5a' : '#5a4a3a');
			ellipse(context, x + 1, y - 1, 2, 2, random() > 0.4 ? '#3a2a1a' : '#c8b070');
		}
	}
}
