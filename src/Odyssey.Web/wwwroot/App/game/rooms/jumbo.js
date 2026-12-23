import { createCanvas } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { paintInFront, paintShaded } from '../view.js';

//the cabin of a jumbo is seen from its back, down to the bulkhead: ten seats across, three by each wall and four in the middle,
//with an aisle on either side of the middle four. The rows of seats are given by the y of their feet, and as they are as far from
//each other, they close up towards the bulkhead; the windows are given by how far along a side wall they are from the bulkhead (0-1).
//Across the cabin places are counted in seats from the middle; an aisle is as wide as a seat. The back of a seat reaches
//to the neck of whoever sits in it, and a figure is drawn so that it fits a seat.
const middle = 160,
	farY = 110,
	ceiling = 78, //the cabin is low: a little under five seats high
	lockers = [1.3, 1.8, 2.5, 3.5, 5], //how many times nearer than the bulkhead the doors of the lockers begin
	at = (side, along, up) => [middle + side * (40 + 120 * along), farY + 60 * along - up * (farY - ceiling + 96 * along)],
	rows = [114, 117, 122, 128, 136, 154, 190],
	windows = [0.14, 0.34, 0.54, 0.74],
	seats = [-6, -5, -4, -2, -1, 0, 1, 3, 4, 5],
	seat = y => (40 + 2 * (y - farY)) / 6,
	across = (place, y) => Math.round(middle + place * seat(y)),
	backTall = y => Math.round(seat(y) * 1.38),
	figure = y => seat(y) / 19.4,
	hairs = ['#3a2010', '#6a4a2a', '#c8a848', '#202020', '#a8a8a8'],
	kinds = ['hat', 'headphones', 'bald', 'paper', 'sleeper'],
	skin = '#d0986c',
	//their looks, by the colour of the hair and the kind
	passengers = Object.fromEntries([
		['child', { coat: '#c85040', build: 'child', skin, hair: '#8a5a30', cut: 'tousled', poses: { holds: { hands: [[1, 14], [15, 14]] } } }],
		...hairs.flatMap((hair, index) => ['plain', 'hat', 'headphones', 'bald', 'sleeper'].map(kind => [`${hair} ${kind}`, {
			coat: ['#5a4a3a', '#4a5a4a', '#8a4a5a', '#3a3a4a', '#6a6a60'][index],
			skin,
			hair,
			build: index === 2 ? 'woman' : 'man',
			cut: kind === 'bald' ? 'bald' : index === 2 ? 'bob' : 'short',
			hat: kind === 'hat' ? '#4a3c28' : undefined,
			wear: context => {
				if (kind !== 'headphones')
					return;

				rect(context, 3.4, -1.4, 9.2, 1.2, '#202020');
				for (const ear of [2.2, 11.4])
					rect(context, ear, 3.4, 2.4, 5, '#202020');
			},
			poses: { nods: { away: true, lean: 0.24, hands: [null, null] } }
		}]))
	]);

//how far the shade of each window is pulled down (0-1), on the left and on the right,
//and the passengers who smoke, by the row and the place of their seats
const shades = { '-1': [0, 0.35, 1, 0.2], 1: [0.6, 0, 1, 0.3] },
	smokers = [[136, -5], [154, 1], [122, 4], [154, -4]];

let smokeBanks = null; //painted with the background, so that the smoke does not stop the game when it comes

