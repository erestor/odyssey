import { rect } from '../engine/paint.js';

//hats of the placeholder figures, painted on a head that starts at the row 0, has its eyes in the row 6 and is 8 pixels wide;
//there are 5 rows of room above it
const felt = '#16161e',
	edge = '#3a3a48';

//the cocked hat of the Emperor, worn with its corners over the shoulders, plain but for the cockade
export function emperorHat(context, facing) {
	if (facing === 'E') {
		rect(context, 6, -4, 5, 1, edge);
		rect(context, 4, -3, 8, 1, felt);
		rect(context, 3, -2, 10, 2, felt);
		rect(context, 2, 0, 12, 2, felt);
		rect(context, 1, 2, 14, 1, felt);
		paintCockade(context, 7, '#3050b0', '#f0f0f0', '#d03030');
		return;
	}

	paintBroad(context, edge);
	if (facing === 'S')
		paintCockade(context, 10, '#3050b0', '#f0f0f0', '#d03030');
}

//the cocked hat of a British officer, worn with a corner over the nose, edged with gold lace and with a plume
export function officerHat(context, facing) {
	if (facing === 'E') {
		paintBroad(context, '#c8a848');
		paintCockade(context, 7, '#c8a848', felt, '#c8a848');
	}
	else {
		paintEnd(context);
		rect(context, 7, -1, 2, 3, '#c8a848');
	}

	rect(context, 10, -5, 2, 3, '#f0f0f0');
	rect(context, 10, -2, 2, 2, '#d03030');
}

//the hat seen on its broad side, its corners hanging a little
function paintBroad(context, lace) {
	rect(context, 5, -4, 6, 1, lace);
	rect(context, 3, -3, 10, 1, lace);
	rect(context, 5, -3, 6, 1, felt);
	rect(context, 2, -2, 12, 1, felt);
	rect(context, 1, -1, 14, 1, felt);
	rect(context, 0, 0, 16, 3, felt);
	rect(context, 0, 3, 3, 1, felt);
	rect(context, 13, 3, 3, 1, felt);
	rect(context, 3, 2, 10, 1, lace);
}

//the hat seen on its end, one corner towards the camera
function paintEnd(context) {
	rect(context, 6, -4, 5, 2, felt);
	rect(context, 5, -2, 7, 2, felt);
	rect(context, 4, 0, 9, 3, felt);
	rect(context, 8, -3, 1, 5, edge);
}

function paintCockade(context, x, left, middle, right) {
	rect(context, x, -2, 1, 3, left);
	rect(context, x + 1, -2, 1, 3, middle);
	rect(context, x + 2, -2, 1, 3, right);
}

//feathers in a band, and the necklace of teeth below
export function chiefHat(context, facing) {
	for (const [x, y, color] of [[3, -2, '#3c8484'], [5, -4, '#c83c28'], [7, -5, '#e0a838'], [9, -4, '#c83c28'], [11, -2, '#3c8484']]) {
		rect(context, x, y, 2, 4 - y, color);
		rect(context, x, y, 1, 1, '#f0e4c8');
	}

	rect(context, 3, 2, 10, 2, '#24180c');
	rect(context, 4, 2, 8, 1, '#e0a838');
	if (facing === 'N')
		return;

	rect(context, 4, 13, 8, 1, '#24180c');
	for (let x = 4; x < 12; x += 2)
		rect(context, x, 14, 1, x === 6 || x === 8 ? 3 : 2, '#f0e4c8');
}

//a fisherman's hat in camouflage, and what else he has brought for a day off: the submachine gun on his back
export function anglerGear(context, facing) {
	paintGun(context, facing);

	const [left, wide] = facing === 'E' ? [3, 11] : [2, 12];
	rect(context, left + 2, -2, wide - 4, 3, '#6c7c40');
	rect(context, left, 1, wide, 2, '#4c5c2c');
	rect(context, left + 3, -2, 2, 2, '#4c5c2c');
	rect(context, left + 6, -1, 2, 2, '#948050');
	rect(context, left + 1, 1, 3, 1, '#948050');
	rect(context, left + wide - 4, 0, 1, 2, '#e04c3c');
}

