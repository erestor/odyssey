import { ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import {
	castShadow, groundFloor, groundRoom, jungleExit, paintForest, paintHaze, paintHazySky, paintPalm, paintPalms, paintTrodden, paintTufts
} from '../brazil.js';
import { lettering, oval, paintOn, paintShaded, paintShadows, plane, shadeOn, smallLettering } from '../view.js';
import { paintMountains, paintSmoke } from './village.js';

//the shed is seen at three quarters: its near corner, a wall to either side
const front = plane(248, groundFloor, 80, 196, 148, 62),
	side = plane(248, groundFloor, 80, 316, 150, 64),
	far = 98,
	ink = '#24201c',
	wood = '#94703c',
	white = '#ece8d8',
	shadow = '#1c3040'; //the cool blue-green of the shade under the low sun

//the research station: a botanist who talks only about the rare wood, a weapons engineer bored in botany and an absent-minded professor
//who decides everything after long deliberation, and wrongly. The rare wood buys the bullet launcher.
export default {
	name: 'rooms.station',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'catapult',
			baseline: 200,
			draw: paintCatapult
		},
		jungleExit('map', 'station.jungle', 'left'),
		{
			id: 'instruments',
			name: 'station.instruments',
			x: 32,
			y: 106,
			width: 76,
			height: 50,
			look: g => g.say('station.microscopesScalesBarometerAndVery'), //Microscopes, scales, a barometer and a very large magnifying glass. All of it for wood.
			interact: g => g.say('station.botanistWouldHaveMyHands') //The botanist would have my hands. Possibly as a sample.
		},
		{
			id: 'shed',
			name: 'station.shed',
			polygon: [198, 10, 306, 10, 306, 50, 319, 86, 316, 150, 248, 156, 196, 148, 190, 86, 206, 60],
			look: g => g.say('station.shedTheyLiveInResearch') //The shed they live in. The research station is mostly the sign.
		}
	]
};

//the ordinary wood is the wrong wood, after long deliberation; Marinel promises whatever they ask for, if they build him a weapon
export async function showOrdinaryWood(g) {
	await g.say('professor', 'station.woodLetUsDeliberate'); //Wood! Let us deliberate.
	g.pose('ponders', 'professor');
	await g.narrate('station.professorDeliberatesAtLength', 3500); //The professor deliberates. At length.
	g.pose(null, 'professor');
	await g.say('professor', 'station.itIsWrongWood'); //It is the wrong wood.
	g.take('ordinaryWood');
	await promiseWeapon(g);
}

async function promiseWeapon(g) {
	if (g.flag('weaponDeal'))
		return;

	await g.say('station.illBringYouRightOne'); //I'll bring you the right one. Whatever you ask for. If you build me a weapon.
	await g.say('engineer', 'station.weaponFinallySomebodyNeedsMe'); //A weapon? Finally, somebody needs me!
	await g.say('professor', 'station.afterDueDeliberationAgreed'); //After due deliberation... agreed.
	g.setFlag('weaponDeal');
}

export async function giveRareWood(g) {
	await promiseWeapon(g);
	g.take('rareWood');
	await g.say('botanist', 'station.rareWoodLookAtGrain'); //The rare wood! Look at the grain! Look at the rings!
	await g.say('engineer', 'station.andHereIsYourWeapon'); //And here is your weapon. A bullet launcher. It throws the bullets rather than firing them. Much safer for a botanical station.
	await g.say('engineer', 'station.thereIsKnifeBuilt'); //There is a knife built in, like a bayonet. In case of a very stubborn plant.
	g.give('launcher');
}

//a hot afternoon with the sun low on the left behind the palm: golden haze over the hills, the shed's front in the sun and its long
//side in the shade, and long shadows falling to the right
function paintBackground(context, width, height) {
	const random = seeded(71);
	paintHazySky(context, width, far);
	paintMountains(context);
	paintHaze(context, width, 30, far);
	paintPalms(context, far);
	paintForest(context, width, far, 88);
	glow(context, 0, far - 22, 130, 30, '#ffe0a0', 0.4, 14);
	paintTrodden(context, width, height, far, random, [[96, 184, 18, 2]]);
	paintTufts(context, random, width, 80, () => far + 1 + random() * 14, { every: 4 });
	paintCastShadows(context, width, height);
	paintPalm(context, 10, 132, 108, 6, '#6c5840', '#2c6c34', '#4c9440');
	track(context, [[8, 131], [10, 78], [14, 26]], fade('#ffd890', 0.5), 1);

	paintTarget(context);
	paintShed(context, random);
	paintRoof(context);
	paintSign(context);
	paintAwning(context);
	paintInstruments(context);
	paintBotany(context);
	paintWorkbench(context);
	paintStudy(context);
	glow(context, 0, 110, 150, 110, '#ffd890', 0.3, 14);
	finish(context, width, height, { light: '#f8d8a0', shade: shadow, tone: 0.2, vignette: 0.3, colors: 192 });
}

