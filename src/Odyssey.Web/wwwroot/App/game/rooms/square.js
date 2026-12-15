import { dither, ellipse, gradient, polygon, rect, speckle } from '../../engine/paint.js';
import { rain, sideExit, streetRoom } from '../brno.js';

//Slovanské náměstí with the park and the grammar school. Haquel hides in a pile of leaves once Marinel has read his note,
//and comes out when Marinel brings Dundy home.
const hidden = g => g.flag('readNote') && !g.flag('dundyFree'),
	ground = 96, //the park is seen from a first floor window, so most of the screen is its ground
	road = 104,
	every = 21000;

//the road of the trolleybus runs through the park along its edge, away from the camera into the street to the left of the school:
//how far down the screen it is at a distance, and its middle and half its width there
const roadY = distance => ground + (200 - ground) / distance,
	middleOf = y => 96 + (y - ground) * 24 / (200 - ground),
	halfRoad = y => (y - ground) * 44 / (200 - ground);

export default {
	name: 'Slovanské náměstí',
	music: 'brno',
	...streetRoom,
	walkArea: [0, road, 320, road, 320, 199, 0, 199],
	scaling: { top: road, topScale: 0.6, bottom: 199, bottomScale: 1.1 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		school: { x: 196, y: 110, dir: 'S' },
		rescue: { x: 150, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		g.actor('haquel').visible = g.flag('dundyFree');
		if (entry === 'rescue')
			await g.cutscene(comeOut);
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		trolleybus('trolleybus', false),
		trolleybus('trolleybusNear', true),
		{
			id: 'school',
			name: 'Grammar school',
			x: 148,
			y: 30,
			width: 96,
			height: 64,
			walkTo: { x: 196, y: 106, dir: 'N' },
			look: g => g.say('The grammar school on Slovanské náměstí. Grey, solid and full of children.'),
			exit: { room: 'school', entry: 'square' }
		},
		{
			id: 'benches',
			name: 'Benches',
			x: 12,
			y: 128,
			width: 60,
			height: 16,
			walkTo: { x: 42, y: 152, dir: 'N' },
			look: g => g.say('Park benches. Pensioners keep them warm in shifts.'),
			interact: waitOnBench
		},
		{
			id: 'leaves',
			name: 'Leaves',
			x: 14,
			y: 164,
			width: 44,
			height: 16,
			walkTo: { x: 36, y: 186, dir: 'N' },
			look: g => g.say('Fallen leaves. October in Brno.'),
			interact: async g => {
				if (g.has('leaf')) {
					await g.say('One leaf is enough. I\'m not starting a collection.');
					return;
				}

				g.give('leaf');
				await g.say('A nice brown leaf. You never know.');
			}
		},
		{
			id: 'pile',
			name: 'Pile of leaves',
			x: 222,
			y: 150,
			width: 36,
			height: 20,
			baseline: 170,
			visible: hidden,
			walkTo: { x: 212, y: 180, dir: 'E' },
			draw: context => {
				ellipse(context, 240, 162, 18, 10, '#8a5a20', '#a87030', 0.5);
				rect(context, 234, 158, 3, 2, '#f0f0e0');
				rect(context, 243, 158, 3, 2, '#f0f0e0');
			},
			look: g => g.say('A pile of leaves. With eyes.'),
			interact: g => g.dialog('haquel')
		},
		rain
	]
};

//waiting on the bench moves time on to four o'clock, Shadow's appointment, once Marinel has the mask to pass for Dolphine
async function waitOnBench(g) {
	if (g.flag('afternoon')) {
		await g.say('It\'s past four already. No time to sit around.');
		return;
	}

	if (!g.flag('sawCalendar')) {
		await g.say('No time to sit around. Not yet.');
		return;
	}

	if (!g.has('mask')) {
		await g.say('Wait until four, and then what? Shadow lets in only Dolphine. I\'d need to look like a dolphin.');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Marinel sits on the bench and waits until four o\'clock.');
		await g.narrate('Clouds gather over Brno.');
	});
	g.setFlag('afternoon');
}

