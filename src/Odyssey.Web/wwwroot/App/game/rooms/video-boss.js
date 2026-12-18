import { dither, fade, finish, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { nearExit, paintRoom, smallLettering } from '../view.js';

//the shelves of the rental, by genre; only the cyberpunk one matters
const shelves = [
	{ id: 'scifi', name: 'Sci-fi shelf', x: 70, color: '#3060c0', look: 'Sci-fi. Spaceships, robots, and one film about a very large ant.' },
	{ id: 'cyberpunk', name: 'Cyberpunk shelf', x: 126, color: '#30c0a0', look: 'Cyberpunk. Rain, neon, and men in sunglasses at night.' },
	{ id: 'horror', name: 'Horror shelf', x: 182, color: '#a02020', look: 'Horror. Half of the boxes have a hand coming out of something.' },
	{ id: 'action', name: 'Action shelf', x: 238, color: '#e0a020', look: 'Action. Every cover has an explosion and a man walking away from it.' }
];

//the pictures on the signs of the shelves, 7 by 8: a rocket, a city in neon, a hand coming out of something and an explosion
const pictures = {
		scifi: [[3, 0, 1, 1, '#d8e0e8'], [2, 1, 3, 4, '#d8e0e8'], [3, 2, 1, 1, '#4868c8'], [1, 4, 1, 2, '#c83828'], [5, 4, 1, 2, '#c83828'],
			[3, 5, 1, 2, '#f8c030']],
		cyberpunk: [[0, 3, 2, 5, '#30c0a0'], [3, 1, 2, 7, '#ff40a0'], [6, 4, 1, 4, '#30c0a0']],
		horror: [[2, 3, 3, 5, '#98b878'], [1, 1, 1, 3, '#98b878'], [3, 0, 1, 3, '#98b878'], [5, 1, 1, 3, '#98b878']],
		action: [[1, 2, 5, 4, '#e86820'], [2, 3, 3, 2, '#f8e060'], [3, 0, 1, 2, '#e86820'], [0, 3, 1, 1, '#e86820'], [6, 4, 1, 1, '#e86820'],
			[3, 6, 1, 2, '#e86820']]
	},
	films = ['#4868c8', '#e8a030', '#f0f0e0', '#c83828', '#38a878', '#8848a8'],
	//the low racks that divide the floor, each with its x, its width and the word on its card
	racks = [[30, 100, 'KIDS'], [190, 58, 'SALE']],
	rackTop = 150,
	rackFoot = 183;

//before Act 2 Marinel has no film to rent and nobody to rent it for
const notNow = 'Not now. Macrospore doesn\'t pay me to watch films.';

//inside Video-Boss: the film for Fuk is rented here, once Bob has named Fuk
export default {
	name: 'Video-Boss',
	music: 'indoors',
	background: paintBackground,
	walkArea: {
		outer: [0, 156, 320, 156, 320, 199, 0, 199],
		holes: racks.map(([x, wide]) => [x - 2, rackFoot - 9, x + wide + 2, rackFoot - 9, x + wide + 2, rackFoot + 1, x - 2, rackFoot + 1])
	},
	scaling: { top: 156, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 160, y: 188, dir: 'N', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		...racks.map(([x, wide, word]) => ({
			id: `rack${word}`,
			baseline: rackFoot,
			draw: context => paintRack(context, x, wide, word)
		})),
		{
			...nearExit('door', 'Door', { room: 'videoBossOutside', entry: 'door' }),
			look: g => g.say('The way out, to the centre of Brno.')
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			x: shelf.x,
			y: 50,
			width: 48,
			height: 90,
			walkTo: { x: shelf.x + 24, y: 166, dir: 'N' },
			look: g => g.say(shelf.look),
			interact: shelf.id === 'cyberpunk' ? rentFilm : g => g.say(g.flag('knowsFuk') ? 'Not this one. Fuk is a cyberpunk man.' : notNow)
		})),
		{
			id: 'counter',
			name: 'Rental counter',
			x: 254,
			y: 140,
			width: 66,
			height: 20,
			baseline: 162,
			draw: paintCounter,
			look: g => g.say('The counter, with a rewinder and a sign: "Be kind, rewind."')
		}
	]
};