//all the shadows of the low sun, on one layer
function paintCastShadows(context, width, height) {
	const shapes = [
		castShadow(8, 12, 132, 2, 100), oval(110, 143, 22, 3),
		castShadow(137, 149, 121, 3, 72), oval(214, 130, 18, 3),
		castShadow(31, 34, 157, 2, 61), castShadow(108, 111, 157, 2, 61), [74, 154, 168, 154, 171, 162, 78, 162],
		castShadow(34, 107, 156, 14, 24),
		castShadow(110, 134, 155, 6, 24), castShadow(134, 152, 157, 3, 18),
		castShadow(154, 193, 156, 8, 46),
		[248, 156, 320, 150, 320, 165, 304, 163],
		castShadow(256, 286, 158, 6, 34), castShadow(244, 255, 158, 4, 16), castShadow(301, 320, 158, 4, 50)
	];

	paintShadows(context, width, height, shapes, shadow, 0.4);
}

//the tree with the target on it, which has been missed by everything
function paintTarget(context) {
	polygon(context, [134, 121, 138, 108, 138, 50, 148, 50, 148, 108, 154, 121], '#4c3c28');
	polygon(context, [137, 119, 140, 108, 140, 50, 144, 50, 144, 108, 145, 119], '#80684c');
	for (const [y, side] of [[62, 0], [70, 3], [112, 1], [116, 4]])
		rect(context, 140 + side, y, 3, 1, '#4c3c28');
	polygon(context, [134, 121, 138, 108, 138, 50, 139, 50, 139, 108, 136, 121], fade('#ffd890', 0.6));
	polygon(context, [146, 50, 148, 50, 148, 108, 154, 121, 149, 121, 146, 108], fade(shadow, 0.35));
	for (const [x, y, wide, color] of [[143, 50, 25, '#183c28'], [132, 44, 14, '#1c4c30'], [154, 42, 15, '#1c4c30'],
		[142, 38, 18, '#2c6c38'], [136, 35, 10, '#4c9444']])
		ellipse(context, x, y, wide, Math.round(wide * 0.45), color);
	for (let leaf = 0; leaf < 46; leaf++)
		rect(context, 121 + leaf * 29 % 46, 33 + leaf * 17 % 26, 3, 1, leaf % 3 ? '#3c7c3c' : '#64a84c');

	for (const [size, color] of [[10, ink], [9, '#c83c28'], [7, white], [5, '#c83c28'], [2, white]])
		ellipse(context, 143, 77, size, size, color);
	for (const [x, y] of [[134, 64], [151, 103], [152, 65], [136, 93]]) {
		ellipse(context, x, y, 3, 3, ink);
		rect(context, x - 1, y - 2, 2, 1, '#a08860');
	}

	for (const [x, y] of [[130, 120], [157, 119], [163, 122]]) {
		ellipse(context, x, y, 3, 3, ink);
		ellipse(context, x, y - 1, 2, 2, '#7c5430');
	}
}