//the guard's beret, pulled down on one side, and the same gun
export function guardGear(context, facing) {
	const east = facing === 'E';
	paintGun(context, facing);
	rect(context, 4, -2, east ? 7 : 8, 2, '#7c2c2c');
	rect(context, east ? 2 : 3, 0, 10, 2, '#7c2c2c');
	rect(context, 5, -2, 4, 1, '#a44840');
	rect(context, east ? 2 : 12, 1, 2, 3, '#5c1c20');
	if (facing !== 'N')
		rect(context, 9, 0, 2, 2, '#e0c048');
}

//the old lady of Charvatská: a white bun, round glasses, a crocheted shawl with a frill, and an apron with a pocket
export function grannyGear(context, facing) {
	const wool = '#f0c8d8',
		cotton = '#f4f0e4',
		east = facing === 'E';

	rect(context, east ? 2 : 6, -3, 4, 4, '#e8e8e8');
	rect(context, east ? 2 : 6, 0, 4, 1, '#b8b8c0');
	const [left, wide] = east ? [4, 8] : [2, 12];
	rect(context, left, 12, wide, 6, wool);
	for (let x = left; x < left + wide; x += 2) {
		rect(context, x, 14, 1, 1, '#b05c88');
		rect(context, x + 1, 16, 1, 1, '#b05c88');
		rect(context, x, 18, 1, 1, wool);
	}

	if (facing === 'N')
		return;

	rect(context, east ? 9 : 4, 22, east ? 3 : 8, 14, cotton);
	if (east)
		return;

	rect(context, 4, 21, 8, 1, '#c87898');
	rect(context, 6, 26, 4, 3, '#dcd4c0');
	for (const [x, y] of [[5, 24], [10, 24], [5, 31], [9, 33]])
		rect(context, x, y, 1, 1, '#d85068');

	for (const x of [5, 8]) {
		rect(context, x, 5, 3, 1, '#a88838');
		rect(context, x, 8, 3, 1, '#a88838');
	}
	rect(context, 7, 6, 2, 1, '#a88838');
}

//the shop assistant's bun and apron, and the glasses low on her nose, so that she can look over them
export function shopGear(context, facing) {
	const hair = '#c89444',
		white = '#f4f0e4';

	if (facing === 'E') {
		rect(context, 1, 0, 4, 4, hair);
		rect(context, 8, 14, 3, 17, white);
		rect(context, 9, 8, 4, 1, '#34486c');
		return;
	}

	rect(context, 5, -3, 6, 3, hair);
	rect(context, 6, -3, 3, 1, '#f0cc88');
	if (facing === 'N') {
		rect(context, 3, 22, 10, 2, white);
		rect(context, 6, 24, 1, 5, white);
		rect(context, 9, 24, 1, 5, white);
		return;
	}

	rect(context, 5, 15, 6, 8, white);
	rect(context, 4, 22, 8, 9, white);
	rect(context, 5, 8, 2, 1, '#34486c');
	rect(context, 9, 8, 2, 1, '#34486c');
	rect(context, 7, 8, 2, 1, '#8c98a8');
}

