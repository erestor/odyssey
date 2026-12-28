import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { lettering, nearExit, paintShaded, paintShadows, smallLettering } from '../view.js';
import { savedForFlight } from './airport.js';

const ink = '#2c2420',
	wood = ['#4c3020', '#7c5434', '#a87848'],
	//the board of each shelf behind the counter
	shelves = [49, 70, 91],
	//where the light from the shop window falls on the floor
	daylight = [58, 200, 104, 164, 216, 164, 262, 200],
	//where the masks hang; the dolphin a little apart
	hooks = { cat: 199, devil: 225, pig: 251, dolphin: 286 };

//the shop on Minská: groceries, batteries, and carnival masks; the dolphin mask costs Haquel's cash
export default {
	name: 'rooms.shop',
	music: 'indoors',
	background: paintBackground,
	walkArea: [10, 160, 156, 160, 162, 154, 310, 154, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.95, bottom: 199, bottomScale: 1.1 },
	entries: {
		street: { x: 160, y: 188, dir: 'N', sound: 'shopDoor' }
	},
	objects: [
		nearExit('door', 'shop.street', { room: 'street', entry: 'shop' }),
		{
			id: 'counters',
			name: 'shop.counters',
			x: 22,
			y: 26,
			width: 132,
			height: 132,
			baseline: 157,
			draw: paintCounter,
			walkTo: { x: 64, y: 163, dir: 'N' },
			look: g => g.say('shop.countersOfGroceriesAndBatteries'), //Counters of groceries and batteries. And a whole shelf of tinned something.
			interact: g => g.say('shop.nothingINeedFromThere') //Nothing I need from there.
		},
		{
			id: 'masks',
			name: 'shop.masks',
			x: 186,
			y: 18,
			width: 118,
			height: 64,
			walkTo: { x: 230, y: 160, dir: 'N' },
			look: g => g.say(g.has('mask') ? 'shop.carnivalMasksCatDevilPig' : //Carnival masks. A cat, a devil, a pig. The dolphin is mine now.
				'shop.carnivalMasksCatDevilPigAnd'), //Carnival masks. A cat, a devil, a pig... and a dolphin.
			interact: buyMask
		},
		{
			id: 'dolphin',
			baseline: 1,
			visible: g => !g.has('mask'),
			draw: paintDolphin
		},
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'neon',
			baseline: 201,
			draw: paintNeon
		}
	]
};

export async function buyMask(g) {
	if (g.has('mask')) {
		await g.say('shop.oneDolphinIsEnough'); //One dolphin is enough.
		return;
	}

	if (!g.has('cash')) {
		await g.say('shop.dolphinMaskIHaveNo'); //The dolphin mask. I have no money for it.
		return;
	}

	if (savedForFlight(g)) {
		await g.say('shop.dolphinMaskNoFlightFirst'); //The dolphin mask... No. Haquel's money has to get me to Brazil first.
		return;
	}

	await g.say('shop.dolphinMaskPlease'); //The dolphin mask, please.
	await g.say('shopAssistant', 'shop.dolphinNobodyEverTakesDolphin'); //The dolphin? Nobody ever takes the dolphin. Carnival is in February, you know.
	g.sound('coins');
	g.take('cash');
	g.give('mask');
	await g.say('shop.haquelsCashWellSpentProbably'); //Haquel's cash, well spent. Probably.
}