//whitewashed boards on stilts, with the paint coming off: the front in the low sun, the long side in its own shade
function paintShed(context, random) {
	paintOn(context, front, 0, 1, 0, 0.13, '#2c241c');
	paintOn(context, side, 0, 1, 0, 0.13, '#1c1c20');
	for (const [surface, light] of [[front, true], [side, false]]) {
		for (const along of [0, 0.32, 0.64, 0.95])
			paintOn(context, surface, along, along + 0.05, 0, 0.13, light ? '#b48a50' : '#5c4c3c');
		if (light)
			shadeOn(context, surface, 0, 1, 0.12, 1, ['#fff4dc', '#fbe8c0', '#f0d8a8'], 12);
		else
			shadeOn(context, surface, 0, 1, 0.12, 1, ['#b8bab4', '#a0a6a8', '#8a92a0'], 12, true);
		for (let up = 0.12; up < 1; up += 0.075) {
			const seam = fade(light ? '#8c6c4c' : '#2c3444', 0.35);
			track(context, [surface(0, up), surface(1, up)], seam, 1);
			for (let joint = 0; joint < 2; joint++) {
				const [x, y] = surface(random(), up + 0.03);
				rect(context, Math.round(x), Math.round(y) - 1, 1, 3, seam);
			}
		}

		for (let flake = 0; flake < 26; flake++) {
			const [x, y] = surface(random() * 0.94, 0.14 + random() ** 2 * 0.7);
			rect(context, Math.round(x), Math.round(y), Math.round(2 + random() * 4), Math.round(1 + random() * 2), light ? '#b8945c' : '#6c5c4c');
		}

		//the shade under the eaves, and the corner post, which catches the sun on the front
		paintOn(context, surface, 0, 1, 0.86, 1, fade(shadow, light ? 0.3 : 0.2));
		paintOn(context, surface, 0, 0.035, 0.12, 1, light ? '#fffcf0' : '#9ca098');
	}

	//the screen door, not quite closed, and the steps to it
	paintOn(context, front, 0.26, 0.7, 0.12, 0.76, '#5c6c44');
	paintOn(context, front, 0.31, 0.65, 0.12, 0.72, '#14120e');
	const door = [[214, 148], [225, 154], [225, 101], [214, 101]];
	polygon(context, door.flat(), '#7c9c5c');
	rect(context, 214, 101, 1, 47, '#b4d08c');
	for (const [low, high] of [[105, 123], [128, 147]]) {
		polygon(context, [216, low, 223, low, 223, high + 2, 216, high], '#2c3830');
		for (let y = low + 1; y < high; y += 2)
			rect(context, 216 + y % 4 / 2, y, 7, 1, '#788c7c80');
	}

	rect(context, 222, 126, 2, 2, '#f8d050');
	for (const [x, y, wide] of [[210, 149, 24], [207, 154, 28]]) {
		rect(context, x, y, wide, 3, '#d0a460');
		rect(context, x, y, wide, 1, '#f0cc84');
		rect(context, x, y + 3, wide, 2, '#4c3820');
	}

	//the window in the shade, with a plant that looks out
	paintOn(context, side, 0.26, 0.64, 0.46, 0.8, '#3c4838');
	paintOn(context, side, 0.3, 0.6, 0.5, 0.76, '#3c6880');
	paintOn(context, side, 0.3, 0.42, 0.62, 0.76, '#88acb8');
	paintOn(context, side, 0.3, 0.6, 0.5, 0.56, fade('#f0d8a0', 0.3));
	paintOn(context, side, 0.44, 0.46, 0.5, 0.76, '#3c4838');
	paintOn(context, side, 0.22, 0.68, 0.43, 0.47, '#8c7048');
	for (const [x, y] of [[275, 106], [278, 103], [282, 105], [284, 109]])
		track(context, [[280, 117], [x, y], [x + (x < 280 ? -3 : 3), y + 3]], '#4c9040', 2);
}