//The receptionist of Orion: a bun, a white blouse with a badge, a navy skirt, and a clipboard held to her chest, so that nobody reads it.
export function officeGear(context, facing, talking) {
	const hair = '#e0c060',
		shine = '#f4e090',
		navy = '#28305c',
		skin = '#e8b890';

	if (facing === 'E') {
		rect(context, 1, 1, 4, 4, hair);
		rect(context, 2, 1, 2, 1, shine);
		rect(context, 7, 0, 3, 1, shine);
		rect(context, 5, 27, 6, 3, navy);
		rect(context, 4, 30, 8, 9, navy);
		rect(context, 10, 16, 3, 10, '#8c6038');
		rect(context, 12, 16, 1, 10, '#f4f4ec');
		rect(context, 7, 19, 5, 3, '#d0d0dc');
		rect(context, 11, 19, 2, 3, skin);
		rect(context, 10, 9, 2, 1, talking ? '#802020' : '#c83848');
		return;
	}

	rect(context, 3, 27, 10, 3, navy);
	rect(context, 3, 30, 10, 9, navy);
	rect(context, 5, -3, 6, 3, hair);
	rect(context, 6, -3, 3, 1, shine);
	if (facing === 'N') {
		rect(context, 4, 8, 8, 4, skin);
		rect(context, 7, 30, 1, 9, '#1c2244');
		return;
	}

	rect(context, 6, 1, 4, 1, shine);
	rect(context, 6, 12, 4, 3, skin);
	rect(context, 7, 10, 2, 1, talking ? '#802020' : '#c83848');
	rect(context, 4, 17, 8, 10, '#8c6038');
	rect(context, 4, 17, 8, 1, '#a87c50');
	rect(context, 7, 16, 2, 2, '#b0b8c0');
	rect(context, 1, 22, 2, 7, '#d0d0dc');
	rect(context, 13, 22, 2, 7, '#d0d0dc');
	rect(context, 2, 21, 4, 3, '#f0f0f8');
	rect(context, 10, 23, 4, 3, '#f0f0f8');
	rect(context, 5, 21, 2, 3, skin);
	rect(context, 9, 23, 2, 3, skin);
	rect(context, 10, 14, 3, 2, '#3060c0');
	rect(context, 10, 14, 3, 1, '#f4f4f4');
}

//Penguin, dressed like his house and as round: a black cardigan that does not close over a white shirt, and a pilot's headset.
//He rocks from side to side as he walks.
export function penguinGear(context, facing, talking, step) {
	const black = '#1a1c26',
		shine = '#3c4256',
		white = '#f4f2ea',
		skin = '#e8b080',
		rock = [0, 1, 0, -1][step];

	if (facing === 'E') {
		rect(context, 4, 14, 8, 17, black);
		rect(context, 3, 18 + rock, 2, 11, black);
		rect(context, 11, 15, 2, 15, white);
		rect(context, 13, 18 + rock, 2, 10, white);
		rect(context, 14, 19 + rock, 1, 8, '#c8ccd4');
		rect(context, 6 - rock, 16, 4, 11, shine);
		rect(context, 6 - rock, 27, 4, 3, skin);
	}
	else {
		rect(context, 2, 14, 12, 17, black);
		rect(context, 1, 18 + rock, 14, 10, black);
		if (facing === 'S') {
			rect(context, 6, 13, 4, 18, white);
			rect(context, 5, 17, 6, 12, white);
			for (const y of [17, 21, 25])
				rect(context, 8, y, 1, 1, '#8890a0');
			rect(context, 7, 13, 2, 2, '#f0a020');
		}
		for (const [x, up] of [[0, rock], [14, -rock]]) {
			rect(context, x, 17 + up, 2, 10, shine);
			rect(context, x, 27 + up, 2, 3, skin);
		}
	}

	//the headset over slicked hair, with its microphone
	const [left, right] = facing === 'E' ? [6, 6] : [3, 11];
	rect(context, facing === 'E' ? 6 : 4, -1, facing === 'E' ? 2 : 8, 1, '#a0a8b4');
	for (const x of new Set([left, right])) {
		rect(context, x, 0, 2, 4, '#a0a8b4');
		rect(context, x, 4, 2, 5, '#20242c');
		rect(context, x, 5, 2, 2, '#f0a020');
	}
	if (facing === 'N')
		return;

	const mouth = facing === 'E' ? 10 : 7;
	rect(context, left + 1, 9, mouth - left, 1, '#586070');
	rect(context, mouth - 1, 9, 2, 1, '#20242c');
	rect(context, mouth, 10, 2, 1, talking ? '#802020' : '#c08860');
}

