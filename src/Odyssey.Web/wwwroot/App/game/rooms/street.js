import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { hotlineBooth, paintBooth, paintPuddles, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { buyPaper, lookUpPirate, pawnshop, phone } from '../pirate.js';
import {
	area, lettering, outline, paintDuskCloud, paintOn, paintShaded, paintShadows, partPainter, passers, plane, shadeOn
} from '../view.js';

//the passers-by who cross the back of the pavement now and then: speed in pixels per millisecond, the time of one round and when it starts
const walkers = [
		{ speed: 0.03, period: 16000, offset: 0, dir: 1, coat: '#6a4a3a', hat: '#2a2a2a' },
		{ speed: 0.025, period: 23000, offset: 7000, dir: -1, coat: '#3a5a4a', hat: '#8a6a3a' },
		{ speed: 0.04, period: 31000, offset: 15000, dir: 1, coat: '#7a3a4a', hat: '#c8c0b0' }
	],
	//the row of shop fronts is seen at a shallow angle, running away to the right towards the corner with Shadow's house
	front = plane(-10, streetFloor, 140, 330, 148, 96),
	houses = [
		{ from: -10, to: 88, top: 1, lit: '#f8c888', wall: '#e4b070', shade: '#bc8c66', trim: '#f8e8c4', windows: 5, gable: true },
		{ from: 88, to: 158, top: 0.93, lit: '#bcd094', wall: '#94ac80', shade: '#788c74', trim: '#e8e8cc', windows: 3 },
		{ from: 158, to: 224, top: 1.06, lit: '#f8aa88', wall: '#d48a76', shade: '#a8706c', trim: '#f4dcc4', windows: 3 },
		{ from: 224, to: 262, top: 0.96, lit: '#ccc4cc', wall: '#a0a2b8', shade: '#82869c', trim: '#e8e4e4', windows: 2 }
	],
	along = x => (x + 10) / 340;

//the shopping street in Brno: the shop, the pawnshop window, the newsstand, a phone booth and the phone directory.
//Shadow's and the Pirate's houses are round the corner, once Marinel has Shadow's address.
export default {
	name: 'Street',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		booth: { x: 270, y: 176, dir: 'W' },
		shop: { x: 56, y: 170, dir: 'S', sound: 'shopDoor' },
		houses: { x: 290, y: 182, dir: 'W' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'front',
			baseline: 3,
			draw: paintFront
		},
		{
			id: 'passersBy',
			name: 'Passers-by',
			...passers(walkers, 154),
			baseline: 2,
			look: g => g.say('Brno, going about its business.'),
			interact: g => g.say('They\'re in a hurry. Everybody in Brno is, except Ted.')
		},
		sideExit('map', 'Brno', 'left'),
		{
			...sideExit('houses', 'Shadow\'s house', 'right', 'houses', 'street'),
			visible: g => g.flag('knowsShadow')
		},
		{
			id: 'shop',
			name: 'Shop',
			...area(front, 0.12, 0.265, 0, 0.5),
			walkTo: { x: 56, y: 166, dir: 'N' },
			look: g => g.say('A shop. Groceries, batteries and whatever came in this week.'),
			exit: { room: 'shop', entry: 'street' }
		},
		{
			id: 'pawnshop',
			name: 'Pawnshop window',
			...area(front, 0.32, 0.47, 0.16, 0.47),
			walkTo: { x: 124, y: 166, dir: 'N' },
			look: g => g.say('A pawnshop window. A pawnbroker behind it, and tear gas and a police badge on the shelf. Charming town.'),
			interact: pawnshop
		},
		{
			id: 'newsstand',
			name: 'Newsstand',
			x: 166,
			y: 100,
			width: 40,
			height: 56,
			walkTo: { x: 186, y: 166, dir: 'N' },
			look: g => g.say('A newsstand. Score, Excalibur and the daily papers.'),
			interact: buyPaper
		},
		{
			id: 'directory',
			name: 'Phone directory',
			x: 236,
			y: 120,
			width: 14,
			height: 18,
			walkTo: { x: 240, y: 168, dir: 'N' },
			look: g => g.say('The Brno phone directory, chained to a stand. Somebody has torn out the pizzerias.'),
			interact: lookUp
		},
		{
			...hotlineBooth(272),
			interact: phone
		},
		rain
	]
};