//patched tin with rust at its lower edge, and what stands on it
function paintRoof(context) {
	const ridge = [[218, 64], [292, 64]],
		sheet = (from, to, part) => [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part];

	//the slope on the left faces the sun, the one on the right is in shade
	for (const [low, lowEnd, high, highEnd, colors, edge] of [
		[[190, 88], [248, 79], ridge[0], [244, 64], ['#e8dcc0', '#c4bca8', '#a8a49c'], '#fff4d8'],
		[[248, 79], [319, 88], [244, 64], ridge[1], ['#7c8894', '#68727e', '#565e6e'], '#9ca8b0']]) {
		paintShaded(context, [...low, ...lowEnd, ...highEnd, ...high], colors, 10);
		for (let part = 0; part < 1; part += 0.055) {
			const bottom = sheet(low, lowEnd, part);
			track(context, [bottom, sheet(high, highEnd, part)], fade('#2c3040', 0.3), 1);
			track(context, [bottom, sheet(bottom, sheet(high, highEnd, part), 0.2 + part * 7 % 0.4)], fade('#a05c34', 0.8), 1);
		}

		track(context, [low, lowEnd], ink, 2);
		track(context, [high, highEnd], edge, 1);
	}

	for (const [patch, color] of [[[262, 69, 274, 70, 275, 77, 263, 76], '#a06440'], [[290, 72, 299, 74, 302, 81, 292, 80], '#4c7c78'],
		[[212, 73, 222, 71, 221, 78, 209, 80], '#c06c34']]) {
		polygon(context, patch, color);
		for (let corner = 0; corner < 8; corner += 2)
			rect(context, patch[corner], patch[corner + 1], 1, 1, ink);
	}

	//the water tank, and the tree that was a seed when somebody last cleaned the gutter
	rect(context, 212, 62, 2, 8, ink);
	rect(context, 224, 62, 2, 6, ink);
	rect(context, 209, 49, 19, 15, ink);
	paintShaded(context, [210, 50, 227, 50, 227, 63, 210, 63], ['#a8d0e0', '#5c8cac', '#3c6488', '#2c4c6c'], 10, true);
	rect(context, 210, 50, 1, 13, '#e0f0f0');
	for (const y of [53, 59])
		rect(context, 210, y, 17, 1, fade('#1c3450', 0.6));
	track(context, [[227, 61], [233, 66], [233, 76]], ink, 1);

	track(context, [[246, 70], [247, 62], [246, 56]], '#5c4428', 2);
	for (const [x, y, size, color] of [[246, 55, 8, '#1c4c30'], [242, 57, 5, '#2c6c38'], [250, 56, 5, '#2c6c38'], [245, 53, 5, '#4c9444']])
		ellipse(context, x, y, size, Math.round(size * 0.7), color);
}

//by far the most expensive part of the station
function paintSign(context) {
	for (const x of [205, 298]) {
		rect(context, x, 44, 3, 26, ink);
		rect(context, x, 44, 1, 25, wood);
	}

	track(context, [[206, 66], [222, 48]], ink, 1);
	track(context, [[299, 66], [284, 48]], ink, 1);
	rect(context, 198, 10, 108, 39, ink);
	paintShaded(context, [199, 11, 305, 11, 305, 48, 199, 48], ['#f8d468', '#d8a838', '#a87c2c'], 10, true);
	rect(context, 199, 11, 106, 1, '#fce890');
	rect(context, 199, 11, 1, 37, '#fce890');
	paintShaded(context, [201, 13, 303, 13, 303, 46, 201, 46], ['#2c7c5c', '#1c5c48', '#144434'], 12, true);
	rect(context, 201, 13, 102, 1, '#145040');
	rect(context, 201, 45, 102, 1, fade('#f8d890', 0.3));
	for (const [line, y] of [['POSTO DE', 15], ['PESQUISA', 31]]) {
		lettering(context, line, 206, y + 1, '#0c2c20', 0, 2);
		lettering(context, line, 205, y, '#f4ecd0', 0, 2);
	}

	for (const x of [200, 303]) {
		for (const y of [12, 46])
			rect(context, x, y, 1, 1, ink);
	}
}

//the cloth glows in the sun from above, and its valance hangs in its own shade
function paintAwning(context) {
	for (const x of [31, 108]) {
		rect(context, x, 96, 3, 61, ink);
		rect(context, x, 96, 2, 60, wood);
		rect(context, x, 96, 1, 60, '#d0a868');
	}

	for (let stripe = 0; stripe < 11; stripe++) {
		const colors = stripe % 2 ? ['#fff4d8', '#ece0c0'] : ['#80b468', '#5c8c58'],
			x = 24 + stripe * 8.5;

		paintShaded(context, [x + (70 - x) * 0.12, 86, x + 8.5 + (70 - x) * 0.12, 86, x + 8.5, 99, x, 99], colors, 6);
		rect(context, Math.round(x), 99, 9, 4, stripe % 2 ? '#c4b898' : '#44704c');
		rect(context, Math.round(x) + 2, 103, 5, 2, stripe % 2 ? '#c4b898' : '#44704c');
	}

	rect(context, 24, 102, 94, 1, fade(shadow, 0.25));
	for (let y = 105; y < 117; y++)
		rect(context, 33, y, 75, 1, fade(shadow, (117 - y) / 12 * 0.25));
	track(context, [[31, 86], [111, 86]], '#fff8e0', 1);
	track(context, [[25, 101], [12, 130]], '#d8d0b4', 1);
}

