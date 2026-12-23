import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { dusk, paintChimneySmoke, paintDuskCloud } from '../view.js';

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
	name: 'rooms.manhattan',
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
		//the shot takes its time, also when a click puts the caption away
		await g.cutscene(() => Promise.all([g.narrate('manhattan.newYorkOctober1994', 4500), g.wait(6900)])); //New York, October 1994.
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

	paintFerry(context, ferry, 178, time);
	paintTug(context, tug, 190, time);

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

//a ferry seen from the side, the same at both ends, going to the right with its stern at x and the water at y: the car deck in the orange
//hull, two decks of windows, a wheelhouse at each end and the funnel between them. The sun is behind it, so only its edges are bright
function paintFerry(context, x, y, time) {
	const cream = '#d0c4b4',
		shade = '#94897f',
		glass = '#34405c',
		sun = '#fce8c0';

	paintWake(context, x + 1, y, -1, 26, time);
	paintReflection(context, x + 3, y, 48, ['#a85a30', '#8c8078', '#8c8078'], time);
	paintChimneySmoke(context, time, x + 27, y - 24, '#8c8494', { alpha: 0.6, drift: [-16, -7] });

	//the hull, with the bow wave, the rubbing strake and the dark line at the water
	polygon(context, [x, y - 5, x + 54, y - 5, x + 51, y, x + 3, y], '#c05c28');
	rect(context, x, y - 5, 54, 1, '#f0a058');
	rect(context, x + 2, y - 3, 50, 1, '#8c4020');
	rect(context, x + 3, y - 1, 48, 1, '#4a2824');
	rect(context, x + 50, y - 1, 4, 1, '#c8d4e4');
	rect(context, x + 52, y - 2, 2, 1, '#c8d4e4');

	//the lower deck, open at both ends, where the cars drive on
	rect(context, x + 2, y - 10, 50, 5, cream);
	rect(context, x + 2, y - 9, 5, 4, '#2a2c3a');
	rect(context, x + 47, y - 9, 5, 4, '#2a2c3a');
	rect(context, x + 4, y - 7, 3, 2, '#7a3038');
	for (let pane = 0; pane < 12; pane++)
		rect(context, x + 9 + pane * 3, y - 8, 2, 2, pane % 5 === 1 ? lit : glass);

	//the upper deck under its roof, with the railings and a few passengers at both ends
	rect(context, x + 1, y - 11, 52, 1, shade);
	rect(context, x + 7, y - 15, 40, 4, cream);
	for (let pane = 0; pane < 12; pane++)
		rect(context, x + 9 + pane * 3, y - 14, 2, 2, pane % 4 === 2 ? lit : glass);

	rect(context, x + 1, y - 13, 6, 1, shade);
	rect(context, x + 47, y - 13, 6, 1, shade);
	for (const [passenger, coat] of [[2, '#3a4a70'], [5, '#7a3038'], [48, '#40382e'], [50, '#4a6450']]) {
		rect(context, x + passenger, y - 13, 1, 2, coat);
		rect(context, x + passenger, y - 14, 1, 1, '#d8a888');
	}

	rect(context, x + 5, y - 16, 44, 1, sun);

	//on the roof: the wheelhouses, the lifeboats, the funnel, and a mast with a flag
	for (const house of [9, 39]) {
		rect(context, x + house, y - 20, 6, 4, cream);
		rect(context, x + house, y - 19, 6, 2, '#6c82a4');
		rect(context, x + house + 2, y - 19, 1, 2, cream);
		rect(context, x + house - 1, y - 21, 8, 1, sun);
	}

	for (const boat of [17, 32]) {
		rect(context, x + boat, y - 18, 5, 1, '#e8dccc');
		rect(context, x + boat + 1, y - 17, 3, 1, '#c05c28');
	}

	rect(context, x + 24, y - 23, 5, 7, '#34323c');
	rect(context, x + 24, y - 21, 5, 2, '#c05c28');
	rect(context, x + 24, y - 23, 1, 7, rim);
	rect(context, x + 42, y - 26, 1, 5, '#34323c');
	rect(context, x + 39, y - 26 + Math.floor(time / 300) % 2, 3, 2, '#a83038');
}