async function lookUp(g) {
	if (g.flag('readPirateBell') && !g.flag('knowsPirateNumber')) {
		await lookUpPirate(g);
		return;
	}

	if (!g.flag('kleinertDead')) {
		await g.say('Thousands of names. I don\'t know whom to look for.');
		return;
	}

	if (g.flag('knowsHaquel')) {
		await g.say('Haquel P. Tickwa. I have his address already.');
		return;
	}

	await g.say('"Tick... Tick..." Ticket? Tickle? Tickwa!');
	await g.say('Tickwa, Haquel P. Just one. A villa, by the look of the street.');
	g.setFlag('knowsHaquel');
}

//The light: the clear autumn afternoon of Napoleon's street, with the sun low on the left behind the camera. It lights the row of houses
//warmly, the upper floors and the near end most, throws the shadows of the awning, the kiosk, the bench and the booth to the right,
//and leaves the cathedral round the corner hazy against the warm sky. The lamp at the corner has just come on.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 150, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 292, 128, 100, 40, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[124, 12, 56], [200, 22, 76], [160, 32, 40], [236, 46, 44]])
		paintDuskCloud(context, x, y, length, -60);

	paintCorner(context, width);
	houses.forEach(house => paintHouse(context, house));
	glow(context, 20, 30, 170, 110, '#f8d8a0', 0.2, 12);
	paintShop(context);
	paintPawnshop(context);
	paintPosters(context);
	paintPaving(context, width, height);
	paintCastShadows(context, width, height);
	glow(context, 295, 61, 18, 14, '#f8e0a0', 0.8, 12);
	glow(context, 298, 153, 22, 5, '#f8d890', 0.3, 12);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//a piece of the row of houses between two x of the screen
function paintFrontage(context, from, to, low, high, color) {
	paintOn(context, front, along(from), along(to), low, high, color);
}

//such a piece shaded through the colors, from its top down or from its left to its right when across
function shadeFrontage(context, from, to, low, high, colors, count, across = false) {
	shadeOn(context, front, along(from), along(to), low, high, colors, count, across);
}

//letters on the row of houses, which follow its lines
function paintSign(context, text, x, up, color) {
	const slope = (44 * up - 8) / 340;
	lettering(context, text, x, front(along(x), up)[1] - x * slope, color, slope);
}

//round the corner: the cathedral on its hill over the roofs, its towers lit on the side of the sun, and the houses of the next street,
//all of it paler and cooler in the haze
function paintCorner(context, width) {
	paintShaded(context, [250, 108, 276, 94, width, 98, width, 130, 250, 130], ['#a4aca8', '#98a09c', '#a8a8a4'], 8);
	for (const [x, y, wide] of [[258, 104, 8], [270, 98, 9], [300, 99, 10], [314, 100, 8]]) {
		ellipse(context, x, y, wide, 5, '#949e9a');
		ellipse(context, x - 2, y - 2, wide - 4, 2, '#b0b8ae');
	}

	shadeOn(context, plane(274, 100, 18, 308, 100, 18), 0, 1, 0, 1, ['#c4beba', '#a4a6b4', '#8c94a8'], 8, true);
	polygon(context, [272, 84, 280, 72, 310, 72, 314, 84], '#8a90a4');
	rect(context, 272, 83, 42, 1, '#b8b0b4');
	rect(context, 280, 72, 30, 1, '#c8c0bc');
	for (const x of [273, 285]) {
		shadeOn(context, plane(x, 98, 40, x + 8, 98, 40), 0, 1, 0, 1, ['#d0c4bc', '#a8aab8', '#8890a8'], 6, true);
		polygon(context, [x - 1, 59, x + 4, 24, x + 4, 59], '#a8a4b0');
		polygon(context, [x + 4, 24, x + 9, 59, x + 4, 59], '#7c84a0');
		rect(context, x - 1, 58, 1, 1, '#e0d0c0');
		rect(context, x + 3, 22, 2, 4, '#7c84a0');
		rect(context, x + 3, 22, 1, 4, '#b4aeb4');
		rect(context, x + 3, 64, 2, 6, '#6c748c');
		rect(context, x + 3, 78, 2, 5, '#6c748c');
		rect(context, x, 58, 1, 40, fade('#f8e0c0', 0.35));
	}

	for (const [from, to, top, colors, roof] of [[256, 296, 100, ['#d8c4a8', '#b8ac9c'], '#a07468'],
		[296, width, 94, ['#e0cc9c', '#c4b494'], '#a86c5c']]) {
		shadeOn(context, plane(from, 150, 150 - top, to, 150, 150 - top), 0, 1, 0, 1, colors, 8, true);
		polygon(context, [from - 1, top, from + 4, top - 8, to - 2, top - 8, to + 1, top], roof);
		rect(context, from + 4, top - 8, to - from - 6, 1, '#d09880');
		rect(context, from, top, to - from, 2, fade('#3a3048', 0.2));
		for (let y = top + 6; y < 140; y += 14) {
			for (let x = from + 5; x < to - 4; x += 9) {
				rect(context, x - 1, y - 1, 6, 9, '#ece0cc');
				blend(context, x, y, 4, 7, ['#a8b4cc', '#6c7894'], 4);
				rect(context, x, y, 1, 7, fade('#2a2440', 0.25));
			}
		}
	}

	blend(context, 256, 142, width - 256, 8, ['#aaa6a8', '#9c98a0'], 4);
}

