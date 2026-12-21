import { createCanvas } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { flatWall, paintShaded, plane, shadeOn } from '../view.js';

const warning = 'Irena, it\'s Olda. A man with a Macrospore briefcase is coming. Tell him nothing.';

//the room is seen from its near left corner: the door, the bed and the posters are nearest, then the chest of drawers with its mirror,
//and the desk under the window, which reaches out from the wall
const long = plane(0, 168, 180, 290, 138, 104),
	short = plane(290, 138, 104, 320, 150, 130),
	wall = flatWall(long, 150, [0.5, 0.8]),
	leaves = ['#b0742c', '#c8983c', '#8a5a28'];

//Irena's room, where Act 2 opens: the answering machine plays Olda's warning as Marinel walks in
export default {
	name: 'Irena\'s room',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 174, 36, 171, 44, 183, 112, 177, 122, 168, 184, 163, 190, 182, 320, 185, 320, 199, 0, 199],
	//Irena sits where the scale is 1, so that none of her pixels get lost
	scaling: { top: 150, topScale: 0.9, bottom: 198, bottomScale: 1.1 },
	entries: {
		door: { x: 20, y: 182, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(opening);
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'chair',
			baseline: 173,
			draw: paintChair
		},
		{
			id: 'door',
			name: 'Door',
			...wall.area(6, 92, 26, 58),
			walkTo: { x: 18, y: 176, dir: 'N' },
			exit: { room: 'irenaHouse', entry: 'door' }
		},
		{
			id: 'posters',
			name: 'Posters',
			x: 42,
			y: 36,
			width: 104,
			height: 40,
			look: g => g.say('Adventure game posters. Pirates, castles, a tentacle. Not one of them is Macrospore\'s.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 236,
			y: 120,
			width: 30,
			height: 32,
			walkTo: { x: 244, y: 188, dir: 'N' },
			look: g => g.say('A walkthrough, half written. "Step 14: if you are stuck, try everything on everything."'),
			interact: g => g.say('irena', 'Hands off my walkthrough! It\'s not finished. Neither are you, from the look of it.')
		},
		{
			id: 'answeringMachine',
			name: 'Answering machine',
			x: 144,
			y: 125,
			width: 16,
			height: 12,
			walkTo: { x: 150, y: 170, dir: 'N' },
			look: g => g.say('An answering machine. One message, played many times.'),
			interact: async g => {
				await g.say('olda', warning);
				await g.say('irena', 'Don\'t. I\'ve heard it eleven times.');
			}
		}
	]
};

async function opening(g) {
	const irena = g.actor('irena');
	await g.walk(120, 180);
	g.sound('answeringMachine');
	await g.narrate('The answering machine clicks.');
	await g.say('olda', warning);
	irena.attend(g.player);
	await g.wait(700);
	await g.narrate('Irena looks at Marinel. Then at the briefcase.');
	await g.say('irena', 'You busted the Pirate? I saw you in the papers. That\'s the coolest thing ever.');
	await g.say('irena', 'I\'m not supposed to tell you anything... but I don\'t know anything anyway.');
	irena.attend(null);
}