//seen from the door: the counter on the left with the shelves behind it, the stockroom in the middle, and on the right the masks over
//the customers' things. The two tubes in the ceiling light the back wall from above, and the floor and the side walls grow darker
//towards the door, where the late afternoon comes in warm through the shop window behind the camera
function paintBackground(context, width, height) {
	paintFloor(context, [150, 155, 161, 169, 180, 200], 160);
	paintFalloff(context, 0, 150, width, height - 150, '#1c2030', 0, 0.3);
	paintWear(context);
	polygon(context, daylight, '#fcecb838');
	glow(context, 287, 153, 22, 5, '#d8f4f8', 0.35, 12);
	paintShadows(context, width, height, [
		[140, 164, 142, 164, 128, 200, 124, 200],
		[178, 164, 180, 164, 196, 200, 192, 200],
		[20, 157, 156, 157, 158, 161, 18, 161],
		[186, 150, 212, 150, 214, 154, 184, 154],
		[217, 150, 255, 150, 257, 154, 215, 154],
		[270, 150, 305, 150, 307, 154, 268, 154]
	], '#1c2030', 0.3);

	paintShaded(context, [0, 0, width, 0, 306, 14, 14, 14], ['#c4c0aa', '#e8e4cc'], 6);
	paintShaded(context, [0, 0, 14, 14, 14, 150, 0, height], ['#8a866c', '#bcb894'], 8, true);
	paintShaded(context, [width, 0, 306, 14, 306, 150, width, height], ['#b4b090', '#86826a'], 8, true);
	blend(context, 14, 14, 292, 78, ['#ece0b0', '#dfd2a2', '#cfc294'], 12);
	rect(context, 14, 14, 292, 1, '#a8a488');

	paintTiles(context);
	paintShelves(context);
	paintStockroom(context);
	paintMasks(context);
	paintCustomersSide(context);

	for (const x of [101, 221])
		glow(context, x, 9, 70, 24, '#f8fcf0', 0.45, 14);

	finish(context, width, height, { light: '#f0f4e4', shade: '#1c2030', tone: 0.18, vignette: 0.32, colors: 192 });
}

//linoleum squares between the given heights of the screen, which run away from the camera towards the middle; a smooth version of
//paintLinoleum in view.js, which dithers
function paintFloor(context, rows, middle) {
	const across = (column, y) => [middle + column * (y - 30) * 0.21, y];
	rect(context, 0, rows[0], 320, 200 - rows[0], '#848874');
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = -11; column < 10; column++) {
			polygon(context, [...across(column, rows[row]), ...across(column + 1, rows[row]), ...across(column + 1, rows[row + 1]),
				...across(column, rows[row + 1])], (row + column) % 2 ? '#8a8e78' : '#7a7e6a');
		}
	}
}

//the color laid over a rectangle in strips, from the alpha from at the top to the alpha to at the bottom
function paintFalloff(context, x, y, width, height, color, from, to) {
	for (let row = 0; row < height; row++)
		rect(context, x, y + row, width, 1, fade(color, from + (to - from) * row / Math.max(1, height - 1)));
}

//two tubes in the ceiling, of which the right one is on its way out
function paintNeon(context, time) {
	const moment = time % 6400,
		dark = moment < 900 && Math.floor(moment / 90) % 3 !== 1 || moment > 3800 && moment < 3890;

	for (const [x, lit] of [[66, true], [186, !dark]]) {
		rect(context, x - 3, 4, 76, 6, '#a8a898');
		rect(context, x, 5, 70, 3, lit ? '#fcfcf4' : '#98a09c');
		rect(context, x, 5, 4, 3, lit ? '#e0f0f0' : '#606868');
		rect(context, x + 66, 5, 4, 3, lit ? '#e0f0f0' : '#606868');
	}
	if (dark)
		rect(context, 150, 10, 170, 190, '#18204020');
}

//linoleum trodden through where everybody walks: from the door to the till
function paintWear(context) {
	const random = seeded(45);
	for (let spot = 0; spot < 170; spot++) {
		const along = random(),
			x = 168 - along * 46 + (random() - 0.5) * (80 - along * 34),
			y = 199 - along * 40 + random() * 4;

		rect(context, Math.round(x), Math.round(y), 4 + Math.round(random() * 7), 1, spot % 3 ? '#b8b8a038' : '#50544828');
	}
	polygon(context, [226, 176, 240, 175, 243, 180, 229, 182], '#5c5444');
	track(context, [[226, 176], [240, 175], [243, 180]], '#a0a08c', 1);
}

//the lower half of the wall, with one tile gone and two that do not match
function paintTiles(context) {
	rect(context, 14, 92, 292, 58, '#a4b4a8');
	for (let row = 0; row < 7; row++) {
		for (let column = 0; column < 37; column++) {
			const x = 14 + column * 8,
				y = 93 + row * 8,
				odd = row === 1 && column === 21 || row === 4 && column === 32;

			rect(context, x, y, 7, 7, odd ? '#a8c4d0' : '#dce4d4');
			rect(context, x, y, 7, 1, odd ? '#c4dce4' : '#f0f4e8');
		}
	}
	rect(context, 190, 117, 7, 7, '#8c7c68');
	paintFalloff(context, 14, 93, 292, 54, '#2c3830', 0, 0.2);
	rect(context, 14, 91, 292, 2, '#4c7c60');
	rect(context, 14, 147, 292, 3, '#5c5c50');
}