//a tug going to the left with its bow at x and the water at y, and the barge full of gravel it tows
function paintTug(context, x, y, time) {
	const barge = x + 36,
		cream = '#d0c4b4',
		glass = '#34405c',
		dark = '#262832';

	paintWake(context, x + 25, y, 1, 9, time);
	paintWake(context, barge + 44, y, 1, 14, time);
	paintReflection(context, x + 3, y, 21, ['#7a3434', '#6a6468'], time);
	paintReflection(context, barge + 2, y, 41, ['#30323e', '#5a4c46'], time);
	paintChimneySmoke(context, time, x + 17, y - 17, '#8c8494', { alpha: 0.6, drift: [14, -8] });

	//the hull rising to the bow, with a fender on it, tires along the side and the bow wave
	polygon(context, [x, y - 8, x + 7, y - 6, x + 25, y - 6, x + 24, y, x + 3, y], '#98302c');
	polygon(context, [x, y - 8, x + 7, y - 6, x + 7, y - 5, x, y - 7], '#e89070');
	rect(context, x + 7, y - 6, 18, 1, '#e89070');
	rect(context, x + 3, y - 1, 21, 1, '#4a2028');
	rect(context, x, y - 7, 2, 3, dark);
	for (const tire of [7, 12, 17, 22])
		rect(context, x + tire, y - 4, 2, 2, dark);

	rect(context, x, y - 1, 4, 1, '#c8d4e4');
	rect(context, x + 1, y - 2, 2, 1, '#c8d4e4');

	//the deckhouse with its portholes, the wheelhouse on top of it, the mast with its light and the funnel
	rect(context, x + 7, y - 10, 13, 4, cream);
	for (const pane of [9, 12, 17])
		rect(context, x + pane, y - 9, 1, 1, glass);

	rect(context, x + 14, y - 9, 2, 3, '#6a4034');
	rect(context, x + 6, y - 11, 15, 1, '#fce8c0');
	rect(context, x + 7, y - 15, 7, 4, cream);
	rect(context, x + 7, y - 14, 3, 2, '#6c82a4');
	rect(context, x + 11, y - 14, 2, 2, lit);
	rect(context, x + 6, y - 16, 9, 1, '#fce8c0');
	rect(context, x + 10, y - 21, 1, 5, dark);
	rect(context, x + 9, y - 19, 3, 1, dark);
	rect(context, x + 10, y - 22, 1, 1, '#fff4d0');
	rect(context, x + 16, y - 16, 4, 5, dark);
	rect(context, x + 16, y - 14, 4, 1, '#c8483c');
	rect(context, x + 16, y - 16, 1, 5, rim);

	//the towline, hanging down between the two
	rect(context, x + 23, y - 8, 1, 2, dark);
	for (let step = 0; step < 12; step++)
		rect(context, x + 24 + step, y - 7 + Math.round(Math.sin(step / 11 * Math.PI) * 3), 1, 1, '#9a8a78');

	//the barge: three heaps of gravel with the light along their tops, behind the plates of the side with their rust
	for (const [left, wide, tall] of [[3, 16, 5], [15, 15, 7], [27, 15, 5]]) {
		const top = barge + left + Math.floor(wide / 2);
		polygon(context, [barge + left, y - 5, top, y - 5 - tall, barge + left + wide, y - 5], '#6e5c4c');
		polygon(context, [top, y - 5 - tall, barge + left + wide, y - 5, top + 2, y - 5], '#4e4440');
		rect(context, top - 1, y - 5 - tall, 2, 1, '#d8b080');
		rect(context, top - 3, y - 3 - tall, 2, 1, '#a88868');
	}

	polygon(context, [barge, y - 6, barge + 44, y - 6, barge + 43, y, barge + 2, y], '#3c3e4a');
	rect(context, barge, y - 6, 44, 1, '#8c8078');
	rect(context, barge + 2, y - 1, 41, 1, '#22242e');
	for (let plate = 6; plate < 38; plate += 7) {
		rect(context, barge + plate, y - 5, 1, 4, '#2a2c36');
		rect(context, barge + plate + 3, y - 4, 1, 1 + plate % 3, '#7a4a34');
	}

	for (const post of [1, 41])
		rect(context, barge + post, y - 8, 2, 2, dark);
}

//the foam a ship leaves behind it on the water, away from x in the direction dir, thinner the older it is
function paintWake(context, x, y, dir, length, time) {
	for (let i = 0; i * 4 < length; i++) {
		const wide = 3 + (i + Math.floor(time / 250)) % 3,
			left = dir > 0 ? x + i * 4 : x - i * 4 - wide;

		rect(context, left, y - 1 + i % 3, wide, 1, fade('#b8c8dc', 0.75 - i * 4 / length * 0.6));
	}
}

//a ship's colors broken up on the waves under it, one color a line from the water at y down
function paintReflection(context, x, y, wide, colors, time) {
	colors.forEach((color, line) => {
		for (let part = 0; part < wide; part += 8) {
			const shift = (part * 3 + line * 5 + Math.floor(time / 350)) % 4;
			rect(context, x + part + shift, y + line * 2, Math.min(5, wide - part - shift), 1, fade(color, 0.6 - line * 0.15));
		}
	});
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