//The light: the clear autumn morning of the street outside, with the sun still low beyond the window. It shines in pale over
//the desk and lays a patch of light, crossed by the shadow of the window's bars, on the floor in front of it; it brightens the wall and
//the ceiling round the window, puts a rim on what stands on the desk against it, and leaves the near end of the room, with the door and
//the bed, in the shade. The desk lamp is on.
function paintBackground(context, width, height) {
	paintShell(context, width, height);

	hang(context, 5, 96, 26, 71, paintDoor);
	paintCoat(context);
	for (const [index, paint] of [paintShip, paintCastle, paintTentacle, paintExplorer].entries())
		hang(context, 42 + index * 26, 38, 23, 33, paint);

	hang(context, 150, 42, 52, 42, paintShelf);
	hang(context, 207, 52, 24, 28, paintCorkboard);
	hang(context, 236, 40, 46, 48, paintWindow);
	paintRadiator(context);
	paintBed(context);
	paintDrawers(context);
	paintDesk(context);
	paintScreen(context, 400); //for the credits, which show the room without its objects

	//a ficus in the corner, its leaves lighter on the side of the window
	rect(context, 291, 152, 14, 13, '#e8e0d4');
	rect(context, 291, 152, 14, 2, '#ffffff');
	rect(context, 302, 154, 3, 11, '#bcaea2');
	track(context, [[297, 152], [298, 128], [296, 112]], '#7c5c3c', 2);
	const random = seeded(51);
	for (let leaf = 0; leaf < 46; leaf++) {
		const angle = random() * 6.3,
			out = Math.sqrt(random()) * 15;

		ellipse(context, Math.round(297 + Math.cos(angle) * out), Math.round(115 + Math.sin(angle) * out), 3, 2,
			(Math.cos(angle) < 0 ? ['#4c8848', '#70ac60', '#9cc878'] : ['#2c5434', '#3c7040', '#4c8848'])[leaf % 3]);
	}

	//the round rug
	for (const [wide, high, color] of [[58, 10, '#b87088'], [55, 9, '#f4e4dc'], [46, 7, '#d8a0b0'], [38, 6, '#f4e4dc'], [22, 3, '#b87088']])
		ellipse(context, 118, 188, wide, high, color);

	//a ball of paper for a lamp, switched off, lit from below by the window
	rect(context, 214, 0, 1, 10, '#b8a8a0');
	ellipse(context, 214, 18, 12, 10, '#e8d8c4');
	ellipse(context, 216, 20, 9, 7, '#fcf0dc');
	for (const [y, half] of [[12, 9], [16, 11], [20, 11], [24, 8]])
		rect(context, 214 - half, y, half * 2, 1, fade('#a88868', 0.3));

	paintLight(context);
	finish(context, width, height, { light: '#f8f0dc', shade: '#22203a', tone: 0.15, vignette: 0.4, colors: 192 });
}

//the near end of the room in the shade, a glow round the window, the shaft of the sun over the desk and its patch on the floor with
//the shadow of the window's cross in it, and the pool of the desk lamp
function paintLight(context) {
	glow(context, 0, 120, 190, 160, '#262446', 0.4, 14);
	glow(context, 258, 62, 46, 40, '#fff8e8', 0.4, 12);
	polygon(context, [240, 46, 282, 40, 218, 164, 156, 168], fade('#f8f8f0', 0.07));
	glow(context, 172, 182, 46, 16, '#fcecd0', 0.45, 12);
	polygon(context, [156, 168, 218, 164, 198, 194, 126, 198], fade('#fcecd0', 0.32));
	polygon(context, [162, 170, 212, 167, 196, 190, 134, 194], fade('#fffcf0', 0.2));
	polygon(context, [186, 166, 188, 166, 163, 196, 161, 196], fade('#2c2438', 0.2));
	polygon(context, [145, 181, 210, 177, 210, 178, 144, 182], fade('#2c2438', 0.2));
	glow(context, 235, 124, 14, 6, '#fff0b0', 0.6, 12);
}

//a picture painted flat and hung on the long wall with its upper left corner at x, y: its columns follow the perspective
function hang(context, x, y, width, height, paint) {
	const flat = createCanvas(width, height),
		[, foot] = long(x / 290),
		[, ceiling] = long(x / 290, 1),
		up = (foot - y - height / 2) / (foot - ceiling),
		slope = (up * 76 - 30) / 290;

	paint(flat.getContext('2d'), width, height);
	for (let column = 0; column < width; column++)
		context.drawImage(flat, column, 0, 1, height, x + column, Math.round(y + column * slope), 1, height);
}

//the ceiling, the striped wallpaper, lighter towards the window and darker on the short wall beside it, white skirting boards,
//and the floorboards along the wall, lighter in the back
function paintShell(context, width, height) {
	blend(context, 0, 0, width, 40, ['#d4c8cc', '#ece4e0'], 8);
	shadeOn(context, short, 0, 1, 0, 1, ['#ecccc4', '#d0aaa8'], 8, true);
	shadeOn(context, long, 0, 1, 0, 1, ['#d4a4a4', '#e8bab4', '#f4cac0', '#fcd8cc'], 16, true);
	paintShaded(context, [0, 168, 290, 138, 320, 150, width, height, 0, height], ['#cc985c', '#b07c48', '#8c6038', '#6c4828'], 16);
	for (let x = 4; x < 320; x += 12) {
		wall.paint(context, x, 0, 5, 150, fade('#c88c84', 0.16));
		wall.paint(context, x + 2, 0, 1, 150, fade('#fff4e8', 0.3));
	}

	wall.paint(context, 0, 145, 320, 5, '#f8ecdc');
	wall.paint(context, 0, 144, 320, 1, fade('#5a3a30', 0.25));
	wall.paint(context, 0, 0, 320, 3, '#f8ece0');
	wall.paint(context, 0, 3, 320, 2, fade('#5a3a30', 0.12));
	polygon(context, [...short(0, 0.04), ...short(1, 0.04), ...short(1), ...short(0)], '#dcc8b8');
	for (const [index, down] of [5, 11, 18, 26, 35, 45, 56].entries()) {
		const end = Math.min(320, 290 + down * 2),
			line = x => 168 + down - x * 0.1034;

		track(context, [[0, line(0)], [end, line(end)]], fade('#4a2a14', 0.4), 1);
		track(context, [[0, line(0) + 1], [end, line(end) + 1]], fade('#f8e8cc', 0.12), 1);
		for (let x = 20 + index * 37 % 70; x < end; x += 84)
			rect(context, x, Math.round(line(x)), 1, 5 + index, fade('#4a2a14', 0.4));
	}
}