//a house of the row: its plaster, two floors of windows with ledges, a cornice and a strip of its roof
function paintHouse(context, { from, to, top, lit, wall, shade, trim, windows, gable }) {
	shadeFrontage(context, from + 1, to - 1, top, top + 0.08, ['#c46a4c', '#9a5040', '#7a3c34'], 6);
	paintFrontage(context, from + 1, to - 1, top + 0.03, top + 0.035, fade('#3a1410', 0.4));
	shadeFrontage(context, from, to, 0, top, [lit, wall, shade], 14);
	paintFrontage(context, to - 2, to, 0, top, fade('#2a2234', 0.18));
	shadeFrontage(context, from, to, 0, 0.09, ['#a49888', '#7c7468'], 6);
	paintFrontage(context, from, to, 0.09, 0.1, fade('#f8e8c8', 0.25));
	paintFrontage(context, from, to, top - 0.02, top + 0.015, trim);
	paintFrontage(context, from, to, top - 0.045, top - 0.02, shade);
	paintFrontage(context, from, to, top - 0.08, top - 0.045, fade('#3a2838', 0.14));
	paintFrontage(context, from, to, 0.6, 0.615, trim);
	paintFrontage(context, from, to, 0.575, 0.6, fade('#3a2838', 0.16));
	for (let x = from + 3; x < to - 3; x += 6)
		paintFrontage(context, x, x + 3, top - 0.045, top - 0.02, trim);

	const gap = (to - from) / windows;
	for (let window = 0; window < windows; window++) {
		const x = from + gap * (window + 0.5) - 5,
			step = (top - 0.65) / 2;

		for (const [floor, low] of [0.65, 0.65 + step].entries())
			paintWindow(context, x, low, low + step * 0.68, step, (window + floor + from) % 3, floor, trim);
	}

	//a round gable over the middle of the first house
	if (gable) {
		const [x, y] = front(along(40), top);
		polygon(context, [x - 16, y + 1, x - 12, y - 9, x - 5, y - 11, x, y - 17, x + 5, y - 11, x + 12, y - 8, x + 16, y + 4], trim);
		polygon(context, [x - 13, y, x - 10, y - 7, x - 4, y - 9, x, y - 14, x + 4, y - 9, x + 10, y - 6, x + 13, y + 2], lit);
		polygon(context, [x, y - 14, x + 4, y - 9, x + 10, y - 6, x + 13, y + 2, x + 13, y + 4, x, y + 2], fade('#3a2838', 0.12));
		ellipse(context, x, y - 4, 3, 3, '#5e6e94');
		rect(context, x - 2, y - 6, 2, 2, '#aab8d4');
	}
}

//a window of a house: its surround and sill, the glass with the sky in it behind a cross bar and a curtain at one side, the shadow
//that the surround throws into the recess on the side of the sun, and the one it throws on the plaster to its right
function paintWindow(context, x, low, high, step, curtain, floor, trim) {
	paintFrontage(context, x - 2, x + 12, low - 0.015, high + 0.015, trim);
	paintFrontage(context, x + 12, x + 13.5, low - 0.03, high, fade('#3a2838', 0.2));
	shadeFrontage(context, x, x + 10, low, high, ['#aab8d4', '#5e6e94', '#38425e'], 8);
	if (curtain)
		paintFrontage(context, curtain > 1 ? x : x + 7, curtain > 1 ? x + 3 : x + 10, low, high, fade('#f8f4ec', 0.7));
	paintFrontage(context, x + 4.5, x + 5.5, low, high, trim);
	paintFrontage(context, x, x + 10, low + step * 0.42, low + step * 0.45, trim);
	paintFrontage(context, x, x + 1.5, low, high, fade('#1a1428', 0.3));
	paintFrontage(context, x, x + 10, high - 0.015, high, fade('#1a1428', 0.3));
	paintFrontage(context, x - 3, x + 13, low - 0.03, low - 0.015, trim);
	paintFrontage(context, x - 3, x + 13, low - 0.045, low - 0.03, fade('#3a2838', 0.18));
	if (!floor)
		paintFrontage(context, x - 2, x + 12, high + 0.02, high + 0.035, trim);
}

