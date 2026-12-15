import { dither, polygon, rect, seeded } from '../../engine/paint.js';

//the cabin of a jumbo is seen from its back, down to the bulkhead: ten seats across, three by each wall and four in the middle,
//with an aisle on either side of the middle four. The rows of seats are given by the y of their feet, the windows by how far
//along a side wall they are from the bulkhead (0-1). Across the cabin places are counted in seats from the middle;
//an aisle is as wide as a seat.
const middle = 160,
	farY = 110,
	rows = [122, 136, 154, 190],
	windows = [0.14, 0.34, 0.54, 0.74],
	seats = [-6, -5, -4, -2, -1, 0, 1, 3, 4, 5],
	seat = y => (40 + 2 * (y - farY)) / 6,
	across = (place, y) => Math.round(middle + place * seat(y)),
	hairs = ['#3a2010', '#6a4a2a', '#c8a848', '#202020', '#a8a8a8'];

//prologue: the flight to Prague. Marinel rants at the gate, the safety demonstration cuts him off, and the smokers take over the cabin.
export default {
	name: 'Jumbo jet',
	music: 'flight',
	background: paintBackground,
	//the left aisle and Marinel's seat beside it
	walkArea: [across(-3, farY), farY, across(-2, farY), farY, across(-2, 182), 182, 128, 182, 128, 199, across(-3, 199), 199],
	scaling: { top: farY, topScale: 0.55, bottom: 199, bottomScale: 1.15 },
	entries: {
		start: { x: 111, y: 186, dir: 'N', sitting: true }
	},
	objects: [
		{
			id: 'traffic',
			x: 0,
			y: 0,
			width: 320,
			height: farY,
			draw: (context, time, g) => {
				//on the ground a plane taxis past the windows on the left, in the air clouds go by on both sides
				const flying = g.flag('takenOff'),
					step = Math.floor(time / (flying ? 150 : 400)) % (windows.length + 3);

				for (const side of flying ? [-1, 1] : [-1]) {
					const along = windows[flying ? step : windows.length - 1 - step];
					if (along !== undefined)
						paintOnWall(context, side, along + 0.02, along + 0.08, 0.47, 0.53, '#e8e8f0');
				}
			}
		},
		{
			//the row Marinel sits in, seen from behind and so painted over him
			id: 'row',
			x: 0,
			y: 155,
			width: 320,
			height: 35,
			draw: context => paintRow(context, rows[rows.length - 1], true)
		},
		{
			id: 'smoke',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 300,
			draw: (context, time, g) => {
				const smoke = g.flag('smoke') ?? 0;
				if (smoke > 0) {
					context.globalAlpha = 0.75 * smoke;
					rect(context, 0, 0, 320, 200, '#a8a8a8');
					context.globalAlpha = 1;
				}
			}
		}
	],
	onEnter: async g => {
		await g.cutscene(flight);
		await g.goTo('sunset');
	}
};

async function flight(g) {
	await g.say([
		'Prague. He sends me to Prague. In October.',
		'Chechnya, he told accounting. Chechnya! I only noticed because of the travel insurance.',
		'Twelve years with the company, and what do I get? A briefcase and a letter from a madman.',
		'And the food there. I hear they eat dumplings with everything. With dumplings, even...'
	]);
	await g.walk(across(-2.5, 132), 132, 'stewardess');
	await g.say('stewardess', 'Ladies and gentlemen, welcome on board. Please fasten your seat belts.');
	await g.walk(across(-2.5, 150), 150, 'stewardess');
	await g.say('stewardess', 'Oxygen masks will drop from the panel above you. Life vests are under your seats.');
	await g.say('stewardess', 'Smoking is permitted in rows 20 to 40.');
	await g.say('Row 19. Of course.');
	g.sound('takeOff');
	g.setFlag('takenOff');
	g.actor('stewardess').visible = false;
	for (let step = 1; step <= 4; step++) {
		g.setFlag('smoke', step / 4);
		await g.wait(500);
	}
	await g.say('(cough) Let\'s see what this Napoleon has to say...');
	await g.say('I can\'t read a thing through this smoke.');
}

function paintBackground(context, width, height) {
	polygon(context, [0, 0, width, 0, 200, 40, 120, 40], '#d8d0c0');
	polygon(context, [0, 0, 120, 40, 120, farY, 0, 170], '#c8c0b0', '#b8b0a0', 0.3);
	polygon(context, [width, 0, 200, 40, 200, farY, width, 170], '#c0b8a8', '#b0a898', 0.3);
	dither(context, 120, 40, 80, farY - 40, '#b8b0a0', '#a8a090', 0.3);
	polygon(context, [120, farY, 200, farY, width, 170, width, height, 0, height, 0, 170], '#5a5a6a');
	for (const side of [-1, 1]) {
		polygon(context, [across(2 * side, farY), farY, across(3 * side, farY), farY, across(3 * side, height), height,
			across(2 * side, height), height], '#6a4a5a');
	}

	//the curtains to the galley at the ends of the aisles, with the no smoking sign between them
	rect(context, 136, 62, 12, farY - 62, '#4a5a7a');
	rect(context, 172, 62, 12, farY - 62, '#4a5a7a');
	rect(context, 152, 50, 16, 8, '#ffffff');
	rect(context, 156, 52, 8, 4, '#202020');

	//the lockers and the windows with the sky outside
	for (const side of [-1, 1]) {
		paintOnWall(context, side, 0.04, 0.96, 0.74, 0.9, '#e0d8c8');
		for (const along of windows) {
			paintOnWall(context, side, along, along + 0.1, 0.42, 0.6, '#f0e8d8');
			paintOnWall(context, side, along + 0.015, along + 0.085, 0.44, 0.58, '#8a98a8');
		}
	}

	for (const y of rows.slice(0, -1))
		paintRow(context, y);
}

//a rectangle on a side wall (-1 left, 1 right), between two distances from the bulkhead (0-1) and two heights (0-1)
function paintOnWall(context, side, far, near, low, high, color) {
	const at = (along, up) => [middle + side * (40 + 120 * along), farY + 60 * along - up * (70 + 100 * along)];
	polygon(context, [...at(far, high), ...at(near, high), ...at(near, low), ...at(far, low)], color);
}

//a row of seat backs with their feet at the given y, and the heads of the passengers above them;
//in Marinel's row the seat of the middle four by the left aisle is his
function paintRow(context, y, marinels) {
	const wide = Math.round(seat(y)) - 2,
		tall = Math.round(seat(y) * 0.95 + 4),
		head = Math.round(wide * 0.45),
		random = seeded(y);

	for (const place of seats) {
		const x = across(place, y) + 1,
			taken = random() < 0.7,
			hair = hairs[Math.floor(random() * hairs.length)];

		if (taken && !(marinels && place === -2)) {
			rect(context, x + Math.round((wide - head) / 2), y - tall - head, head, head + 1, hair);
			rect(context, x + Math.round((wide - head) / 2) + 1, y - tall - Math.ceil(head / 4), head - 2, Math.ceil(head / 4), '#d0986c');
		}
		rect(context, x, y - tall, wide, tall, '#3a4a8a');
		rect(context, x, y - Math.ceil(tall / 4), wide, Math.ceil(tall / 4), '#2a3a6a');
	}
}
