import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { lettering, smallLettering } from '../view.js';

//inside Bob's shack: the computer and the fireplace that heats instead of the power
export default {
	name: 'Bob\'s shack',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('bob').face(g.player);
		await g.say('bob', [
			'Olda says talk to nobody. I talk to pilots.',
			'Recommendations can be forged. Are you a pilot?'
		]);
	},
	onUpdate: fly,
	objects: [
		{
			id: 'invitation',
			visible: g => g.flag('bobDone'),
			draw: paintInvitation
		},
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The plank door, back to Radlická.'),
			exit: { room: 'bobShack', entry: 'door' }
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 69,
			y: 96,
			width: 30,
			height: 32,
			draw: paintComputer,
			look: g => g.say('Zephyr 3.0, paused in the middle of a loop. Bob flies upside down to relax.'),
			interact: g => g.say('bob', 'Don\'t touch the joystick.')
		},
		{
			id: 'fireplace',
			name: 'Fireplace',
			x: 133,
			y: 96,
			width: 54,
			height: 60,
			draw: paintFire,
			look: g => g.say('A fireplace. The only heating in the shack. The power is for the computer.'),
			interact: g => g.say('Warm. Bob\'s electricity bill must be the lowest in Prague.')
		}
	]
};

//Spectral Software's invitation moves Bob, and he names the next two people
export async function giveInvitation(g) {
	g.take('invitation');
	await g.say('bob', [
		'Spectral Software...',
		'"Dear elite pilot, please accept our invitation to tour our headquarters."'
	]);
	await g.say('bob', 'Their headquarters. I\'ve dreamt of it since Zephyr 1.0.');
	await g.say('Keep it. It has no name on it.');
	await g.say('bob', [
		'It says "elite pilot". That\'s my name now.',
		'You\'re a pilot. Ask.'
	]);
	await g.say('Where does Mr. Olda live?');
	await g.say('bob', [
		'Don\'t know. Nobody does. But two people might know more.',
		'Kennedy. He went to New York and got rich, nobody knows how. Sends his articles by fax.',
		'And Fuk. Lives in a bunker by Českomoravská. Films and Spectrums, day and night.'
	]);
	g.setFlag('knowsKennedy');
	g.setFlag('knowsFuk');
	g.setFlag('bobDone');
}

//the back wall of the room, and where the lines of the walls, the ceiling and the floor run to at the edges of the screen
const back = [24, 14, 296, 156],
	outX = x => 160 + (x - 160) * 160 / 136,
	outY = y => (y - 14) / 142 * 200,
	monitor = [72, 99, 24, 15]; //its screen

let flown = -Infinity; //when Bob last flew, see fly

//nobody talks to Bob: he turns back to his loop
function fly(g) {
	g.actor('bob').face('N');
	flown = g.time;
}

function paintBackground(context, width, height) {
	paintWalls(context, width, height);
	paintFireplace(context);
	paintDesk(context);
	paintPilotsWall(context);
	paintHome(context);
	glow(context, 160, 150, 120, 60, '#f08830', 0.55);
	glow(context, 84, 108, 34, 26, '#80b0f0', 0.5);
	finish(context, width, height, { light: '#f8c070', shade: '#1a1428', tone: 0.25, vignette: 0.6, colors: 192 });
}