//groceries: the door at the left, the window beside it, a striped awning and crates of fruit
function paintShop(context) {
	shadeFrontage(context, 27, 84, 0, 0.51, ['#3a6a48', '#2c5438', '#22402e'], 8, true);
	shadeFrontage(context, 27, 84, 0.5, 0.59, ['#2a5c3c', '#1e4a30', '#183a28'], 8, true);
	paintFrontage(context, 27, 84, 0.585, 0.595, '#e8d070');
	paintSign(context, 'POTRAVINY', 30, 0.575, '#f8f0d0');

	//the door stands open a little
	paintFrontage(context, 31, 49, 0, 0.43, '#1a1c20');
	paintFrontage(context, 34, 49, 0.02, 0.42, '#3c6c4c');
	paintFrontage(context, 36, 47, 0.14, 0.39, '#e0c888');
	paintFrontage(context, 36, 47, 0.25, 0.26, '#3c6c4c');
	paintFrontage(context, 37, 46, 0.28, 0.33, '#c03030');
	paintFrontage(context, 35, 36, 0.17, 0.22, '#e8d070');

	//shelves of groceries, batteries, and the masks of the carnival
	shadeFrontage(context, 52, 82, 0.11, 0.43, ['#f4e4b4', '#dcc898', '#c8b088'], 8);
	const random = seeded(8);
	for (const up of [0.12, 0.21]) {
		for (let x = 53; x < 80; x += 4) {
			const tall = 0.04 + random() * 0.03;
			paintFrontage(context, x, x + 3, up, up + tall, ['#c04030', '#3060a0', '#e8a030', '#f0f0f0', '#408050'][Math.floor(random() * 5)]);
		}

		paintFrontage(context, 52, 82, up - 0.01, up, '#8c6c40');
	}

	//a clown, a cat and a devil
	const [clown, cat, devil] = [57, 67, 77].map(x => front(along(x), 0.35).map(Math.round));
	ellipse(context, clown[0], clown[1], 3, 4, '#f8e8d8');
	for (const side of [-4, 2])
		rect(context, clown[0] + side, clown[1] - 4, 3, 4, '#e87828');
	rect(context, clown[0], clown[1], 2, 2, '#e02020');
	rect(context, clown[0] - 1, clown[1] + 3, 4, 1, '#c02020');
	ellipse(context, cat[0], cat[1], 4, 4, '#e8a838');
	polygon(context, [cat[0] - 4, cat[1], cat[0] - 4, cat[1] - 6, cat[0], cat[1] - 3], '#e8a838');
	polygon(context, [cat[0] + 5, cat[1], cat[0] + 5, cat[1] - 6, cat[0] + 1, cat[1] - 3], '#e8a838');
	rect(context, cat[0], cat[1] + 1, 1, 1, '#d05060');
	ellipse(context, devil[0], devil[1], 3, 4, '#c82828');
	rect(context, devil[0] - 4, devil[1] - 6, 1, 4, '#f0e0b0');
	rect(context, devil[0] + 3, devil[1] - 6, 1, 4, '#f0e0b0');
	polygon(context, [devil[0] - 1, devil[1] + 3, devil[0] + 2, devil[1] + 3, devil[0], devil[1] + 7], '#301818');
	for (const [x, y] of [clown, cat, devil]) {
		rect(context, x - 2, y - 2, 1, 2, '#201810');
		rect(context, x + 2, y - 2, 1, 2, '#201810');
	}

	polygon(context, [...front(along(53), 0.43), ...front(along(60), 0.43), ...front(along(54), 0.2), ...front(along(53), 0.2)], '#ffffff30');

	//the awning comes out over the pavement and shades the top of the window and the door
	polygon(context, outline(front, along(27), along(88), 0.33, 0.5), fade('#1a1630', 0.3));
	for (let stripe = 0; stripe < 10; stripe++) {
		const from = 27 + stripe * 5.7,
			color = stripe % 2 ? '#f0ead8' : '#b83830',
			[x0, y0] = front(along(from), 0.5),
			[x1, y1] = front(along(from + 5.7), 0.5);

		polygon(context, [x0, y0, x1, y1, x1 - 4, y1 + 9, x0 - 4, y0 + 9], color);
		polygon(context, [x0 - 2, y0 + 5, x1 - 2, y1 + 5, x1 - 4, y1 + 9, x0 - 4, y0 + 9], fade('#3a1830', 0.12));
		rect(context, x0 - 4, y0 + 9, 6, 3, stripe % 2 ? '#d0c8b4' : '#982c28');
	}

	for (const [x, color, light] of [[53, '#c83028', '#f06850'], [64, '#e89828', '#f8c060'], [75, '#58902c', '#90c058']]) {
		polygon(context, [x, 146, x + 10, 146, x + 10, 154, x, 154], '#a07844');
		rect(context, x, 146, 1, 8, '#d0a868');
		rect(context, x + 8, 146, 2, 8, fade('#2a1820', 0.3));
		rect(context, x, 150, 10, 1, '#6c4c28');
		for (let fruit = 0; fruit < 8; fruit++) {
			rect(context, x + 1 + fruit % 4 * 2, 143 + Math.floor(fruit / 4) * 2, 2, 2, color);
			rect(context, x + 1 + fruit % 4 * 2, 143 + Math.floor(fruit / 4) * 2, 1, 1, light);
		}
	}
}

