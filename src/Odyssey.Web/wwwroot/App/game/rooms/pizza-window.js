import { blend, ellipse, fade, finish, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { lettering, paintChimneySmoke, partPainter, smallLettering } from '../view.js';

//the pizza window by I. P. Pavlova, with the mailbox next to it
export default {
	name: 'Pizza window',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'pigeons',
			baseline: 163,
			draw: paintPigeons
		},
		{
			id: 'life',
			baseline: 161,
			draw: paintLife
		},
		{
			id: 'tram',
			baseline: 300,
			draw: paintTramShadow
		},
		{
			id: 'kiosk',
			name: 'Pizza window',
			x: 100,
			y: 130,
			width: 120,
			height: 26,
			baseline: 160,
			draw: paintCounter,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('A pizza window. Margherita, salami, and a "special" nobody asks about.'),
			interact: g => g.say('Better ask the seller.')
		},
		{
			id: 'mailbox',
			name: 'Mailbox',
			x: 250,
			y: 112,
			width: 18,
			height: 30,
			walkTo: { x: 258, y: 170, dir: 'N' },
			look: g => g.say('A mailbox. Collection every morning, it says.'),
			interact: g => g.say('I have nothing to post.'),
			useItem: {
				registrationCard: g => g.say('Without the password it\'s just a card with a plane on it.'),
				filledCard: postCard
			}
		}
	]
};

//the pizza for Cpt. Vlada, paid from the wallet; the special is a margherita with an olive
export async function orderPizza(g) {
	if (g.has('pizza')) {
		await g.say('pizzaSeller', 'You\'ve got one already. Eat it while it\'s hot.');
		await g.say('It\'s not for me.');
		return;
	}

	const answers = ['Margherita.', 'Salami.', 'The special.', 'Not now, thanks.'];
	await g.say('pizzaSeller', 'Pizza? Margherita, salami, or the special.');
	const choice = await g.choose(answers);
	await g.say(answers[choice]);
	if (choice === 3)
		return;

	if (choice === 2)
		await g.say('pizzaSeller', 'Nobody orders the special. It\'s a margherita with an olive.');

	g.sound('coins');
	await g.narrate('Marinel pays from the wallet.');
	await g.say('pizzaSeller', 'In a box. Don\'t tilt it.');
	g.give('pizza');
}

async function postCard(g) {
	g.sound('letterbox');
	g.take('filledCard');
	g.setFlag('cardPosted');
	await g.narrate('Marinel posts the card to Spectral Software.');
	await g.say('Collection every morning. I\'ll sleep on it.');
}

const hatch = [112, 86, 96, 44], //the opening of the window
	birds = [{ x: 236, y: 163, dir: -1 }, { x: 246, y: 167, dir: 1 }, { x: 229, y: 169, dir: 1 }];

let scared = -Infinity; //when the pigeons last flew up

//the tiled front under the sill, with what stands on the sill; it hides the seller's legs
function paintCounter(context) {
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 19; column++)
			rect(context, 103 + column * 6, 132 + row * 6, 6, 6, (row + column) % 2 ? '#e8e4d8' : '#b83c30');
	}
	for (let x = 103; x < 217; x += 6)
		rect(context, x, 132, 1, 24, '#00000028');
	rect(context, 103, 132, 114, 2, '#00000040');
	rect(context, 98, 127, 124, 5, '#d8d4c8');
	rect(context, 98, 127, 124, 1, '#f4f0e8');
	rect(context, 98, 131, 124, 1, '#989488');

	//a slice under a glass bell, the napkins and the till
	rect(context, 118, 125, 16, 2, '#a8acb0');
	polygon(context, [120, 125, 131, 125, 126, 119], '#e8b848');
	rect(context, 124, 122, 2, 2, '#c03028');
	polygon(context, [118, 125, 120, 117, 131, 117, 133, 125], '#ffffff30');
	rect(context, 188, 119, 8, 8, '#a8acb0');
	rect(context, 189, 117, 6, 3, '#f4f4f0');
	rect(context, 200, 118, 14, 9, '#50545c');
	rect(context, 202, 114, 10, 4, '#70747c');
	rect(context, 203, 115, 8, 2, '#80e080');
}