//all of it for wood
function paintInstruments(context) {
	paintShaded(context, [38, 132, 104, 132, 107, 138, 34, 138], ['#d8a860', '#b48450', '#94683c'], 8, true);
	track(context, [[38, 132], [104, 132]], '#f0c884', 1);
	rect(context, 34, 138, 73, 3, '#5c4020');
	for (const x of [37, 100]) {
		rect(context, x, 141, 4, 15, '#5c4020');
		rect(context, x, 141, 2, 15, '#80602c');
	}

	track(context, [[41, 154], [100, 143]], '#5c4020', 2);
	rect(context, 54, 146, 33, 10, '#4c3820');
	rect(context, 55, 147, 31, 8, '#8c6838');
	smallLettering(context, 'MADEIRA', 57, 148, '#2c1c0c');

	//the microscopes
	for (const [x, size] of [[42, 1], [89, 0.8]]) {
		const at = (dx, dy) => [x + dx * size, 135 + dy * size];
		rect(context, x - 1, 133, Math.round(13 * size), 3, ink);
		track(context, [at(9, -2), at(11, -9), at(7, -15)], ink, 3);
		track(context, [at(3, -8), at(8, -22)], ink, 5);
		track(context, [at(3, -9), at(7, -20)], '#7c8894', 2);
		track(context, [at(7, -21), at(9, -25)], '#d8a838', 3);
		rect(context, x + 1, Math.round(135 - 6 * size), Math.round(8 * size), 2, '#c49858');
	}

	//the scales, with a twig on one side and all the weights on the other
	rect(context, 61, 134, 11, 2, '#94702c');
	rect(context, 66, 116, 1, 18, '#d8a838');
	track(context, [[57, 119], [66, 116], [76, 113]], '#d8a838', 1);
	for (const [x, y] of [[57, 119], [76, 113]]) {
		track(context, [[x - 4, y + 8], [x, y], [x + 4, y + 8]], '#94702c', 1);
		ellipse(context, x, y + 9, 5, 2, '#d8a838');
	}

	rect(context, 54, 124, 3, 3, ink);
	rect(context, 58, 125, 2, 2, ink);
	track(context, [[73, 120], [79, 119]], '#7c4c28', 1);

	//the very large magnifying glass
	track(context, [[85, 135], [84, 127]], ink, 3);
	ellipse(context, 83, 116, 11, 11, ink);
	ellipse(context, 83, 116, 10, 10, '#d8a838');
	ellipse(context, 83, 116, 8, 8, '#b8dce0');
	polygon(context, [78, 120, 84, 109, 87, 110, 81, 122], '#e8f8f8');
	glow(context, 80, 112, 10, 10, '#fff4d0', 0.6, 12);

	//the barometer on its post, which points to rain
	ellipse(context, 32, 116, 6, 7, ink);
	ellipse(context, 32, 116, 5, 6, '#a0683c');
	ellipse(context, 32, 116, 4, 4, white);
	track(context, [[32, 116], [30, 118]], '#c83c28', 1);
	rect(context, 31, 122, 3, 12, ink);
	rect(context, 32, 123, 1, 10, '#d04c40');
}

