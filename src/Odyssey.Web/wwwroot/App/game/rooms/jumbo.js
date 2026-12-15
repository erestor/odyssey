import { dither, ellipse, polygon, rect, seeded } from '../../engine/paint.js';

//the cabin of a jumbo is seen from its back, down to the bulkhead: ten seats across, three by each wall and four in the middle,
//with an aisle on either side of the middle four. The rows of seats are given by the y of their feet, the windows by how far
//along a side wall they are from the bulkhead (0-1). Across the cabin places are counted in seats from the middle;
//an aisle is as wide as a seat.
const middle = 160,
	farY = 110,
	ceiling = 78, //the cabin is low: a little under five seats high
	lockers = [1.3, 1.8, 2.5, 3.5, 5], //how many times nearer than the bulkhead the doors of the lockers begin
	at = (side, along, up) => [middle + side * (40 + 120 * along), farY + 60 * along - up * (farY - ceiling + 96 * along)],
	rows = [122, 136, 154, 190],
	windows = [0.14, 0.34, 0.54, 0.74],
	seats = [-6, -5, -4, -2, -1, 0, 1, 3, 4, 5],
	seat = y => (40 + 2 * (y - farY)) / 6,
	across = (place, y) => Math.round(middle + place * seat(y)),
	hairs = ['#3a2010', '#6a4a2a', '#c8a848', '#202020', '#a8a8a8'],
	kinds = ['hat', 'headphones', 'bald', 'paper', 'sleeper'],
	skin = '#d0986c';