//the pawnshop; what stands on its shelf and who stands behind it is left to paintLife
function paintPawnshop(context) {
	shadeFrontage(context, 91, 156, 0, 0.53, ['#5e4c44', '#4a3c38', '#3a302e'], 8, true);
	paintFrontage(context, 91, 156, 0.49, 0.585, '#28201e');
	paintFrontage(context, 91, 156, 0.58, 0.59, '#c89c3c');
	paintSign(context, 'ZASTAVÁRNA', 93, 0.57, '#f0c858');
	shadeFrontage(context, 97, 152, 0.14, 0.48, ['#e0c080', '#c0a068', '#9c8058'], 8, true);
	shadeFrontage(context, 99, 150, 0.16, 0.465, ['#3a2c20', '#4e3c2a', '#5c4630'], 8);
	paintFrontage(context, 99, 150, 0.42, 0.465, fade('#1a1020', 0.3));
	paintFrontage(context, 94, 154, 0.11, 0.14, '#a8987c');
	paintFrontage(context, 94, 154, 0.11, 0.12, fade('#2a2030', 0.3));
	paintFrontage(context, 94, 154, 0, 0.02, '#6c6058');
}

//bills on the wall by the bench: the year, a concert, a circus, and one torn off
function paintPosters(context) {
	paintFrontage(context, 208, 222, 0.28, 0.5, '#e8e0c0');
	paintFrontage(context, 209, 221, 0.4, 0.49, '#c03838');
	paintFrontage(context, 210, 220, 0.3, 0.38, '#284878');
	lettering(context, '94', 210, front(along(210), 0.485)[1], '#ffffff');
	paintFrontage(context, 226, 235, 0.36, 0.52, '#f0c040');
	const [x, y] = front(along(230), 0.45).map(Math.round);
	ellipse(context, x, y, 2, 3, '#f0e0d0');
	rect(context, x, y, 1, 1, '#e02020');
	rect(context, x - 2, y - 3, 5, 1, '#3060c0');
	paintFrontage(context, 237, 246, 0.4, 0.54, '#d8d4cc');
	polygon(context, [...front(along(241), 0.4), ...front(along(246), 0.4), ...front(along(246), 0.49)], '#9498a8');

	//the plate with the name of the street, on the last corner
	paintFrontage(context, 248, 260, 0.52, 0.575, '#b02828');
	paintFrontage(context, 249, 259, 0.54, 0.555, '#f0e8e0');
}

//small paving stones in two colours, with a pattern of bigger squares, the kerb and the road; the stones are warm where the sun
//falls on them far off and darker and cooler nearer the camera
function paintPaving(context, width, height) {
	const random = seeded(17),
		pale = ramp(['#d4c4a4', '#b8aa98', '#9a9290'], 12),
		dark = ramp(['#b0a498', '#948a8a', '#767080'], 12);

	paintShaded(context, [0, 155, 262, 149, width, 149, width, 190, 0, 190], ['#8c8480', '#6c6874', '#56546a'], 10);
	for (let y = 150, row = 0; y < 190; row++) {
		const size = 3 + (y - 150) / 16,
			offset = row % 2 * size / 2,
			depth = Math.floor((y - 150) / 40 * 11);

		for (let x = -size + offset; x < width; x += size) {
			if (y < 156 - x * 0.024)
				continue;

			const distance = (x - 160) / (1 + (y - 150) / 60),
				light = Math.abs(distance % 30) + Math.abs((y - 168) * 0.8) < 15,
				shade = Math.min(11, depth + (random() > 0.5 ? 1 : 0));

			rect(context, x, y, size - 0.6, size - 1.4, (light ? pale : dark)[shade]);
		}

		y += Math.round(size) - 1;
	}

	rect(context, 0, 190, width, 1, '#e4d8c0');
	rect(context, 0, 191, width, 2, '#b4aca0');
	rect(context, 0, 193, width, 2, '#46424e');
	blend(context, 0, 195, width, height - 195, ['#5a5664', '#46445a'], 6);
}