function paintShelves(context) {
	//the back of each compartment in the shadow of the board above it
	rect(context, 21, 22, 132, 72, '#8c6440');
	for (const [top, bottom] of [[24, 49], [52, 70], [73, 91]])
		blend(context, 23, top, 128, bottom - top, ['#7c5838', '#ae8a5e', '#bc9a6c'], 8);

	for (const y of shelves) {
		rect(context, 21, y, 132, 3, wood[1]);
		rect(context, 21, y, 132, 1, wood[2]);
	}

	//tinned something: a whole shelf of it, and a pyramid at one end
	for (let x = 26; x < 146; x += 8)
		paintTin(context, x, 42);
	for (const [x, y] of [[30, 35], [38, 35], [46, 35], [34, 28], [42, 28]])
		paintTin(context, x, y);

	//flour, sugar and jars of gherkins
	for (const [index, x] of [25, 34, 43, 52].entries()) {
		rect(context, x, 56, 8, 14, index < 2 ? '#f0ece0' : '#dce4ec');
		rect(context, x, 56, 8, 2, '#c8c4b4');
		rect(context, x + 1, 60, 6, 5, index < 2 ? '#c84038' : '#3c64a8');
		rect(context, x + 2, 62, 4, 1, '#f0ece0');
	}
	for (let x = 64; x < 106; x += 10) {
		rect(context, x, 59, 8, 11, '#8ca454');
		rect(context, x, 57, 8, 2, '#c8a848');
		rect(context, x + 1, 61, 1, 8, '#c0d084');
		for (const [dx, dy] of [[3, 62], [5, 61], [4, 66]])
			rect(context, x + dx, dy, 1, 3, '#5c7434');
	}
	for (let x = 110; x < 148; x += 7) {
		rect(context, x, 62, 6, 8, x % 2 ? '#d8883c' : '#b84c3c');
		rect(context, x, 64, 6, 2, '#f0e4c0');
	}

	//lemonade, rusks and washing powder
	for (let x = 25; x < 74; x += 6) {
		const color = x % 4 === 1 ? '#e8a030' : x % 4 === 3 ? '#c83c48' : '#70a048';
		rect(context, x, 80, 4, 11, color);
		rect(context, x + 1, 75, 2, 5, color);
		rect(context, x + 1, 74, 2, 1, '#f0f0f0');
		rect(context, x, 84, 4, 3, '#f0ece0');
	}
	for (const [x, wide, color, band] of [[82, 14, '#e8c868', '#b84030'], [97, 14, '#e8c868', '#b84030'], [116, 10, '#3c74b8', '#f0f0f0'],
		[127, 10, '#3c74b8', '#f0f0f0'], [138, 10, '#3c74b8', '#f0f0f0']]) {
		rect(context, x, 77, wide, 14, color);
		rect(context, x, 81, wide, 4, band);
		rect(context, x + wide - 1, 77, 1, 14, '#00000030');
	}

	//prices by hand, in crowns
	for (const [x, y, price] of [[70, 49, '19'], [112, 49, '19'], [38, 70, '12'], [80, 70, '24'], [124, 70, '31'],
		[58, 91, '7'], [90, 91, '9'], [126, 91, '45']]) {
		rect(context, x, y, price.length * 4 + 3, 7, '#fcf8e8');
		smallLettering(context, price, x + 2, y + 1, '#b83030');
	}

	//salami on hooks under the last shelf
	for (const x of [32, 40, 48]) {
		rect(context, x + 1, 94, 1, 3, '#d8c8a0');
		rect(context, x, 97, 4, 13, '#8c3430');
		rect(context, x, 97, 1, 13, '#b4584c');
		rect(context, x + 1, 110, 2, 1, '#6c2424');
		for (const y of [100, 104, 108])
			rect(context, x, y, 4, 1, '#d8c8a0');
	}
}

//its label says nothing
function paintTin(context, x, y) {
	rect(context, x, y, 7, 7, '#98a0a8');
	rect(context, x, y, 7, 1, '#d0d8dc');
	rect(context, x, y + 2, 7, 4, '#f4f0e0');
	rect(context, x + 6, y, 1, 7, '#00000040');
}