function paintDoor(context, width, height) {
	rect(context, 0, 0, width, height, '#fffaf0');
	rect(context, 2, 3, width - 4, height - 3, '#f0e4d4');
	for (const [y, tall] of [[8, 24], [38, 27]]) {
		rect(context, 5, y, width - 10, tall, '#d4c4b0');
		rect(context, 6, y + 1, width - 11, tall - 1, '#fff6e8');
		rect(context, 7, y + 2, width - 14, tall - 4, '#ecdfcc');
	}

	rect(context, width - 6, 34, 2, 4, '#c8a040');
	rect(context, width - 7, 35, 2, 1, '#f0d070');
}

//beside the door a camel coat, a pink scarf and a handbag on their hooks, a beret over them, and a pair of boots below
function paintCoat(context) {
	rect(context, 32, 98, 11, 2, '#b88858');
	polygon(context, [34, 103, 41, 103, 43, 140, 32, 140], '#c8965c');
	polygon(context, [34, 103, 37, 103, 36, 140, 32, 140], '#d8a870');
	rect(context, 37, 106, 1, 34, '#a07440');
	for (const y of [112, 119, 126])
		rect(context, 39, y, 1, 1, '#604020');

	rect(context, 34, 101, 7, 4, '#e07898');
	rect(context, 35, 104, 2, 17, '#e07898');
	rect(context, 36, 104, 1, 17, '#c05c80');
	rect(context, 35, 121, 1, 2, '#f0a0b8');
	ellipse(context, 38, 96, 6, 3, '#8c2c48');
	rect(context, 37, 92, 1, 1, '#8c2c48');
	rect(context, 41, 112, 1, 12, '#60303c');
	rect(context, 39, 124, 7, 6, '#80404c');
	rect(context, 39, 124, 7, 2, '#a05c64');
	rect(context, 42, 126, 1, 1, '#f0d070');
	for (const x of [32, 37]) {
		rect(context, x, 160, 3, 6, '#703038');
		rect(context, x, 165, 5, 2, '#582028');
	}
}

//four adventures: a pirate ship under the moon, a castle, a tentacle, and a man with a hat and a whip; each over a strip with its title
function paintPoster(context, width, height, sky, title) {
	rect(context, 0, 0, width, height, '#fcf8ec');
	rect(context, 1, 1, width - 2, height - 2, sky);
	rect(context, 1, height - 6, width - 2, 5, '#181420');
	rect(context, 4, height - 4, width - 8, 1, title);
}

function paintShip(context, width, height) {
	paintPoster(context, width, height, '#1c2c64', '#f0c048');
	blend(context, 1, 1, width - 2, 20, ['#141c48', '#1c2c64', '#40508c'], 8);
	ellipse(context, 16, 7, 4, 4, '#f8f0b8');
	for (const [x, y] of [[3, 4], [8, 2], [5, 10], [20, 14]])
		rect(context, x, y, 1, 1, '#f8f8f0');

	rect(context, 1, 21, width - 2, 6, '#2c6490');
	for (const [x, y] of [[2, 23], [14, 22], [8, 25], [17, 25]])
		rect(context, x, y, 4, 1, '#78b0c8');

	polygon(context, [3, 18, 18, 18, 16, 23, 6, 23], '#583018');
	rect(context, 3, 18, 15, 1, '#a06838');
	rect(context, 8, 6, 1, 12, '#301810');
	rect(context, 13, 8, 1, 10, '#301810');
	polygon(context, [5, 8, 12, 8, 13, 14, 4, 14], '#e8e4d8');
	polygon(context, [12, 10, 16, 10, 17, 16, 12, 16], '#ccc8c0');
	rect(context, 8, 4, 4, 2, '#181420');
	rect(context, 9, 4, 1, 1, '#f8f8f0');
}