//prologue: the flight to Prague. Marinel rants at the gate, the safety demonstration cuts him off, and the smokers take over the cabin.
export default {
	name: 'rooms.jumbo',
	music: 'flight',
	background: paintBackground,
	//the left aisle and Marinel's seat beside it
	walkArea: [across(-3, farY), farY, across(-2, farY), farY, across(-2, 182), 182, 128, 182, 128, 199, across(-3, 199), 199],
	scaling: { top: farY, topScale: figure(farY), bottom: 182, bottomScale: figure(182), depth: 1.4 },
	entries: {
		start: { x: 111, y: 190, dir: 'N', sitting: true }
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
				//neither is seen through a window with its shade down. Both are lit by the evening sun.
				const flying = g.flag('takenOff'),
					step = Math.floor(time / (flying ? 150 : 400)) % (windows.length + 3),
					index = flying ? step : windows.length - 1 - step,
					along = windows[index];

				for (const side of flying ? [-1, 1] : [-1]) {
					if (along !== undefined && shades[side][index] < 0.5)
						paintOnWall(context, side, along + 0.02, along + 0.08, 0.47, 0.53, flying ? '#ffe2c4' : '#e0d4d4');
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
						top = y - backTall(y) - 2;

					rect(context, x, top, 1, 1, Math.floor(time / 700 + smoker) % 3 ? '#ff8030' : '#ffd060');
					for (let i = 1; i < 9; i++) {
						rect(context, x + Math.round(Math.sin(time / 500 + i * 0.7 + smoker) * i / 4), top - i * 2, 1, 2,
							fade('#d8d8e0', 0.6 - i * 0.06));
					}
				});
			}
		},
		{
			//the backs of the seats in the row Marinel sits in, seen from behind and so in front of him
			id: 'row',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 191,
			picture: (context, width, height) => paintInFront(context, width, height, seats.map(nearBack), paintBackground)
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
				if (smoke > 0)
					paintSmoke(context, time, smoke);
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
		'jumbo.pragueHeSendsMe', //Prague. He sends me to Prague. In October.
		'jumbo.chechnyaHeToldAccountingChechnya', //Chechnya, he told accounting. Chechnya! I only noticed because of the travel insurance.
		'jumbo.twelveYearsWithCompany', //Twelve years with the company, and what do I get? A briefcase and a letter from a madman.
		'jumbo.andFoodThereIHear' //And the food there. I hear they eat dumplings with everything. With dumplings, even...
	]);
	await g.walk(across(-2.5, 132), 132, 'stewardess');
	await g.say('stewardess', 'jumbo.ladiesAndGentlemenWelcome'); //Ladies and gentlemen, welcome on board. Please fasten your seat belts.
	await g.walk(across(-2.5, 150), 150, 'stewardess');
	await g.say('stewardess', 'jumbo.oxygenMasksWillDrop'); //Oxygen masks will drop from the panel above you. Life vests are under your seats.
	await g.say('stewardess', 'jumbo.smokingIsPermittedInRows'); //Smoking is permitted in rows 20 to 40.
	await g.say('jumbo.row19OfCourse'); //Row 19. Of course.
	g.sound('takeOff');
	g.setFlag('takenOff');
	g.actor('stewardess').visible = false;
	for (let step = 1; step <= 240; step++) {
		g.setFlag('smoke', step / 240);
		await g.wait(16);
	}
	await g.say('jumbo.coughLetsSeeWhatThis'); //(cough) Let's see what this Napoleon has to say...
	await g.say('jumbo.iCantReadThingThrough'); //I can't read a thing through this smoke.
}