//rough planks all round, beams under the roof and boards on the floor, darker towards the corners
function paintWalls(context, width, height) {
	const random = seeded(58),
		woods = ['#74583c', '#7c6042', '#6c5036', '#806446', '#705438'],
		[left, top, right, bottom] = back;

	rect(context, 0, 0, width, height, '#4c3826');
	polygon(context, [0, 0, width, 0, right, top, left, top], '#3c2a1c');
	polygon(context, [left, bottom, right, bottom, width, height, 0, height], '#5c4630', '#503c28', 0.3);
	for (let y = top; y < bottom; y += 10) {
		let from = left;
		while (from < right) {
			const to = Math.min(right, from + 40 + Math.floor(random() * 70));
			rect(context, from, y, to - from, 10, woods[Math.floor(random() * woods.length)]);
			rect(context, from, y, 1, 10, '#4c3826');
			if (random() < 0.5)
				ellipse(context, from + 8 + random() * (to - from - 12), y + 5, 2, 1, '#4c3622');

			from = to;
		}
		rect(context, left, y, right - left, 1, '#463220');
		for (const [near, far] of [[left, 0], [right, width]]) {
			const wood = woods[Math.floor(random() * woods.length)];
			polygon(context, [near, y, far, outY(y), far, outY(y + 10), near, y + 10], wood, '#4c3826', 0.4);
			track(context, [[near, y], [far, outY(y)]], '#3c2a1c', 1);
		}
	}

	for (let x = left + 17; x < right; x += 34) {
		polygon(context, [x - 3, top, x + 3, top, outX(x + 3) + 2, 0, outX(x - 3) - 2, 0], '#5c4228');
		track(context, [[x + 3, top], [outX(x + 3) + 2, 0]], '#281a10', 1);
	}
	rect(context, left, top, right - left, 3, '#5c4228');
	rect(context, left, top + 3, right - left, 1, '#281a10');
	for (let x = left; x <= right; x += 17)
		track(context, [[x, bottom], [outX(x), height]], '#453220', 1);
	for (const [x, y] of [[60, 168], [128, 182], [214, 171], [252, 190], [96, 194]])
		rect(context, outX(x), y, 1, 1, '#281a10');

	//a rag rug in front of the fire
	ellipse(context, 160, 176, 46, 9, '#6c3c34');
	for (const [wide, high, color] of [[42, 8, '#8c5c40'], [34, 6, '#586c58'], [26, 5, '#a07848'], [16, 3, '#6c3c34'], [8, 2, '#8c5c40']])
		ellipse(context, 160, 176, wide, high, color, '#00000030', 0.3);
}

//fieldstone up to the roof, with a mantel of one beam, socks drying on it, the hook for the kettle and the basket of logs
function paintFireplace(context) {
	const random = seeded(11),
		stones = ['#7c7870', '#8c877c', '#6c6862', '#989084', '#746c60'];

	polygon(context, [140, 14, 180, 14, 190, 96, 194, 156, 126, 156, 130, 96], '#3c3834');
	for (let y = 16; y < 156; y += 7) {
		const half = y < 96 ? 20 + (y - 14) / 82 * 10 : 34;
		for (let x = 160 - half + (y % 2 ? 0 : -3); x < 160 + half - 2;) {
			const wide = 6 + Math.floor(random() * 6),
				from = Math.max(160 - half + 1, x),
				to = Math.min(160 + half - 1, x + wide);

			rect(context, from, y, to - from, 6, stones[Math.floor(random() * stones.length)]);
			rect(context, from, y, to - from, 1, '#a8a094');
			x += wide + 1;
		}
	}
	rect(context, 139, 112, 42, 44, '#2c2622');
	rect(context, 141, 116, 38, 40, '#140c0a');
	polygon(context, [139, 116, 146, 110, 174, 110, 181, 116], '#5c5852');
	rect(context, 122, 92, 76, 5, '#6c4c2c');
	rect(context, 122, 92, 76, 1, '#94703c');
	rect(context, 122, 97, 76, 1, '#281a10');
	rect(context, 126, 152, 68, 4, '#5c5852');

	//the hook and the firedogs
	rect(context, 141, 121, 20, 1, '#3c3c40');
	rect(context, 160, 121, 1, 6, '#3c3c40');
	for (const x of [147, 172]) {
		rect(context, x, 143, 2, 9, '#3c3c40');
		rect(context, x - 1, 141, 4, 2, '#5c5c60');
	}

	for (const [x, color, stripe] of [[127, '#e8e4d8', '#5878a0'], [134, '#8c8c94', '#6c6c74'], [186, '#e8e4d8', '#5878a0']]) {
		rect(context, x, 96, 5, 12, color);
		rect(context, x, 106, 8, 4, color);
		for (const y of [99, 103])
			rect(context, x, y, 5, 1, stripe);
		rect(context, x, 96, 5, 2, '#c83c30');
		rect(context, x + 2, 95, 1, 2, '#c8a060');
	}

	polygon(context, [196, 141, 214, 141, 212, 156, 198, 156], '#a07840', '#7c5c30', 0.5);
	rect(context, 195, 140, 20, 2, '#c09850');
	for (const [x, y] of [[199, 137], [205, 136], [210, 138], [202, 133], [208, 133]]) {
		ellipse(context, x, y, 3, 3, '#6c4c30');
		ellipse(context, x, y, 2, 2, '#c89c64');
	}
	rect(context, 186, 118, 1, 36, '#3c3c40');
	rect(context, 184, 150, 5, 4, '#3c3c40');
}