//after the rescue Haquel comes out of the leaves, now willing to help, and gives Shadow's address
async function comeOut(g) {
	await g.say('haquel', 'Dundy is home? Then I can come out.');
	g.sound('rustle');
	await g.narrate('Haquel climbs out of the leaves and brushes himself off.');
	await g.say('haquel', 'Shadow of the Beast, Dundy says. He lives in a house by the Street. Here, I wrote down the address.');
	await g.say('Shadow of the Beast. Next stop.');
}

//the trolleybus that runs through the park, now away into the street beside the school and now back from it.
//It is two objects, so that it passes behind Marinel while it is far and in front of him once it is near.
function trolleybus(id, near) {
	const here = g => {
		const distance = trolleybusDistance(g.time);
		return distance !== null && roadY(distance) >= 150 === near;
	};

	return {
		id,
		name: 'Trolleybus',
		x: near ? 80 : 74,
		y: near ? 100 : 76,
		width: near ? 110 : 60,
		height: near ? 99 : 74,
		baseline: near ? 199 : road + 1,
		visible: here,
		draw: (context, time) => paintTrolleybus(context, trolleybusDistance(time), Math.floor(time / every) % 2),
		look: g => g.say('A trolleybus, right through the middle of the park. The pigeons know the timetable.')
	};
}

//how far away the trolleybus is at the time, or null while none is passing
function trolleybusDistance(time) {
	const part = time % every / 9000;
	if (part > 1)
		return null;

	return 0.75 + 11 * (Math.floor(time / every) % 2 ? 1 - part : part);
}