function paintCastle(context, width, height) {
	paintPoster(context, width, height, '#e88c70', '#f8e8c0');
	blend(context, 1, 1, width - 2, 12, ['#985c90', '#e88c70'], 6);
	polygon(context, [1, 27, 1, 23, 7, 18, 17, 18, 22, 22, 22, 27], '#386048');
	rect(context, 7, 12, 10, 8, '#80809c');
	for (const [x, top] of [[5, 9], [15, 8], [10, 5]]) {
		rect(context, x, top, 4, 20 - top, '#a0a0b8');
		rect(context, x + 3, top, 1, 20 - top, '#68688c');
		polygon(context, [x - 1, top, x + 2, top - 5, x + 5, top], '#b83848');
		rect(context, x + 1, top + 2, 1, 2, '#f8d868');
	}

	rect(context, 10, 16, 3, 4, '#402028');
	track(context, [[11, 20], [8, 23], [12, 26]], '#e0c890', 2);
}

function paintTentacle(context, width, height) {
	paintPoster(context, width, height, '#58b8a0', '#f070c0');
	ellipse(context, 11, 24, 10, 4, '#309080');
	for (let y = 5; y < 25; y++) {
		const wide = Math.round(3 + (y - 5) * 0.3),
			x = Math.round(11 + Math.sin(y / 3.4) * 3 - wide / 2);

		rect(context, x, y, wide, 1, '#a03c98');
		rect(context, x, y, 1, 1, '#d070c4');
		if (y % 4 === 1)
			rect(context, x + wide - 2, y, 2, 2, '#f0b0dc');
	}

	rect(context, 12, 7, 3, 3, '#f8f8f0');
	rect(context, 13, 8, 1, 1, '#181420');
	rect(context, 1, height - 6, width - 2, 5, '#181420');
	rect(context, 4, height - 4, width - 8, 1, '#f070c0');
}

function paintExplorer(context, width, height) {
	paintPoster(context, width, height, '#e07830', '#f8d058');
	ellipse(context, 11, 10, 8, 8, '#f8c848');
	polygon(context, [1, 27, 6, 21, 13, 23, 18, 20, 22, 22, 22, 27], '#80381c');
	rect(context, 8, 5, 6, 3, '#3c2414');
	rect(context, 6, 8, 10, 1, '#3c2414');
	rect(context, 9, 9, 4, 4, '#e0a878');
	rect(context, 9, 12, 4, 1, '#805030');
	rect(context, 7, 13, 8, 9, '#603c20');
	rect(context, 10, 13, 2, 8, '#e8d8b0');
	rect(context, 8, 22, 2, 5, '#b09060');
	rect(context, 12, 22, 2, 5, '#b09060');
	track(context, [[15, 14], [18, 11], [19, 6], [16, 3], [13, 3]], '#24140c', 1);
}

//two boards: the boxes of her games and a globe, and below a row of magazines, boxes of floppies and a trailing plant
function paintShelf(context, width) {
	let x = 2;
	for (const [wide, tall, color, stripe] of [[5, 15, '#283c80', '#f0c048'], [4, 14, '#a02c30', '#f8e8c0'], [5, 16, '#307050', '#f0f0e0'],
		[4, 15, '#181420', '#f070c0'], [5, 14, '#e08838', '#402010']]) {
		rect(context, x, 18 - tall, wide, tall, color);
		rect(context, x, 18 - tall, 1, tall, '#ffffff50');
		rect(context, x + 2, 21 - tall, 1, tall - 6, stripe);
		x += wide;
	}

	//the best of them shows its cover
	rect(context, 27, 4, 11, 14, '#e0b860');
	rect(context, 28, 5, 9, 12, '#30508c');
	ellipse(context, 32, 10, 3, 3, '#f8f0b8');
	polygon(context, [29, 16, 32, 10, 36, 16], '#183058');

	rect(context, 43, 16, 6, 2, '#805028');
	rect(context, 45, 14, 2, 2, '#c89850');
	ellipse(context, 46, 9, 5, 5, '#4c98c8');
	rect(context, 43, 6, 4, 3, '#78b058');
	rect(context, 46, 10, 3, 3, '#78b058');

	for (let issue = 0; issue < 14; issue++) {
		rect(context, 2 + issue * 1.5 | 0, 25 + (issue === 11 ? 1 : 0), 2, 13, ['#d83038', '#f0c838', '#3070b0', '#e8e8e0'][issue % 4]);
		rect(context, 2 + issue * 1.5 | 0, 27, 1, 2, '#ffffff');
	}

	for (const [left, color, lid] of [[26, '#d0a8c8', '#e8c8e0'], [34, '#a8c0d8', '#c8dcec']]) {
		rect(context, left, 31, 7, 7, color);
		rect(context, left, 30, 7, 2, lid);
		rect(context, left + 2, 34, 3, 2, '#ffffff');
	}

	rect(context, 44, 33, 5, 5, '#d87858');
	ellipse(context, 46, 31, 4, 3, '#5c9c50');
	for (const [left, tall] of [[42, 6], [49, 9], [50, 5]])
		rect(context, left, 31, 1, tall, '#5c9c50');

	for (const y of [18, 38]) {
		rect(context, 0, y, width, 2, '#fffaf0');
		rect(context, 0, y + 2, width, 1, '#c0a490');
	}
}

