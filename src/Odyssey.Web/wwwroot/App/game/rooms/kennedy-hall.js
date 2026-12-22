import { dither, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintRoom } from '../view.js';

//the hall of Kennedy's villa: statues, candlesticks and the fax that brings Kennedy his money
export default {
	name: 'Kennedy\'s hall',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('kennedy').face(g.player);
		await g.cutscene(async () => {
			await g.say('kennedy', [
				'Macrospore. Olda faxed me about you. "Tell him nothing."',
				'And yet here you are. All the way from Prague?'
			]);
			await g.say('By way of a New York jail. It\'s a long story. It starts with a ticket.');
			await g.say('kennedy', [
				'From Prague, through a jail... Nobody ever came that far to see me. Not even my accountant, and he lives on Fifth Avenue.',
				'I\'m touched. Ask.'
			]);
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The door out to the lawn.'),
			exit: { room: 'kennedyVilla', entry: 'door' }
		},
		{
			id: 'statues',
			name: 'Statues',
			x: 60,
			y: 70,
			width: 90,
			height: 86,
			look: g => g.say('Marble statues of game heroes. One of them is ours, and we never licensed him.')
		},
		{
			id: 'candlesticks',
			name: 'Candlesticks',
			x: 168,
			y: 100,
			width: 40,
			height: 40,
			draw: paintFlames,
			look: g => g.say('Silver candlesticks, lit in the middle of the afternoon. Rich people.')
		},
		{
			id: 'fax',
			name: 'Fax machine',
			x: 252,
			y: 116,
			width: 24,
			height: 14,
			look: g => g.say('A fax machine on a marble stand. Kennedy\'s articles go to Prague by fax, and money comes back.'),
			interact: g => g.say('kennedy', 'Don\'t touch the fax. It\'s my whole career.')
		}
	]
};

//with the jail behind him, Kennedy talks, but he does not know where Olda lives either
export async function thinkHard(g) {
	await g.narrate('Kennedy thinks hard.');
	await g.say('kennedy', [
		'No idea. Olda moved, and he didn\'t fax me the new address.',
		'Ask the two at the top of the masthead. Uvula lives in a cave under Vyšehrad.',
		'And Cpt. Vlada has a house by Roztyly. He doesn\'t open the door for visitors. He opens it for his stomach.',
		'My limousine will take you to the airport. First class, on me.'
	]);
	g.setFlag('kennedyDone');
}

function paintFlames(context, time) {
	const flicker = Math.floor(time / 150) % 2;
	for (const x of [174, 198]) {
		rect(context, x, 112, 4, 24, '#c8c8d0');
		rect(context, x, 112, 1, 24, '#f0f0f8');
		rect(context, x - 2, 110, 8, 2, '#a8a8b0');
		rect(context, x - 3, 135, 10, 3, '#c8c8d0');
		rect(context, x - 3, 137, 10, 1, '#8a8a90');
		rect(context, x + 1, 103, 2, 7, '#f0ece0');
		rect(context, x + 1, 98 - flicker, 2, 5 + flicker, '#f0c040');
		rect(context, x + 1, 100, 1, 2, '#fff8d0');
		glow(context, x + 2, 100, 10, 10, '#f8d880', 0.4 + flicker * 0.1);
	}
}

