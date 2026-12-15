import { ellipse, rect, speckle } from '../../engine/paint.js';
import { hallRoom, paintHall, sideExit } from '../invex.js';

//pavilion B: the ESCOM stand, where the prize draw waits for the thousandth survey ticket

export default {
	name: 'ESCOM',
	music: 'invex',
	...hallRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Invex', 'left', 'invexMap'),
		{
			id: 'tickets',
			name: 'Survey tickets',
			x: 60,
			y: 120,
			width: 24,
			height: 14,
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
			x: 100,
			y: 104,
			width: 40,
			height: 30,
			walkTo: { x: 120, y: 160, dir: 'N' },
			look: g => g.say(g.flag('drawStarted') ? 'An aquarium full of tickets, one of them mine.' : 'An aquarium full of survey tickets. No fish.'),
			useItem: {
				ticket: startDraw
			}
		},
		{
			id: 'stage',
			name: 'Stage',
			x: 160,
			y: 110,
			width: 140,
			height: 30,
			look: g => g.say('The stage for the prize draw. First prize: a computer.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 180,
			y: 136,
			width: 110,
			height: 14,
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
	paintHall(context, width, height, '#a8c0b8');
	rect(context, 160, 110, 140, 30, '#6a3a2a');
	rect(context, 180, 40, 100, 16, '#2a6a3a');
	rect(context, 60, 120, 24, 14, '#e8e0c8');
	rect(context, 100, 104, 40, 30, '#6aa0c0');
	speckle(context, 102, 116, 36, 16, '#f0f0e0', 50, 7);
	ellipse(context, 120, 104, 20, 2, '#8ac0e0');
	speckle(context, 180, 136, 110, 14, '#4a3a5a', 70, 9);
}