//leaves on a line, logs with their labels, slices that show their rings, and seedlings in tins
function paintBotany(context) {
	const line = x => 106 + Math.round(Math.sin((x - 110) / 29 * Math.PI) * 4);
	track(context, [[110, 106], [117, line(117)], [125, line(125)], [132, line(132)], [139, 106]], '#f0ecd8', 1);
	for (const [x, color] of [[112, '#4c7c34'], [120, '#a05c2c'], [128, '#6c8c3c']]) {
		const y = line(x + 3);
		rect(context, x, y, 7, 10, '#c8c0a4');
		rect(context, x, y, 6, 9, '#f4ecd0');
		rect(context, x + 3, y - 1, 1, 2, '#c83c28');
		ellipse(context, x + 3, y + 4, 2, 3, color);
		rect(context, x + 3, y + 5, 1, 3, '#5c4428');
	}

	for (const [x, y, color] of [[114, 150, '#6c4828'], [114, 142, '#8c4c30'], [117, 134, '#80643c']]) {
		rect(context, x, y - 3, 20, 8, ink);
		rect(context, x, y - 3, 20, 6, color);
		rect(context, x, y - 3, 20, 1, '#b08c5c');
		ellipse(context, x, y, 4, 4, ink);
		ellipse(context, x, y, 3, 3, '#d8b478');
		rect(context, x - 1, y - 1, 2, 2, '#94683c');
		rect(context, x + 9, y - 2, 6, 5, '#f4ecd0');
		rect(context, x + 10, y - 1, 4, 1, ink);
		rect(context, x + 10, y + 1, 3, 1, ink);
	}

	for (const [x, y, size] of [[143, 148, 9], [132, 153, 6]]) {
		ellipse(context, x, y, size, size, '#4c3018');
		for (const [inner, color] of [[1, '#d8b478'], [3, '#a87c48'], [4, '#e0c08c'], [6, '#a87c48'], [7, '#e0c08c']]) {
			if (size > inner)
				ellipse(context, x, y, size - inner, size - inner, color);
		}
	}

	for (const [x, color] of [[106, '#c83c28'], [114, '#4878a0'], [122, '#d8a838']]) {
		rect(context, x, 156, 6, 6, ink);
		rect(context, x + 1, 156, 4, 5, color);
		track(context, [[x + 3, 156], [x + 3, 152]], '#4c7c34', 1);
		rect(context, x + 1, 152, 2, 1, '#74b050');
		rect(context, x + 4, 151, 2, 1, '#74b050');
	}
}

//a bench with the tools of a man who has had a lot of time, and his drawings above it
function paintWorkbench(context) {
	rect(context, 157, 110, 2, 45, '#5c4020');
	rect(context, 188, 110, 2, 45, '#5c4020');
	rect(context, 156, 110, 35, 25, ink);
	rect(context, 157, 111, 33, 23, '#a87c48');
	for (const [x, y, wide, tall] of [[158, 112, 17, 14], [176, 113, 13, 18], [160, 127, 14, 7]]) {
		rect(context, x, y, wide, tall, '#1c4c88');
		rect(context, x, y, wide, 1, '#4878b0');
		rect(context, x, y, 1, 1, '#f0e4c8');
		rect(context, x + wide - 1, y, 1, 1, '#f0e4c8');
	}

	//a gun as long as a bus, a slingshot for two, and a bow that shoots itself
	const chalk = '#c8dcf0';
	rect(context, 160, 117, 11, 2, chalk);
	rect(context, 171, 116, 2, 4, chalk);
	track(context, [[162, 119], [161, 123]], chalk, 1);
	rect(context, 165, 121, 6, 1, '#80a4d0');
	track(context, [[182, 128], [182, 122], [179, 117]], chalk, 1);
	track(context, [[182, 122], [186, 117]], chalk, 1);
	track(context, [[179, 117], [182, 119], [186, 117]], '#e87058', 1);
	track(context, [[163, 128], [166, 130], [163, 132]], chalk, 1);
	rect(context, 163, 130, 8, 1, chalk);

	polygon(context, [156, 138, 191, 138, 193, 142, 154, 142], '#b88c54');
	rect(context, 154, 142, 39, 3, '#5c4020');
	for (const x of [156, 188]) {
		rect(context, x, 145, 4, 11, '#5c4020');
		rect(context, x, 145, 2, 11, '#80602c');
	}

	rect(context, 158, 133, 9, 6, ink);
	rect(context, 159, 134, 3, 4, '#7c8894');
	rect(context, 164, 134, 2, 4, '#7c8894');
	rect(context, 161, 136, 6, 1, '#b4bcc0');
	track(context, [[172, 139], [180, 137]], '#a05c34', 2);
	rect(context, 180, 135, 3, 5, '#5c6870');
	ellipse(context, 187, 137, 3, 3, '#4c3018');
	rect(context, 186, 135, 1, 1, '#a08860');
	rect(context, 163, 149, 20, 7, '#4c3820');
	rect(context, 164, 150, 18, 5, '#7c8460');
	for (const x of [167, 172, 177])
		ellipse(context, x, 149, 3, 2, '#5c3c20');
}