//seen from behind or from the front, with its poles up to the wires
function paintTrolleybus(context, distance, coming) {
	const y = Math.round(roadY(distance)),
		width = Math.round(halfRoad(y) * 1.1),
		height = Math.round(width * 1.2),
		middle = middleOf(y),
		x = Math.round(middle - width / 2),
		top = y - height;

	rect(context, x, top, width, height, '#c8c0a0');
	rect(context, x, y - Math.round(height * 0.38), width, Math.round(height * 0.3), '#a03028');
	rect(context, x + Math.round(width * 0.1), top + Math.round(height * 0.14), Math.round(width * 0.8), Math.round(height * 0.34), '#3a4a6a');
	rect(context, x + Math.round(width * 0.08), y - Math.round(height * 0.08), Math.round(width * 0.2), Math.round(height * 0.08) + 1, '#1a1a1a');
	rect(context, x + Math.round(width * 0.72), y - Math.round(height * 0.08), Math.round(width * 0.2), Math.round(height * 0.08) + 1, '#1a1a1a');
	if (coming) {
		rect(context, x + Math.round(width * 0.1), y - Math.round(height * 0.3), Math.max(1, Math.round(width * 0.12)), Math.max(1, Math.round(height * 0.08)), '#f0e8a0');
		rect(context, x + Math.round(width * 0.78), y - Math.round(height * 0.3), Math.max(1, Math.round(width * 0.12)), Math.max(1, Math.round(height * 0.08)), '#f0e8a0');
	}

	for (const side of [-1, 1])
		polygon(context, [middle + side * width * 0.15, top, middle + side * width * 0.15 + 1, top, middle + side * width * 0.14 + 1, y - width * 2.9, middle + side * width * 0.14, y - width * 2.9], '#2a2a2a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, ground, ['#8a9ab8', '#a8b4c8', '#b8c4c8']);

	//the school at the far side under its red roof, and to the left of it the street the road runs on into, between old houses
	polygon(context, [0, 44, 80, 74, 80, ground, 0, ground], '#d8c890', '#c8b880', 0.3);
	polygon(context, [0, 38, 82, 71, 82, 75, 0, 46], '#8a4a3a');
	for (let x = 6; x < 76; x += 16) {
		rect(context, x, 56 + Math.round(x * 0.34), 7, 8, '#4a5a7a');
		rect(context, x, 76 + Math.round(x * 0.1), 7, 8, '#4a5a7a');
	}

	rect(context, 84, 86, 24, 10, '#9aa2b0');
	rect(context, 100, 78, 12, 18, '#b0a898');
	rect(context, 120, 62, 152, 34, '#d8d0b8');
	polygon(context, [116, 62, 132, 50, 260, 50, 276, 62], '#a0483a');
	rect(context, 156, 44, 80, 52, '#e4dcc4');
	polygon(context, [152, 44, 166, 28, 226, 28, 240, 44], '#a0483a');
	polygon(context, [182, 30, 196, 18, 210, 30], '#e4dcc4');
	rect(context, 193, 23, 6, 6, '#4a5a7a');
	for (let x = 126; x < 268; x += 14) {
		rect(context, x, 68, 7, 9, '#4a5a7a');
		if (x < 182 || x > 206)
			rect(context, x, 82, 7, 9, '#4a5a7a');

		if (x > 158 && x < 230)
			rect(context, x, 50, 7, 9, '#4a5a7a');
	}

	rect(context, 182, 76, 28, 20, '#b8763a');
	rect(context, 179, 74, 34, 3, '#b4b2aa');
	rect(context, 190, 80, 12, 16, '#5a3a20');

	//the trees of the park: round ones turning with the autumn, and poplars
	for (const [x, size] of [[24, 18], [136, 13]]) {
		rect(context, x - 2, 64, 4, 34, '#5a3a20');
		ellipse(context, x, 56, size, size + 2, '#a87030', '#6a7a3a', 0.45);
	}

	for (const x of [290, 306]) {
		rect(context, x - 1, 80, 3, 16, '#4a3018');
		ellipse(context, x, 56, 7, 30, '#3a5a2a', '#2e4a22', 0.4);
	}

	//the clipped hedge along the far side, the lawn with the fallen leaves and the sandy path round it
	dither(context, 0, 84, 80, 14, '#3a5a2a', '#2e4a22', 0.4);
	dither(context, 112, 84, 208, 14, '#3a5a2a', '#2e4a22', 0.4);
	dither(context, 0, ground, width, height - ground, '#6a9a4a', '#5a8a3e', 0.4);
	polygon(context, [0, 176, 60, 186, 230, 180, 320, 150, 320, height, 0, height], '#c8b088', '#b8a078', 0.3);
	speckle(context, 0, ground, width, height - ground, '#a87030', 220, 11);

	//the road with its kerbs, and the poles that carry the wires over it
	polygon(context, [93, ground - 8, 99, ground - 8, middleOf(height) + 46, height, middleOf(height) - 46, height], '#b0b0a8');
	polygon(context, [94, ground - 8, 98, ground - 8, middleOf(height) + 42, height, middleOf(height) - 42, height], '#6a6a6a');
	for (const distance of [2.2, 4, 8]) {
		const y = Math.round(roadY(distance)),
			half = halfRoad(y),
			middle = middleOf(y),
			thick = Math.max(1, Math.round(half / 14));

		for (const side of [-1, 1])
			rect(context, Math.round(middle + side * half * 1.2), Math.round(y - half * 3.3), thick, Math.round(half * 3.3), '#4a4a48');

		rect(context, Math.round(middle - half * 1.2), Math.round(y - half * 3.2), Math.round(half * 2.4), 1, '#4a4a48');
	}

	for (const side of [-1, 1])
		polygon(context, [96 + side, ground - 2, 97 + side, ground - 2, 159 + side * 17, 0, 158 + side * 17, 0], '#2a2a2a');

	//the benches, the leaves raked together, and a shrub in the near corner
	rect(context, 12, 130, 60, 7, '#e8e4d8');
	rect(context, 12, 137, 60, 3, '#c0bcb0');
	rect(context, 14, 140, 2, 5, '#3a3a3a');
	rect(context, 68, 140, 2, 5, '#3a3a3a');
	ellipse(context, 36, 172, 20, 7, '#a87030', '#8a5a20', 0.5);
	ellipse(context, 300, 198, 30, 12, '#3a6a2a', '#4a7a36', 0.4);
	ellipse(context, 266, 202, 18, 9, '#4a7a36', '#3a6a2a', 0.4);
}