//how far the shade of each window is pulled down (0-1), on the left and on the right,
//and the passengers who smoke, by the row and the place of their seats
const shades = { '-1': [0, 0.35, 1, 0.2], 1: [0.6, 0, 1, 0.3] },
	smokers = [[136, -5], [154, 1], [122, 4], [154, -4]];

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
				//on the ground a plane taxis past the windows on the left, in the air clouds go by on both sides;
				//neither is seen through a window with its shade down
				const flying = g.flag('takenOff'),
					step = Math.floor(time / (flying ? 150 : 400)) % (windows.length + 3),
					index = flying ? step : windows.length - 1 - step,
					along = windows[index];

				for (const side of flying ? [-1, 1] : [-1]) {
					if (along !== undefined && shades[side][index] < 0.5)
						paintOnWall(context, side, along + 0.02, along + 0.08, 0.47, 0.53, '#e8e8f0');
				}
			}
		},
		{
			//the film on the screen of the bulkhead
			id: 'film',
			x: 151,
			y: 86,
			width: 18,
			height: 12,
			draw: (context, time) => {
				const random = seeded(Math.floor(time / 250));
				rect(context, 152, 87, 16, 10, random() < 0.5 ? '#8a9ab0' : '#6a7a90');
				rect(context, 152 + Math.floor(random() * 11), 89 + Math.floor(random() * 2), 4, 6, '#2a2a34');
				rect(context, 152, 95, 16, 2, '#4a5a3a');
			}
		},
		{
			//once in the air the smokers light up: their cigarettes glow and the smoke rises
			id: 'smokers',
			x: 0,
			y: 0,
			width: 320,
			height: farY,
			visible: g => g.flag('takenOff') || (g.flag('smoke') ?? 0) > 0,
			draw: (context, time) => {
				smokers.forEach(([y, place], smoker) => {
					const wide = Math.round(seat(y)) - 2,
						x = across(place, y) + 1 + Math.round(wide * 0.8),
						top = y - Math.round(seat(y) * 0.95 + 4) - 2;

					rect(context, x, top, 1, 1, Math.floor(time / 700 + smoker) % 3 ? '#ff8030' : '#ffd060');
					for (let i = 1; i < 9; i++) {
						context.globalAlpha = 0.6 - i * 0.06;
						rect(context, x + Math.round(Math.sin(time / 500 + i * 0.7 + smoker) * i / 4), top - i * 2, 1, 2, '#d8d8e0');
					}

					context.globalAlpha = 1;
				});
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
	polygon(context, [0, 0, width, 0, width, 42, 200, ceiling, 120, ceiling, 0, 42], '#d8d0c0');
	polygon(context, [0, 42, 120, ceiling, 120, farY, 0, 170], '#c8c0b0', '#b8b0a0', 0.3);
	polygon(context, [width, 42, 200, ceiling, 200, farY, width, 170], '#c0b8a8', '#b0a898', 0.3);
	dither(context, 120, ceiling, 80, farY - ceiling, '#b8b0a0', '#a8a090', 0.3);
	polygon(context, [120, farY, 200, farY, width, 170, width, height, 0, height, 0, 170], '#5a5a6a');

	//the carpet of the aisles with its pattern, the lights along the seats, and a bag somebody left in the right aisle
	for (const side of [-1, 1]) {
		polygon(context, [across(2 * side, farY), farY, across(3 * side, farY), farY, across(3 * side, height), height,
			across(2 * side, height), height], '#6a4a5a');

		for (let y = farY + 3, step = 3; y < height; y += step, step++) {
			const wide = seat(y);
			rect(context, Math.round(middle + side * 2.5 * wide - wide * 0.15), y, Math.max(1, Math.round(wide * 0.3)), Math.max(1, Math.round(step / 3)), '#7c5c6c');
			rect(context, across(2 * side, y) - (side > 0 ? 0 : 1), y, 1, Math.ceil(step / 2), '#f0e0a0');
			rect(context, across(3 * side, y) - (side > 0 ? 1 : 0), y, 1, Math.ceil(step / 2), '#f0e0a0');
		}
	}

	rect(context, across(2.25, 148), 139, 11, 9, '#7a3a2a');
	rect(context, across(2.25, 148) + 3, 137, 5, 2, '#4a2218');
	rect(context, across(2.25, 148), 142, 11, 1, '#5a2a1e');

	//the bulkhead: the galley behind its half drawn curtain with a trolley, the lavatory with its light on,
	//the screen for the film and the lit signs over it
	rect(context, 136, 84, 12, farY - 84, '#1e1e26');
	rect(context, 142, 98, 6, farY - 98, '#b0b0b8');
	rect(context, 142, 97, 6, 1, '#8a8a92');
	rect(context, 143, 95, 1, 2, '#3a7a3a');
	rect(context, 146, 95, 1, 2, '#c02020');
	rect(context, 136, 84, 5, farY - 84, '#4a5a7a');
	rect(context, 138, 84, 1, farY - 84, '#3a4a6a');
	rect(context, 171, 83, 14, farY - 83, '#8a8478');
	rect(context, 172, 84, 12, farY - 84, '#d0c8b8');
	rect(context, 174, 98, 2, 2, '#6a6a70');
	rect(context, 187, 86, 3, 2, '#f04030');
	rect(context, 151, 86, 18, 12, '#2a2a30');
	rect(context, 150, 79, 9, 5, '#f0f0e0');
	rect(context, 152, 81, 5, 1, '#4a4a4a');
	for (let i = 0; i < 4; i++)
		rect(context, 152 + i, 83 - i, 2, 1, '#e03020');

	rect(context, 161, 79, 9, 5, '#f0c040');
	rect(context, 162, 81, 7, 1, '#3a3a3a');
	rect(context, 164, 80, 3, 3, '#3a3a3a');

	//the strips of light over the aisles, and the lockers over the middle seats, which end before the last rows,
	//with the reading lights and vents under them
	for (const side of [-1, 1])
		polygon(context, [middle + side * 15, ceiling, middle + side * 18, ceiling, middle + side * 138, 0, middle + side * 116, 0], '#fffff0');

	polygon(context, [146, 86, 174, 86, 203, 78, 117, 78], '#bcb4a4');
	for (const far of [0.3, 0.7]) {
		const y = Math.round(86 - 8 * far),
			half = 14 + 29 * far;

		for (const side of [-1, 1]) {
			rect(context, Math.round(middle + side * (half - 4)), y, 2, 1, '#fff0a0');
			rect(context, Math.round(middle + side * (half - 9)), y, 3, 1, '#6a6a70');
		}
	}

	rect(context, 117, 51, 86, 27, '#e0d8c8');
	rect(context, 117, 51, 86, 1, '#a8a090');
	rect(context, 117, 77, 86, 1, '#a8a090');
	for (const x of [138, 159, 180])
		rect(context, x, 52, 1, 25, '#a8a090');

	for (const x of [125, 146, 167, 188])
		rect(context, x, 72, 6, 2, '#6a6a70');

	//the lockers hang from the ceiling over the seats by the walls and run the length of the cabin: their fronts face
	//the aisles, with a seam and a latch for each door, and the reading lights are in their undersides
	for (const side of [-1, 1]) {
		polygon(context, [...overhead(side, 1, 22, 4), ...overhead(side, 1, 40, 4), ...overhead(side, 8, 40, 4), ...overhead(side, 8, 22, 4)],
			'#b4ac9c');
		polygon(context, [...overhead(side, 1, 22, 12), ...overhead(side, 8, 22, 12), ...overhead(side, 8, 22, 4), ...overhead(side, 1, 22, 4)],
			'#e0d8c8');
		polygon(context, [...overhead(side, 1, 22, 4.5), ...overhead(side, 8, 22, 4.5), ...overhead(side, 8, 22, 4), ...overhead(side, 1, 22, 4)],
			'#a8a090');

		for (const deep of lockers) {
			const [x, y] = overhead(side, deep, 22, 12),
				[latchX, latchY] = overhead(side, deep * 1.17, 22, 5.8),
				[lightX, lightY] = overhead(side, deep * 1.17, 31, 4);

			rect(context, Math.round(x), Math.round(y), 1, Math.round(8 * deep), '#a8a090');
			rect(context, Math.round(latchX) - 1, Math.round(latchY), Math.max(2, Math.round(deep)), 1, '#6a6a70');
			rect(context, Math.round(lightX) - 1, Math.round(lightY), Math.max(2, Math.round(deep)), 1, '#fff0a0');
		}

		for (let index = 0; index < windows.length; index++) {
			paintWindow(context, side, windows[index], shades[side][index]);
		}
	}

	//one locker on the right is open, its door swung up, with a bag sticking out
	polygon(context, [...overhead(1, 2.5, 22, 11.6), ...overhead(1, 3.5, 22, 11.6), ...overhead(1, 3.5, 22, 4.6), ...overhead(1, 2.5, 22, 4.6)],
		'#3a3430');
	polygon(context, [...overhead(1, 2.5, 22, 12), ...overhead(1, 3.5, 22, 12), ...overhead(1, 3.5, 18, 13.4), ...overhead(1, 2.5, 18, 13.4)],
		'#ece4d4');
	polygon(context, [...overhead(1, 2.75, 21, 9.5), ...overhead(1, 3.25, 21, 9.5), ...overhead(1, 3.25, 21, 4.2), ...overhead(1, 2.75, 21, 4.2)],
		'#a03028');
	polygon(context, [...overhead(1, 2.9, 21, 10.2), ...overhead(1, 3.1, 21, 10.2), ...overhead(1, 3.1, 21, 9.5), ...overhead(1, 2.9, 21, 9.5)],
		'#5a1a14');

	for (const y of rows.slice(0, -1))
		paintRow(context, y);
}

//a rectangle on a side wall (-1 left, 1 right), between two distances from the bulkhead (0-1) and two heights (0-1)
function paintOnWall(context, side, far, near, low, high, color) {
	polygon(context, [...at(side, far, high), ...at(side, near, high), ...at(side, near, low), ...at(side, far, low)], color);
}

//a point of the lockers over the seats: so many times nearer than the bulkhead, where it is so far from the middle
//of the cabin and so far above the eyes of the camera
function overhead(side, deep, across, up) {
	return [middle + side * across * deep, 90 - up * deep];
}

//a round window on a side wall, with its shade pulled down part of the way (0-1)
function paintWindow(context, side, along, shade) {
	const [x, y] = at(side, along + 0.05, 0.52),
		wide = 5,
		tall = Math.round(0.1 * (farY - ceiling + 96 * along));

	ellipse(context, Math.round(x), Math.round(y), wide + 1, tall + 1, '#f0e8d8');
	ellipse(context, Math.round(x), Math.round(y), wide, tall, '#8a98a8');
	if (shade === 0)
		return;

	context.save();
	context.beginPath();
	context.rect(x - wide - 1, y - tall - 1, wide * 2 + 2, (tall * 2 + 1) * shade + 1);
	context.clip();
	ellipse(context, Math.round(x), Math.round(y), wide, tall, '#e4dccc');
	context.restore();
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
			taken = random() < 0.7 || smokes(y, place),
			hair = hairs[Math.floor(random() * hairs.length)],
			kind = y === 154 && place === 4 ? 'child' : kinds[Math.floor(random() * 12)];

		if (taken && !(marinels && place === -2))
			paintPassenger(context, x + Math.round((wide - head) / 2), y - tall, head, hair, smokes(y, place) ? undefined : kind);

		//the seat in two tones with a cloth over the headrest and an armrest
		rect(context, x, y - tall, wide, tall, '#3a4a8a');
		if (wide > 8)
			rect(context, x + Math.floor(wide / 2) - 1, y - tall, 2, tall, '#4858a0');

		rect(context, x, y - Math.ceil(tall / 4), wide, Math.ceil(tall / 4), '#2a3a6a');
		rect(context, x + 1, y - tall, wide - 2, Math.max(1, Math.round(tall / 6)), '#e8e4d8');
		rect(context, x - 1, y - Math.round(tall * 0.5), 1, Math.ceil(tall * 0.14), '#22222c');
		if (tall <= 20)
			continue;

		//on the backs of the near rows the tray with its latch and the pocket with a magazine; one tray is down, with a cup on it
		const tray = y - Math.round(tall * 0.68);
		if (y === 154 && place === 3) {
			rect(context, x + 2, y - Math.round(tall * 0.45), wide - 4, 2, '#d0c8b8');
			rect(context, x + 2, y - Math.round(tall * 0.45) + 2, wide - 4, 1, '#22305a');
			rect(context, x + Math.floor(wide / 2), y - Math.round(tall * 0.45) - 3, 3, 3, '#f0f0f0');
		}
		else {
			rect(context, x + 3, tray, wide - 6, Math.round(tall * 0.3), '#b8b0a0');
			rect(context, x + Math.floor(wide / 2) - 1, tray, 3, 1, '#4a4a50');
		}

		rect(context, x + 3, y - Math.round(tall * 0.3), wide - 6, Math.round(tall * 0.12), '#22305a');
		rect(context, x + 5, y - Math.round(tall * 0.3) - 1, Math.round(wide / 3), 2, '#e8e4d8');
	}
}

