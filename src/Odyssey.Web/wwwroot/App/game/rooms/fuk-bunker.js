import { dither, ellipse, fade, finish, gradient, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { dusk, paintDuskCloud, smallLettering } from '../view.js';

//the far blocks of flats of Vysočany as left edge, top and width, and the colours the film behind the door throws into the gap
const flats = [[4, 108, 22], [30, 112, 16], [246, 110, 20], [270, 104, 26], [300, 112, 20]],
	film = ['#f8e0a0', '#a0c0f8', '#f8f8f0', '#f0a070', '#c0e0b0', '#f8e0a0', '#806040'],
	sparkEvery = 17000;

//Fuk's bunker by Českomoravská, a concrete hump in the grass with an aerial on top
export default {
	name: 'rooms.fukBunker',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'steelDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		sideExit('map', 'fukBunker.prague', 'left', 'pragueMap'),
		{
			id: 'bunker',
			name: 'fukBunker.bunker',
			x: 80,
			y: 60,
			width: 160,
			height: 40,
			look: g => g.say('fukBunker.concreteBunkerWithAerialBuilt') //A concrete bunker with an aerial. Built for the end of the world, used for films.
		},
		{
			id: 'door',
			name: 'fukBunker.door',
			x: 146,
			y: 104,
			width: 28,
			height: 52,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('fukBunker.steelDoorAjarCableRuns'), //A steel door, ajar. A cable runs through the gap. And a film soundtrack.
			exit: { room: 'fukInside', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	//seen from low in the grass, so the hump and its aerial stand against the evening sky
	gradient(context, 0, 0, width, 124, dusk);
	paintDuskCloud(context, 16, 26, 84, 300);
	paintDuskCloud(context, 216, 40, 96, 300);
	paintDuskCloud(context, 108, 82, 60, 300);
	paintSkyline(context);
	dither(context, 0, 124, width, streetFloor - 124, '#5a7a3a', '#4a6a2a', 0.3);
	speckle(context, 0, 124, width, 30, '#8a9a4a', 160, 5);
	speckle(context, 0, 126, width, 28, '#3a5424', 160, 6);
	paintAerial(context);
	paintBunker(context);
	paintDoor(context);
	paintThings(context);
	paintApron(context, width, height);
	finish(context, width, height, { light: '#f8e0b0', shade: '#2a2c44', tone: 0.18, vignette: 0.3, colors: 192 });
}

//the top of the hump at x
function humpTop(x) {
	return Math.round(156 - 104 * Math.sqrt(1 - ((x - 160) / 112) ** 2));
}

//blocks of flats and factory chimneys far off, and the tram wire that runs in front of them
function paintSkyline(context) {
	for (const [x, top, wide] of flats) {
		rect(context, x, top, wide, 124 - top, '#6c6c88');
		rect(context, x, top, 2, 124 - top, '#7c7c98');
		speckle(context, x + 3, top + 2, wide - 4, 120 - top, '#f0d080', wide / 4, x);
	}

	for (const x of [52, 62, 288])
		rect(context, x, 98, 3, 26, '#5c5c74');

	rect(context, 0, 119, 320, 1, '#4c4c64');
}

//the mast with its guy wires, the television aerial, and the short-wave wire to a pole in the grass
function paintAerial(context) {
	track(context, [[197, 22], [172, humpTop(172)]], '#3a3a44', 1);
	track(context, [[197, 22], [224, humpTop(224)]], '#3a3a44', 1);
	track(context, [[197, 15], [150, 44], [100, 66], [54, 82]], '#2c2c34', 1);
	rect(context, 53, 80, 2, 50, '#4a3a2a');
	rect(context, 196, 12, 2, 48, '#3a3a40');
	for (const [y, wide] of [[18, 18], [24, 14], [30, 10]])
		rect(context, 197 - wide / 2, y, wide, 1, '#3a3a40');

	rect(context, 195, 36, 4, 3, '#7a2c24');
}

//weathered concrete poured between boards, with rust under everything of iron and moss where it meets the grass
function paintBunker(context) {
	ellipse(context, 160, 156, 112, 104, '#7a7a72', '#6a6a62', 0.3);
	ellipse(context, 150, 150, 92, 88, '#86867c', '#7a7a72', 0.4);
	for (let y = 62; y < 156; y += 9) {
		const half = Math.round(112 * Math.sqrt(1 - ((156 - y) / 104) ** 2));
		rect(context, 162 - half, y, half * 2 - 4, 1, fade('#3a3a34', 0.28));
	}

	speckle(context, 70, 70, 180, 84, '#5c5c54', 260, 3);
	speckle(context, 70, 70, 180, 84, '#96968a', 160, 4);
	track(context, [[120, 84], [124, 96], [121, 108], [127, 124]], '#4a4a44', 1);
	track(context, [[214, 96], [210, 110], [216, 130]], '#4a4a44', 1);

	//the ventilation cowl, the rust that runs from it and from the foot of the mast, and the stencilled number
	rect(context, 110, humpTop(112) - 8, 6, 12, '#5a5a5c');
	rect(context, 107, humpTop(112) - 11, 12, 4, '#44444a');
	rect(context, 107, humpTop(112) - 11, 12, 1, '#8a8a8c');
	for (const [x, y, long] of [[111, 68, 22], [114, 68, 14], [196, 60, 26], [198, 60, 12], [176, 102, 16]])
		dither(context, x, y, 1, long, '#8a5a3a', '#7a7a72', 0.4);

	smallLettering(context, 'K17', 96, 118, fade('#2a2a28', 0.55));
	dither(context, 50, 148, 220, 8, '#5a7a3a', '#4a6a2a', 0.3);
	speckle(context, 54, 138, 212, 12, '#4c6c30', 220, 8);
	speckle(context, 60, 132, 200, 10, '#5c7c3c', 60, 9);
}

//the steel door stands ajar: rivets, a wheel lock, and the dark room in the gap
function paintDoor(context) {
	rect(context, 143, 101, 34, 55, '#56564e');
	rect(context, 146, 104, 28, 52, '#4a4a50');
	rect(context, 146, 104, 24, 52, '#5c5e66');
	rect(context, 146, 104, 24, 1, '#7c7e86');
	rect(context, 146, 104, 1, 52, '#7c7e86');
	rect(context, 170, 104, 4, 52, '#1a1614');
	for (let y = 108; y < 154; y += 9) {
		rect(context, 148, y, 1, 1, '#2c2c32');
		rect(context, 167, y, 1, 1, '#2c2c32');
	}

	ellipse(context, 158, 128, 5, 5, '#2c2c32');
	ellipse(context, 158, 128, 3, 3, '#5c5e66');
	rect(context, 153, 128, 11, 1, '#8a8c94');
	rect(context, 158, 123, 1, 11, '#8a8c94');
	dither(context, 149, 138, 1, 16, '#8a5a3a', '#5c5e66', 0.4);
	dither(context, 163, 142, 1, 12, '#8a5a3a', '#5c5e66', 0.4);
}

//what Fuk keeps outside: a bicycle with a trailer, a dead television, a crate of valves and a film can that holds the door
function paintThings(context) {
	//the cable from the gap to the mains pole, where it is clipped on without asking anybody
	rect(context, 261, 74, 3, 82, '#4a3a2a');
	rect(context, 254, 78, 17, 2, '#4a3a2a');
	track(context, [[255, 78], [290, 84], [320, 82]], '#2c2c34', 1);
	track(context, [[270, 78], [296, 86], [320, 86]], '#2c2c34', 1);
	rect(context, 258, 112, 9, 12, '#8a8c8a');
	rect(context, 258, 112, 9, 1, '#b0b2b0');
	rect(context, 260, 116, 5, 1, '#c03028');
	track(context, [[174, 153], [196, 152], [226, 155], [250, 150], [259, 138], [261, 124]], '#1a1a1a', 1);
	rect(context, 259, 100, 1, 12, '#1a1a1a');
	rect(context, 258, 98, 3, 2, '#c03028');

	//the civil defence sign leans in the weeds
	polygon(context, [296, 154, 298, 154, 293, 128, 291, 128], '#5a4a3a');
	rect(context, 280, 124, 12, 9, '#d8b830');
	rect(context, 292, 125, 10, 9, '#d8b830');
	smallLettering(context, 'KR', 282, 126, '#20201c');
	smallLettering(context, 'YT', 292, 127, '#20201c');
	speckle(context, 276, 140, 30, 14, '#7c9c4c', 30, 12);

	//the bicycle and its trailer
	for (const [x, size] of [[72, 6], [92, 6], [54, 4]]) {
		ellipse(context, x, 156 - size, size, size, '#1c1c20');
		ellipse(context, x, 156 - size, size - 1, size - 1, '#7a7a72');
		rect(context, x, 156 - size, 1, 1, '#1c1c20');
	}

	track(context, [[72, 150], [79, 141], [89, 141], [92, 150], [82, 150], [79, 141]], '#a03028', 1);
	track(context, [[89, 141], [88, 137], [91, 136]], '#2c2c32', 1);
	rect(context, 76, 139, 5, 1, '#2c2018');
	rect(context, 46, 145, 16, 6, '#6c5438');
	rect(context, 46, 145, 16, 1, '#8c7450');
	rect(context, 62, 150, 10, 1, '#2c2c32');
	rect(context, 49, 141, 4, 4, '#3a3a40');
	rect(context, 55, 142, 5, 3, '#8a8c94');

	//the television with its screen kicked in, and the valves
	rect(context, 106, 142, 17, 14, '#6c5438');
	rect(context, 108, 144, 11, 9, '#20242c');
	track(context, [[110, 152], [113, 147], [112, 145], [116, 149], [118, 145]], '#8a98a8', 1);
	rect(context, 120, 145, 2, 2, '#c8c8c0');
	rect(context, 110, 139, 1, 3, '#3a3a40');
	rect(context, 114, 137, 1, 5, '#3a3a40');
	rect(context, 126, 149, 13, 7, '#8c7450');
	rect(context, 126, 149, 13, 1, '#a88c60');
	for (let x = 127; x < 138; x += 3) {
		rect(context, x, 146, 2, 3, '#c8d8d8');
		rect(context, x, 146, 1, 1, '#f8f8f8');
	}

	ellipse(context, 182, 155, 5, 2, '#8a8c94');
	ellipse(context, 182, 155, 2, 1, '#5c5e66');
}

//the concrete apron in front of the bunker: slabs with weeds in the joints, cracks and old tyre tracks
function paintApron(context, width, height) {
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#8e8c82', '#7c7a72', '#66645e']);
	speckle(context, 0, streetFloor, width, height - streetFloor, '#5c5a54', 500, 21);
	speckle(context, 0, streetFloor, width, height - streetFloor, '#9c9a8e', 300, 22);
	for (const from of [70, 108])
		polygon(context, [from + 60, streetFloor, from + 68, streetFloor, from - 30, height, from - 46, height], fade('#3a3a36', 0.22));

	for (const [y, tall] of [[165, 1], [178, 1], [194, 2]]) {
		rect(context, 0, y, width, tall, '#4c4a44');
		speckle(context, 0, y - 1, width, tall + 1, '#5a7a3a', 70, y);
		speckle(context, 0, y - 2, width, 2, '#6c8c44', 24, y + 1);
	}

	for (let i = -3; i < 8; i++)
		track(context, [[160 + i * 34, streetFloor], [160 + i * 62, height]], '#55534c', 1);

	track(context, [[204, 158], [212, 166], [208, 172], [222, 180], [240, 183], [250, 196]], '#3a3834', 1);
	track(context, [[212, 166], [226, 168]], '#3a3834', 1);
	track(context, [[36, 170], [50, 174], [58, 186], [54, 199]], '#3a3834', 1);
	dither(context, 0, streetFloor, width, 2, '#4a6a2a', '#7c7a72', 0.5);
	rect(context, 0, height - 9, width, 9, fade('#1a1a20', 0.2));
}

//the film flickers in the gap of the door, the grass sways, the dish turns, swallows hunt and a far tram sparks on its wire
function paintLife(context, time) {
	const random = seeded(31),
		frame = film[Math.floor(time / 240 + Math.sin(time / 900) * 2 + 40) % film.length],
		turned = time % 14000 < 5000,
		spark = time % sparkEvery;

	rect(context, 171, 105, 2, 50, fade(frame, 0.85));
	rect(context, 170, 105, 1, 50, fade(frame, 0.35));
	polygon(context, [171, 156, 174, 156, 190, 172, 176, 172], fade(frame, 0.16));
	rect(context, 172, 152, 2, 2, '#1a1a1a');

	//the satellite dish looks one way, then the other
	rect(context, 231, humpTop(232) - 10, 2, 12, '#3a3a40');
	ellipse(context, turned ? 229 : 234, humpTop(232) - 12, turned ? 3 : 5, 5, '#b0b2b0');
	ellipse(context, turned ? 230 : 235, humpTop(232) - 12, turned ? 2 : 4, 4, '#d0d2cc');
	rect(context, turned ? 232 : 229, humpTop(232) - 13, 3, 1, '#3a3a40');

	for (let i = 0; i < 70; i++) {
		const x = Math.floor(random() * 320),
			y = 126 + Math.floor(random() * 30),
			tall = 3 + Math.floor(random() * 4),
			lean = Math.round(Math.sin(time / 700 + x / 40) * 1.4),
			flower = random();

		rect(context, x, y - tall + 2, 1, tall - 2, '#6c8a3c');
		rect(context, x + lean, y - tall, 1, 2, '#a8a858');
		if (flower < 0.14)
			rect(context, x + lean, y - tall - 1, 2, 2, flower < 0.08 ? '#d03028' : '#9c6cb0');
	}

	for (const [speed, offset, height] of [[0.05, 0, 40], [0.062, 9000, 62], [-0.045, 4000, 24]]) {
		const along = (time + offset) % 16000 * Math.abs(speed),
			x = Math.round(speed > 0 ? along - 20 : 340 - along),
			y = Math.round(height + Math.sin(time / 500 + offset) * 8),
			wing = Math.floor(time / 130) % 2;

		rect(context, x, y, 2, 1, '#20202c');
		rect(context, x - 2, y - 1 + wing * 2, 2, 1, '#20202c');
		rect(context, x + 2, y - 1 + wing * 2, 2, 1, '#20202c');
	}

	if (spark < 240) {
		rect(context, 116 + Math.floor(time / sparkEvery) % 5 * 22, 118, 2, 2, spark < 120 ? '#ffffff' : '#a0c8ff');
		rect(context, 115 + Math.floor(time / sparkEvery) % 5 * 22, 119, 4, 1, fade('#a0c8ff', 0.6));
	}
}