//Bob the hermit: hair to the shoulders, a headset of old leather, a knitted jumper darned at the elbows, and gloves without fingers
export function hermitGear(context, facing, talking) {
	const hair = '#8a6a3a',
		knit = '#802020',
		darn = '#6c8c5c',
		wool = '#74706c',
		leather = '#5c4028';

	if (facing === 'E') {
		rect(context, 3, 3, 3, 14, hair);
		rect(context, 4, 17, 2, 2, hair);
		for (const y of [17, 21, 25])
			rect(context, 5, y, 6, 1, knit);
		rect(context, 7, 20, 3, 3, darn);
		rect(context, 7, 25, 3, 2, wool);
		rect(context, 6, -1, 2, 1, leather);
		rect(context, 6, 0, 2, 4, leather);
		rect(context, 6, 4, 2, 5, '#3c2a1c');
		return;
	}

	for (const y of [17, 21, 25])
		rect(context, 3, y, 10, 1, knit);
	for (const x of [1, 13]) {
		rect(context, x, 20, 2, 3, darn);
		rect(context, x, 25, 2, 2, wool);
	}
	rect(context, 4, -1, 8, 1, leather);
	for (const x of [3, 11]) {
		rect(context, x, 0, 2, 4, leather);
		rect(context, x, 4, 2, 5, '#3c2a1c');
	}
	if (facing === 'N') {
		rect(context, 3, 9, 10, 9, hair);
		rect(context, 4, 18, 8, 2, hair);
		rect(context, 6, 10, 1, 9, '#6c5028');
		rect(context, 9, 9, 1, 10, '#6c5028');
		return;
	}

	rect(context, 2, 9, 2, 8, hair);
	rect(context, 12, 9, 2, 8, hair);
	rect(context, 7, 10, 2, 1, talking ? '#802020' : '#6c5028');
}

//the pizza seller: a white cap and apron, a red neckerchief and a moustache
export function bakerGear(context, facing, talking) {
	const white = '#f8f8f0',
		shade = '#d0d0c8';

	if (facing === 'E') {
		rect(context, 4, -3, 8, 4, white);
		rect(context, 4, 0, 8, 1, shade);
		rect(context, 9, 15, 2, 16, white);
		rect(context, 9, 9, 3, 1, '#2a1a10');
		rect(context, 7, 12, 4, 2, '#c03028');
		return;
	}

	rect(context, 4, -3, 8, 3, white);
	rect(context, 3, -4, 10, 2, white);
	rect(context, 4, 0, 8, 1, shade);
	if (facing === 'N')
		return;

	rect(context, 5, 9, 6, 1, '#2a1a10');
	rect(context, 4, 10, 1, 1, '#2a1a10');
	rect(context, 11, 10, 1, 1, '#2a1a10');
	rect(context, 7, 10, 2, 1, talking ? '#802020' : '#c08860');
	rect(context, 5, 12, 6, 2, '#c03028');
	rect(context, 4, 16, 8, 15, white);
	rect(context, 5, 14, 1, 2, shade);
	rect(context, 10, 14, 1, 2, shade);
	rect(context, 4, 22, 8, 1, shade);
	rect(context, 6, 25, 4, 3, shade);
}