//strips of plastic instead of a door
function paintStockroom(context) {
	rect(context, 157, 61, 26, 89, '#6c7468');
	blend(context, 159, 63, 22, 87, ['#0c1014', '#181c20', '#262824'], 8);
	rect(context, 161, 118, 12, 32, '#4c3c2c');
	rect(context, 161, 130, 12, 1, '#2c2018');
	for (let x = 159; x < 181; x += 4) {
		rect(context, x, 63, 3, 85 - x % 3, '#9cb8a870');
		rect(context, x, 63, 1, 85 - x % 3, '#dcf0e070');
	}
	rect(context, 158, 50, 24, 9, '#f0ece0');
	smallLettering(context, 'SKLAD', 160, 52, '#3c4c44');
}

//the masks under their sign and a streamer; the dolphin's hook has the oldest price tag
function paintMasks(context) {
	rect(context, 214, 17, 58, 12, '#c83c48');
	rect(context, 215, 18, 56, 10, '#f8e070');
	lettering(context, 'KARNEVAL', 220, 19, '#a02848');

	const sag = x => 22 + Math.round(Math.abs(Math.sin((x - 186) / 118 * Math.PI * 2)) * 10);
	for (const [from, to] of [[186, 214], [272, 304]]) {
		for (let x = from; x < to; x++)
			rect(context, x, sag(x), 1, 1, '#5c5048');
		for (let x = from + 1, flag = 0; x < to - 5; x += 7, flag++)
			polygon(context, [x, sag(x), x + 6, sag(x + 6), x + 3, sag(x + 3) + 6], ['#e04c3c', '#3c88c8', '#58a848', '#e8a030'][flag % 4]);
	}

	rect(context, 188, 39, 116, 3, wood[1]);
	rect(context, 188, 39, 116, 1, wood[2]);
	for (const x of Object.values(hooks)) {
		rect(context, x, 42, 1, 3, ink);
		rect(context, x - 1, 44, 1, 1, ink);
	}
	paintCat(context, hooks.cat);
	paintDevil(context, hooks.devil);
	paintPig(context, hooks.pig);

	track(context, [[287, 43], [296, 44]], '#a09474', 1);
	rect(context, 296, 43, 8, 7, '#c8bc98');
	smallLettering(context, '9', 298, 44, '#8c6c5c');
	rect(context, 297, 49, 6, 1, '#a09474');
}

function paintEyes(context, x, y) {
	for (const dx of [-5, 3]) {
		rect(context, x + dx, y, 3, 2, '#181418');
		rect(context, x + dx, y + 2, 3, 1, '#ffffff40');
	}
}

function paintCat(context, x) {
	polygon(context, [x - 9, 56, x - 8, 44, x - 1, 50], '#c88428');
	polygon(context, [x + 9, 56, x + 9, 44, x + 2, 50], '#c88428');
	ellipse(context, x, 59, 9, 10, '#e8a838');
	ellipse(context, x, 64, 5, 4, '#f8e4c0');
	for (const [dx, wide] of [[-2, 1], [0, 1], [2, 1]])
		rect(context, x + dx, 50, wide, 4, '#a8642c');
	paintEyes(context, x, 57);
	rect(context, x - 1, 61, 3, 2, '#d05060');
	rect(context, x, 63, 1, 2, '#803830');
	for (const y of [62, 65]) {
		rect(context, x - 11, y, 6, 1, '#fcf8ec');
		rect(context, x + 6, y, 6, 1, '#fcf8ec');
	}
}

function paintDevil(context, x) {
	polygon(context, [x - 8, 53, x - 11, 44, x - 4, 50], '#f0e0b0');
	polygon(context, [x + 8, 53, x + 11, 44, x + 4, 50], '#f0e0b0');
	ellipse(context, x, 59, 9, 11, '#a01c24');
	ellipse(context, x - 1, 58, 8, 10, '#d02c2c');
	track(context, [[x - 7, 53], [x - 2, 56]], '#281014', 1);
	track(context, [[x + 7, 53], [x + 2, 56]], '#281014', 1);
	paintEyes(context, x, 57);
	rect(context, x - 1, 59, 3, 4, '#a01c24');
	rect(context, x - 5, 64, 11, 1, '#281014');
	rect(context, x - 4, 65, 2, 1, '#f8f0e0');
	rect(context, x + 3, 65, 2, 1, '#f8f0e0');
	polygon(context, [x - 3, 69, x + 4, 69, x, 76], '#281014');
}