function smokes(y, place) {
	for (const [row, at] of smokers) {
		if (row === y && at === place)
			return true;
	}

	return false;
}

//the head of a passenger over the top of a seat back, from behind: x is the left of the head.
//Some wear a hat or headphones, are bald, hold up a newspaper or sleep leaning to the side; a child stands on the seat and looks back.
function paintPassenger(context, x, top, head, hair, kind) {
	const quarter = Math.ceil(head / 4);
	if (kind === 'child') {
		const small = Math.max(3, Math.round(head * 0.8));
		rect(context, x, top - small - 1, small, small + 1, skin);
		rect(context, x, top - small - 1, small, Math.ceil(small / 3), hair);
		rect(context, x + 1, top - Math.ceil(small / 2), 1, 1, '#202020');
		rect(context, x + small - 2, top - Math.ceil(small / 2), 1, 1, '#202020');
		rect(context, x - 2, top - 1, 2, 1, skin);
		rect(context, x + small, top - 1, 2, 1, skin);
		return;
	}

	if (kind === 'paper') {
		rect(context, x - Math.round(head / 2), top - head - 1, head * 2, head, '#e8e4d8');
		for (let line = 2; line < head - 1; line += 2)
			rect(context, x - Math.round(head / 2) + 1, top - head - 1 + line, head * 2 - 2, 1, '#a8a498');
	}
	else if (kind === 'sleeper') {
		x += Math.round(head * 0.6);
		top += Math.round(head * 0.3);
	}

	rect(context, x, top - head, head, head + 1, kind === 'bald' ? skin : hair);
	rect(context, x + 1, top - quarter, head - 2, quarter, skin);
	if (kind === 'bald')
		rect(context, x, top - quarter * 2, head, quarter, hair);
	else if (kind === 'hat') {
		rect(context, x, top - head - quarter, head, quarter + 1, '#4a3c28');
		rect(context, x - 1, top - head + 1, head + 2, 1, '#3a3020');
	}
	else if (kind === 'headphones') {
		rect(context, x, top - head - 1, head, 1, '#202020');
		rect(context, x - 1, top - quarter * 3, 1, quarter + 1, '#202020');
		rect(context, x + head, top - quarter * 3, 1, quarter + 1, '#202020');
	}
}
