import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, speckle, track } from '../../engine/paint.js';
import { dusk, leaning, paintDuskCloud, paintOn, paintShadows, shadeOn, smallLettering } from '../view.js';

const streetFloor = 156,
	jail = leaning(10, 80, 100, 26, 600, 200),
	sunlight = '#f8c898',
	//what stands on the pavement, for its shadow and the rim of light on its right: x, width and how high it reaches from and to
	standing = [[60, 3, 0, 134], [300, 3, 0, 108], [296, 11, 86, 112], [126, 4, 0, 20], [116, 24, 18, 46], [98, 12, 0, 17],
		[150, 12, 0, 18], [178, 6, 0, 14], [203, 2, 0, 20], [201, 6, 19, 26]];

//a New York street outside the prison: a taxi waiting, a payphone, passing cars
export default {
	name: 'New York street',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, streetFloor, 320, streetFloor, 320, 199, 0, 199],
	scaling: { top: streetFloor, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		prison: { x: 30, y: 180, dir: 'E', sound: 'steelDoor' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('Free. In New York, with my wallet, my briefcase and no idea where Kennedy lives.');
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'cars',
			baseline: 124,
			draw: paintCars
		},
		{
			id: 'prison',
			name: 'Prison',
			x: 10,
			y: 30,
			width: 70,
			height: 70,
			look: g => g.say('The prison. From out here it looks almost friendly. Almost.')
		},
		{
			id: 'payphone',
			name: 'Payphone',
			x: 120,
			y: 112,
			width: 16,
			height: 40,
			walkTo: { x: 128, y: 166, dir: 'N' },
			look: g => g.say('A payphone. The Macrospore hotline works from any booth, they said.'),
			interact: async g => {
				g.sound('dial');
				await g.say('Hello, hotline? Home, please.');
				await g.narrate('A recording: "Your hotline plan does not include international calls. Goodbye."');
				await g.say('Macrospore. Even our phones are cheap.');
			}
		},
		{
			id: 'taxi',
			name: 'Taxi',
			x: 210,
			y: 140,
			width: 90,
			height: 30,
			baseline: 168,
			draw: paintTaxi,
			walkTo: { x: 196, y: 176, dir: 'E' },
			look: g => g.say('A yellow cab, waiting outside the prison. Good business, I suppose.'),
			interact: g => g.dialog('taxi')
		}
	]
};

//Kennedy is so rich that every driver in New York knows him; his account works, and comes to mind once another way to pay has failed
export async function rideToKennedy(g) {
	await g.say('taxiDriver', 'Kennedy? The Kennedy with the villa? Half the cabs in town drive his guests, and he pays for every one.');
	await g.say('taxiDriver', 'Who\'s paying, pal? Not you, by the look of you.');
	const kennedy = 'Put it on Mr. Kennedy\'s account.',
		answers = ['I\'ll pay in Czech crowns.', 'Put it on Macrospore\'s account.', 'I\'ll pay when we get there.',
			...g.flag('taxiRefused') ? [kennedy] : []],
		replies = ['Crowns? What is that, a board game?', 'Macro-what? Never heard of them.', 'Sure. And I\'m the Statue of Liberty.'],
		choice = await g.choose(answers, { shuffle: true });

	await g.say(answers[choice]);
	if (answers[choice] !== kennedy) {
		await g.say('taxiDriver', replies[choice]);
		g.setFlag('taxiRefused');
		return;
	}

	await g.cutscene(async () => {
		await g.say('taxiDriver', 'Mr. Kennedy\'s account? Why didn\'t you say so. Hop in.');
		g.sound('car');
		await g.narrate('The cab crosses Manhattan, then a bridge, then a great deal of lawn.');
	});
	await g.goTo('kennedyVilla', 'taxi');
}

function paintCars(context, time) {
	for (const [speed, offset, color, shade] of [[12, 0, '#3a5a9a', '#2a4478'], [18, 200, '#8a2a2a', '#6a1c1c']]) {
		const x = Math.floor((time / speed + offset) % 440) - 60;
		ellipse(context, x + 14, 124, 28, 2, fade('#24203c', 0.4));
		rect(context, x, 112, 44, 10, color);
		rect(context, x, 118, 44, 4, shade);
		rect(context, x + 8, 106, 26, 7, color);
		rect(context, x + 11, 107, 9, 5, '#8ab0d0');
		rect(context, x + 22, 107, 9, 5, '#8ab0d0');
		rect(context, x + 42, 114, 2, 3, '#f8f0a0');
		rect(context, x, 114, 2, 3, '#e83030');
		for (const wheel of [9, 35]) {
			ellipse(context, x + wheel, 122, 4, 3, '#1a1a1a');
			rect(context, x + wheel - 1, 121, 2, 2, '#a8a8a8');
		}
	}
}

