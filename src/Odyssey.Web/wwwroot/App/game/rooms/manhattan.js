import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { dusk, paintDuskCloud } from '../view.js';

const water = 150,
	sunX = 44,
	lit = '#f0d890',
	rim = '#b89888'; //the low sun behind the city catches the edges that face it

//the front row of the skyline: where each building stands, how high it is and how its top ends
const skyline = [],
	random = seeded(11);

for (let x = 0; x < 320;) {
	const width = 8 + Math.floor(random() * 10);
	skyline.push({ x, width, top: 86 + Math.floor(random() * 44), crown: Math.floor(random() * 4), dark: random() < 0.5 });
	x += width + 1;
}

//the cables of the bridge: how high they hang at each point across, from the far tower to the right edge
const cable = [];
for (let x = 183; x < 320; x++) {
	const part = (x - 183) / 84;
	cable[x] = x < 267 ? (1 - part) * (1 - part) * 98 + 2 * part * (1 - part) * 177 + part * part * 52 : 52 + (x - 267) * 0.34;
}

const deck = x => 144 - (x - 150) * 26 / 170;

//prologue: the skyline of Manhattan before 2001, seen from Brooklyn late in the afternoon, then on to Macrospore
export default {
	name: 'Manhattan',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'air',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			draw: paintAir
		}
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('New York, October 1994.');
			await g.wait(1200);
		});
		await g.goTo('headquarters');
	}
};