function paintPig(context, x) {
	polygon(context, [x - 9, 54, x - 10, 46, x - 3, 50], '#d87c90');
	polygon(context, [x + 9, 54, x + 10, 46, x + 3, 50], '#d87c90');
	ellipse(context, x, 59, 10, 10, '#e08c9c');
	ellipse(context, x - 1, 58, 9, 9, '#f4acb8');
	paintEyes(context, x, 55);
	ellipse(context, x, 62, 5, 3, '#d87c90');
	rect(context, x - 3, 61, 2, 3, '#8c3c50');
	rect(context, x + 2, 61, 2, 3, '#8c3c50');
	rect(context, x - 3, 67, 7, 1, '#a04c60');
}

//a beak with a smile on it that nobody else on the wall has
function paintDolphin(context) {
	const x = hooks.dolphin;
	polygon(context, [x - 3, 51, x + 1, 43, x + 5, 51], '#3c68a0');
	ellipse(context, x, 58, 9, 10, '#3c68a0');
	ellipse(context, x - 1, 57, 8, 9, '#5a8ac8');
	rect(context, x - 4, 51, 5, 1, '#94bce4');
	paintEyes(context, x, 56);
	ellipse(context, x, 67, 5, 7, '#4c7cb8');
	ellipse(context, x, 70, 4, 4, '#d4e4f0');
	track(context, [[x - 5, 67], [x - 3, 69], [x + 3, 69], [x + 5, 67]], '#2c4870', 1);
	rect(context, x - 1, 63, 1, 1, '#2c4870');
	rect(context, x + 2, 63, 1, 1, '#2c4870');
}

//what is meant for the customers: a rule, baskets to follow it with, bottles to return and notices to read
function paintCustomersSide(context) {
	rect(context, 187, 86, 60, 22, '#3c6cac');
	rect(context, 188, 87, 58, 20, '#f4f0e4');
	lettering(context, 'VSTUP JEN', 191, 88, '#2c4c8c');
	lettering(context, 'S KOŠÍKEM', 191, 98, '#2c4c8c');

	//the baskets
	for (let basket = 0; basket < 4; basket++) {
		const y = 144 - basket * 5;
		polygon(context, [187, y, 211, y, 208, y + 8, 190, y + 8], '#54606c');
		for (let x = 189; x < 210; x += 3)
			rect(context, x, y + 1, 2, 6, '#dce4d4');
		rect(context, 186, y, 26, 1, '#a0acb4');
	}
	track(context, [[188, 129], [190, 121], [208, 121], [210, 129]], '#c83c38', 2);

	//two crates of empty bottles
	for (const y of [123, 138]) {
		for (let x = 221; x < 252; x += 5) {
			rect(context, x, y - 5, 2, 5, '#4c7448');
			rect(context, x - 1, y - 1, 4, 4, '#4c7448');
			rect(context, x, y - 5, 1, 4, '#94b888');
		}
		rect(context, 218, y, 36, 14, '#a83c30');
		rect(context, 218, y, 36, 1, '#d86450');
		rect(context, 218, y + 13, 36, 1, '#601c1c');
		for (const x of [221, 238])
			rect(context, x, y + 5, 13, 5, '#782824');
		rect(context, 230, y + 3, 12, 3, '#601c1c');
	}

	//notices: a lost cat, a flat to swap and somebody who tunes pianos
	rect(context, 251, 85, 17, 25, wood[0]);
	rect(context, 252, 86, 15, 23, '#c8a070');
	for (const [x, y, wide, high, color] of [[253, 87, 6, 8, '#f8f4e8'], [260, 88, 6, 6, '#f8e888'],
		[254, 97, 5, 6, '#b8dcb8'], [260, 96, 6, 9, '#f8f4e8'], [253, 104, 5, 4, '#f0c0b8']]) {
		rect(context, x, y, wide, high, color);
		rect(context, x + 1, y + 2, wide - 2, 1, '#706860');
		rect(context, x + 1, y + high - 2, wide - 3, 1, '#706860');
	}
	rect(context, 261, 99, 4, 3, '#c87c34');

	//the fridge
	rect(context, 271, 87, 33, 62, '#8c98a0');
	rect(context, 271, 87, 32, 60, '#e8ecec');
	rect(context, 274, 98, 26, 42, '#1c3440');
	rect(context, 275, 99, 24, 40, '#a8d0d8');
	rect(context, 274, 89, 26, 7, '#3c78b8');
	smallLettering(context, 'MLEKO', 277, 90, '#f4f8f8');
	for (const [y, colors] of [[110, ['#f8f8f0', '#f8f8f0', '#f8f8f0', '#f0e0a0', '#f0e0a0']],
		[123, ['#e8a030', '#e8a030', '#c83c48', '#c83c48', '#70a048']], [137, ['#f0e070', '#f0e070', '#f8f8f0', '#f8f8f0', '#d8a048']]]) {
		for (const [index, color] of colors.entries()) {
			const x = 276 + index * 4 + (index > 2 ? 2 : 0);
			rect(context, x, y - 8, 3, 8, color);
			rect(context, x, y - 8, 3, 1, '#3c78b8');
		}
		rect(context, 275, y, 24, 1, '#70909c');
	}
	track(context, [[278, 136], [292, 102]], '#f0fcfc60', 2);
	rect(context, 300, 108, 2, 12, '#707c84');
	rect(context, 273, 147, 29, 3, '#3c4448');
}