//the cutting about the Pirate with his photograph, a photo of friends, a postcard of the sea and her map of a maze
function paintCorkboard(context, width, height) {
	rect(context, 0, 0, width, height, '#fffaf0');
	blend(context, 1, 1, width - 2, height - 2, ['#d8a870', '#c09058'], 6);
	rect(context, 3, 3, 10, 13, '#f0ece0');
	rect(context, 4, 4, 8, 2, '#282828');
	rect(context, 4, 7, 4, 5, '#707070');
	rect(context, 5, 8, 2, 2, '#d0d0d0');
	for (let y = 7; y < 15; y += 2)
		rect(context, 9, y, 3, 1, '#909088');

	rect(context, 4, 13, 4, 1, '#909088');
	rect(context, 15, 3, 7, 6, '#ffffff');
	rect(context, 16, 4, 5, 2, '#80c0e8');
	rect(context, 16, 6, 5, 2, '#3878a8');
	rect(context, 15, 11, 7, 7, '#ffffff');
	rect(context, 16, 12, 5, 4, '#a8c890');
	rect(context, 17, 13, 1, 3, '#a03a1a');
	rect(context, 19, 13, 1, 3, '#604020');
	rect(context, 4, 18, 12, 8, '#fcf8e4');
	track(context, [[5, 24], [5, 20], [9, 20], [9, 23], [13, 23], [13, 20]], '#5060a8', 1);
	rect(context, 14, 19, 1, 1, '#d03040');
	for (const [x, y, color] of [[7, 2, '#d03040'], [18, 2, '#3070c0'], [18, 10, '#f0c030'], [9, 17, '#40a060']])
		rect(context, x, y, 2, 2, color);
}

//the neighbour's roof and the flats of Skalka in the morning mist between lilac curtains, lit from behind and tied back with ribbons,
//and pots on the sill
function paintWindow(context) {
	rect(context, 4, 2, 38, 42, '#fffaf0');
	blend(context, 6, 4, 34, 36, ['#88acdc', '#bcd0e4', '#eceee8'], 12);
	for (const [x, y, wide] of [[7, 14, 10], [27, 11, 12]]) {
		rect(context, x, y, wide, 26, '#c4c4cc');
		rect(context, x + wide - 1, y, 1, 26, '#f8f0e0');
		for (let row = y + 2; row < 34; row += 4) {
			for (let column = x + 1; column < x + wide - 1; column += 3)
				rect(context, column, row, 1, 2, '#9ca4b8');
		}
	}

	for (let y = 18; y < 34; y++)
		rect(context, 6, y, 34, 1, fade('#eef0f4', (y - 18) / 16 * 0.55));

	polygon(context, [12, 33, 18, 25, 33, 25, 39, 33], '#b85c44');
	track(context, [[33, 25], [39, 33]], '#f0a070', 1);
	rect(context, 28, 21, 3, 6, '#8c5c4c');
	rect(context, 30, 21, 1, 6, '#e0a080');
	rect(context, 14, 33, 24, 7, '#e8d4b0');
	rect(context, 6, 37, 34, 3, '#6c8050');
	rect(context, 22, 4, 2, 36, '#fffaf0');
	rect(context, 6, 15, 34, 1, '#fffaf0');

	for (const right of [false, true]) {
		for (let y = 1; y < 46; y++) {
			const wide = y < 28 ? Math.round(10 - y * 0.2) : Math.round(4 + (y - 28) * 0.12);
			rect(context, right ? 45 - wide : 1, y, wide, 1, '#c8a0d0');
			rect(context, right ? 45 - wide : wide, y, 1, 1, '#f0dcf0');
			rect(context, right ? 43 : 2, y, 1, 1, '#e0c4e4');
			if (wide > 5)
				rect(context, right ? 40 : 5, y, 1, 1, '#b088bc');
		}
		rect(context, right ? 40 : 1, 28, 5, 2, '#e07898');
	}

	rect(context, 0, 0, 46, 2, '#b88858');
	rect(context, 2, 43, 42, 3, '#fffaf0');
	rect(context, 2, 46, 42, 1, '#c0a490');
	for (const [x, color] of [[12, '#e86088'], [31, '#f0a030']]) {
		rect(context, x, 39, 5, 4, '#d8e4ec');
		ellipse(context, x + 2, 37, 4, 3, '#5c9c50');
		for (const [dx, y] of [[0, 35], [3, 34], [4, 37]])
			rect(context, x + dx, y, 2, 2, color);
	}
}