//the armchair he deliberates in, the tea that did not outlive a decision, and the decisions
function paintStudy(context) {
	polygon(context, [260, 128, 264, 124, 278, 124, 282, 128, 282, 156, 260, 156], ink);
	polygon(context, [261, 129, 265, 125, 277, 125, 281, 129, 281, 154, 261, 154], '#8c3430');
	polygon(context, [262, 129, 265, 126, 272, 126, 270, 141, 262, 141], '#b04c40');
	for (const [x, y] of [[266, 131], [272, 131], [277, 131], [269, 136], [275, 136]])
		rect(context, x, y, 1, 1, '#5c1c1c');
	rect(context, 262, 143, 18, 5, '#c45c48');
	for (const x of [256, 280]) {
		rect(context, x, 138, 6, 19, ink);
		rect(context, x + 1, 139, 4, 15, '#a04038');
		rect(context, x + 1, 139, 4, 2, '#c45c48');
	}

	rect(context, 258, 157, 3, 3, ink);
	rect(context, 281, 157, 3, 3, ink);
	polygon(context, [273, 148, 278, 148, 276, 152], '#e0d4b0');

	rect(context, 244, 148, 11, 10, '#4c3820');
	rect(context, 245, 149, 9, 8, '#b08850');
	rect(context, 245, 152, 9, 1, '#7c5c30');
	ellipse(context, 249, 147, 5, 1, '#c8c4b4');
	rect(context, 247, 142, 5, 5, '#3c6c94');
	rect(context, 252, 143, 1, 3, '#3c6c94');
	rect(context, 247, 142, 5, 1, '#80502c');
	rect(context, 248, 144, 1, 2, '#8cb4d0');

	track(context, [[305, 158], [309, 106]], '#5c4020', 2);
	track(context, [[318, 158], [314, 106]], '#5c4020', 2);
	rect(context, 301, 110, 19, 38, wood);
	rect(context, 302, 111, 18, 36, '#24382c');
	for (const [index, word] of ['SIM', 'NAO', 'SIM', 'NAO'].entries()) {
		const y = 114 + index * 8;
		smallLettering(context, word, 305, y, '#d8e0d4');
		if (index < 3)
			track(context, [[303, y + 5], [318, y]], '#e87060', 1);
		else
			rect(context, 305, y + 6, 11, 1, '#f0f4ec');
	}

	rect(context, 301, 148, 19, 2, '#b08850');
	rect(context, 305, 147, 3, 1, '#f4f4ec');
}

//for coconuts; it has never thrown anything where it should
function paintCatapult(context) {
	polygon(context, [198, 196, 248, 196, 268, 200, 206, 200], fade(shadow, 0.4));
	for (const [from, to] of [[[200, 194], [246, 194]], [[208, 193], [218, 180]], [[229, 193], [219, 180]]]) {
		track(context, [from, to], ink, 4);
		track(context, [from, to], wood, 2);
	}

	track(context, [[238, 194], [211, 176]], ink, 4);
	track(context, [[238, 194], [211, 176]], '#c8a064', 2);
	track(context, [[232, 190], [243, 193]], '#e8e0c8', 1);
	ellipse(context, 209, 175, 6, 3, ink);
	ellipse(context, 209, 172, 4, 4, '#4c3018');
	ellipse(context, 208, 171, 2, 2, '#80582c');
	for (const x of [204, 241]) {
		ellipse(context, x, 195, 5, 5, ink);
		ellipse(context, x, 195, 4, 4, '#a87c48');
		rect(context, x - 1, 194, 2, 2, ink);
	}

	for (const [x, y] of [[250, 196], [256, 197], [253, 192]]) {
		ellipse(context, x, y, 4, 3, ink);
		ellipse(context, x, y - 1, 3, 2, '#6c4828');
	}
}