//The cabin by evening: the strips of light over the aisles light the ceiling, the fronts of the lockers and the tops of the seats,
//while the walls under the lockers, their undersides and the floor stay in shadow. The windows glow with the sunset outside,
//the screen of the film throws a faint cold light on the bulkhead, and the far rows fade into the haze of the cabin.
function paintBackground(context, width, height) {
	smokeBanks = smokeBanks ?? [paintBank(7, 80, '#5c5864'), paintBank(19, 107, '#8c868c'), paintBank(43, 64, '#aea69e')];

	paintShaded(context, [0, 0, width, 0, width, 42, 200, ceiling, 120, ceiling, 0, 42], ['#b2a48e', '#d2c4ac', '#c2b49e'], 16);
	paintShaded(context, [0, 42, 120, ceiling, 120, farY, 0, 170], ['#806e5c', '#b4a690'], 16, true);
	paintShaded(context, [width, 42, 200, ceiling, 200, farY, width, 170], ['#b0a28c', '#7c6a58'], 16, true);
	blend(context, 120, ceiling, 80, farY - ceiling, ['#c4b6a0', '#968a78'], 12);
	paintShaded(context, [120, farY, 200, farY, width, 170, width, height, 0, height, 0, 170], ['#6a6272', '#38303e', '#1e1826'], 16);

	//the shadow of the lockers on the walls under them
	for (const side of [-1, 1]) {
		for (let step = 0; step < 4; step++)
			paintOnWall(context, side, 0, 1, 0.71 - step * 0.04, 0.75 - step * 0.04, fade('#24180e', 0.32 - step * 0.07));
	}

	//the carpet of the aisles with its pattern, the lights along the seats, and a bag somebody left in the right aisle
	for (const side of [-1, 1]) {
		paintShaded(context, [across(2 * side, farY), farY, across(3 * side, farY), farY, across(3 * side, height), height,
			across(2 * side, height), height], ['#7c5a66', '#4e3242', '#2a1824'], 12);

		for (let y = farY + 3, step = 3; y < height; y += step, step++) {
			const wide = seat(y);
			rect(context, Math.round(middle + side * 2.5 * wide - wide * 0.15), y, Math.max(1, Math.round(wide * 0.3)), Math.max(1, Math.round(step / 3)),
				fade('#b48c9c', 0.3));

			rect(context, across(2 * side, y) - (side > 0 ? 0 : 1), y, 1, Math.ceil(step / 2), '#f0e0a0');
			rect(context, across(3 * side, y) - (side > 0 ? 1 : 0), y, 1, Math.ceil(step / 2), '#f0e0a0');
		}
	}

	rect(context, across(2.25, 148) - 1, 147, 13, 2, fade('#100810', 0.45));
	rect(context, across(2.25, 148), 139, 11, 9, '#7a3a2a');
	rect(context, across(2.25, 148), 139, 11, 1, '#a85a3e');
	rect(context, across(2.25, 148) + 3, 137, 5, 2, '#4a2218');
	rect(context, across(2.25, 148), 142, 11, 1, '#5a2a1e');
	rect(context, across(2.25, 148), 145, 11, 3, fade('#200a08', 0.35));

	//the bulkhead: the galley behind its half drawn curtain with a trolley, the lavatory with its light on,
	//the screen for the film and the lit signs over it
	glow(context, 160, 92, 26, 16, '#a8c0e8', 0.45, 12);
	glow(context, 188, 87, 6, 4, '#ff6040', 0.7, 10);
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

	paintShaded(context, [146, 86, 174, 86, 203, 78, 117, 78], ['#a69a86', '#8a7e6c'], 4);
	for (const far of [0.3, 0.7]) {
		const y = Math.round(86 - 8 * far),
			half = 14 + 29 * far;

		for (const side of [-1, 1]) {
			rect(context, Math.round(middle + side * (half - 4)), y, 2, 1, '#fff0a0');
			rect(context, Math.round(middle + side * (half - 9)), y, 3, 1, '#6a6a70');
		}
	}

	blend(context, 117, 51, 86, 27, ['#e8dac2', '#b8aa94'], 12);
	rect(context, 117, 51, 86, 1, fade('#4a3a2a', 0.4));
	rect(context, 117, 77, 86, 1, fade('#4a3a2a', 0.4));
	for (const x of [138, 159, 180])
		rect(context, x, 52, 1, 25, fade('#4a3a2a', 0.35));

	for (const x of [125, 146, 167, 188])
		rect(context, x, 72, 6, 2, '#6a6a70');

	//the lockers hang from the ceiling over the seats by the walls and run the length of the cabin: their fronts face
	//the aisles, with a seam and a latch for each door, and the reading lights are in their undersides
	//(their fronts are lit by the strips next to them, brightest halfway, their undersides are in shadow)
	for (const side of [-1, 1]) {
		paintShaded(context, [...overhead(side, 1, 22, 4), ...overhead(side, 1, 40, 4), ...overhead(side, 8, 40, 4), ...overhead(side, 8, 22, 4)],
			fromLeft(side, ['#968a76', '#6a5e4e']), 12, true);
		paintShaded(context, [...overhead(side, 1, 22, 12), ...overhead(side, 8, 22, 12), ...overhead(side, 8, 22, 4), ...overhead(side, 1, 22, 4)],
			fromLeft(side, ['#cabca4', '#f0e4cc', '#d4c6ae']), 16, true);
		polygon(context, [...overhead(side, 1, 22, 12), ...overhead(side, 8, 22, 12), ...overhead(side, 8, 22, 11.4), ...overhead(side, 1, 22, 11.4)],
			fade('#fff8e4', 0.5));
		polygon(context, [...overhead(side, 1, 22, 6.5), ...overhead(side, 8, 22, 6.5), ...overhead(side, 8, 22, 4), ...overhead(side, 1, 22, 4)],
			fade('#3a2a1a', 0.16));
		polygon(context, [...overhead(side, 1, 22, 4.5), ...overhead(side, 8, 22, 4.5), ...overhead(side, 8, 22, 4), ...overhead(side, 1, 22, 4)],
			'#7a6c5a');

		for (const deep of lockers) {
			const [x, y] = overhead(side, deep, 22, 12),
				[latchX, latchY] = overhead(side, deep * 1.17, 22, 5.8),
				[lightX, lightY] = overhead(side, deep * 1.17, 31, 4);

			rect(context, Math.round(x), Math.round(y), 1, Math.round(8 * deep), fade('#5a4a38', 0.45));
			rect(context, Math.round(latchX) - 1, Math.round(latchY), Math.max(2, Math.round(deep)), 1, '#6a6a70');
			glow(context, Math.round(lightX), Math.round(lightY) + 1, 2 + deep, 1 + deep * 0.6, '#fff0b0', 0.5, 10);
			rect(context, Math.round(lightX) - 1, Math.round(lightY), Math.max(2, Math.round(deep)), 1, '#fff0a0');
		}

		//the glow of the strip of light over the aisle, on the ceiling and the lockers round it
		for (let along = 0.1; along < 1; along += 0.15)
			glow(context, middle + side * (16.5 + 110 * along), ceiling * (1 - along), 5 + 26 * along, 3 + 12 * along, '#fff4d8', 0.35, 12);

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

	for (const y of rows)
		paintRow(context, y, y === rows[rows.length - 1]);

	//a reading light is on over the right of the nearest row
	glow(context, across(4.5, 190), 150, 26, 14, '#ffe8b0', 0.3, 10);

	finish(context, width, height, { light: '#ffe4b8', shade: '#1c1426', tone: 0.18, vignette: 0.4, colors: 192 });
}

//a rectangle on a side wall (-1 left, 1 right), between two distances from the bulkhead (0-1) and two heights (0-1)
function paintOnWall(context, side, far, near, low, high, color) {
	polygon(context, [...at(side, far, high), ...at(side, near, high), ...at(side, near, low), ...at(side, far, low)], color);
}

//colors given from the bulkhead towards the camera, in the order of the screen from left to right on the side (-1 left, 1 right)
function fromLeft(side, colors) {
	return side < 0 ? [...colors].reverse() : colors;
}

//the color (#rrggbb) moved by the part (0-1) towards the other
function toward(color, other, part) {
	return ramp([color, other], 33)[Math.round(part * 32)];
}

//a point of the lockers over the seats: so many times nearer than the bulkhead, where it is so far from the middle
//of the cabin and so far above the eyes of the camera
function overhead(side, deep, across, up) {
	return [middle + side * across * deep, 90 - up * deep];
}

//a round window on a side wall, with its shade pulled down part of the way (0-1): the evening sky glows in the glass
//and on the wall round it, and a shade lets a little of it through
function paintWindow(context, side, along, shade) {
	const [x, y] = at(side, along + 0.05, 0.52),
		wide = 5,
		tall = Math.round(0.1 * (farY - ceiling + 96 * along)),
		sky = ramp(['#b85a72', '#f08a5c', '#ffd494'], tall * 2),
		pulled = Math.ceil(y - tall - 1 + (tall * 2 + 1) * shade + 1) - Math.round(y);

	glow(context, Math.round(x), Math.round(y), wide * 4, tall * 2.2, '#ffa060', 0.8 - shade * 0.4, 12);
	ellipse(context, Math.round(x), Math.round(y), wide + 1, tall + 1, '#ecdcc0');
	ellipse(context, Math.round(x), Math.round(y) - 1, wide + 1, tall, '#fff0d8');
	for (let row = -tall; row < tall; row++) {
		const t = (row + 0.5) / tall,
			half = Math.round(wide * Math.sqrt(1 - t * t));

		if (shade > 0 && row < pulled)
			rect(context, Math.round(x) - half, Math.round(y) + row, half * 2, 1, row === pulled - 1 ? '#c09070' : '#eec8a0');
		else
			rect(context, Math.round(x) - half, Math.round(y) + row, half * 2, 1, sky[row + tall]);
	}
}

//a row of seat backs with their feet at the given y, and the heads of the passengers above them;
//in Marinel's row the seat of the middle four by the left aisle is his
//The seats are lit from above, so their backs darken towards their feet, and the far rows fade into the haze of the cabin.
function paintRow(context, y, marinels) {
	const wide = Math.round(seat(y)) - 2,
		tall = backTall(y),
		head = Math.round(wide * 0.45),
		random = seeded(y),
		haze = Math.max(0, 154 - y) / 100,
		tint = color => toward(color, '#b0a28c', haze),
		back = ramp(['#5a6ab4', '#3a4a8c', '#1c2652'].map(tint), tall),
		edge = fade('#0c1028', 0.3);

	for (const place of seats) {
		const x = across(place, y) + 1,
			taken = random() < 0.7 || smokes(y, place),
			hair = hairs[Math.floor(random() * hairs.length)],
			kind = y === 154 && place === 4 ? 'child' : kinds[Math.floor(random() * 12)];

		if (taken && !(marinels && place === -2))
			paintPassenger(context, x + Math.round((wide - head) / 2), y - tall, head, hair, smokes(y, place) ? undefined : kind, haze);

		//the seat in two tones with a cloth over the headrest and an armrest
		for (let row = 0; row < tall; row++)
			rect(context, x, y - tall + row, wide, 1, back[row]);

		if (wide > 8)
			rect(context, x + Math.floor(wide / 2) - 1, y - tall, 2, tall, fade('#a0b0f0', 0.14));

		rect(context, x, y - tall, 1, tall, edge);
		rect(context, x + wide - 1, y - tall, 1, tall, edge);
		rect(context, x + 1, y - tall, wide - 2, Math.max(1, Math.round(tall / 6)), tint('#f0eadc'));
		rect(context, x + 1, y - tall + Math.max(1, Math.round(tall / 6)), wide - 2, 1, fade('#101830', 0.4));
		rect(context, x - 1, y - Math.round(tall * 0.5), 1, Math.ceil(tall * 0.14), tint('#22222c'));
		if (tall <= 20)
			continue;

		//on the backs of the near rows the tray with its latch and the pocket with a magazine; one tray is down, with a cup on it
		const tray = y - Math.round(tall * 0.68);
		if (y === 154 && place === 3) {
			rect(context, x + 2, y - Math.round(tall * 0.45), wide - 4, 2, '#d0c4b0');
			rect(context, x + 2, y - Math.round(tall * 0.45) + 2, wide - 4, 1, '#18203e');
			rect(context, x + Math.floor(wide / 2), y - Math.round(tall * 0.45) - 3, 3, 3, '#f0ece4');
		}
		else {
			rect(context, x + 3, tray, wide - 6, Math.round(tall * 0.3), '#a49884');
			rect(context, x + 3, tray, wide - 6, 1, '#c8bca6');
			rect(context, x + Math.floor(wide / 2) - 1, tray, 3, 1, '#4a4a50');
		}

		rect(context, x + 3, y - Math.round(tall * 0.3), wide - 6, Math.round(tall * 0.12), '#18203e');
		rect(context, x + 5, y - Math.round(tall * 0.3) - 1, Math.round(wide / 3), 2, '#d8d2c4');
	}
}

//the back of a seat of the nearest row with its armrest, as a flat list
function nearBack(place) {
	const y = rows[rows.length - 1],
		x = across(place, y),
		right = x + Math.round(seat(y)) - 1,
		top = y - backTall(y);

	return [x, top, right, top, right, y, x, y];
}

function smokes(y, place) {
	for (const [row, at] of smokers) {
		if (row === y && at === place)
			return true;
	}

	return false;
}

//The smoke comes down from the ceiling in banks, one after another, each drifting at a pace of its own: how thick it is goes from 0 to 1.
//The banks are soft, so they are moved by parts of a pixel to glide.
function paintSmoke(context, time, thick) {
	rect(context, 0, 0, 320, 200, fade('#7c7880', 0.4 * thick));
	context.save();
	context.imageSmoothingEnabled = true;
	for (const [index, bank] of smokeBanks.entries()) {
		const come = Math.min(1, Math.max(0, thick * 1.5 - index * 0.25)),
			down = come * come * (3 - 2 * come),
			drift = time * [0.006, -0.01, 0.016][index],
			from = (drift % 320 + 320) % 320;

		context.globalAlpha = down;
		context.drawImage(bank, from, 0, 320, bank.height, 0, (down - 1) * 200 - 8 + Math.sin(time / 2300 + index * 2) * 6, 320, bank.height);
	}
	context.restore();
}

//a bank of smoke as a picture that repeats after 320 pixels, painted twice side by side so that any part of it can be shown;
//its billows are as wide as given, with smaller ones in them, and it thins out at its lower edge
function paintBank(seed, size, color) {
	const wide = 320,
		tall = 290,
		random = seeded(seed),
		canvas = createCanvas(wide * 2, tall),
		context = canvas.getContext('2d'),
		image = context.createImageData(wide * 2, tall),
		[red, green, blue] = [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16)),
		[large, middling, small] = [1, 2, 4].map(part => {
			const cells = Math.round(wide / size) * part;
			return billows(random, cells, wide / cells);
		});

	for (let y = 0; y < tall; y++) {
		const edge = Math.min(1, (tall - y) / 80);
		for (let x = 0; x < wide * 2; x++) {
			const height = large(x, y * 2) * 0.6 + middling(x, y * 2) * 0.27 + small(x, y * 2) * 0.13,
				billow = Math.min(1, Math.max(0, (height - 0.22) / 0.56));

			image.data.set([red, green, blue, 255 * 0.75 * edge * billow * billow * (3 - 2 * billow)], (y * wide * 2 + x) * 4);
		}
	}
	context.putImageData(image, 0, 0);
	return canvas;
}