//the cab: a checkered stripe, a lit sign on the roof, and its driver's elbow room
function paintTaxi(context, time) {
	polygon(context, [214, 166, 298, 166, 292, 171, 190, 171], fade('#24203c', 0.45));
	rect(context, 214, 150, 84, 16, '#e8c020');
	rect(context, 214, 160, 84, 6, '#c8a010');
	rect(context, 230, 140, 50, 11, '#e8c020');
	rect(context, 234, 142, 20, 8, '#8ab0d0');
	rect(context, 256, 142, 20, 8, '#8ab0d0');
	rect(context, 236, 143, 8, 2, '#c0d8e8');
	rect(context, 255, 150, 1, 15, '#a88010');
	rect(context, 246, 153, 4, 1, '#3a3a3a');
	rect(context, 246, 134, 18, 6, Math.floor(time / 900) % 5 ? '#f8f0c0' : '#c8c0a0');
	smallLettering(context, 'TAXI', 247, 135, '#1a1a1a');
	for (let x = 216; x < 296; x += 8)
		rect(context, x, 156, 4, 2, '#1a1a1a');

	rect(context, 214, 152, 2, 4, '#f8f0a0');
	rect(context, 296, 152, 2, 4, '#e83030');
	rect(context, 212, 163, 88, 2, '#5a5a5a');
	for (const wheel of [230, 282]) {
		ellipse(context, wheel, 166, 7, 5, '#1a1a1a');
		ellipse(context, wheel, 166, 3, 2, '#b8b8b8');
	}
}

//dawn after the night in the cell: the sun is coming up at the right end of the street, past the edge of the picture; the fronts
//turned to the camera are still in cool shade with only their tops and right edges caught, the pavement is lit across, and what
//stands on it throws a long shadow to the left
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 100, dusk, 40);
	for (const [x, y, wide] of [[40, 16, 30], [150, 30, 44], [250, 12, 36]])
		paintDuskCloud(context, x - wide, y, wide * 2, 340);

	const random = seeded(7),
		windows = ramp(['#2e3444', '#363c4c', '#5a5466', '#a88884', '#d8a890'], 14);

	//seen from the pavement, so the towers lean together and run out of the top of the picture
	for (let x = 80; x < width; x += 24) {
		const tower = leaning(x, x + 23, 100, -40 + Math.floor(random() * 60), 600, 200);
		shadeOn(context, tower, 0, 1, 0, 1, random() < 0.5 ? ['#b48474', '#765c60', '#4a4454', '#3a3848'] :
			['#c49880', '#866a68', '#58505e', '#44404e'], 16);

		paintOn(context, tower, 0, 0.1, 0, 1, fade('#14142c', 0.3));
		paintOn(context, tower, 0.95, 1, 0, 1, fade(sunlight, 0.3));
		for (let up = 0.08; up < 0.95; up += 0.07) {
			paintOn(context, tower, 0.15, 0.85, up, up + 0.03, windows[Math.min(13, Math.floor(up * 14))]);
			if (random() < 0.4)
				paintOn(context, tower, 0.2 + random() * 0.4, 0.45 + random() * 0.4, up, up + 0.03, '#f0d890');
		}
	}

	for (let y = 56; y < 100; y += 4)
		rect(context, 0, y, width, 4, fade('#c8a0a8', (y - 56) / 44 * 0.4));

	paintJail(context);
	paintRoad(context, width);
	glow(context, 330, 104, 140, 54, sunlight, 0.9, 16);
	blend(context, 0, 124, width, height - 124, ['#a89490', '#8c8084', '#726c78', '#5e5a6a'], 24);
	paintPavement(context, width, height);
	paintPayphone(context);
	for (const [x, wide, low, high] of standing)
		rect(context, x + wide - 1, 152 - high, 1, high - low, fade(sunlight, 0.5));

	finish(context, width, height, { light: '#f8d8b0', shade: '#1a1a38', tone: 0.18, vignette: 0.35, colors: 192 });
}