function paintLife(context, time) {
	paintSmoke(context, time, 45, 20, 18, '#e4e4e0');
	paintRoofLife(context, time);
	paintHammock(context, time);
	paintToucan(context, time);

	//the flask that boils something made of wood
	rect(context, 97, 124, 3, 5, '#d0e8e8');
	ellipse(context, 98, 131, 4, 4, '#d0e8e8');
	ellipse(context, 98, 132, 3, 2, '#84b040');
	rect(context, 97 + Math.floor(time / 300) % 3, 131 - Math.floor(time / 200) % 2, 1, 1, '#e8f8c0');
	paintSmoke(context, time * 2, 98, 122, 16, '#f0f4ec');

	//a butterfly the size of a hand
	const x = Math.round(168 + Math.sin(time / 2300) * 62 + Math.sin(time / 700) * 7),
		y = Math.round(128 + Math.sin(time / 1100) * 14 + Math.sin(time / 300) * 3),
		open = Math.floor(time / 130) % 2 ? 4 : 2;

	for (const wing of [-open, 1]) {
		rect(context, x + wing, y - 3, open, 4, '#2878d0');
		rect(context, x + wing, y + 1, Math.max(1, open - 1), 2, '#58b0f0');
	}

	rect(context, x, y - 3, 1, 6, ink);
}

//the weathercock and the aerial
function paintRoofLife(context, time) {
	const turn = Math.sin(time / 2600) + Math.sin(time / 900) * 0.3,
		wide = turn * 7,
		ahead = Math.sign(turn) || 1;

	rect(context, 270, 50, 1, 18, ink);
	rect(context, 265, 60, 11, 1, ink);
	polygon(context, [270 - wide, 51, 270 - wide * 0.4, 56, 270 + wide * 0.5, 56, 270 + wide, 50,
		270 + wide * 0.4, 53, 270 - wide * 0.4, 53], '#c83c28');
	rect(context, Math.round(270 + wide) + (ahead > 0 ? 0 : -1), 50, 2, 1, '#e0b040');

	rect(context, 312, 8, 2, 76, ink);
	rect(context, 312, 8, 1, 76, '#b4bcc0');
	for (const [y, half] of [[14, 4], [20, 6], [26, 5]])
		rect(context, 313 - half, y, half * 2, 1, ink);
	for (const x of [300, 319])
		track(context, [[313, 40], [x, 78]], '#5c6870', 1);
	if (time % 1600 < 500) {
		ellipse(context, 313, 7, 4, 4, '#ff403050');
		ellipse(context, 313, 7, 2, 2, '#ff6048');
	}
	else
		ellipse(context, 313, 7, 2, 2, '#7c2420');
}

//between the tree and the shed, with a book nobody has finished
function paintHammock(context, time) {
	const sway = Math.round(Math.sin(time / 900) * 2),
		cloth = [154, 93, 162 + sway, 97, 172 + sway, 98, 182 + sway, 97, 190, 93, 183 + sway, 105, 172 + sway, 109, 161 + sway, 105];

	track(context, [[148, 88], [154, 93]], '#f0e4c0', 1);
	track(context, [[190, 93], [196, 89]], '#f0e4c0', 1);
	polygon(context, cloth.map((value, index) => index % 2 && index > 8 ? value + 1 : value), ink);
	polygon(context, cloth, '#d8c48c');
	track(context, [[157, 97], [163 + sway, 102], [172 + sway, 104], [181 + sway, 102], [187, 97]], '#c85c40', 2);
	track(context, [[160, 102], [166 + sway, 106], [172 + sway, 107], [178 + sway, 106], [184, 102]], '#3c8484', 1);
	polygon(context, [166 + sway, 98, 171 + sway, 93, 177 + sway, 98, 171 + sway, 99], '#3c6c94');
	rect(context, 168 + sway, 98, 7, 1, '#f4f0e0');
}

function paintToucan(context, time) {
	const look = time % 5200 < 2600,
		x = 226,
		bill = look ? x + 2 : x - 10;

	ellipse(context, x, 4, 4, 5, ink);
	polygon(context, [x - 3, 7, x + 2, 7, x + (look ? -4 : 4), 15, x + (look ? -6 : 6), 14], ink);
	ellipse(context, x + (look ? 1 : -1), 3, 3, 3, '#f4ecd0');
	rect(context, x + (look ? 1 : -2), 1, 1, 1, '#2878d0');
	rect(context, bill, 1, 8, 3, '#f09020');
	rect(context, bill, 1, 8, 1, '#f8c840');
	rect(context, look ? x + 9 : x - 10, 2, 2, 2, ink);
	rect(context, x - 1, 9, 1, 2, '#4878a0');
	rect(context, x + 1, 9, 1, 2, '#4878a0');
}