//the desk with the computer on a crate, the sign, the only socket with the only cable, the bulb that is not screwed in and the candle
function paintDesk(context) {
	track(context, [[296, 24], [124, 24], [124, 118]], '#181818', 1);
	for (let x = 140; x < 296; x += 26)
		rect(context, x, 23, 2, 3, '#8c9094');
	rect(context, 120, 117, 9, 9, '#d8d4c8');
	rect(context, 121, 118, 7, 7, '#b8b4a8');
	rect(context, 123, 120, 3, 3, '#181818');
	track(context, [[124, 122], [122, 130], [112, 128], [100, 122]], '#181818', 1);

	rect(context, 108, 14, 1, 16, '#181818');
	rect(context, 106, 30, 5, 4, '#30302c');
	polygon(context, [107, 35, 111, 35, 113, 40, 110, 43, 106, 42], '#58585c');
	rect(context, 108, 37, 1, 2, '#8c8c90');

	rect(context, 57, 128, 60, 4, '#6c4c2c');
	rect(context, 57, 128, 60, 1, '#94703c');
	rect(context, 61, 132, 3, 24, '#4a2a18');
	rect(context, 109, 132, 3, 24, '#4a2a18');
	rect(context, 66, 122, 36, 6, '#a08450');
	rect(context, 66, 122, 36, 1, '#c0a468');
	for (let x = 70; x < 100; x += 8)
		rect(context, x, 123, 1, 5, '#7c6438');
	rect(context, 69, 96, 30, 22, '#c8c0b0');
	rect(context, 69, 96, 30, 1, '#e4e0d4');
	rect(context, 97, 96, 2, 22, '#989080');
	rect(context, 78, 118, 12, 4, '#989080');
	rect(context, monitor[0] - 1, monitor[1] - 1, monitor[2] + 2, monitor[3] + 2, '#181c20');
	rect(context, 104, 125, 9, 3, '#2a2a2a');
	rect(context, 107, 116, 2, 9, '#2a2a2a');
	rect(context, 106, 113, 4, 4, '#c02020');

	//the sign over the monitor
	polygon(context, [67, 77, 102, 76, 102, 94, 67, 95], '#e8dcb8');
	rect(context, 84, 77, 1, 1, '#c03028');
	lettering(context, 'DON\'T', 70, 77, '#a02820');
	lettering(context, 'TOUCH', 70, 86, '#a02820');

	rect(context, 59, 117, 5, 11, '#3c6c48');
	rect(context, 60, 113, 3, 4, '#3c6c48');
	rect(context, 60, 108, 3, 6, '#e8e0c8');
	rect(context, 59, 116, 1, 4, '#e8e0c8');
}

//a propeller over the mantel, his manoeuvres drawn in pencil, and the frame that waits for something worth framing
function paintPilotsWall(context) {
	polygon(context, [124, 74, 142, 69, 156, 73, 142, 78], '#a87840');
	polygon(context, [196, 74, 178, 79, 164, 75, 178, 70], '#94683c');
	rect(context, 124, 73, 6, 2, '#d8b040');
	rect(context, 190, 74, 6, 2, '#d8b040');
	ellipse(context, 160, 74, 6, 6, '#5c4028');
	ellipse(context, 160, 74, 3, 3, '#a8a8ac');

	for (const [x, y, wide, high, figure] of [[52, 52, 22, 18, 0], [78, 46, 20, 24, 1], [104, 54, 14, 16, 2], [106, 76, 16, 12, 3]]) {
		rect(context, x, y, wide, high, '#e0d8c0');
		rect(context, x + wide - 1, y, 1, high, '#b8b098');
		rect(context, x + Math.round(wide / 2), y, 1, 1, '#c03028');
		const cx = x + wide / 2,
			cy = y + high / 2 + 1,
			line = [];

		for (let part = 0; part <= 24; part++) {
			const turn = part / 24 * Math.PI * 2;
			line.push(figure === 0 ? [cx + Math.sin(turn) * 5 + part / 4 - 3, cy - Math.cos(turn) * 5 + 1] :
				figure === 1 ? [cx + Math.sin(turn * 2) * 5, cy + 8 - part * 0.7] :
				figure === 2 ? [cx + Math.sin(turn) * 3, cy + Math.sin(turn * 2) * 4] : [x + 2 + part * 0.6, cy + Math.sin(turn) * 3]);
		}
		track(context, line, '#585450', 1);
		rect(context, ...line.at(-1).map(Math.round), 2, 1, '#c03028');
	}

	rect(context, 213, 66, 24, 22, '#c8a040');
	rect(context, 213, 66, 24, 1, '#e8c868');
	rect(context, 215, 68, 20, 18, '#5c4630');
	rect(context, 224, 62, 1, 4, '#30302c');
}