//the prison in the distance: barred windows, wire along the roof, a watchtower, a steel door under its name
function paintJail(context) {
	shadeOn(context, jail, 0, 1, 0, 0.86, ['#a89290', '#7e7a84', '#62646e'], 12);
	shadeOn(context, jail, 0, 1, 0.86, 1, ['#8a7a78', '#6a666a'], 6);
	paintOn(context, jail, 0, 0.12, 0, 1, fade('#14142c', 0.25));
	paintOn(context, jail, 0.97, 1, 0, 1.16, fade(sunlight, 0.4));
	for (let along = 0.08; along < 0.95; along += 0.145) {
		for (let up = 0.32; up < 0.8; up += 0.19) {
			paintOn(context, jail, along, along + 0.06, up, up + 0.11, '#2a2a34');
			paintOn(context, jail, along + 0.027, along + 0.033, up, up + 0.11, '#7a7682');
		}
	}

	for (let along = 0; along < 1; along += 0.05)
		track(context, [jail(along, 1), jail(along + 0.025, 1.04), jail(along + 0.05, 1)], '#3a3a44', 1);

	paintOn(context, jail, 0.02, 0.2, 1, 1.16, '#7a6a6c');
	paintOn(context, jail, 0.16, 0.2, 1, 1.16, fade(sunlight, 0.3));
	paintOn(context, jail, 0.05, 0.17, 1.06, 1.12, '#a88a8c');
	paintOn(context, jail, -0.01, 0.23, 1.16, 1.2, '#3a3a40');
	rect(context, 40, 84, 12, 16, '#34343e');
	rect(context, 40, 84, 12, 1, '#5a5a66');
	rect(context, 49, 92, 2, 2, '#c8a848');
	rect(context, 26, 74, 40, 8, '#d0c4bc');
	smallLettering(context, 'CITY JAIL', 28, 76, '#2a2a34');
}

//the road, lighter on its far side where the low sun glances off it: the kerb, a crossing, and a manhole that steams
function paintRoad(context, width) {
	blend(context, 0, 100, width, 22, ['#6a6272', '#4a4854', '#3e3e48'], 12);
	speckle(context, 0, 100, width, 24, '#56545e', 120, 71);
	for (let x = 0; x < width; x += 24)
		rect(context, x, 111, 12, 1, '#e8d8a0');

	for (let x = 152; x < 200; x += 9)
		rect(context, x, 102, 5, 20, fade('#f0e8e0', 0.6));

	ellipse(context, 92, 117, 8, 2, '#2a2a32');
	ellipse(context, 92, 117, 6, 1, '#3a3a44');
	rect(context, 0, 122, width, 2, '#c8b4a8');
	rect(context, 0, 123, width, 1, '#7a7078');
}

//the long shadows of what stands on the pavement, each given by its x, width, the y of its foot and how high it reaches from and to:
//the low sun on the right lays it out to the left and a little towards the camera
function fallLeft(x, width, foot, low, high) {
	const at = up => [-up * 0.9, up * 0.15];
	return [x + at(low)[0], foot + at(low)[1], x + width + at(low)[0], foot + at(low)[1], x + width + at(high)[0], foot + at(high)[1],
		x + at(high)[0], foot + at(high)[1]];
}