function paintBackground(context, width, height) {
	paintWall(context, width);
	paintNeighbours(context);
	paintKitchen(context);
	paintWindow(context);
	paintMailbox(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#f8e0b0', shade: '#2a2440', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the wall of a tenement at I. P. Pavlova: plaster with a moulding, a plinth of stone, the street sign and the drainpipe
function paintWall(context, width) {
	const random = seeded(59);

	blend(context, 0, 0, width, 134, ['#c8b48c', '#d4c098', '#c4ae86'], 12);
	speckle(context, 0, 0, width, 134, '#b8a47c', 500, 3);
	speckle(context, 0, 0, width, 134, '#dccaa4', 300, 4);
	for (const [x, y, wide, high] of [[232, 62, 14, 9], [12, 100, 9, 12], [296, 118, 12, 8]]) {
		ellipse(context, x, y, wide, high, '#b09c78');
		ellipse(context, x + 1, y + 1, wide - 3, high - 3, '#a08060', '#b09c78', 0.5);
	}
	rect(context, 0, 26, width, 3, '#e0d0ac');
	rect(context, 0, 29, width, 2, '#a8946c');
	rect(context, 0, 31, width, 1, '#00000020');

	rect(context, 0, 134, width, 22, '#8c8880');
	for (let row = 0; row < 2; row++) {
		for (let x = -row * 14; x < width; x += 28) {
			rect(context, x, 134 + row * 11, 27, 10, ['#989488', '#8c8880', '#a09c90'][Math.floor(random() * 3)]);
			rect(context, x, 134 + row * 11, 27, 1, '#b4b0a4');
		}
	}
	rect(context, 0, 133, width, 2, '#b4b0a4');

	rect(context, 68, 0, 5, 150, '#7c8488');
	rect(context, 68, 0, 1, 150, '#a8b0b4');
	rect(context, 72, 0, 1, 150, '#5c6468');
	for (const y of [20, 74, 128])
		rect(context, 66, y, 9, 2, '#5c6468');
	polygon(context, [68, 150, 73, 150, 78, 156, 72, 156], '#7c8488');

	rect(context, 224, 38, 82, 14, '#f4f0e8');
	rect(context, 225, 39, 80, 12, '#b02020');
	lettering(context, 'I. P. Pavlova', 229, 41, '#f4f0e8');
}

//the house door with its bells on one side, a shop with the blind down on the other, and the table to eat at
function paintNeighbours(context) {
	rect(context, 16, 58, 46, 98, '#a8946c');
	rect(context, 19, 61, 40, 95, '#4c3424');
	polygon(context, [19, 76, 39, 61, 59, 76], '#5c4430');
	rect(context, 22, 64, 34, 12, '#2c3844');
	rect(context, 38, 61, 2, 95, '#2c1c14');
	for (const x of [22, 42]) {
		rect(context, x, 82, 14, 30, '#5c4430');
		rect(context, x + 2, 84, 10, 26, '#3c2a1c');
		rect(context, x, 118, 14, 32, '#5c4430');
		rect(context, x + 2, 120, 10, 28, '#3c2a1c');
	}
	rect(context, 41, 112, 2, 6, '#c8a848');
	rect(context, 19, 152, 40, 4, '#787468');
	rect(context, 3, 92, 10, 22, '#a8acb0');
	rect(context, 4, 93, 8, 20, '#30343c');
	for (let bell = 0; bell < 6; bell++) {
		rect(context, 5, 94 + bell * 3, 4, 2, '#e8e4d0');
		rect(context, 10, 94 + bell * 3, 1, 2, '#c8a848');
	}
	rect(context, 30, 46, 14, 9, '#28488c');
	smallLettering(context, '12', 33, 48, '#f4f0e8');

	rect(context, 280, 70, 40, 64, '#5c4430');
	rect(context, 283, 73, 37, 58, '#d8d0b8');
	for (let y = 76; y < 131; y += 4)
		rect(context, 283, y, 37, 1, '#b0a890');
	rect(context, 300, 129, 3, 4, '#a8acb0');
	rect(context, 280, 60, 40, 10, '#3c5c48');
	lettering(context, 'OPRAVY', 284, 61, '#e8e0c0');

	//the table
	rect(context, 88, 128, 2, 26, '#8c9094');
	rect(context, 82, 154, 14, 2, '#6c7074');
	rect(context, 78, 125, 22, 3, '#e8e4d8');
	rect(context, 78, 128, 22, 1, '#989488');
	rect(context, 91, 119, 5, 6, '#a8acb0');
	rect(context, 92, 117, 3, 3, '#f4f4f0');
	rect(context, 82, 121, 3, 4, '#c03028');
	rect(context, 82, 120, 3, 1, '#f4f0e8');
}

//behind the window: the brick oven, a board with dough, a salami on a hook and a stack of boxes
function paintKitchen(context) {
	const [x, y, wide, high] = hatch;

	rect(context, x, y, wide, high, '#3a2a20');
	blend(context, x, y, wide, high, ['#4c3628', '#3a2a20', '#2c2018'], 8);
	for (let row = 0; row < 7; row++) {
		for (let brick = 0; brick < 5; brick++)
			rect(context, x + brick * 8 - row % 2 * 4, y + 2 + row * 4, 7, 3, ['#8c4c38', '#7c4030', '#985840'][(row + brick) % 3]);
	}
	rect(context, x + 36, y, 4, 30, '#2c2018');
	ellipse(context, x + 18, y + 20, 13, 9, '#3c2a20');
	rect(context, x + 5, y + 20, 26, 9, '#3c2a20');
	ellipse(context, x + 18, y + 21, 11, 7, '#140c08');
	rect(context, x + 7, y + 21, 22, 7, '#140c08');
	rect(context, x + 2, y + 29, 34, 2, '#a8a094');

	rect(context, x + 66, y + 2, 26, 1, '#5c5c60');
	for (const [hook, long] of [[70, 20], [76, 15]]) {
		rect(context, x + hook + 1, y + 3, 1, 3, '#c8b890');
		rect(context, x + hook, y + 6, 4, long, '#8c3028');
		rect(context, x + hook, y + 6, 1, long, '#b04c3c');
		for (let dot = 2; dot < long; dot += 4)
			rect(context, x + hook + 2, y + 6 + dot, 1, 1, '#e8d0c0');
	}
	for (const [hook, color] of [[84, '#e8e0c8'], [88, '#b8703c']]) {
		rect(context, x + hook, y + 3, 1, 4, '#c8b890');
		ellipse(context, x + hook, y + 10, 2, 4, color);
	}

	for (let box = 0; box < 6; box++) {
		rect(context, x + 68, y + 38 - box * 3, 24, 3, box % 2 ? '#e8e0cc' : '#d8d0bc');
		rect(context, x + 68, y + 40 - box * 3, 24, 1, '#a89c84');
		rect(context, x + 77, y + 39 - box * 3, 6, 1, '#c03028');
	}
	rect(context, x + 38, y + 36, 26, 2, '#c8a468');
	ellipse(context, x + 46, y + 35, 5, 3, '#f0e4c4');
	ellipse(context, x + 58, y + 35, 4, 2, '#f0e4c4');
	rect(context, x, y, wide, 3, '#00000060');
	rect(context, x, y, 2, high, '#00000050');
}

//the frame of the window, the shutter rolled up, the painted sign and the chalkboard; the awning is in paintLife
function paintWindow(context) {
	const [x, y, wide, high] = hatch;

	rect(context, x - 5, y - 5, wide + 10, 5, '#e8dcc0');
	rect(context, x - 5, y, 5, high, '#e8dcc0');
	rect(context, x + wide, y, 5, high, '#c8bca0');
	rect(context, x - 5, y - 5, wide + 10, 1, '#f8f0dc');
	rect(context, 104, 58, 112, 9, '#8c9094');
	for (let slat = 59; slat < 67; slat += 2)
		rect(context, 104, slat, 112, 1, '#a8acb0');
	rect(context, 104, 66, 112, 1, '#5c6064');

	rect(context, 112, 33, 96, 23, '#3c2418');
	rect(context, 114, 35, 92, 19, '#b02820');
	rect(context, 114, 35, 92, 1, '#d04838');
	lettering(context, 'PIZZA', 125, 37, '#782018', 0, 2);
	lettering(context, 'PIZZA', 124, 36, '#f8e8b0', 0, 2);
	polygon(context, [188, 38, 202, 41, 190, 52], '#e8b848');
	polygon(context, [188, 38, 202, 41, 201, 43, 189, 40], '#b87838');
	for (const [dx, dy] of [[192, 43], [196, 44], [192, 47]])
		rect(context, dx, dy, 2, 2, '#c03028');

	//the chalkboard: three lines, the last one never wiped off by a sleeve
	rect(context, 80, 62, 22, 34, '#8c6438');
	rect(context, 82, 64, 18, 30, '#28342c');
	rect(context, 90, 60, 2, 2, '#30302c');
	for (const [row, long] of [[0, 14], [1, 10], [2, 12]]) {
		const top = 67 + row * 9;
		for (let dot = 0; dot < long; dot += 1)
			rect(context, 84 + dot, top + (dot * 7 + row) % 3 % 2, 1, 1, dot % 5 === 4 ? '#28342c' : '#e8e8e0');
		rect(context, 84, top + 4, 5, 1, '#a8a8a0');
		rect(context, 93, top + 4, 5, 1, row === 2 ? '#e8c040' : '#a8a8a0');
	}
	rect(context, 96, 85, 2, 2, '#58a048');
}

//the orange box of the post with its horn and the times of collection
function paintMailbox(context) {
	rect(context, 251, 113, 18, 30, '#00000030');
	rect(context, 250, 112, 18, 30, '#e8841c');
	rect(context, 250, 112, 18, 3, '#f8a038');
	rect(context, 266, 112, 2, 30, '#b8600c');
	rect(context, 249, 110, 20, 3, '#c86c10');
	rect(context, 252, 117, 14, 3, '#2c2420');
	rect(context, 252, 116, 14, 1, '#f8a038');
	polygon(context, [255, 124, 262, 122, 264, 127, 262, 130, 257, 129], '#28488c');
	rect(context, 257, 125, 4, 2, '#e8841c');
	rect(context, 253, 133, 12, 6, '#f4f0e0');
	for (const y of [134, 136])
		rect(context, 254, y, 10, 1, '#585450');
	rect(context, 259, 140, 2, 1, '#2c2420');
}

//small cobbles up to the kerb, the rails of the tram at the bottom edge, and the bin that holds what the table could not
function paintStreet(context, width, height) {
	const random = seeded(7);

	rect(context, 0, streetFloor, width, height - streetFloor, '#6c6860');
	for (let row = 0; row < 7; row++) {
		for (let x = -row % 2 * 3; x < width; x += 6)
			rect(context, x, streetFloor + 1 + row * 4, 5, 3, ['#8c8880', '#98948a', '#84807a', '#a09c90'][Math.floor(random() * 4)]);
	}
	rect(context, 0, streetFloor, width, 1, '#58544c');
	rect(context, 0, 184, width, 3, '#b0aca0');
	rect(context, 0, 187, width, 1, '#58544c');
	for (let x = 20; x < width; x += 46)
		rect(context, x, 184, 1, 3, '#807c70');
	for (let row = 0; row < 3; row++) {
		for (let x = -row % 2 * 5; x < width; x += 10)
			rect(context, x, 188 + row * 4, 9, 3, ['#6c6c70', '#747478', '#646468'][Math.floor(random() * 3)]);
	}
	for (const y of [191, 197]) {
		rect(context, 0, y, width, 1, '#c8ccd0');
		rect(context, 0, y + 1, width, 1, '#3c3c40');
	}

	rect(context, 227, 136, 14, 20, '#3c5c48');
	rect(context, 227, 136, 2, 20, '#587c64');
	rect(context, 225, 134, 18, 3, '#2c4434');
	polygon(context, [226, 134, 240, 128, 243, 131, 230, 134], '#e8e0cc');
	polygon(context, [229, 131, 244, 127, 245, 130, 232, 134], '#d0c8b0');
	rect(context, 234, 129, 4, 1, '#c03028');
	rect(context, 244, 152, 10, 3, '#e8e0cc');
	rect(context, 244, 154, 10, 1, '#a89c84');
	for (const [x, y] of [[233, 164], [240, 166], [247, 162], [238, 169]])
		rect(context, x, y, 1, 1, '#e8c888');
}

//the glow of the oven, the steam, the awning in the wind and the shadow of a tram
function paintLife(context, time) {
	const [x, y] = hatch,
		flicker = Math.sin(time / 130) + Math.sin(time / 57) * 0.6;

	for (let flame = 0; flame < 5; flame++) {
		const tall = 3 + Math.sin(time / 90 + flame * 2.1) * 1.5 + flicker * 0.5;
		rect(context, x + 9 + flame * 4, Math.round(y + 28 - tall), 3, Math.round(tall), flame % 2 ? '#e8a020' : '#d04010');
	}
	ellipse(context, x + 18, y + 22, 16, 11, fade('#f08830', 0.12 + flicker * 0.03));
	paintChimneySmoke(context, time, x + 30, y + 4, '#f0f0f0', { period: 2600, alpha: 0.35, drift: [-10, -24], growth: [4, 3] });

	//the awning: stripes, and a scalloped edge that the wind lifts
	for (let stripe = 0; stripe < 14; stripe++) {
		const left = 104 + stripe * 8,
			color = stripe % 2 ? '#f0e8d0' : '#c03028',
			lift = Math.round(Math.sin(time / 420 + stripe * 0.8) * 0.8 + Math.sin(time / 1700) * 0.6);

		const top = left + 4 - stripe * 0.3,
			edge = left + 6 - stripe * 0.9;

		polygon(context, [top, 67, top + 7.4, 67, edge + 8, 80, edge, 80], color);
		rect(context, Math.round(edge), 80, 8, 3 - lift, color);
		rect(context, Math.round(edge) + 1, 83 - lift, 6, 1, color);
	}
	rect(context, 110, 80, 100, 1, '#00000030');
	rect(context, hatch[0], y, hatch[2], 4, '#00000038');
}

//the shadow of a tram that goes by behind the camera, over the street and everybody on it
function paintTramShadow(context, time) {
	const x = time % 31000 * 0.16 - 260;
	if (x > 330)
		return;

	for (const car of [0, 124]) {
		const left = x + car;
		polygon(context, [left, 199, left + 16, 172, left + 132, 172, left + 116, 199], '#0c0c1830');
		for (let pane = left + 14; pane < left + 116; pane += 17)
			polygon(context, [pane, 188, pane + 4, 181, pane + 15, 181, pane + 11, 188], '#f8f0d018');
	}
}

//Pigeons after the crumbs by the bin. They fly up when Marinel comes near, stay away while he is there, and walk back when he has gone.
function paintPigeons(context, time, g) {
	const { player } = g;
	if (Math.hypot(player.x - 238, player.y - 166) < 34)
		scared = time - scared < 7500 ? Math.max(scared, time - 900) : time;

	const away = time - scared,
		up = Math.min(1, away / 900),
		back = Math.max(0, (away - 5000) / 2500);

	for (const [index, bird] of birds.entries()) {
		const flies = away < 5000,
			gone = flies ? up : Math.max(0, 1 - back),
			x = Math.round(bird.x + gone * (46 + index * 12) * (flies ? 1 : 0) + (flies ? 0 : gone * (70 + index * 9))),
			y = Math.round(bird.y - (flies ? gone * (84 + index * 14) : 0)),
			part = partPainter(context, x, y, flies ? 1 : bird.dir * (gone > 0 ? -1 : 1)),
			pecks = !flies && gone === 0 && Math.floor(time / 230 + index * 3) % 7 < 2,
			step = Math.floor(time / 150) % 2;

		if (flies && gone >= 1 || x > 330)
			continue;

		part(-3, 5, 6, 3, index === 1 ? '#a89c94' : '#7c8494');
		part(-5, 5, 3, 1, '#4c5460');
		if (flies) {
			part(-2, step ? 9 : 3, 4, 4, '#b0b8c4');
			part(3, 6, 2, 2, '#5c6c64');
			continue;
		}

		part(-2, 4, 4, 1, '#4c5460');
		part(2, pecks ? 4 : 7, 2, 2, '#5c7c6c');
		part(4, pecks ? 3 : 6, 1, 1, '#e8a030');
		part(gone > 0 ? -1 + step : -1, 2, 1, 2, '#c06048');
		part(gone > 0 ? 1 - step : 1, 2, 1, 2, '#c06048');
	}
}
