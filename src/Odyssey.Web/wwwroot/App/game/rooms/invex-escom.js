import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { hallRoom, sideExit, visitorLooks } from '../invex.js';
import { lettering, paintShaded, paintShadows } from '../view.js';

//the stand is seen from above, over the heads of the crowd, to the stage at the far side
const far = 74,
	stage = 96,
	lamps = [[176, '#ffe060'], [204, '#ff60a0'], [232, '#60c0ff'], [260, '#80ff80'], [288, '#ffe060']],
	crowd = gatherCrowd();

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
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		sideExit('map', 'Invex', 'left', 'invexMap'),
		{
			id: 'tickets',
			name: 'Survey tickets',
			x: 44,
			y: 116,
			width: 42,
			height: 27,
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
			x: 94,
			y: 96,
			width: 46,
			height: 50,
			walkTo: { x: 117, y: 160, dir: 'N' },
			look: g => g.say(g.flag('drawStarted') ? 'An aquarium full of tickets, one of them mine.' : 'An aquarium full of survey tickets. No fish.'),
			useItem: {
				ticket: startDraw
			}
		},
		{
			id: 'stage',
			name: 'Stage',
			x: 152,
			y: 18,
			width: 162,
			height: 80,
			look: g => g.say('The stage for the prize draw. First prize: a computer.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 150,
			y: 98,
			width: 166,
			height: 52,
			look: g => g.say('Everybody is waiting for the draw.')
		},
		{
			id: 'counter',
			name: 'Ticket counter',
			x: 92,
			y: 46,
			width: 54,
			height: 24,
			look: g => g.say(g.flag('drawStarted') ? 'One thousand. The last one was mine.' : 'Nine hundred and ninety-nine tickets.')
		},
		{
			id: 'lostWallet',
			name: 'Lost wallet',
			x: 240,
			y: 170,
			width: 10,
			height: 6,
			draw: paintWallet,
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

//Daylight comes in through the slanted windows of the roof from the upper left, and lamps hang under the beams; the far wall with
//the stands of others is pale with haze. The stage is the brightest place, its backdrop lit by the lamps on the rig and its light
//spilling over the carpet in front. What stands on the floor casts its shadow to the right.
function paintBackground(context, width, height) {
	paintRoof(context, width);
	paintFloor(context, width, height);
	paintShadows(context, width, height, [
		[46, 142, 84, 142, 92, 146, 54, 146],
		[96, 146, 138, 146, 146, 150, 104, 150],
		[30, 98, 34, 98, 42, 100, 38, 100],
		[84, 98, 88, 98, 96, 100, 92, 100]
	], '#1a1622', 0.35);
	paintStage(context);
	paintPrizes(context);
	paintCounter(context);
	paintTable(context);
	paintAquarium(context);
	finish(context, width, height, { light: '#f4f0e0', shade: '#1a1a30', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the saw-tooth roof with its slanted windows, over a wall with the stands of others
function paintRoof(context, width) {
	blend(context, 0, 30, width, far - 30, ['#c8d0cc', '#b0bab4', '#98a29e', '#8a9290'], 16);
	blend(context, 0, 0, width, 32, ['#2a2e36', '#3a3f48', '#4a505a'], 12);
	for (let x = -20; x < width; x += 56) {
		//each tooth is lit by its own window and darker the further it is from it
		paintShaded(context, [x, 28, x + 22, 2, x + 56, 28], ['#848a92', '#5e646e', '#42474f'], 10, true);
		paintShaded(context, [x, 28, x + 18, 2, x + 24, 2, x + 12, 28], ['#f4fafc', '#cce2ec', '#a8c6d6'], 8);
		for (const part of [0.33, 0.66])
			rect(context, x + 18 * (1 - part) + 1, 2 + 26 * part, 9, 1, '#7a8a94');

		glow(context, x + 12, 34, 22, 14, '#e8f0f4', 0.35, 12);
	}

	for (let x = -20; x < width; x += 56) {
		//the steel beams under it, and a lamp with its light below
		track(context, [[x, 34], [x + 14, 28], [x + 28, 34], [x + 42, 28], [x + 56, 34]], '#30343c', 1);
		rect(context, x + 28, 35, 1, 7, '#30343c');
		glow(context, x + 28, 60, 26, 18, '#ffe8b0', 0.45, 12);
		glow(context, x + 28, 48, 14, 6, '#fff0c0', 0.9, 12);
		polygon(context, [x + 26, 42, x + 31, 42, x + 34, 46, x + 23, 46], '#3a4048');
		rect(context, x + 26, 42, 2, 1, '#6a7078');
		rect(context, x + 24, 46, 9, 1, '#fff8d0');
	}

	rect(context, 0, 27, width, 2, '#383c44');
	rect(context, 0, 34, width, 2, '#383c44');
	rect(context, 0, 34, width, 1, '#5a606a');

	//the stands of others across the hall, hazy, their monitors glowing
	for (const [x, color] of [[2, '#c06030'], [34, '#3a8a6a'], [66, '#7040a0']]) {
		rect(context, x, 54, 27, 22, '#d4d4da');
		rect(context, x + 22, 59, 5, 10, fade('#4a4a5a', 0.2));
		rect(context, x, 54, 27, 5, color);
		for (const left of [3, 15]) {
			glow(context, x + left + 4, 64, 8, 6, '#80d0e0', 0.5, 10);
			rect(context, x + left, 61, 8, 6, '#24242c');
			rect(context, x + left + 1, 62, 6, 4, '#60b0c0');
			rect(context, x + left + 1, 62, 6, 1, '#a0e0e8');
		}

		rect(context, x + 1, 69, 25, 7, '#8a8a94');
		rect(context, x + 1, 69, 25, 1, '#b4b4bc');
		rect(context, x, 54, 27, 22, fade('#d0d8d4', 0.22));
	}
}

//a carpet worn by everybody who came to the draw, tickets that missed the aquarium, and cables
function paintFloor(context, width, height) {
	blend(context, 0, far, width, height - far, ['#aaa49a', '#8e887c', '#726c62', '#58534c'], 24);
	for (let y = far + 5; y < height; y += 4 + (y - far) / 12)
		rect(context, 0, Math.round(y), width, 1, fade('#3a342c', 0.18));

	//the lamps under the roof light the floor below them
	for (let x = 8; x < width; x += 56)
		glow(context, x, 90, 26, 6, '#ffe8b0', 0.4, 12);

	//the carpet, lit most where the stage shines on it
	paintShaded(context, [40, 104, 318, 104, 340, 178, 0, 178], ['#4c5690', '#3a4476', '#2c3460'], 12);
	polygon(context, [0, 158, 90, 146, 300, 150, width, 160, width, 172, 0, 172], fade('#8a94d0', 0.16));
	glow(context, 232, 106, 110, 18, '#f8e0b0', 0.4, 14);
	track(context, [[40, 104], [0, 178], [width, 178]], '#d8b840', 1);
	const random = seeded(31);
	for (let ticket = 0; ticket < 26; ticket++) {
		const x = 20 + random() * 285,
			y = 148 + random() * 44;

		polygon(context, [x + 1, y, x + 5, y, x + 4, y + 2, x, y + 2], random() > 0.4 ? '#f0f0e0' : '#c8c8b8');
	}

	track(context, [[0, 92], [60, 90], [100, 94], [150, 102]], '#1a1a1e', 2);
	track(context, [[0, 97], [70, 95], [150, 105]], '#2a2a30', 1);
	for (const x of [30, 84])
		rect(context, x, 89, 4, 9, '#d8c030');
}

function paintStage(context) {
	//the backdrop in the colours of the company, between two curtains, brightest under the lamps of the rig
	blend(context, 160, 20, 144, 64, ['#2c2ca8', '#1e1e88', '#16166a', '#10104e'], 16);
	glow(context, 232, 36, 70, 20, '#5050e0', 0.5, 14);
	polygon(context, [160, 62, 304, 48, 304, 56, 160, 72], '#f0d020');
	polygon(context, [160, 74, 304, 58, 304, 60, 160, 77], '#f0d020');
	polygon(context, [160, 70, 304, 54, 304, 56, 160, 72], fade('#7a5a10', 0.4));
	lettering(context, 'ESCOM', 190, 27, '#08083c', 0, 3);
	lettering(context, 'ESCOM', 188, 25, '#f8e040', 0, 3);
	for (const [from, to] of [[154, 170], [294, 310]]) {
		paintShaded(context, [from, 18, to, 18, to, 84, from, 84], ['#9a2030', '#7a1624', '#4e0e18'], 10);
		for (let x = from; x < to; x += 4)
			rect(context, x, 18, 2, 66, fade('#e04858', 0.4));
		rect(context, from, 82, to - from, 2, '#e0b040');
	}

	rect(context, 150, 14, 164, 3, '#9aa0a8');
	rect(context, 150, 14, 164, 1, '#d0d4d8');
	for (let x = 150; x < 314; x += 6)
		track(context, [[x, 14], [x + 3, 17], [x + 6, 14]], '#50565e', 1);
	for (const [x, color] of lamps) {
		glow(context, x, 23, 8, 4, color, 0.8, 10);
		rect(context, x - 3, 17, 7, 5, '#202026');
		rect(context, x - 3, 17, 7, 1, '#4a4a52');
		rect(context, x - 2, 22, 5, 1, color);
	}

	paintShaded(context, [162, far + 4, 300, far + 4, 312, stage, 150, stage], ['#7a5436', '#9a6c46', '#b4845a'], 10);
	for (let y = 82; y < stage; y += 4)
		rect(context, 162 - (y - 78) * 0.66, y, 138 + (y - 78) * 1.33, 1, fade('#4a2c18', 0.35));
	rect(context, 150, stage, 162, 12, '#1a1a78');
	rect(context, 150, stage + 8, 162, 4, fade('#060620', 0.4));
	rect(context, 150, stage, 162, 2, '#f0d020');
	for (let x = 156; x < 312; x += 8)
		rect(context, x, stage + 2, 1, 10, '#101058');

	//the steps and the loudspeakers
	for (let step = 0; step < 3; step++) {
		rect(context, 148 - step * 4, 99 + step * 4, 5, 13 - step * 4, '#6a4830');
		rect(context, 148 - step * 4, 99 + step * 4, 5, 1, '#b08458');
	}

	for (const x of [154, 296]) {
		rect(context, x, 62, 14, 30, '#18181c');
		rect(context, x, 62, 14, 1, '#4a4a52');
		rect(context, x, 62, 1, 30, '#34343c');
		ellipse(context, x + 7, 68, 3, 3, '#3a3a42');
		ellipse(context, x + 7, 81, 5, 5, '#3a3a42');
		ellipse(context, x + 7, 81, 2, 2, '#6a6a74');
	}
}

//the computer that nobody will claim, and the smaller prizes: a T-shirt, floppy disks, a sound card and the game Odyssey
function paintPrizes(context) {
	polygon(context, [176, 80, 206, 80, 208, 92, 174, 92], '#f0d020');
	rect(context, 176, 78, 30, 2, '#fff080');
	rect(context, 179, 58, 17, 14, '#d8d0b8');
	rect(context, 181, 60, 13, 9, '#102040');
	rect(context, 183, 62, 6, 1, '#f8e040');
	rect(context, 183, 64, 9, 1, '#60a0ff');
	rect(context, 178, 72, 19, 6, '#e0d8c0');
	rect(context, 189, 74, 6, 1, '#3a3a3a');
	rect(context, 199, 61, 6, 17, '#d8d0b8');
	rect(context, 200, 63, 4, 2, '#8a8470');
	rect(context, 200, 75, 1, 1, '#40e060');
	track(context, [[176, 80], [206, 92]], '#d03040', 1);

	polygon(context, [244, 82, 290, 82, 292, 85, 242, 85], '#f0f0f0');
	rect(context, 242, 85, 50, 7, '#c8c8d0');
	polygon(context, [248, 68, 258, 68, 262, 72, 260, 75, 257, 73, 257, 81, 249, 81, 249, 73, 246, 75, 244, 72], '#f8f8f8');
	rect(context, 250, 73, 6, 2, '#2020a0');
	for (let box = 0; box < 3; box++) {
		rect(context, 263, 79 - box * 3, 8, 3, ['#3060c0', '#c03030', '#208050'][box]);
		rect(context, 265, 80 - box * 3, 4, 1, '#f0f0f0');
	}

	rect(context, 273, 73, 7, 10, '#303038');
	rect(context, 274, 75, 5, 4, '#40a060');
	rect(context, 274, 80, 5, 1, '#e0c040');
	rect(context, 282, 71, 8, 12, '#203a70');
	rect(context, 283, 72, 6, 2, '#f0d060');
	rect(context, 283, 79, 6, 3, '#3080b0');
	polygon(context, [284, 79, 288, 79, 286, 75], '#f0f0f0');
}

//the board over the aquarium, its number is left to paintLife
function paintCounter(context) {
	glow(context, 119, 58, 38, 20, '#ff4030', 0.3, 12);
	rect(context, 117, 68, 3, 34, '#5a5e68');
	rect(context, 117, 68, 1, 34, '#8a8e98');
	rect(context, 92, 46, 54, 24, '#101014');
	rect(context, 92, 46, 54, 1, '#f0d020');
	rect(context, 92, 69, 54, 1, '#f0d020');
}

//survey tickets with two pens on strings
function paintTable(context) {
	polygon(context, [50, 119, 80, 119, 84, 129, 46, 129], '#f0e8d0');
	polygon(context, [46, 129, 84, 129, 84, 142, 46, 142], '#2828a0');
	for (let x = 46; x < 84; x += 6)
		rect(context, x, 139 + x % 4, 3, 3, '#1c1c80');
	rect(context, 46, 136, 38, 6, fade('#080830', 0.3));
	rect(context, 78, 129, 6, 13, fade('#080830', 0.25));
	rect(context, 46, 129, 38, 1, '#f0d020');
	lettering(context, 'SURVEY', 47, 131, '#f8e040');

	for (let sheet = 0; sheet < 6; sheet++)
		rect(context, 53 + sheet % 2, 125 - sheet, 11, 1, sheet % 2 ? '#d0ccb8' : '#ffffff');
	rect(context, 55, 121, 7, 1, '#6a6aa0');
	polygon(context, [68, 121, 74, 121, 75, 124, 68, 124], '#ffffff');
	for (const [x, y, color] of [[70, 126, '#c03030'], [77, 122, '#2040a0']]) {
		track(context, [[x + 4, y], [81, y + 1], [82, 129], [80, 134]], '#8a8a8a', 1);
		track(context, [[x, y + 1], [x + 4, y]], color, 1);
	}
}

//an aquarium full of folded tickets, the castle of the fish still in it
function paintAquarium(context) {
	const random = seeded(7);
	rect(context, 96, 134, 42, 12, '#3a2c24');
	rect(context, 96, 134, 42, 2, '#6a5040');
	polygon(context, [100, 98, 134, 98, 138, 106, 96, 106], '#7aa8b8');
	polygon(context, [102, 100, 132, 100, 135, 105, 99, 105], '#4a7888');
	rect(context, 96, 106, 42, 28, '#88b8c8');
	for (let ticket = 0; ticket < 120; ticket++) {
		const y = 112 + random() * 20,
			x = 97 + random() * 37,
			tone = random();

		polygon(context, [x, y + 1, x + 2, y, x + 4, y + 1, x + 3, y + 2, x + 1, y + 2], tone > 0.6 ? '#ffffff' : tone > 0.3 ? '#e0dcc8' : '#b0ac98');
	}

	//the castle has sunk to its towers
	rect(context, 121, 112, 10, 9, '#b06878');
	for (const x of [119, 130]) {
		rect(context, x, 108, 4, 12, '#c88090');
		polygon(context, [x - 1, 108, x + 2, 103, x + 5, 108], '#5070a0');
	}

	rect(context, 125, 115, 3, 4, '#402830');
	for (const [x, y] of [[118, 119], [123, 120], [128, 119]])
		rect(context, x, y, 4, 2, '#ffffff');

	rect(context, 96, 106, 1, 28, '#d8f0f8');
	rect(context, 137, 106, 1, 28, '#588898');
	rect(context, 96, 106, 42, 1, '#d8f0f8');
	rect(context, 96, 133, 42, 1, '#588898');
	polygon(context, [101, 107, 107, 107, 99, 126, 97, 126, 97, 117], '#ffffff4d');
}

//everybody before the stage, row after row; those who are impatient leave once the draw is on
function gatherCrowd() {
	const random = seeded(19),
		people = [];

	for (let row = 0; row < 5; row++) {
		for (let x = 156 + row % 2 * 6; x < 318; x += 12) {
			people.push({
				x: x + Math.floor(random() * 4),
				y: 125 + row * 6,
				tall: 27 + row * 2,
				look: visitorLooks[Math.floor(random() * visitorLooks.length)],
				impatient: random() > 0.6,
				child: random() > 0.94,
				hand: random() > 0.88,
				beat: random() * 6
			});
		}
	}

	return people;
}

//somebody seen from behind and a little from above
function paintBack(context, x, y, tall, look) {
	const top = Math.round(y - tall),
		hair = look.hair ?? '#3a2a1a';

	rect(context, x - 4, top + 17, 4, tall - 17, look.pants ?? '#2a2a3a');
	rect(context, x + 1, top + 17, 4, tall - 17, look.pants ?? '#2a2a3a');
	rect(context, x - 5, top + 7, 11, 12, look.coat);
	rect(context, x - 4, top + 6, 9, 1, look.coat);
	rect(context, x - 5, top + 9, 1, 9, '#00000030');
	rect(context, x + 5, top + 9, 1, 9, '#00000030');
	rect(context, x - 1, top + 5, 3, 2, '#d0a080');
	rect(context, x - 3, top, 7, look.long ? 9 : 6, hair);
	rect(context, x - 2, top - 1, 5, 1, hair);
	if (look.backpack)
		rect(context, x - 3, top + 9, 7, 8, look.backpack);
	if (look.bag)
		rect(context, x + 5, top + 17, 4, 5, look.bag);
}

//what moves here: the lights over the stage, the number of tickets, the crowd with its cameras, and confetti once the draw is on
function paintLife(context, time, g) {
	const started = g.flag('drawStarted');
	for (const [index, [x, color]] of lamps.entries()) {
		const aim = Math.max(172, Math.min(292, x + Math.sin(time / 1300 + index * 1.4) * 34));
		polygon(context, [x - 2, 23, x + 3, 23, aim + 13, 92, aim - 13, 92], fade(color, started ? 0.2 : 0.12));
		ellipse(context, aim, 90, 12, 3, fade(color, started ? 0.35 : 0.2));
	}

	//the number blinks while one ticket is missing
	if (started || time % 1400 < 1000)
		lettering(context, started ? '1000' : '999', started ? 98 : 101, 50, '#ff3828', 0, 2);

	for (const { x, y, tall, look, impatient, child, hand, beat } of crowd) {
		if (started && impatient)
			continue;

		const sway = Math.round(Math.sin(time / 800 + beat) * 0.7),
			left = x + sway;

		paintBack(context, left, y, tall, look);
		if (child) {
			rect(context, left - 3, y - tall - 8, 7, 8, '#e0c040');
			rect(context, left - 2, y - tall - 13, 5, 5, '#8a5a30');
		}
		else if (hand && (time / 2600 + beat) % 3 < 1.4) {
			rect(context, left + 5, y - tall - 4, 2, 13, look.coat);
			rect(context, left + 5, y - tall - 6, 2, 3, '#e0b090');
		}
	}

	const flash = time % (started ? 1700 : 4700);
	if (flash < 130) {
		const { x, y, tall } = crowd[Math.floor(time / (started ? 1700 : 4700)) * 7 % crowd.length];
		ellipse(context, x, y - tall - 2, 8, 8, '#ffffff80');
		ellipse(context, x, y - tall - 2, 3, 3, '#ffffff');
	}

	if (started)
		paintConfetti(context, time);
}

function paintConfetti(context, time) {
	const random = seeded(3);
	for (let piece = 0; piece < 46; piece++) {
		const x = 156 + random() * 152,
			fall = (time * (0.012 + random() * 0.012) + random() * 90) % 90,
			color = ['#f8e040', '#ff5080', '#50c0ff', '#70e070', '#ffffff'][piece % 5];

		rect(context, Math.round(x + Math.sin(time / 400 + piece) * 3), 24 + Math.round(fall), 1 + Math.floor(time / 200 + piece) % 2, 1, color);
	}
}

//it lies open, with a card in it and no money
function paintWallet(context) {
	polygon(context, [238, 171, 245, 170, 252, 171, 252, 177, 245, 176, 238, 177], '#4a2c18');
	polygon(context, [239, 172, 244, 171, 244, 175, 239, 176], '#7a4c2c');
	polygon(context, [246, 171, 251, 172, 251, 176, 246, 175], '#7a4c2c');
	rect(context, 247, 173, 4, 2, '#d8e8d0');
	rect(context, 245, 170, 1, 6, '#2a180c');
}