//Marinel rents the film for Fuk with the money from the wallet
async function rentFilm(g) {
	if (!g.flag('knowsFuk')) {
		await g.say(notNow);
		return;
	}

	if (g.flag('rentedFilm')) {
		await g.say('One film is enough. Fuk has all of them anyway, probably.');
		return;
	}

	await g.say('This one. "Neon Rain".');
	await g.say('videoClerk', 'Neon Rain. Good choice. One day, and rewind it.');
	g.sound('coins');
	await g.narrate('Marinel pays from the wallet.');
	g.give('film');
	g.setFlag('rentedFilm');
}

function paintBackground(context, width, height) {
	//seen from the door: the shelves across the back wall, the counter to the right
	dither(context, 20, 20, 300, 136, '#5c5448', '#544c40', 0.3);
	paintRoom(context, width, height, [20, 20, 320, 156], { ceiling: '#6c6c74', side: '#4a4238', sideDither: '#403830', floor: '#5c2c34', floorDither: '#50242c' });
	paintWalls(context);
	paintCorner(context);
	paintBackRoom(context);
	paintShelves(context);
	paintCarpet(context);
	finish(context, width, height, { light: '#f8f0d0', shade: '#2a2438', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the panelling, the strip lights and the television under the ceiling
function paintWalls(context) {
	rect(context, 20, 112, 300, 44, '#6c4c30');
	for (let x = 24; x < 320; x += 10)
		rect(context, x, 112, 1, 44, '#543820');
	rect(context, 20, 110, 300, 2, '#8c6840');
	polygon(context, [0, 132, 20, 110, 20, 156, 0, 200], '#5c4028');
	rect(context, 20, 155, 300, 1, '#2c2018');
	for (const x of [74, 194]) {
		rect(context, x, 8, 60, 5, '#b0b0b8');
		rect(context, x + 2, 9, 56, 3, '#f4f4e0');
		polygon(context, [x + 2, 20, x + 58, 20, x + 76, 64, x - 16, 64], '#ffffff10');
	}
	rect(context, 38, 20, 2, 6, '#2c2c30');
	rect(context, 24, 26, 32, 22, '#1c1c20');
	rect(context, 51, 30, 3, 2, '#808088');
	rect(context, 51, 34, 3, 2, '#808088');
}

//by the television: the offer of a membership, a cardboard stand for a new film and the popcorn machine
function paintCorner(context) {
	rect(context, 26, 58, 36, 26, '#f0e8d0');
	rect(context, 26, 58, 36, 7, '#c03028');
	smallLettering(context, 'CLUB', 36, 59, '#ffffff');
	rect(context, 30, 69, 14, 9, '#28489c');
	rect(context, 32, 71, 5, 1, '#f8e060');
	for (const [y, wide] of [[70, 10], [73, 8], [76, 10]])
		rect(context, 48, y, wide, 1, '#605848');

	rect(context, 24, 100, 17, 56, '#e8e0d0');
	rect(context, 25, 101, 15, 40, '#7a1810');
	rect(context, 28, 107, 9, 10, '#e86820');
	rect(context, 30, 109, 5, 6, '#f8c030');
	rect(context, 31, 122, 4, 14, '#101010');
	rect(context, 32, 118, 2, 3, '#101010');
	rect(context, 25, 142, 15, 8, '#f8e040');
	smallLettering(context, 'NEW', 27, 143, '#c03028');
	rect(context, 22, 154, 21, 2, '#b8b0a0');

	rect(context, 47, 134, 18, 21, '#c03028');
	rect(context, 47, 134, 18, 2, '#e86058');
	for (const x of [51, 56, 61])
		rect(context, x, 138, 2, 16, '#f4f0e0');
	rect(context, 49, 154, 3, 3, '#18181c');
	rect(context, 61, 154, 3, 3, '#18181c');
	rect(context, 48, 112, 16, 22, '#a8c4d4');
	rect(context, 47, 110, 18, 3, '#c03028');
	rect(context, 54, 114, 4, 4, '#888c94');
	rect(context, 49, 126, 14, 8, '#f8e8a0');
	speckle(context, 49, 126, 14, 8, '#fffce8', 24, 5);
	rect(context, 49, 113, 1, 20, '#ffffff60');
}

//behind the counter: the chart of the ten most rented films, the returned cassettes and the curtain to the back room
function paintBackRoom(context) {
	rect(context, 288, 25, 31, 28, '#8c6840');
	rect(context, 289, 26, 29, 26, '#28303c');
	smallLettering(context, 'TOP10', 293, 28, '#f8e040');
	for (let line = 0; line < 5; line++) {
		rect(context, 292, 36 + line * 3, 2, 1, '#f8e040');
		rect(context, 296, 36 + line * 3, 12 + line * 7 % 9, 1, '#d0d0d0');
	}
	for (const [index, y] of [78, 92, 106].entries()) {
		rect(context, 288, y, 13, 2, '#7c6448');
		for (let tape = 0; tape < 3 - index % 2; tape++)
			rect(context, 289 + tape % 2, y - 3 - tape * 3, 10, 2, films[(index * 2 + tape) % films.length]);
	}
	rect(context, 303, 58, 17, 82, '#6c1c28');
	for (let x = 305; x < 320; x += 4)
		rect(context, x, 58, 1, 82, '#501420');
	rect(context, 301, 56, 19, 2, '#c8a848');
}

//the shelves with their genre signs and rows of cassettes: some turned with the cover out, some rented and only a tag left
function paintShelves(context) {
	const random = seeded(4);
	for (const shelf of shelves) {
		const { x, color } = shelf;
		rect(context, x - 1, 48, 50, 94, '#3c3024');
		rect(context, x, 50, 48, 90, '#241c18');
		rect(context, x, 37, 48, 10, '#181820');
		rect(context, x, 46, 48, 1, color);
		for (const [left, top, wide, tall, paint] of pictures[shelf.id])
			rect(context, x + 2 + left, 38 + top, wide, tall, paint);
		smallLettering(context, shelf.id.toUpperCase(), x + 11, 40, color);

		for (let y = 54; y < 136; y += 14) {
			rect(context, x, y + 11, 48, 2, '#7c6448');
			for (let box = 0; box < 9; box++) {
				const left = x + 2 + box * 5,
					pick = random();

				if (pick < 0.1)
					rect(context, left + 1, y + 5, 2, 3, '#f4f0e0');
				else if (pick < 0.22 && box < 8) {
					rect(context, left, y, 9, 11, color);
					rect(context, left + 1, y + 1, 7, 5, films[Math.floor(random() * films.length)]);
					rect(context, left + 2, y + 8, 5, 1, '#f0f0e0');
					box++;
				}
				else {
					rect(context, left, y, 4, 11, pick < 0.6 ? '#1a1a1e' : pick < 0.85 ? color : '#d8d4c8');
					rect(context, left, y, 1, 11, '#ffffff28');
					rect(context, left + 1, y + 2, 2, 1, '#f0f0e0');
				}
			}
		}
	}

	//"Neon Rain", with its cover out: the man in sunglasses from the poster in the window
	rect(context, 158, 68, 9, 11, '#102830');
	rect(context, 159, 69, 3, 1, '#ff40a0');
	rect(context, 161, 71, 4, 4, '#b89078');
	rect(context, 161, 70, 4, 1, '#181818');
	rect(context, 161, 72, 4, 1, '#000000');
	rect(context, 160, 75, 6, 4, '#0c1418');
	rect(context, 159, 77, 7, 1, '#ff40a0');
}

//the carpet, worn into a path from the door to the shelves, with the light of the shop window on it
function paintCarpet(context) {
	speckle(context, 0, 157, 320, 43, '#6c3840', 320, 3);
	speckle(context, 0, 157, 320, 43, '#44202a', 240, 8);
	polygon(context, [60, 158, 292, 158, 296, 170, 56, 170], fade('#c8a890', 0.14));
	polygon(context, [140, 170, 182, 170, 190, 200, 132, 200], fade('#c8a890', 0.14));
	polygon(context, [30, 188, 118, 188, 128, 200, 14, 200], fade('#f8e8b0', 0.16));
	polygon(context, [72, 188, 75, 188, 78, 200, 74, 200], '#00000030');
}

//a low rack with two rows of cassettes, their covers out, and a card over it
function paintRack(context, x, wide, word) {
	const random = seeded(x),
		card = x + wide / 2 - 10;

	rect(context, card, rackTop - 9, 20, 9, '#f8e040');
	smallLettering(context, word, card + 10 - word.length * 2, rackTop - 7, '#c03028');
	rect(context, x, rackTop, wide, rackFoot - rackTop, '#3c3024');
	rect(context, x + 1, rackTop + 1, wide - 2, rackFoot - rackTop - 2, '#241c18');
	rect(context, x, rackTop - 1, wide, 1, '#9c7850');
	for (const y of [rackTop + 3, rackTop + 17]) {
		rect(context, x, y + 11, wide, 2, '#7c6448');
		for (let left = x + 3; left < x + wide - 8; left += 8) {
			rect(context, left, y, 7, 11, films[Math.floor(random() * films.length)]);
			rect(context, left + 1, y + 1, 5, 5, films[Math.floor(random() * films.length)]);
			rect(context, left + 1, y + 8, 5, 1, '#181820');
		}
	}
	rect(context, x, rackFoot - 2, wide, 2, '#18120e');
}

//the counter: "Be kind, rewind" on its front, and on it the card file of the members, the rewinder, a bowl of sweets and the till
function paintCounter(context, time) {
	const spinning = time % 8000 < 5000,
		turn = spinning ? Math.floor(time / 90) % 2 : 0;

	rect(context, 254, 140, 66, 20, '#5a3a2a');
	for (const x of [292, 306])
		rect(context, x, 143, 1, 15, '#44281c');
	rect(context, 252, 138, 68, 3, '#7a5a3a');
	rect(context, 252, 138, 68, 1, '#9c7850');
	rect(context, 257, 144, 32, 14, '#f4f0e0');
	smallLettering(context, 'BE', 260, 146, '#28303c');
	smallLettering(context, 'KIND', 270, 146, '#28303c');
	smallLettering(context, 'REWIND', 262, 152, '#c03028');

	rect(context, 258, 132, 10, 6, '#8c6c44');
	rect(context, 259, 130, 8, 2, '#f4f0e0');
	rect(context, 261, 129, 2, 1, '#c03028');
	rect(context, 272, 131, 13, 7, '#28282c');
	rect(context, 274, 129, 9, 3, '#70747c');
	rect(context, 276, 130, 2, 1, turn ? '#f0f0f0' : '#404044');
	rect(context, 280, 130, 2, 1, turn ? '#404044' : '#f0f0f0');
	rect(context, 283, 135, 1, 1, spinning ? '#ff4030' : '#501818');
	rect(context, 303, 135, 7, 3, '#a8c4d4');
	rect(context, 304, 134, 2, 1, '#c83828');
	rect(context, 307, 134, 2, 1, '#f8e040');
	rect(context, 306, 133, 1, 1, '#38a878');
	rect(context, 311, 127, 9, 11, '#c8c4b8');
	rect(context, 312, 128, 7, 3, '#1c2c1c');
	rect(context, 314, 129, 4, 1, '#60e060');
	rect(context, 312, 133, 7, 3, '#888478');
}

//the film on the television and its light on the wall, the strip light that blinks and the popcorn
function paintLife(context, time) {
	const film = films[Math.floor(time / 1600) % films.length],
		bar = Math.floor(time / 300) % 4;

	rect(context, 27, 29, 22, 16, film);
	rect(context, 30 + bar * 3, 33, 5, 8, '#ffffff50');
	rect(context, 27, 29 + Math.floor(time / 120) % 16, 22, 1, '#ffffff30');
	polygon(context, [22, 48, 58, 48, 72, 96, 20, 96], fade(film, 0.07));
	if (time % 7000 < 500 && Math.floor(time / 70) % 2)
		rect(context, 196, 9, 56, 3, '#8c8c94');
	for (let kernel = 0; kernel < 3; kernel++) {
		const phase = (time / 300 + kernel * 1.7) % 6;
		if (phase < 1)
			rect(context, 51 + kernel * 4, 124 - Math.round(Math.sin(phase * Math.PI) * 6), 1, 1, '#fffce8');
	}
}