//where he lives: the stack of his simulators, the bunk, a shelf of tins and jars, the window and the guitar
function paintHome(context) {
	const versions = [['30', '#2c5c9c'], ['25', '#b03c30'], ['20', '#d8a830'], ['15', '#3c7c54'], ['10', '#6c4c8c']];
	for (const [row, [name, color]] of versions.entries()) {
		const y = 116 + row * 8;
		rect(context, 214, y, 24, 8, color);
		rect(context, 214, y, 24, 1, '#ffffff50');
		rect(context, 214, y + 7, 24, 1, '#00000050');
		rect(context, 216, y + 1, 9, 6, '#f0ece0');
		smallLettering(context, name, 217, y + 2, '#282c34');
		polygon(context, [229, y + 5, 235, y + 2, 236, y + 4], '#f0ece0');
	}

	rect(context, 244, 132, 3, 24, '#5c4028');
	rect(context, 293, 124, 3, 32, '#5c4028');
	rect(context, 244, 138, 52, 5, '#6c4c2c');
	rect(context, 246, 133, 47, 6, '#6c7448');
	rect(context, 246, 133, 47, 1, '#8c9460');
	rect(context, 246, 136, 47, 1, '#4c5434');
	polygon(context, [258, 139, 293, 139, 293, 151, 262, 150], '#5c6440');
	rect(context, 280, 129, 12, 5, '#d8d0b8');
	rect(context, 280, 133, 12, 1, '#a8a088');
	rect(context, 250, 152, 14, 4, '#3c2c20');

	rect(context, 244, 112, 50, 2, '#6c4c2c');
	rect(context, 246, 114, 2, 5, '#4c3420');
	rect(context, 290, 114, 2, 5, '#4c3420');
	const tin = '#a8acb0',
		jar = '#a8c0b0';

	for (const [x, wide, high, color, label, foot = 112] of [[246, 6, 8, tin, '#c03028'], [253, 6, 8, tin, '#3c7c54'], [260, 6, 8, tin, '#c03028'],
		[268, 5, 10, jar, '#c8a040'], [274, 5, 10, jar, '#804830'], [281, 8, 6, tin, '#e0c040'], [282, 6, 5, tin, '#3060a0', 106]]) {
		const y = foot - high;
		rect(context, x, y, wide, high, color);
		rect(context, x, y + 2, wide, high - 4, label);
		rect(context, x, y, 1, high, '#ffffff60');
	}

	//the window to the slope, grimy, with a sack for a curtain
	rect(context, 258, 60, 34, 32, '#5c4228');
	blend(context, 261, 63, 28, 12, ['#8c9cb0', '#b8c0c4'], 6);
	rect(context, 261, 75, 28, 14, '#4c6838');
	for (const [x, y, wide] of [[266, 76, 6], [276, 74, 7], [285, 77, 5], [270, 82, 8], [282, 84, 7]])
		ellipse(context, x, y, wide, 4, '#587440', '#44602f', 0.4);
	rect(context, 261, 86, 28, 3, '#6c6c54');
	rect(context, 274, 63, 2, 26, '#5c4228');
	rect(context, 261, 75, 28, 1, '#5c4228');
	polygon(context, [278, 63, 289, 63, 289, 89, 284, 86, 281, 89], '#a8946c', '#8c7850', 0.4);
	rect(context, 256, 92, 38, 2, '#74583c');

	//a guitar with the two strings it has left
	polygon(context, [38, 96, 41, 96, 43, 132, 39, 132], '#5c4028');
	rect(context, 37, 92, 5, 5, '#3c2a1c');
	ellipse(context, 42, 138, 7, 7, '#b07838');
	ellipse(context, 43, 148, 9, 8, '#b07838');
	ellipse(context, 42, 138, 6, 6, '#c88c48');
	ellipse(context, 43, 148, 8, 7, '#c88c48');
	ellipse(context, 42, 141, 3, 3, '#2c1c10');
	rect(context, 38, 151, 10, 2, '#5c4028');
	track(context, [[39, 96], [41, 151]], '#b0a890', 1);
	track(context, [[41, 96], [44, 151]], '#b0a890', 1);
}