//the shadows the low sun throws to the right: of the crates, the kiosk (on the pavement and up the wall behind it), the bench,
//the stand of the directory, the bin, the booth and the lamp
function paintCastShadows(context, width, height) {
	const crates = [53, 64, 75].map(x => [x + 10, 146, x + 13, 147, x + 13, 154, x + 10, 154]);
	paintShadows(context, width, height, [
		...crates,
		[166, 156, 206, 156, 206, 102, 220, 110, 220, 150, 214, 156],
		[212, 155, 236, 155, 242, 151, 218, 151],
		[243, 156, 246, 156, 253, 151, 250, 151],
		[250, 151, 253, 151, 253, 140, 250, 141],
		[258, 155, 264, 155, 276, 151, 270, 151],
		[272, 156, 300, 156, 318, 149, 292, 149],
		[306, 156, 313, 156, width, 152, width, 150]
	], '#2a2440', 0.4);
}

//what stands on the pavement before the houses, with people passing behind it
function paintFront(context, time, g) {
	paintKiosk(context, time);
	paintBench(context);
	paintDirectory(context);

	//a bin, and the lamp at the corner
	rect(context, 254, 141, 9, 14, '#3c5848');
	rect(context, 254, 141, 1, 14, '#6c8c74');
	rect(context, 253, 140, 11, 2, '#587864');
	rect(context, 260, 142, 3, 13, '#2c4436');
	rect(context, 256, 138, 4, 2, '#d8d0b8');
	paintBooth(context, 272);
	rect(context, 308, 62, 3, 94, '#34403c');
	rect(context, 306, 148, 7, 8, '#28322e');
	track(context, [[309, 63], [305, 57], [297, 57]], '#34403c', 2);
	polygon(context, [290, 56, 300, 55, 300, 60, 290, 60], '#28322e');
	rect(context, 291, 60, 8, 2, '#f0ecd0');

	if (g.flag('raining'))
		paintPuddles(context, time, [[70, 176, 22], [150, 166, 16], [232, 182, 26], [196, 173, 10]]);
}