function paintRadiator(context) {
	for (let x = 244; x < 278; x += 4) {
		const y = Math.round(100 - (x - 244) * 0.03);
		rect(context, x, y, 3, 34, '#f0e4d8');
		rect(context, x + 2, y + 1, 1, 33, '#bca898');
	}
}

//the bed is made: a cover with roses, two pillows and a cushion, a plush tentacle, and the magazine she reads before she sleeps
function paintBed(context) {
	polygon(context, [46, 148, 106, 142, 106, 157, 46, 163], '#f8f0f0');
	paintShaded(context, [62, 146, 106, 142, 106, 157, 62, 161], ['#f4c8d0', '#e4aabb'], 6);
	paintShaded(context, [46, 163, 106, 157, 106, 170, 46, 176], ['#e0a0b4', '#c47c96'], 6);
	polygon(context, [46, 163, 62, 161, 62, 164, 46, 166], '#ffffff');
	polygon(context, [62, 146, 67, 145, 67, 161, 62, 161], '#fff4f4');
	for (const [x, y] of [[72, 149], [80, 154], [101, 146], [73, 157], [102, 153],
		[52, 169], [62, 172], [71, 165], [81, 169], [91, 163], [99, 167]]) {
		rect(context, x, y, 2, 2, '#c04068');
		rect(context, x + 2, y + 1, 1, 1, '#609050');
	}

	for (let x = 47; x < 106; x += 2)
		rect(context, x, Math.round(176 - (x - 46) * 0.1), 1, 1, '#fff4f4');

	//the white wooden ends
	polygon(context, [41, 138, 46, 137, 46, 160, 41, 178], '#fffaf0');
	rect(context, 42, 139, 5, 40, '#fffaf0');
	rect(context, 46, 139, 1, 40, '#ccb8a8');
	rect(context, 106, 140, 3, 34, '#fffaf0');
	rect(context, 108, 140, 1, 34, '#ccb8a8');

	ellipse(context, 54, 148, 7, 4, '#ffffff');
	rect(context, 49, 151, 11, 1, '#dccccc');
	ellipse(context, 55, 156, 7, 4, '#ffffff');
	rect(context, 50, 159, 11, 1, '#dccccc');
	polygon(context, [59, 149, 65, 147, 67, 154, 61, 156], '#9c68b8');
	rect(context, 62, 151, 2, 2, '#f0d070');

	for (let y = 0; y < 13; y++) {
		const wide = 3 + Math.round(y * 0.4);
		rect(context, Math.round(75 + Math.sin(y / 2.4) * 2 - wide / 2), 139 + y, wide, 1, y % 4 === 2 ? '#a8e080' : '#68b858');
	}
	rect(context, 75, 141, 1, 1, '#182018');
	rect(context, 78, 141, 1, 1, '#182018');
	rect(context, 73, 145, 5, 1, '#e07898');

	polygon(context, [86, 149, 92, 148, 92, 154, 86, 155], '#fcfcf4');
	polygon(context, [92, 148, 98, 149, 98, 155, 92, 154], '#ece8e0');
	rect(context, 87, 150, 4, 2, '#d83038');
	rect(context, 87, 153, 4, 1, '#a0a0a0');
	rect(context, 93, 150, 4, 1, '#a0a0a0');
	rect(context, 93, 152, 4, 2, '#4878b0');
}