//Zephyr 3.0 on the screen: the horizon goes round while Bob flies his loop, and stops upside down when he is disturbed
function paintComputer(context, time, g) {
	const flies = g.time - flown < 200,
		turn = flies ? time / 1400 : Math.PI,
		[left, top, wide, high] = monitor,
		across = Math.sin(turn),
		down = Math.cos(turn);

	for (let y = 0; y < high; y++) {
		for (let x = 0; x < wide; x++) {
			const below = (x - wide / 2 + 0.5) * -across + (y - high / 2 + 0.5) * down;
			rect(context, left + x, top + y, 1, 1, Math.abs(below) < 0.6 ? '#e8f0e0' : below > 0 ? '#5a8a3a' : '#5a8ac8');
		}
	}
	rect(context, left + 8, top + 7, 3, 1, '#f0d040');
	rect(context, left + 13, top + 7, 3, 1, '#f0d040');
	rect(context, left + 11, top + 7, 2, 2, '#f0d040');
	if (!flies && Math.floor(time / 500) % 2)
		smallLettering(context, 'PAUSE', left + 2, top + 9, '#f4f4f4');
}

//the fire with its sparks, the kettle that steams over it, the light it throws on the floor, and the flame of the candle
function paintFire(context, time) {
	const flicker = Math.sin(time / 130) + Math.sin(time / 57) * 0.6;

	rect(context, 144, 149, 32, 3, '#5a3a20');
	rect(context, 148, 146, 22, 3, '#6c4424');
	for (let i = 0; i < 9; i++) {
		const tall = 8 + Math.sin(time / 90 + i * 2.1) * 4 + Math.sin(time / 37 + i) * 2,
			x = 145 + i * 3.4;

		rect(context, Math.round(x), Math.round(149 - tall), 4, Math.round(tall), i % 2 ? '#e8a020' : '#d04010');
		rect(context, Math.round(x) + 1, Math.round(149 - tall * 0.6), 2, Math.round(tall * 0.6), '#f8d850');
	}
	for (let spark = 0; spark < 5; spark++) {
		const rise = (time / 28 + spark * 37) % 100;
		if (rise < 30) {
			const x = Math.round(150 + spark * 5 + Math.sin(rise / 4 + spark) * 3);
			rect(context, x, Math.round(138 - rise), 1, 1, rise < 18 ? '#f8d850' : '#d06020');
		}
	}

	rect(context, 155, 127, 11, 8, '#2c2c30');
	rect(context, 156, 126, 9, 1, '#48484c');
	rect(context, 154, 129, 2, 2, '#2c2c30');
	track(context, [[156, 127], [160, 124], [164, 127]], '#48484c', 1);
	rect(context, 157, 128, 1, 5, '#58585c');
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 1500 + puff / 3) % 1;
		ellipse(context, Math.round(152 - age * 3), Math.round(128 - age * 9), Math.round(1 + age * 3), Math.round(1 + age * 2),
			fade('#e8e8e8', 0.5 * (1 - age)));
	}

	ellipse(context, 160, 164, Math.round(46 + flicker * 3), 9, fade('#f09030', 0.1 + flicker * 0.02));
	rect(context, 61, 105 - (flicker > 0.4 ? 1 : 0), 1, 3, '#f8d850');
	rect(context, 61, 107, 1, 1, '#f08030');
}

//Spectral Software's invitation, framed
function paintInvitation(context) {
	rect(context, 216, 69, 18, 16, '#f4f0e0');
	rect(context, 218, 71, 14, 2, '#2c5c9c');
	for (const y of [75, 77, 79])
		rect(context, 218, y, y === 79 ? 9 : 14, 1, '#8c8c84');
	rect(context, 228, 81, 4, 3, '#c8a040');
}