function paintBackground(context, width, height) {
	//the sky with the sun going down behind the city in a haze of light, and long clouds lit from below
	blend(context, 0, 0, width, water, dusk, 40);
	glow(context, sunX, 128, 120, 80, '#f8e0a8', 0.9);
	for (const [x, y, length] of [[18, 24, 70], [150, 14, 96], [226, 38, 60], [60, 52, 44]])
		paintDuskCloud(context, x, y, length, sunX);

	ellipse(context, sunX, 128, 14, 14, '#f8e4a8');
	ellipse(context, sunX, 128, 11, 11, '#fff8e0');

	//the hazy buildings uptown, with the Empire State Building and the Chrysler Building
	const far = seeded(5);
	for (let x = 0; x < width;) {
		const wide = 10 + Math.floor(far() * 12);
		rect(context, x, 98 + Math.floor(far() * 30), wide, water, '#929cb8');
		x += wide;
	}

	rect(context, 200, 100, 24, water - 100, '#808aa8');
	rect(context, 204, 88, 16, 12, '#808aa8');
	rect(context, 208, 74, 8, 14, '#808aa8');
	rect(context, 210, 68, 4, 6, '#808aa8');
	rect(context, 212, 56, 1, 12, '#808aa8');
	rect(context, 230, 94, 12, water - 94, '#808aa8');
	polygon(context, [230, 94, 236, 78, 242, 94], '#808aa8');
	rect(context, 236, 68, 1, 12, '#808aa8');

	//the front row, each building with its own top and its dark windows
	for (const building of skyline) {
		const color = building.dark ? '#3e4258' : '#4a4e64';
		rect(context, building.x, building.top, building.width, water - building.top, color);
		if (building.crown === 1)
			rect(context, building.x + 2, building.top - 5, building.width - 4, 5, color);
		else if (building.crown === 2)
			rect(context, building.x + Math.floor(building.width / 2), building.top - 9, 1, 9, color);
		else if (building.crown === 3) {
			rect(context, building.x + 2, building.top - 2, 1, 2, color);
			rect(context, building.x + 4, building.top - 2, 1, 2, color);
			rect(context, building.x + 1, building.top - 5, 5, 3, '#5a4a40');
		}

		for (let y = building.top + 4; y < water - 4; y += 5) {
			for (let x = building.x + 2; x < building.x + building.width - 2; x += 3)
				rect(context, x, y, 2, 2, '#6a7088');
		}

		rect(context, building.x, building.top, building.width, 1, fade(rim, 0.6));
		rect(context, building.x < sunX ? building.x + building.width - 1 : building.x, building.top, 1, 24, fade(rim, 0.6));
	}

	//the twin towers with their ribbed faces and the mast on the north one, and the lower blocks at their feet
	for (const [x, top, color, rib] of [[96, 32, '#6a7084', '#7a8094'], [118, 28, '#626878', '#727888']]) {
		rect(context, x, top, 16, water - top, color);
		for (let line = x + 1; line < x + 16; line += 2)
			rect(context, line, top + 3, 1, water - top - 3, rib);

		for (const band of [0, 40, 78])
			rect(context, x, top + band, 16, 2, '#4a5064');

		rect(context, x, top, 1, water - top, rim);
		rect(context, x + 11, top, 5, water - top, fade('#1a1e30', 0.35));
	}

	rect(context, 125, 10, 1, 18, '#4a5064');
	rect(context, 124, 22, 3, 6, '#4a5064');
	rect(context, 84, 126, 13, water - 126, '#565c74');
	polygon(context, [84, 126, 90, 118, 97, 126], '#565c74');
	rect(context, 135, 120, 14, water - 120, '#565c74');
	ellipse(context, 142, 120, 6, 4, '#565c74');
	rect(context, 110, 132, 10, water - 132, '#4e546c');
	rect(context, 0, water - 3, width, 3, '#2a2e3c');

	//the water, with the city and the towers standing in it
	blend(context, 0, water, width, height - water, ['#56607c', '#2a3656', '#121c34'], 24);
	glow(context, sunX, water + 4, 70, 44, '#f0c890', 0.7);
	for (const [x, deep] of [[96, 36], [118, 40]]) {
		for (let y = water + 1; y < water + deep; y += 2)
			rect(context, x + y * 7 % 5 - 2, y, 16 - y * 3 % 4, 1, '#4c5672');
	}

	paintBridge(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#1a2048', tone: 0.2, vignette: 0.35, colors: 192 });
}

//the Brooklyn Bridge, coming in from the right edge and running away to the city
function paintBridge(context) {
	//the far tower and the near one, each with two pointed arches over the roadway
	for (const [x, top, pillar, gap, foot] of [[176, 96, 3, 3, 152], [250, 50, 7, 7, 170]]) {
		const wide = pillar * 3 + gap * 2;
		for (let i = 0; i < 3; i++) {
			rect(context, x + i * (pillar + gap), top, pillar, foot - top, '#5a4a40');
			rect(context, x + i * (pillar + gap), top, 1, foot - top, '#8a6c58');
		}

		rect(context, x, top, wide, pillar * 2, '#5a4a40');
		rect(context, x - 1, top, wide + 2, Math.ceil(pillar / 3), '#6e5c4e');
		for (let i = 0; i < 2; i++) {
			const left = x + pillar + i * (pillar + gap),
				low = top + pillar * 2;

			polygon(context, [left, low, left + gap / 2, low, left, low + gap], '#5a4a40');
			polygon(context, [left + gap, low, left + gap / 2, low, left + gap, low + gap], '#5a4a40');
		}

		rect(context, x, Math.round(deck(x + wide / 2)), wide, foot - Math.round(deck(x + wide / 2)), '#5a4a40');
		rect(context, x - 1, foot - 3, wide + 2, 3, '#4a3c34');
	}

	//the hangers, the cables and the roadway
	for (let x = 192; x < 320; x += 4) {
		if (cable[x] < deck(x))
			rect(context, x, Math.round(cable[x]), 1, Math.round(deck(x) - cable[x]), '#3a3430');
	}

	for (let x = 183; x < 320; x++)
		rect(context, x, Math.round(cable[x]), 1, x > 250 ? 2 : 1, '#2a2622');

	polygon(context, [183, 98, 184, 98, 151, 142, 150, 142], '#2a2622');
	polygon(context, [150, 142, 320, 116, 320, 125, 150, 144], '#3a3230');
	polygon(context, [150, 142, 320, 116, 320, 118, 150, 143], '#6e5c4e');
}

//a plane crossing the sky, a helicopter by the towers, gulls over the water, boats, and the windows going on and off
function paintAir(context, time) {
	for (const building of skyline) {
		for (let y = building.top + 4; y < water - 4; y += 5) {
			for (let x = building.x + 2; x < building.x + building.width - 2; x += 3) {
				const window = (x * 7 + y * 13) % 23;
				if (window % 3 === 0 && (window + Math.floor(time / (2400 + window * 260))) % 4 === 0)
					rect(context, x, y, 2, 2, lit);
			}
		}
	}

	//the sun on the water, and the ripples
	for (let i = 0; i < 11; i++) {
		const wide = 3 + (i * 5 + Math.floor(time / 300)) % 9;
		rect(context, sunX - Math.floor(wide / 2) + (i + Math.floor(time / 400)) % 3 - 1, water + 2 + i * 4, wide, 1, '#f0c890');
	}

	for (let i = 0; i < 16; i++) {
		const x = ((i * 53 + Math.floor(time / 260) * (i % 2 ? 1 : -1)) % 320 + 320) % 320;
		rect(context, x, water + 4 + i * 11 % 44, 3 + i % 4, 1, '#5a6a8a');
	}

	//the ferry going one way, and a tug towing a barge the other
	const ferry = Math.floor(time / 120) % 420 - 60,
		tug = 360 - Math.floor(time / 170) % 460;

	rect(context, ferry - 8, 178, 8, 1, '#8a9ab8');
	rect(context, ferry, 174, 30, 4, '#e8e0d0');
	rect(context, ferry, 177, 30, 1, '#c8642a');
	rect(context, ferry + 4, 170, 22, 4, '#d0c8b8');
	for (let x = ferry + 6; x < ferry + 25; x += 4)
		rect(context, x, 171, 2, 2, '#3a4a6a');

	rect(context, ferry + 14, 166, 3, 4, '#3a3a40');
	rect(context, tug, 186, 10, 4, '#a03028');
	rect(context, tug + 5, 182, 4, 4, '#e8e0d0');
	rect(context, tug + 3, 180, 2, 6, '#2a2a30');
	rect(context, tug + 10, 188, 6, 1, '#2a2a30');
	rect(context, tug + 16, 187, 26, 3, '#3a3a40');
	rect(context, tug + 18, 184, 22, 3, '#6a5a4a');

	//the plane high above the city, passing behind the mast, and the helicopter by the towers
	const beside = [[0, 0, 125, 22], [126, 0, 194, 22], [125, 0, 1, 10]];
	clipped(context, beside, () => paintPlane(context, Math.floor(time / 50) % 440 - 60, 11, time));
	paintHelicopter(context, 156, 52 + Math.round(Math.sin(time / 700) * 2), time);

	//the gulls low over the water
	for (let i = 0; i < 6; i++) {
		const x = (30 + i * 13 + Math.floor(time / 110)) % 360 - 20,
			y = 132 + i * 5 % 13 + Math.round(Math.sin(time / 600 + i) * 2),
			wings = Math.floor(time / 220 + i) % 2;

		rect(context, x, y - wings, 2, 1, '#f0f0f0');
		rect(context, x + 2, y, 1, 1, '#f0f0f0');
		rect(context, x + 3, y - wings, 2, 1, '#f0f0f0');
	}
}

//an airliner seen from the side, flying to the right with its tail at x: the low sun warms its belly
function paintPlane(context, x, y, time) {
	for (let trail = 0; trail < 12; trail++)
		rect(context, x - 6 - trail * 6, y + 3 + trail % 2, 4, 1, fade('#f0e4dc', 0.8 - trail * 0.06));

	//the far wing and tailplane, the fin with the airline's colors, and the fuselage with its windows
	polygon(context, [x + 15, y - 1, x + 19, y - 1, x + 13, y - 4, x + 11, y - 4], '#8a90a8');
	polygon(context, [x + 1, y, x - 2, y - 8, x + 2, y - 8, x + 8, y - 1], '#3a5a9a');
	rect(context, x, y - 6, 3, 2, '#e8c040');
	polygon(context, [x - 1, y, x + 3, y - 2, x + 27, y - 2, x + 31, y - 1, x + 33, y + 1, x + 30, y + 3, x + 7, y + 3], '#dcdfe8');
	rect(context, x + 4, y - 2, 22, 1, '#f8f8fc');
	polygon(context, [x + 2, y + 1, x + 32, y + 1, x + 30, y + 3, x + 7, y + 3], '#e8c0a0');
	rect(context, x + 8, y + 3, 21, 1, '#b08878');
	rect(context, x + 4, y, 26, 1, '#3a5a9a');
	for (let pane = x + 7; pane < x + 27; pane += 2)
		rect(context, pane, y - 1, 1, 1, '#3a4664');

	rect(context, x + 29, y - 1, 2, 1, '#2a3450');
	rect(context, x - 3, y, 6, 1, '#b8bccc');

	//the near wing, swept back, with an engine under it
	polygon(context, [x + 13, y + 1, x + 20, y + 1, x + 11, y + 6, x + 8, y + 6], '#b4b8cc');
	polygon(context, [x + 13, y + 2, x + 18, y + 2, x + 11, y + 6, x + 8, y + 6], '#d8b8a0');
	rect(context, x + 13, y + 4, 5, 2, '#8a90a8');
	rect(context, x + 17, y + 4, 1, 2, '#30364a');
	if (Math.floor(time / 600) % 2)
		rect(context, x + 16, y + 3, 1, 1, '#f04030');
}

//a helicopter seen from the side with its nose to the left: the cabin with its glass, the boom, the tail rotor and the skids
function paintHelicopter(context, x, y, time) {
	const turn = Math.floor(time / 60) % 3,
		dark = '#30323c';

	//the boom and the fin, with the tail rotor a blur at its end
	polygon(context, [x + 4, y - 2, x + 18, y - 1, x + 18, y, x + 4, y + 2], dark);
	polygon(context, [x + 15, y - 1, x + 19, y - 6, x + 21, y - 6, x + 19, y], dark);
	rect(context, x + 8, y - 1, 9, 1, '#a03028');
	ellipse(context, x + 20, y - 4, 1, 4, fade('#c8ccd8', 0.35));
	rect(context, x + 20, y - 4 - (turn ? 3 : 0), 1, turn ? 7 : 1, '#5a5e6a');
	rect(context, x + 20 - (turn ? 0 : 2), y - 4, turn ? 1 : 5, 1, '#5a5e6a');

	//the cabin, the engine on its roof and the glass of the cockpit catching the sky
	ellipse(context, x, y, 7, 4, dark);
	rect(context, x - 3, y - 6, 9, 3, dark);
	rect(context, x + 5, y - 5, 2, 1, '#5a5e6a');
	ellipse(context, x - 3, y - 1, 3, 2, '#7a94b8');
	rect(context, x - 5, y - 2, 2, 1, '#d8e4f0');
	rect(context, x - 1, y - 3, 1, 4, dark);
	rect(context, x + 1, y - 2, 3, 2, '#4a6488');
	rect(context, x - 5, y + 2, 11, 1, '#a03028');
	rect(context, x - 6, y + 3, 10, 1, rim);

	//the skids, and the rotor: the blades go round too fast to see more than a haze and a blade here and there
	rect(context, x - 3, y + 4, 1, 2, dark);
	rect(context, x + 3, y + 4, 1, 2, dark);
	rect(context, x - 7, y + 6, 14, 1, dark);
	rect(context, x - 8, y + 5, 1, 1, dark);
	rect(context, x + 1, y - 8, 1, 2, dark);
	rect(context, x - 14, y - 9, 31, 1, fade('#2a2c34', 0.3));
	rect(context, x + 1 - [14, 9, 4][turn], y - 9, [14, 9, 4][turn] * 2 + 1, 1, fade('#2a2c34', 0.7));
	if (Math.floor(time / 500) % 2)
		rect(context, x, y + 4, 1, 1, '#f04030');
}