//Marinel: an open checked shirt over a T-shirt with a print, and hair that does what it wants
export function heroGear(context, facing, talking, step) {
	const hair = '#4a2c14',
		check = '#7e2824',
		cotton = '#e8e4d8',
		shade = '#c08860';

	if (facing === 'E') {
		rect(context, 11, 0, 1, 3, hair);
		rect(context, 8, 3, 3, 1, hair);
		rect(context, 9, -1, 2, 1, hair);
		rect(context, 3, 3, 1, 3, hair);
		rect(context, 5, 18, 2, 1, check);
		rect(context, 5, 23, 2, 1, check);
		rect(context, 10, 13, 1, 2, cotton);
		if (step !== 1)
			rect(context, 10, 15, 1, 16, cotton);
		return;
	}

	context.clearRect(4, 0, 1, 1);
	context.clearRect(11, 0, 1, 1);
	rect(context, 9, facing === 'N' ? 0 : -1, 2, 1, hair);
	rect(context, 3, 2, 1, 2, hair);
	rect(context, 12, 1, 1, 3, hair);
	for (const y of [17, 22]) {
		rect(context, 3, y, 3, 1, check);
		rect(context, 10, y, 3, 1, check);
	}
	rect(context, 12, 14, 1, 17, check);
	if (facing === 'N')
		return;

	rect(context, 5, 3, 3, 1, hair);
	rect(context, 3, 5, 1, 2, '#e8b080');
	rect(context, 12, 5, 1, 2, shade);
	rect(context, 11, 7, 1, 4, shade);
	rect(context, 8, 8, 1, 1, shade);
	context.clearRect(4, 11, 1, 1);
	context.clearRect(11, 11, 1, 1);
	rect(context, 6, 13, 4, 18, cotton);
	rect(context, 6, 13, 4, 1, '#c8c4b8');
	rect(context, 7, 18, 2, 2, '#e0a020');
}

//the clerk of Video-Boss, who sings in a black metal band: a frown, a mouth in his beard, and the sign of the band on his chest
export function metalGear(context, facing, talking) {
	const mouth = talking ? '#802020' : '#5c2c24';
	if (facing === 'E')
		rect(context, 10, 9, 2, 1, mouth);
	if (facing !== 'S')
		return;

	rect(context, 7, 10, 2, 1, mouth);

	rect(context, 5, 5, 2, 1, '#2a2420');
	rect(context, 9, 5, 2, 1, '#2a2420');
	rect(context, 6, 22, 4, 1, '#e8e8e8');
	rect(context, 6, 27, 4, 1, '#e8e8e8');
	rect(context, 5, 23, 1, 4, '#e8e8e8');
	rect(context, 10, 23, 1, 4, '#e8e8e8');
	rect(context, 7, 23, 2, 1, '#e8e8e8');
	rect(context, 6, 25, 4, 1, '#e8e8e8');
	rect(context, 7, 26, 1, 1, '#e8e8e8');
}

//the salesman of Vision: a white shirt and a tie under his jacket, a name tag, and hair combed flat
export function suitGear(context, facing) {
	if (facing === 'N')
		return;

	if (facing === 'E') {
		rect(context, 10, 13, 1, 8, '#f0f0f0');
		rect(context, 10, 15, 1, 5, '#a02828');
		rect(context, 5, 1, 4, 1, '#5c4430');
		return;
	}

	rect(context, 6, 13, 4, 6, '#f0f0f0');
	rect(context, 7, 13, 2, 8, '#a02828');
	rect(context, 5, 13, 1, 7, '#183060');
	rect(context, 10, 13, 1, 7, '#183060');
	rect(context, 4, 17, 2, 1, '#f8f8f8');
	rect(context, 5, 1, 5, 1, '#5c4430');
	rect(context, 8, 0, 1, 3, '#1c1410');
}

//a New York policeman: the cap with its badge, a badge on the chest and the belt
export function copGear(context, facing) {
	const side = facing === 'E';
	rect(context, side ? 4 : 3, -1, side ? 8 : 10, 3, '#1a2444');
	rect(context, side ? 4 : 3, 28, side ? 8 : 10, 2, '#101010');
	if (facing === 'N')
		return;

	rect(context, side ? 9 : 4, 2, side ? 4 : 8, 1, '#0c1020');
	rect(context, side ? 10 : 7, 0, side ? 1 : 2, 1, '#e8c848');
	rect(context, side ? 9 : 10, 16, side ? 1 : 2, 2, '#e8c848');
	rect(context, side ? 10 : 7, 28, side ? 1 : 2, 2, '#c8c8c8');
}