//the pavement: slabs, a lamp with the street's name, a traffic light, a hydrant, a newspaper box, a trash can and a meter
function paintPavement(context, width, height) {
	for (const y of [136, 152, 172, 196])
		rect(context, 0, y, width, 1, fade('#2a2a3a', 0.3));

	for (let x = -200; x < 520; x += 44)
		track(context, [[160 + (x - 160) * 0.82, 124], [x, 199]], fade('#2a2a3a', 0.3), 1);

	speckle(context, 0, 126, width, 72, '#6a6474', 90, 72);
	paintShadows(context, width, height, standing.map(([x, wide, low, high]) => fallLeft(x, wide, 152, low, high)), '#24203c', 0.45);

	glow(context, 79, 27, 16, 10, '#f8e0a0', 0.4, 12);
	rect(context, 60, 18, 3, 134, '#2a2a34');
	rect(context, 58, 148, 7, 4, '#2a2a34');
	rect(context, 60, 18, 20, 2, '#2a2a34');
	rect(context, 74, 20, 10, 4, '#3a3a44');
	rect(context, 76, 24, 6, 2, '#f8f0c0');
	rect(context, 63, 58, 32, 8, '#1a5a2a');
	smallLettering(context, 'W 34 ST', 65, 60, '#f0f0f0');
	rect(context, 300, 44, 3, 108, '#2a2a2e');
	rect(context, 296, 40, 11, 26, '#1a1a1a');
	rect(context, 98, 136, 12, 16, '#4a5a4a');
	for (let x = 99; x < 110; x += 3)
		rect(context, x, 137, 1, 15, '#2a3a2a');

	rect(context, 97, 135, 14, 2, '#6a7a6a');
	rect(context, 100, 132, 6, 3, '#e8e0c8');
	rect(context, 150, 134, 12, 18, '#2a4a9a');
	rect(context, 152, 136, 8, 7, '#e8e0c8');
	rect(context, 153, 138, 6, 1, '#3a3a3a');
	rect(context, 153, 140, 4, 1, '#3a3a3a');
	rect(context, 151, 152, 2, 2, '#1a1a1a');
	rect(context, 159, 152, 2, 2, '#1a1a1a');
	rect(context, 178, 140, 6, 12, '#c82020');
	rect(context, 177, 143, 8, 2, '#a01818');
	rect(context, 179, 138, 4, 2, '#e04040');
	rect(context, 176, 145, 2, 3, '#e8c040');
	rect(context, 203, 132, 2, 20, '#5a5a60');
	rect(context, 201, 126, 6, 7, '#8a8a90');
	rect(context, 202, 127, 4, 3, '#e8e0c8');
}

//the payphone under its hood, with the handset on its cord and a torn phone book
function paintPayphone(context) {
	rect(context, 126, 132, 4, 20, '#3a3a40');
	rect(context, 123, 150, 10, 2, '#2a2a2e');
	rect(context, 116, 106, 24, 28, '#2a4a8a');
	rect(context, 116, 106, 24, 8, '#1a3a7a');
	smallLettering(context, 'PHONE', 119, 108, '#f0f0f0');
	rect(context, 119, 115, 18, 18, '#1a2030');
	rect(context, 122, 117, 10, 13, '#8a8a90');
	rect(context, 124, 119, 6, 3, '#c8d0c8');
	for (let key = 0; key < 9; key++)
		rect(context, 124 + key % 3 * 2, 123 + Math.floor(key / 3) * 2, 1, 1, '#2a2a2a');

	rect(context, 133, 117, 2, 9, '#101010');
	track(context, [[134, 126], [136, 131], [131, 131]], '#101010', 1);
	rect(context, 120, 134, 8, 3, '#e8d870');
	glow(context, 128, 122, 16, 14, '#c8d8f8', 0.25);
}

//steam rises from the manhole, the light changes, pigeons peck, and a sheet of newspaper blows along the kerb
function paintLife(context, time) {
	const phase = Math.floor(time / 4000) % 3,
		sheet = time % 14000;

	for (let puff = 0; puff < 5; puff++) {
		const age = (time / 1500 + puff / 5) % 1;
		ellipse(context, 92 + Math.sin(age * 5 + puff) * 4, 115 - age * 34, 3 + age * 6, 2 + age * 4, fade('#e8e8e8', 0.3 * (1 - age)));
	}

	rect(context, 299, 43 + phase * 8, 5, 5, ['#30d040', '#e8c020', '#e83030'][phase]);
	glow(context, 301, 45 + phase * 8, 8, 8, ['#30d040', '#e8c020', '#e83030'][phase], 0.5);
	for (const [x, offset] of [[24, 0], [34, 700]]) {
		const peck = (time + offset) % 1600 < 300 ? 2 : 0;
		rect(context, x, 148, 6, 3, '#6a6a78');
		rect(context, x + 5, 146 + peck, 2, 2, '#5a5a68');
		rect(context, x + 7, 147 + peck, 1, 1, '#e8a030');
		rect(context, x + 2, 151, 1, 1, '#c86a50');
	}

	if (sheet < 6000) {
		const x = Math.round(sheet / 18),
			flip = Math.floor(sheet / 200) % 2;

		rect(context, x, 127 - flip, 5, 2 + flip, '#e8e0c8');
		rect(context, x + 1, 128, 3, 1, '#8a8a8a');
	}
}