//the white chest of drawers: the telephone and the answering machine, flowers, and what belongs in front of a mirror
function paintDrawers(context) {
	ellipse(context, 168, 110, 9, 13, '#d8a850');
	ellipse(context, 168, 110, 7, 11, '#c8dce4');
	ellipse(context, 166, 107, 4, 6, '#e0eef2');
	track(context, [[164, 112], [170, 103]], '#ffffff', 1);
	rect(context, 174, 100, 5, 6, '#ffffff');
	rect(context, 175, 101, 3, 4, '#88b0c8');

	polygon(context, [126, 131, 184, 125, 184, 133, 126, 139], '#fffaf0');
	hang(context, 126, 139, 58, 23, (flat, width, height) => {
		rect(flat, 0, 0, width, height, '#f0e4d8');
		rect(flat, 0, 0, width, 1, '#c8b4a4');
		for (const y of [2, 12]) {
			for (const x of [2, 30]) {
				rect(flat, x, y, 26, 8, '#d0bcac');
				rect(flat, x, y, 25, 7, '#fff6ec');
				rect(flat, x + 12, y + 3, 2, 2, '#d8a850');
			}
		}
		rect(flat, 0, 21, width, 2, '#b8a494');
	});

	//the telephone
	rect(context, 130, 131, 11, 5, '#c83848');
	rect(context, 130, 135, 11, 1, '#902030');
	rect(context, 133, 131, 5, 3, '#f8f0e8');
	rect(context, 129, 128, 13, 2, '#e05060');
	rect(context, 129, 129, 3, 2, '#c83848');
	rect(context, 139, 129, 3, 2, '#c83848');

	//the machine with the cassette behind its lid
	rect(context, 145, 127, 14, 8, '#383840');
	rect(context, 145, 127, 14, 1, '#60606c');
	rect(context, 147, 129, 7, 4, '#a0a8b0');
	rect(context, 148, 130, 1, 2, '#282828');
	rect(context, 152, 130, 1, 2, '#282828');
	rect(context, 155, 132, 3, 1, '#c8c8d0');

	//perfume, a lipstick, a brush and asters in a vase
	rect(context, 163, 129, 4, 4, '#f0a8c8');
	rect(context, 164, 127, 2, 2, '#f0d070');
	rect(context, 169, 130, 1, 3, '#d03050');
	rect(context, 169, 131, 1, 2, '#d8b050');
	rect(context, 172, 131, 5, 2, '#a06040');
	rect(context, 175, 133, 1, 1, '#704028');
	rect(context, 178, 124, 4, 6, '#70a8c0');
	rect(context, 178, 124, 1, 6, '#b0d8e4');
	for (const [x, y, color] of [[176, 119, '#b070d0'], [180, 117, '#f0f0f8'], [183, 120, '#e880a8'],
		[178, 121, '#e880a8'], [181, 121, '#b070d0']]) {
		rect(context, x, y, 3, 3, color);
		rect(context, x + 1, y + 1, 1, 1, '#f8d848');
	}
	rect(context, 177, 123, 6, 1, '#609050');
}