//the glass case of the counter with what is fresh today, and the till at its end; it stands in front of the shop assistant
function paintCounter(context, time) {
	polygon(context, [22, 131, 150, 131, 155, 128, 26, 128], '#c4ccc4');
	polygon(context, [150, 131, 155, 128, 155, 152, 150, 157], '#54341c');
	rect(context, 22, 131, 128, 26, wood[1]);
	rect(context, 22, 131, 128, 2, '#e4e8e0');
	rect(context, 22, 154, 128, 3, wood[0]);

	rect(context, 24, 134, 88, 18, '#586c70');
	rect(context, 25, 135, 86, 16, '#f4ecc8');
	rect(context, 25, 148, 86, 3, '#d8e0dc');
	for (const [x, y] of [[28, 144], [34, 144], [40, 144], [31, 140], [37, 140]]) {
		ellipse(context, x + 2, y + 2, 3, 2, '#b87434');
		rect(context, x, y + 1, 4, 1, '#e0a860');
	}
	polygon(context, [50, 148, 66, 148, 66, 141, 56, 138], '#f0c040');
	rect(context, 50, 147, 16, 1, '#c89030');
	for (const [x, y] of [[56, 143], [61, 141], [60, 145], [64, 144]])
		rect(context, x, y, 2, 1, '#c89030');
	rect(context, 69, 140, 7, 8, '#b83430');
	rect(context, 70, 141, 5, 6, '#f0d078');
	for (const x of [80, 89, 98]) {
		ellipse(context, x + 3, 144, 4, 4, '#8c3430');
		ellipse(context, x + 3, 144, 3, 3, '#d87868');
		rect(context, x + 2, 143, 1, 1, '#f8e0d0');
		rect(context, x + 4, 145, 1, 1, '#f8e0d0');
	}
	for (const x of [45, 66, 86, 104]) {
		rect(context, x, 148, 7, 3, '#fcf8e8');
		rect(context, x + 2, 149, 3, 1, '#b83030');
	}
	track(context, [[30, 150], [38, 136]], '#ffffff80', 2);
	track(context, [[84, 150], [92, 136]], '#ffffff80', 2);

	for (const x of [116, 134]) {
		rect(context, x, 136, 14, 16, wood[0]);
		rect(context, x + 1, 137, 12, 14, '#8c6040');
	}

	paintScales(context);
	paintBatteries(context);
	paintRabbit(context, time);
	paintTill(context);
}

function paintScales(context) {
	rect(context, 28, 127, 20, 3, '#8c9498');
	rect(context, 33, 121, 10, 7, '#c83c38');
	polygon(context, [29, 122, 38, 112, 47, 122], '#d84c44');
	polygon(context, [32, 121, 38, 114, 44, 121], '#f8f8f0');
	track(context, [[38, 121], [36, 116]], ink, 1);
	rect(context, 26, 119, 8, 1, '#d0d8dc');
	rect(context, 43, 119, 8, 1, '#d0d8dc');
}

function paintBatteries(context) {
	rect(context, 70, 109, 14, 20, '#3c4448');
	rect(context, 71, 110, 12, 4, '#e8c030');
	smallLettering(context, 'AA', 73, 109, ink);
	for (const y of [116, 123]) {
		for (const x of [72, 75, 78, 81]) {
			rect(context, x, y, 2, 5, '#242428');
			rect(context, x, y, 2, 2, '#d88c3c');
			rect(context, x, y - 1, 1, 1, '#d0d0d0');
		}
	}
}