//the customs officer: a dark tie, shoulder straps and a badge
export function customsGear(context, facing) {
	if (facing === 'N')
		return;

	const side = facing === 'E';
	rect(context, side ? 10 : 7, 13, side ? 1 : 2, 7, '#2a3a5a');
	rect(context, side ? 6 : 3, 13, 2, 1, '#2a3a5a');
	rect(context, side ? 9 : 10, 16, side ? 1 : 2, 2, '#e8c848');
	if (!side)
		rect(context, 11, 13, 2, 1, '#2a3a5a');
}

//Fuk: glasses, grey hair over the ears and the roll neck of a black jumper
export function fukGear(context, facing) {
	if (facing === 'N') {
		rect(context, 4, 8, 8, 4, '#9a9a9a');
		return;
	}

	if (facing === 'E') {
		rect(context, 4, 4, 2, 7, '#9a9a9a');
		rect(context, 6, 6, 3, 1, '#20202a');
		rect(context, 9, 5, 3, 1, '#20202a');
		rect(context, 9, 8, 2, 1, '#20202a');
		rect(context, 6, 12, 5, 2, '#16161c');
		return;
	}

	rect(context, 3, 4, 1, 6, '#9a9a9a');
	rect(context, 12, 4, 1, 6, '#9a9a9a');
	rect(context, 4, 5, 8, 1, '#20202a');
	rect(context, 5, 8, 2, 1, '#20202a');
	rect(context, 9, 8, 2, 1, '#20202a');
	rect(context, 6, 12, 4, 2, '#16161c');
}

//Shadow's jacket: rows of feathers that are little metal fans, a big one on each shoulder, and a crest to match
export function featherJacket(context, facing) {
	const east = facing === 'E',
		[left, wide] = east ? [4, 8] : [3, 10];

	for (let row = 0; row < 5; row++) {
		for (let x = left - row % 2; x < left + wide; x += 3) {
			const from = Math.max(left, x),
				width = Math.min(left + wide, x + 3) - from;

			rect(context, from, 14 + row * 3, width, 3, row % 2 ? '#6c98ac' : '#88b8c8');
			rect(context, from, 16 + row * 3, width, 1, '#385464');
			rect(context, Math.min(x + 1, left + wide - 1), 14 + row * 3, 1, 2, '#d8f0f8');
		}
	}

	//the fans on the shoulders
	for (const [x, dir] of east ? [[7, -1]] : [[3, -1], [12, 1]]) {
		for (const [out, y, high] of [[0, 10, 6], [1, 9, 7], [2, 9, 8], [3, 10, 8], [4, 12, 6]])
			rect(context, x + out * dir, y, 1, high, out % 2 ? '#2c4454' : '#f0f8fc');
		rect(context, x, 15, 1, 2, '#e0c060');
	}

	for (const [x, y, color] of [[5, -2, '#88b8c8'], [7, -4, '#e8f4fc'], [9, -3, '#6c98ac'], [10, -1, '#c8e4f0']])
		rect(context, x - (east ? 2 : 0), y, 2, 3 - y, color);
}

//a submachine gun on the back, with its strap across the chest
function paintGun(context, facing) {
	const steel = '#282c30',
		shine = '#70787c',
		strap = '#8c7848';

	if (facing === 'E') {
		rect(context, 2, 11, 3, 13, steel);
		rect(context, 3, 8, 1, 3, steel);
		rect(context, 0, 17, 2, 6, steel);
		rect(context, 2, 24, 2, 4, '#6c4828');
		rect(context, 4, 12, 1, 8, shine);
		rect(context, 5, 14, 2, 1, strap);
		rect(context, 7, 15, 2, 2, strap);
		rect(context, 9, 17, 2, 2, strap);
	}
	else if (facing === 'N') {
		for (let step = 0; step < 10; step++)
			rect(context, 2 + step, 26 - step, 3, 2, step < 3 ? '#6c4828' : steel);
		rect(context, 12, 13, 2, 4, steel);
		rect(context, 9, 21, 2, 5, steel);
	}
	else {
		rect(context, 12, 9, 2, 4, steel);
		for (let step = 0; step < 9; step++)
			rect(context, 11 - step, 13 + step, 2, 1, strap);
	}
}