//the desk: its top with everything in its place, in the sun from the window behind it, and the end that the camera sees, in its shade
function paintDesk(context) {
	paintShaded(context, [222, 126, 264, 121, 268, 157, 219, 157], ['#f4d4a8', '#e0b888', '#d0a474'], 10);
	rect(context, 219, 157, 49, 3, '#c08850');
	rect(context, 219, 157, 49, 1, '#ecbc84');
	rect(context, 221, 160, 45, 19, '#b88450');
	blend(context, 224, 162, 39, 15, ['#a87444', '#946438'], 6);
	rect(context, 219, 160, 2, 19, '#8c5a30');
	rect(context, 266, 160, 2, 19, '#8c5a30');
	rect(context, 219, 179, 49, 2, fade('#2a1410', 0.3));

	//the lamp from the window
	ellipse(context, 230, 130, 4, 2, '#901c28');
	track(context, [[230, 129], [226, 118], [232, 110]], '#504850', 1);
	polygon(context, [229, 108, 235, 106, 240, 115, 230, 117], '#d83040');
	polygon(context, [229, 108, 231, 107, 232, 117, 230, 117], '#f06068');
	track(context, [[230, 107], [235, 105]], '#fff0c8', 1);
	rect(context, 231, 117, 8, 1, '#fff0a0');

	//the monitor, turned to her chair, with the sun along its top
	polygon(context, [240, 145, 262, 142, 264, 148, 242, 151], '#b8ac98');
	polygon(context, [237, 120, 247, 117, 266, 121, 256, 125], '#f8f0e0');
	polygon(context, [256, 125, 266, 121, 266, 142, 256, 148], '#a89c88');
	polygon(context, [237, 120, 256, 125, 256, 148, 237, 142], '#cfc2ac');
	track(context, [[237, 120], [247, 117], [266, 121]], '#fffcf0', 1);
	polygon(context, [239, 123, 254, 127, 254, 144, 239, 139], '#142c58');
	for (const y of [128, 131, 134, 137])
		rect(context, 259, y, 5, 1, '#988c78');

	//the keyboard, the mouse, her map with the pencil, and a cup of tea
	polygon(context, [222, 143, 233, 142, 234, 152, 221, 153], '#ece4d4');
	for (let key = 0; key < 20; key++)
		rect(context, 223 + key % 5 * 2, 144 + Math.floor(key / 5) * 2, 1, 1, '#887c6c');

	rect(context, 224, 154, 4, 2, '#ece4d4');
	polygon(context, [236, 150, 252, 151, 253, 156, 235, 156], '#fcf8e4');
	track(context, [[238, 154], [242, 152], [246, 154], [250, 152]], '#5060a8', 1);
	rect(context, 250, 154, 1, 1, '#d03040');
	rect(context, 257, 150, 6, 5, '#ffffff');
	rect(context, 263, 151, 1, 3, '#ffffff');
	rect(context, 257, 152, 6, 1, '#e07898');
	rect(context, 258, 150, 4, 1, '#a86030');

	//the mug of pencils beside the lamp
	rect(context, 250, 112, 1, 6, '#d03040');
	rect(context, 252, 111, 1, 7, '#e8b030');
	rect(context, 254, 113, 1, 5, '#3070c0');
	rect(context, 249, 117, 7, 4, '#78a8b8');

	//the computer on the floor
	polygon(context, [270, 150, 276, 147, 286, 147, 281, 150], '#f0e8d8');
	polygon(context, [281, 150, 286, 147, 286, 170, 281, 176], '#b8ac98');
	rect(context, 270, 150, 11, 26, '#dcd0bc');
	for (const y of [153, 157])
		rect(context, 272, y, 7, 2, '#a09480');

	rect(context, 272, 162, 7, 1, '#504840');
	rect(context, 278, 170, 1, 1, '#40e060');
}

//the swivel chair turns with her, and throws its shadow towards the camera in the sun from the window
function paintChair(context, time, g) {
	const { dir } = g.actor('irena'),
		pad = '#b05880',
		shade = '#883c60';

	ellipse(context, 202, 181, 10, 3, fade('#2c2438', 0.25));
	ellipse(context, 210, 176, 9, 2, '#504850');
	rect(context, 209, 167, 2, 9, '#504850');
	ellipse(context, 210, 166, 9, 3, shade);
	ellipse(context, 210, 165, 9, 2, pad);
	if (dir === 'E' || dir === 'W') {
		const x = dir === 'E' ? 200 : 217;
		rect(context, x, 150, 3, 13, pad);
		rect(context, dir === 'E' ? x : x + 2, 150, 1, 13, shade);
		rect(context, x + 1, 163, 1, 3, '#504850');
	}
	else {
		rect(context, 203, 150, 14, 12, pad);
		rect(context, 203, 161, 14, 1, shade);
	}
}

//leaves pass the window, the walkthrough grows on the screen with its cursor waiting at step 14, and the machine has a message
function paintLife(context, time) {
	for (let leaf = 0; leaf < 3; leaf++) {
		const age = (time / 5200 + leaf / 3) % 1,
			x = Math.round(246 + (leaf * 11 + age * 20 + Math.sin(age * 9) * 3) % 26),
			y = Math.round(46 + age * 26);

		if (x < 257 || x > 259)
			rect(context, x, y, 1 + Math.floor(time / 300 + leaf) % 2, 1, leaves[leaf]);
	}

	paintScreen(context, time);
	rect(context, 156, 129, 2, 2, time % 1200 < 600 ? '#ff4040' : '#681820');
}

function paintScreen(context, time) {
	const typed = Math.floor(time / 400) % 20,
		line = (row, from, wide, color) => {
			for (let x = from; x < from + wide; x++)
				rect(context, 240 + x, 125 + row * 2 + Math.round(x * 0.28), 1, 1, color);
		};

	line(0, 0, 8, '#f8d868');
	for (const [row, wide] of [10, 7, 11, 9].entries())
		line(row + 1, 0, wide, '#a0d0f0');

	line(6, 0, 2, '#f8d868');
	line(6, 3, Math.min(9, typed), '#a0d0f0');
	if (time % 800 < 400)
		line(6, Math.min(12, 3 + typed), 1, '#ffffff');
}