//smooth noise from 0 to 1 which repeats after so many cells of the given size
function billows(random, cells, size) {
	const values = Array.from({ length: cells * 64 }, random),
		value = (column, row) => values[row % 64 * cells + column % cells],
		smooth = part => part * part * (3 - 2 * part);

	return (x, y) => {
		const [column, row] = [Math.floor(x / size), Math.floor(y / size)],
			[across, down] = [smooth(x / size - column), smooth(y / size - row)],
			upper = value(column, row) * (1 - across) + value(column + 1, row) * across,
			lower = value(column, row + 1) * (1 - across) + value(column + 1, row + 1) * across;

		return upper * (1 - down) + lower * down;
	};
}

//The head of a passenger over the top of a seat back, from behind: x is the left of the head, which is so many pixels wide.
//Some wear a hat or headphones, are bald, hold up a newspaper or sleep leaning to the side; a child stands on the seat and looks back.
//haze fades the colours of the far rows, from 0 to 1.
function paintPassenger(context, x, top, head, hair, kind, haze) {
	const middle = x + head / 2,
		//as tall as somebody whose head is so wide, with the chin at the top of the seat
		tall = head * 6,
		tint = haze ? fade('#b0a28c', haze) : null;

	if (kind === 'child') {
		paintPerson(context, middle, top + tall * 0.6, tall * 0.76, passengers.child, { pose: 'holds', low: top + 1, tint });
		return;
	}

	if (kind === 'paper') {
		rect(context, x - Math.round(head / 2), top - head - 2, head * 2, head + 2, toward('#ece6d6', '#b0a28c', haze));
		for (let line = 2; line < head; line += 2)
			rect(context, x - Math.round(head / 2) + 1, top - head - 2 + line, head * 2 - 2, 1, toward('#a8a294', '#b0a28c', haze));
	}

	const asleep = kind === 'sleeper';
	paintPerson(context, middle, top + tall * 0.76, tall, passengers[`${hair} ${kind}`] ?? passengers[`${hair} plain`],
		{ dir: 'N', pose: asleep ? 'nods' : null, low: top + 1, tint });
}