//a toy rabbit on the last of its battery: a few beats, slower and slower, and a long rest
function paintRabbit(context, time) {
	const moment = time % 7000,
		beats = [0, 260, 560, 920, 1360, 1960, 2800],
		beat = beats.findLastIndex(start => moment >= start),
		down = moment - beats[beat] < 130,
		tired = moment > 3200,
		sink = tired ? 1 : 0;

	rect(context, 55, 113 + sink, 2, 5, '#f0a8c0');
	rect(context, tired ? 60 : 59, 113 + sink + (tired ? 2 : 0), 2, tired ? 3 : 5, '#f0a8c0');
	rect(context, 54, 117 + sink, 8, 5, '#f4b8cc');
	rect(context, 56, 119 + sink, 1, tired ? 1 : 2, ink);
	rect(context, 59, 119 + sink, 1, tired ? 1 : 2, ink);
	rect(context, 57, 121 + sink, 2, 1, '#c84c6c');
	rect(context, 54, 122 + sink, 8, 6 - sink, '#f0a8c0');
	rect(context, 54, 127, 3, 2, '#f4b8cc');
	rect(context, 59, 127, 3, 2, '#f4b8cc');
	rect(context, 54, 124, 8, 4, '#c83038');
	rect(context, 55, 123, 6, 1, '#f8f4e8');
	for (const [x, beating] of [[53, beat % 2 === 0], [62, beat % 2 === 1]]) {
		const y = down && beating ? 122 : tired ? 123 : 119;
		rect(context, x, y, 1, 3, '#8c6040');
		rect(context, x + (x < 58 ? 1 : -1), y, 1, 1, '#f8f4e8');
	}
}

function paintTill(context) {
	rect(context, 127, 121, 22, 9, '#b8b4a4');
	rect(context, 127, 127, 22, 3, '#8c8878');
	polygon(context, [128, 121, 131, 114, 146, 114, 148, 121], '#d0ccbc');
	rect(context, 132, 109, 14, 6, '#54544c');
	rect(context, 133, 110, 12, 4, '#142418');
	smallLettering(context, '19', 137, 109, '#70e878');
	for (const x of [132, 135, 138, 141]) {
		rect(context, x, 116, 2, 1, '#54544c');
		rect(context, x, 118, 2, 1, x === 141 ? '#c83c38' : '#54544c');
	}
	rect(context, 137, 128, 3, 1, ink);
}

//the shadows of people who pass the shop window, a fly that likes salami, and a fridge that hums itself loose
function paintLife(context, time) {
	context.save();
	context.beginPath();
	for (let at = 0; at < daylight.length; at += 2)
		context.lineTo(daylight[at], daylight[at + 1]);
	context.clip();
	for (const [period, offset, dir, size] of [[11000, 0, 1, 1], [17000, 6000, -1, 0.8], [23000, 15000, 1, 1.2]]) {
		const passed = (time + offset) % period / 4200;
		if (passed < 1) {
			const x = Math.round(dir > 0 ? 30 + passed * 260 : 290 - passed * 260),
				step = Math.floor(time / 220) % 2 * 4;

			polygon(context, [x - 11 * size, 200, x - 7 * size, 180, x + 7 * size, 180, x + 11 * size, 200], '#28203450');
			polygon(context, [x - 7 * size + step, 180, x - 4 * size, 170, x + 4 * size, 170, x + 7 * size + step, 180], '#28203450');
			ellipse(context, x, Math.round(168 - size * 2), Math.round(4 * size), 2, '#28203450');
		}
	}
	context.restore();

	const round = time / 420,
		resting = time % 8000 > 5600;

	rect(context, resting ? 49 : Math.round(42 + Math.cos(round) * 13 + Math.sin(round * 2.7) * 3),
		resting ? 102 : Math.round(103 + Math.sin(round * 1.6) * 7), 1, 1, '#181418');

	const swing = Math.round(Math.sin(time / 130) * (time % 9000 < 5000 ? 1.4 : 0));
	track(context, [[301, 120], [301 + swing, 124]], '#f0f0e8', 1);
	rect(context, 299 + swing, 124, 5, 6, '#f8e070');
	rect(context, 300 + swing, 126, 3, 1, '#b83030');
	if (time % 9000 < 5000 && Math.floor(time / 60) % 2)
		rect(context, 303, 88, 1, 59, '#e8ecec');
}