//the newsagent with a paper of his own behind the counter, and magazines all over his kiosk
function paintKiosk(context, time) {
	rect(context, 166, 104, 40, 52, '#a84030');
	rect(context, 166, 104, 2, 52, '#cc5c44');
	rect(context, 202, 104, 4, 52, '#843024');
	polygon(context, [162, 104, 166, 97, 206, 97, 210, 104], '#c85040');
	rect(context, 162, 103, 48, 2, '#70281e');
	rect(context, 167, 88, 38, 10, '#f0e8d0');
	rect(context, 167, 88, 38, 1, '#a84030');
	lettering(context, 'NOVINY', 169, 89, '#a03020');

	rect(context, 170, 107, 32, 22, '#2c2420');
	const turning = time % 5200 > 4800;
	rect(context, 182, 109, 8, 10, '#e0b090');
	rect(context, 181, 108, 10, 3, '#b0b0b0');
	rect(context, 183, 113, 2, 2, '#303030');
	rect(context, 187, 113, 2, 2, '#303030');
	rect(context, 185, 113, 2, 1, '#303030');
	rect(context, 183, 117, 6, 1, '#b0b0b0');
	rect(context, 179, 119, 14, 10, '#4c6048');
	polygon(context, [178, 119, 186, 121, 186, 129, 178, 127], '#f0ecdc');
	polygon(context, turning ? [186, 121, 188, 116, 188, 125, 186, 129] : [186, 121, 194, 119, 194, 127, 186, 129], turning ? '#ffffff' : '#dcd8c8');
	for (let line = 0; line < 3; line++)
		rect(context, 180, 122 + line * 2, 4, 1, '#8c8880');

	//magazines hang at both sides and lie under the counter: the yellow ones are Score, the purple ones Excalibur with its sword
	rect(context, 168, 129, 36, 2, '#d8a070');
	const covers = ['#f0c828', '#6c2c70', '#3878b0', '#f0c828', '#c83848', '#6c2c70', '#48905c', '#f0f0f0', '#6c2c70', '#f0c828'];
	for (const [index, color] of covers.entries()) {
		const x = 168 + index % 5 * 7,
			y = 133 + Math.floor(index / 5) * 11;

		rect(context, x, y, 6, 9, color);
		rect(context, x, y + 8, 6, 1, '#00000040');
		rect(context, x + 1, y + 1, 4, 1, color === '#f0f0f0' ? '#303030' : '#ffffff');
		if (color === '#6c2c70') {
			rect(context, x + 3, y + 3, 1, 5, '#e0e0f0');
			rect(context, x + 2, y + 4, 3, 1, '#f0d060');
		}
		else
			rect(context, x + 2, y + 4, 2, 3, '#402c20');
	}

	for (const y of [108, 118]) {
		rect(context, 171, y, 6, 9, covers[y % 4 + 4]);
		rect(context, 172, y + 1, 4, 1, '#ffffff');
		rect(context, 195, y, 6, 9, covers[y % 4]);
		rect(context, 196, y + 1, 4, 1, '#ffffff');
	}

	//the dailies on a rack outside
	rect(context, 155, 134, 1, 22, '#404448');
	rect(context, 164, 134, 1, 22, '#404448');
	for (const y of [134, 141, 148]) {
		polygon(context, [156, y, 164, y, 163, y + 6, 155, y + 6], '#e8e4d8');
		rect(context, 157, y + 1, 6, 1, '#303030');
		rect(context, 156, y + 3, 3, 2, '#9c9890');
		rect(context, 160, y + 3, 3, 1, '#9c9890');
	}
}

function paintBench(context) {
	for (const x of [212, 229]) {
		rect(context, x, 138, 1, 17, '#2c3030');
		rect(context, x + 3, 147, 1, 9, '#2c3030');
	}

	for (const y of [137, 141]) {
		rect(context, 210, y, 23, 3, '#9c6c3c');
		rect(context, 210, y, 23, 1, '#c8945c');
	}

	polygon(context, [210, 146, 232, 146, 235, 149, 213, 149], '#b07c48');
	rect(context, 213, 149, 22, 1, '#6c4824');
}

//a thick book chained to its stand, with its pages torn and sticking out
function paintDirectory(context) {
	rect(context, 242, 137, 3, 17, '#3c4044');
	rect(context, 238, 154, 11, 2, '#2c3034');
	polygon(context, [234, 134, 252, 134, 254, 138, 232, 138], '#5c6468');
	polygon(context, [236, 124, 250, 124, 252, 134, 234, 134], '#e0b838');
	rect(context, 236, 131, 15, 1, '#f8f0d8');
	rect(context, 235, 133, 17, 1, '#b0a88c');
	polygon(context, [239, 126, 247, 126, 248, 129, 238, 129], '#3c3420');
	polygon(context, [247, 124, 249, 119, 252, 122, 250, 126], '#f8f4e4');
	polygon(context, [238, 124, 237, 121, 241, 120, 242, 124], '#e8e4d0');
	track(context, [[252, 133], [255, 140], [251, 147], [245, 145]], '#b8bcc0', 1);
}

//what moves here: the pawnbroker polishing, his sign in the wind, and pigeons
function paintLife(context, time, g) {
	paintPawnbroker(context, time, g);

	const [x, y] = front(along(92), 0.7).map(Math.round),
		sway = Math.sin(time / 1100) * 1.6;

	rect(context, x - 11, y, 14, 2, '#282420');
	for (const [dx, dy] of [[-8, 5], [0, 5], [-4, 11]]) {
		const ball = Math.round(x + dx + sway * dy / 6);
		rect(context, ball, y + 1, 1, dy, '#282420');
		ellipse(context, ball, y + dy + 1, 4, 4, '#5c3c10');
		ellipse(context, ball, y + dy + 1, 3, 3, '#f0b830');
		rect(context, ball - 2, y + dy - 1, 2, 2, '#fff4b0');
	}

	for (const [index, [home, floor]] of [[122, 163], [134, 166], [146, 162], [262, 166]].entries()) {
		const walk = Math.round(Math.sin(time / 2300 + index * 2) * 7),
			dir = Math.cos(time / 2300 + index * 2) > 0 ? 1 : -1,
			peck = (time / 260 + index * 5) % 9 < 3 ? 2 : 0;

		paintPigeon(context, home + walk, floor, dir, peck, index % 2 ? '#9098a4' : '#78808e');
	}
}