function paintBackground(context, width, height) {
	//seen from the door down the middle of the hall: statues, the table and the fax along the back wall, marble all the way to it
	dither(context, 30, 14, 260, 142, '#d8c8a8', '#c8b898', 0.3);
	paintRoom(context, width, height, [30, 14, 290, 156], { ceiling: '#8a6a3a', side: '#c8b898', sideDither: '#b8a888', floor: '#e8e0d0', floorDither: '#d0c8b8' });
	paintWalls(context);
	paintFloor(context, width, height);
	paintStatues(context);
	paintFurniture(context);
	paintChandelier(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#2a1a1a', tone: 0.15, vignette: 0.4, colors: 192 });
}

//panelled walls with gilt mouldings, niches for the statues, Kennedy's portrait, a framed cover, and a tall window on the left
function paintWalls(context) {
	rect(context, 30, 14, 260, 6, '#c8a848');
	rect(context, 30, 20, 260, 2, '#8a6a3a');
	rect(context, 30, 124, 260, 32, '#b8a078');
	rect(context, 30, 124, 260, 2, '#c8a848');
	for (let x = 34; x < 286; x += 28) {
		rect(context, x, 130, 22, 22, '#a89068');
		rect(context, x, 130, 22, 1, '#d0b888');
	}

	for (const x of [30, 150, 284]) {
		rect(context, x, 22, 6, 134, '#e8dcc0');
		rect(context, x + 4, 22, 2, 134, '#b8a888');
		rect(context, x - 1, 22, 8, 4, '#c8a848');
	}

	for (const x of [60, 106]) {
		rect(context, x, 78, 38, 78, '#a89474');
		ellipse(context, x + 19, 78, 19, 12, '#a89474');
		rect(context, x + 32, 74, 6, 82, '#96825f');
		rect(context, x, 72, 1, 84, '#e8dcc0');
	}

	rect(context, 168, 40, 44, 56, '#c8a848');
	rect(context, 170, 42, 40, 52, '#8a6a20');
	rect(context, 172, 44, 36, 48, '#3a4a5a');
	rect(context, 180, 66, 20, 26, '#2a2a3a');
	rect(context, 188, 66, 4, 10, '#f0f0f0');
	ellipse(context, 190, 58, 7, 8, '#d8b090');
	rect(context, 183, 50, 14, 4, '#c8c8c8');
	rect(context, 189, 68, 2, 6, '#c02020');
	rect(context, 250, 54, 28, 38, '#2a2a2a');
	rect(context, 252, 56, 24, 34, '#c83030');
	rect(context, 254, 58, 20, 5, '#f8e040');
	rect(context, 256, 66, 16, 14, '#3a5a9a');
	rect(context, 260, 70, 8, 6, '#f0f0f0');
	rect(context, 254, 83, 20, 1, '#f0f0f0');
	rect(context, 254, 86, 14, 1, '#f0f0f0');
	polygon(context, [6, 34, 24, 42, 24, 132, 6, 148], '#f8f4e0');
	polygon(context, [8, 40, 22, 46, 22, 128, 8, 142], '#a8d0f0');
	polygon(context, [8, 96, 22, 94, 22, 128, 8, 142], '#6aa84a');
	track(context, [[15, 43], [15, 135]], '#f8f4e0', 1);
	track(context, [[8, 90], [22, 88]], '#f8f4e0', 1);
	polygon(context, [4, 30, 10, 33, 12, 110, 4, 150], '#8a2a3a');
	polygon(context, [26, 40, 21, 38, 20, 106, 26, 134], '#8a2a3a');
	track(context, [[3, 30], [27, 40]], '#c8a848', 2);
	polygon(context, [296, 50, 314, 40, 314, 110, 296, 104], '#c8a848');
	polygon(context, [298, 53, 312, 45, 312, 106, 298, 101], '#3a6a4a');
	polygon(context, [298, 80, 312, 78, 312, 106, 298, 101], '#5a8a3a');
}

//black and white marble with a red runner from the door, and the day from the window lying across it
function paintFloor(context, width, height) {
	const rows = [156, 163, 173, 186, height],
		at = (x, y) => 160 + (x - 160) * (1 + 0.9 * (y - 156) / 44);

	for (let row = 0; row < 4; row++) {
		for (let column = -4; column < 14; column++) {
			if ((row + column) % 2)
				continue;

			const x = 30 + column * 26;
			polygon(context, [at(x, rows[row]), rows[row], at(x + 26, rows[row]), rows[row], at(x + 26, rows[row + 1]), rows[row + 1],
				at(x, rows[row + 1]), rows[row + 1]], '#4a4a52', '#40404a', 0.3);
		}
	}

	polygon(context, [146, 156, 174, 156, at(174, height), height, at(146, height), height], '#a82a30', '#982228', 0.3);
	polygon(context, [146, 156, 148, 156, at(148, height), height, at(146, height), height], '#c8a848');
	polygon(context, [172, 156, 174, 156, at(174, height), height, at(172, height), height], '#c8a848');
	polygon(context, [20, 160, 70, 160, 110, 186, 10, 190], fade('#fff8d8', 0.2));
	for (const [x, wide] of [[79, 30], [125, 30], [188, 52], [264, 32]])
		rect(context, x - wide / 2, 157, wide, 5, fade('#f8f4ec', 0.25));
}

//two game heroes in marble on their plinths: a knight with his sword up, and a pilot with a helmet and a blaster
function paintStatues(context) {
	for (const x of [64, 110]) {
		rect(context, x, 140, 30, 16, '#a8a8a0');
		rect(context, x - 2, 138, 34, 3, '#c8c8c0');
		rect(context, x + 22, 141, 8, 15, '#8a8a84');
		rect(context, x + 6, 146, 18, 5, '#c8a848');
		rect(context, x + 9, 118, 5, 20, '#e8e8e0');
		rect(context, x + 16, 118, 5, 20, '#d0d0c8');
		rect(context, x + 8, 96, 14, 24, '#e8e8e0');
		rect(context, x + 18, 96, 4, 24, '#c8c8c0');
		ellipse(context, x + 15, 89, 5, 6, '#e8e8e0');
		rect(context, x + 17, 86, 3, 8, '#c8c8c0');
	}

	rect(context, 68, 98, 5, 14, '#e8e8e0');
	rect(context, 86, 84, 4, 16, '#e8e8e0');
	rect(context, 87, 62, 2, 24, '#f8f8f0');
	rect(context, 84, 84, 8, 2, '#c8c8c0');
	rect(context, 70, 108, 9, 12, '#d0d0c8');
	ellipse(context, 74, 114, 5, 7, '#d8d8d0');
	rect(context, 72, 82, 14, 3, '#c8c8c0');
	ellipse(context, 125, 88, 7, 8, '#e8e8e0');
	rect(context, 121, 87, 9, 4, '#a8a8a0');
	rect(context, 114, 100, 5, 14, '#e8e8e0');
	rect(context, 132, 102, 12, 4, '#e8e8e0');
	rect(context, 142, 100, 8, 3, '#c8c8c0');
	rect(context, 143, 103, 3, 4, '#c8c8c0');
	rect(context, 116, 96, 4, 22, '#d0d0c8');
}

//the console table with its runner, the fax on its marble stand, a tall clock and a palm in a brass pot
function paintFurniture(context) {
	rect(context, 162, 138, 52, 4, '#5a3a1a');
	rect(context, 162, 138, 52, 1, '#7a5a30');
	rect(context, 178, 138, 20, 8, '#f0ece0');
	rect(context, 178, 145, 20, 1, '#c8a848');
	for (const x of [166, 207]) {
		rect(context, x, 142, 3, 14, '#4a2a10');
		rect(context, x - 1, 154, 5, 2, '#c8a848');
	}

	rect(context, 248, 130, 32, 26, '#e8e8e0');
	rect(context, 246, 128, 36, 3, '#f8f8f0');
	rect(context, 272, 131, 8, 25, '#c8c8c0');
	track(context, [[254, 134], [260, 144], [256, 152]], '#b8b8b0', 1);
	rect(context, 252, 118, 24, 12, '#3a3a3a');
	rect(context, 252, 118, 24, 2, '#5a5a5a');
	rect(context, 256, 110, 16, 8, '#f0f0f0');
	rect(context, 258, 112, 10, 1, '#8a8a8a');
	rect(context, 258, 114, 12, 1, '#8a8a8a');
	rect(context, 254, 123, 8, 4, '#1a2a1a');
	for (let key = 0; key < 6; key++)
		rect(context, 264 + key % 3 * 3, 122 + Math.floor(key / 3) * 3, 2, 2, '#c8c8c8');

	track(context, [[276, 126], [284, 134], [284, 156]], '#1a1a1a', 1);
	rect(context, 222, 84, 16, 72, '#5a3418');
	rect(context, 220, 80, 20, 5, '#6a4420');
	rect(context, 236, 84, 2, 72, '#3a2010');
	ellipse(context, 230, 95, 6, 6, '#f0e8d0');
	rect(context, 230, 91, 1, 4, '#1a1a1a');
	rect(context, 230, 95, 3, 1, '#1a1a1a');
	rect(context, 225, 106, 10, 40, '#2a1808');
	rect(context, 38, 140, 14, 16, '#c8a848');
	rect(context, 36, 138, 18, 3, '#e0c060');
	rect(context, 48, 141, 4, 15, '#a08030');
	rect(context, 44, 112, 2, 28, '#5a4a2a');
	for (const [x, y] of [[32, 108], [38, 98], [50, 96], [58, 108], [34, 120], [56, 120]])
		track(context, [[45, 114], [x, y]], '#2a7a3a', 3);
}

//the chandelier: gilt arms, candles and crystal drops
function paintChandelier(context) {
	rect(context, 159, 0, 2, 22, '#c8a848');
	ellipse(context, 160, 24, 5, 3, '#e0c060');
	rect(context, 134, 27, 52, 3, '#c8a848');
	rect(context, 134, 29, 52, 1, '#8a6a20');
	for (let x = 136; x < 186; x += 8) {
		rect(context, x, 21, 2, 6, '#f0e8c0');
		rect(context, x, 18, 2, 3, '#f8d860');
		rect(context, x, 30, 1, 4 + x % 3, '#d8f0f8');
		rect(context, x + 4, 30, 1, 7 - x % 3, '#b8d8e8');
	}

	glow(context, 160, 24, 60, 30, '#f8e8a0', 0.4);
}

//the crystals twinkle, the pendulum swings, the fax's lamp blinks and dust drifts in the light of the window
function paintLife(context, time) {
	const twinkle = Math.floor(time / 220),
		swing = Math.round(Math.sin(time / 500) * 3);

	rect(context, 136 + twinkle * 7 % 48, 31 + twinkle % 4, 1, 1, '#ffffff');
	rect(context, 138 + twinkle * 13 % 46, 33, 1, 1, '#ffffff');
	track(context, [[230, 108], [230 + swing, 138]], '#c8a848', 1);
	ellipse(context, 230 + swing, 140, 3, 3, '#e0c060');
	if (Math.floor(time / 800) % 2)
		rect(context, 255, 124, 2, 2, '#40f060');

	for (let mote = 0; mote < 7; mote++)
		rect(context, 14 + (mote * 13 + Math.floor(time / 300)) % 70, 150 - (mote * 29 + Math.floor(time / 170)) % 90, 1, 1, fade('#fff8d8', 0.6));
}