function paintPigeon(context, x, y, dir, peck, color) {
	const part = partPainter(context, x, y, dir);
	part(-3, 4, 6, 3, color);
	part(-5, 4, 2, 1, '#50545e');
	part(-2, 3, 3, 1, '#50545e');
	part(2, 6 - peck, 2, 3, '#487868');
	part(4, 5 - peck, 1, 1, '#e0b070');
	part(-1, 1, 1, 1, '#d06848');
	part(1, 1, 1, 1, '#d06848');
}

//the shelf holds what Marinel has not taken yet, and his pistol while it is pledged
function paintPawnbroker(context, time, g) {
	const at = (x, up) => front(along(x), up).map(Math.round),
		[x, y] = at(126, 0.33),
		rub = Math.round(Math.sin(time / 180) * (time % 6000 < 4200 ? 2 : 0));

	rect(context, x - 4, y - 9, 8, 10, '#d8a888');
	rect(context, x - 4, y - 10, 8, 2, '#c09070');
	rect(context, x - 5, y - 7, 1, 4, '#e0e0e0');
	rect(context, x + 4, y - 7, 1, 4, '#e0e0e0');
	rect(context, x - 3, y - 6, 2, 2, '#f0f0c0');
	rect(context, x + 1, y - 6, 2, 2, '#f0f0c0');
	rect(context, x - 2, y - 5, 1, 1, '#202020');
	rect(context, x + 2, y - 5, 1, 1, '#202020');
	rect(context, x - 3, y - 2, 6, 1, '#807060');
	rect(context, x - 8, y + 1, 16, 13, '#38445c');
	rect(context, x - 1, y + 1, 2, 9, '#e8e0d0');
	ellipse(context, x, y + 9, 3, 4, '#e8c048');
	rect(context, x - 1, y + 13, 3, 2, '#c09030');
	rect(context, x - 7, y + 9, 4, 3, '#d8a888');
	rect(context, x + 2 + rub, y + 7, 5, 4, '#f0f0e8');

	//the shelf with a clock, a guitar and the goods
	paintFrontage(context, 99, 150, 0.16, 0.2, '#8c6438');
	paintFrontage(context, 99, 150, 0.195, 0.21, '#b08850');
	const [clockX, clockY] = at(146, 0.21);
	rect(context, clockX - 4, clockY - 9, 8, 9, '#7c4824');
	ellipse(context, clockX, clockY - 5, 3, 3, '#f0ead0');
	rect(context, clockX, clockY - 7, 1, 3, '#202020');
	const [guitarX, guitarY] = at(138, 0.38);
	ellipse(context, guitarX, guitarY + 8, 3, 4, '#c07830');
	rect(context, guitarX, guitarY - 8, 1, 14, '#5c3820');
	ellipse(context, guitarX, guitarY + 7, 1, 1, '#301c10');

	const [gasX, gasY] = at(104, 0.21);
	if (!g.flag('pawned')) {
		rect(context, gasX - 2, gasY - 10, 5, 10, '#d8d8e0');
		rect(context, gasX - 2, gasY - 7, 5, 4, '#d03030');
		rect(context, gasX - 1, gasY - 12, 3, 2, '#303030');
	}
	else if (!g.flag('redeemed')) {
		rect(context, gasX - 3, gasY - 5, 9, 3, '#48c048');
		rect(context, gasX + 6, gasY - 5, 2, 3, '#f08030');
		rect(context, gasX - 2, gasY - 2, 3, 2, '#389838');
	}

	const [badgeX, badgeY] = at(113, 0.21);
	if (!g.flag('redeemed')) {
		rect(context, badgeX - 3, badgeY - 8, 7, 8, '#282c44');
		polygon(context, [badgeX, badgeY - 8, badgeX + 4, badgeY - 5, badgeX + 2, badgeY - 1, badgeX - 1, badgeY - 1, badgeX - 3, badgeY - 5], '#f0d050');
		rect(context, badgeX, badgeY - 5, 1, 2, '#3858a0');
	}

	//the bars are in front of everything
	for (let bar = 103; bar < 150; bar += 7)
		paintFrontage(context, bar, bar + 1, 0.16, 0.465, '#1c1c20');
	paintFrontage(context, 99, 150, 0.31, 0.318, '#1c1c20');
	paintFrontage(context, 99, 150, 0.45, 0.465, '#1c1c20');
}
