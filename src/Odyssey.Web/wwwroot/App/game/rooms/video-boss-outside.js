import { blend, ellipse, fade, finish, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { paintPerson } from '../people.js';
import { area, lettering, passers, plane, paintOn } from '../view.js';

//the shop front is seen at three quarters, running away to the right
const front = plane(40, streetFloor, 126, 280, 146, 90),
	walkers = [
		{ speed: 0.052, period: 27000, offset: 9000, dir: 1, coat: '#5c6c4c', hat: '#2c2c30' },
		{ speed: 0.045, period: 41000, offset: 30000, dir: -1, coat: '#8c4c3c', hair: '#c8a050', basket: '#d8c040' }
	],
	films = ['#4868c8', '#e8a030', '#f0f0e0', '#c83828', '#38a878'],
	posters = [0.66, 0.745, 0.83],
	isOpen = g => g.flag('knowsFuk'); //there is nothing to rent before Bob names Fuk


//the street in front of the Video-Boss rental in the centre of Brno
export default {
	name: 'rooms.videoBossOutside',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'boy',
			baseline: 157,
			draw: paintBoy
		},
		{
			id: 'walkers',
			...passers(walkers, 160)
		},
		sideExit('map', 'videoBossOutside.brno', 'left'),
		{
			id: 'sign',
			name: 'videoBossOutside.sign',
			...area(front, 0.08, 0.92, 0.76, 0.94),
			look: g => g.say('videoBossOutside.videoBossOIsFilm') //"VIDEO-BOSS". The O is a film reel. Somebody was proud of that.
		},
		{
			id: 'posters',
			name: 'videoBossOutside.posters',
			...area(front, 0.64, 0.92, 0.16, 0.62),
			look: g => g.say('videoBossOutside.postersInWindowExplosionsSpaceships') //Posters in the window. Explosions, spaceships, and a man in sunglasses standing in the rain.
		},
		{
			id: 'door',
			name: 'videoBossOutside.door',
			...area(front, 0.43, 0.57, 0, 0.54),
			walkTo: { x: 160, y: 172, dir: 'N' },
			draw: (context, time, g) => isOpen(g) || paintNote(context),
			look: g => g.say(isOpen(g) ? 'videoBossOutside.doorOfRentalRewindBefore' : 'videoBossOutside.backInMinutePaperHas'), //The door of the rental. "Rewind before returning." | "Back in a minute." The paper has gone yellow.
			interact: async g => {
				if (isOpen(g)) {
					await g.goTo('videoBoss', 'door');
					return;
				}

				g.sound('locked');
				await g.say('videoBossOutside.lockedJustAsWellMacrospore'); //Locked. Just as well. Macrospore doesn't pay me to watch films.
			}
		}
	]
};

//a rectangle on the shop front
const on = (context, from, to, low, high, color, other, amount) => paintOn(context, front, from, to, low, high, color, other, amount);

function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 80, ['#8aa0c0', '#c0c8d8']);
	rect(context, 0, 138, width, streetFloor - 138, '#8c8880');
	paintHouses(context);
	paintShop(context);
	paintWindow(context);
	paintPosters(context);
	paintDoor(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#f8e8c0', shade: '#2a2c44', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the town house over the shop, with its neighbours
function paintHouses(context) {
	on(context, -0.3, 0, 0, 2.4, '#b4bc9c', '#a8b090', 0.3);
	on(context, -0.3, 0, 0, 0.12, '#84886c');
	on(context, -0.22, -0.06, 0.3, 0.74, '#e4e8d0');
	on(context, -0.2, -0.08, 0.33, 0.71, '#485868');
	on(context, 1, 1.3, 0, 2.6, '#d4a48c', '#c89880', 0.3);
	on(context, 1, 1.3, 0, 0.14, '#94705c');
	on(context, 1.03, 1.14, 0.24, 0.7, '#f0d8c0');
	on(context, 1.04, 1.13, 0.27, 0.67, '#56687c');
	on(context, 0, 1, 1, 2.4, '#dcc898', '#d0bc8c', 0.3);
	for (const along of [0.1, 0.32, 0.54, 0.76]) {
		on(context, along - 0.015, along + 0.135, 1.2, 1.76, '#f4e8cc');
		on(context, along, along + 0.12, 1.23, 1.73, '#48587a');
		on(context, along, along + 0.12, 1.46, 1.48, '#f4e8cc');
		on(context, along + 0.056, along + 0.064, 1.23, 1.73, '#f4e8cc');
		on(context, along - 0.025, along + 0.145, 1.17, 1.2, '#b8a478');
	}
	on(context, 0, 1, 1, 1.08, '#f4e8cc');
	on(context, 0, 1, 1, 1.02, '#a4946c');
	for (const along of [0, 1])
		on(context, along - 0.008, along + 0.008, 0, 2.4, '#6c6c74');
}

//the shop front with the lit box of its sign; the reel that stands for the O is painted in paintLife
function paintShop(context) {
	on(context, 0, 1, 0, 1, '#34384c');
	on(context, 0, 1, 0, 0.1, '#24283a');
	for (const along of [0, 0.96])
		on(context, along, along + 0.04, 0, 1, '#444a62');
	on(context, 0.08, 0.92, 0.76, 0.94, '#181828');
	on(context, 0.09, 0.91, 0.775, 0.925, '#b82830');
	on(context, 0.09, 0.91, 0.91, 0.925, '#e86058');
	for (const [index, letter] of [...'VIDE -BOSS'].entries()) {
		const x = 100 + index * 12 + (letter === 'I' ? 2 : 0);
		lettering(context, letter, x + 1, 39, '#601018', 0.086, 2);
		lettering(context, letter, x, 38, '#fff0a0', 0.086, 2);
	}
}

//the left window: a television, stacks of cassettes and a cardboard hero
function paintWindow(context) {
	on(context, 0.07, 0.37, 0.145, 0.635, '#1c1e2c');
	on(context, 0.08, 0.36, 0.16, 0.62, '#28304a', '#303a58', 0.3);
	on(context, 0.08, 0.36, 0.16, 0.2, '#584838');
	for (const [index, color] of films.entries()) {
		on(context, 0.09, 0.15, 0.2 + index * 0.025, 0.22 + index * 0.025, color);
		on(context, 0.1, 0.14, 0.205 + index * 0.025, 0.215 + index * 0.025, '#181820');
	}
	for (const [index, color] of films.slice(1, 4).entries())
		on(context, 0.215 + index * 0.014, 0.225 + index * 0.014, 0.52, 0.6, color);
	on(context, 0.19, 0.24, 0.2, 0.25, '#3c3c44');
	on(context, 0.165, 0.265, 0.24, 0.5, '#18181c');

	//the hero, cut out of cardboard
	on(context, 0.283, 0.349, 0.2, 0.55, '#e8e0d0');
	const [heroX, heroY] = front(0.316, 0.2),
		[, heroTop] = front(0.316, 0.545);

	paintPerson(context, heroX, heroY, heroY - heroTop, hero, { pose: 'aims' });
	on(context, 0.1, 0.115, 0.3, 0.6, '#ffffff20');
	on(context, 0.125, 0.132, 0.3, 0.6, '#ffffff20');
}

//the posters in the right window: an explosion, spaceships and a man in sunglasses in the rain
function paintPosters(context) {
	//a part of a poster, given in parts of its width and height from its top left corner
	const part = (poster, left, top, wide, tall, color) => on(context, posters[poster] + left * 0.07, posters[poster] + (left + wide) * 0.07,
		0.59 - (top + tall) * 0.4, 0.59 - top * 0.4, color);

	on(context, 0.63, 0.93, 0.145, 0.635, '#1c1e2c');
	on(context, 0.64, 0.92, 0.16, 0.62, '#28304a');
	for (const [poster, color] of ['#7a1810', '#101838', '#102830'].entries())
		part(poster, 0, 0, 1, 1, color);

	part(0, 0.1, 0.06, 0.5, 0.12, '#3a1410');
	part(0, 0.15, 0.15, 0.7, 0.45, '#e86820');
	part(0, 0.28, 0.22, 0.44, 0.3, '#f8c030');
	part(0, 0.4, 0.28, 0.2, 0.16, '#fff8c0');
	part(0, 0, 0.7, 1, 0.3, '#281010');
	part(0, 0.44, 0.6, 0.14, 0.22, '#080808');
	part(0, 0.46, 0.54, 0.1, 0.06, '#080808');

	for (const [left, top] of [[0.2, 0.08], [0.42, 0.2], [0.8, 0.32], [0.1, 0.56], [0.7, 0.74], [0.35, 0.78]])
		part(1, left, top, 0.06, 0.02, '#ffffff');
	part(1, 0.55, 0.1, 0.35, 0.14, '#c06838');
	part(1, 0.55, 0.19, 0.35, 0.05, '#8c4428');
	part(1, 0.12, 0.4, 0.6, 0.06, '#b8c0c8');
	part(1, 0.27, 0.36, 0.3, 0.04, '#d8e0e8');
	part(1, 0.04, 0.42, 0.08, 0.02, '#60c0ff');
	part(1, 0.6, 0.62, 0.3, 0.03, '#909aa8');
	part(1, 0.3, 0.52, 0.3, 0.012, '#ff4040');

	part(2, 0.06, 0.08, 0.28, 0.03, '#ff40a0');
	part(2, 0.68, 0.15, 0.24, 0.03, '#40e0d0');
	const [starX, starLow] = front(posters[2] + 0.035, 0.246),
		[, starTop] = front(posters[2] + 0.035, 0.49);

	paintPerson(context, starX, starTop + (starLow - starTop) * 2.4, (starLow - starTop) * 2.4, replicant, { low: starLow });
	for (let drop = 0; drop < 7; drop++)
		part(2, 0.06 + drop * 0.135, drop * 37 % 70 / 100, 0.02, 0.14, '#8ab0c0a0');

	for (const [poster, color] of ['#f8c030', '#60c0ff', '#ff40a0'].entries())
		part(poster, 0.15, 0.9, 0.7, 0.05, color);
}

//the door: a sticker and the opening hours on the glass, a slot for returned cassettes, a mat, and the dark pane over it for the neon
function paintDoor(context) {
	on(context, 0.43, 0.57, 0, 0.54, '#1c1e2c');
	on(context, 0.44, 0.56, 0.015, 0.525, '#6c3428');
	on(context, 0.455, 0.545, 0.2, 0.5, '#3c4e6c', '#465a7a', 0.3);
	on(context, 0.47, 0.53, 0.41, 0.47, '#f0f0e8');
	on(context, 0.478, 0.522, 0.432, 0.446, '#c03030');
	on(context, 0.475, 0.525, 0.29, 0.37, '#e8e0c0');
	for (const up of [0.305, 0.325, 0.345])
		on(context, 0.485, 0.515, up, up + 0.008, '#3a3a40');
	on(context, 0.47, 0.53, 0.11, 0.15, '#c8a848');
	on(context, 0.478, 0.522, 0.125, 0.135, '#18181c');
	on(context, 0.537, 0.547, 0.23, 0.3, '#c8a848');
	on(context, 0.43, 0.57, 0.56, 0.72, '#141422');
	on(context, 0.42, 0.58, 0, 0.02, '#a8a498');
	polygon(context, [145, 153, 178, 152, 181, 158, 142, 159], '#6a2a24');
	polygon(context, [147, 154, 177, 153, 179, 157, 145, 158], '#84382c');
}

//while the rental is closed: no light behind the glass of the door, and a yellowed note on it
function paintNote(context) {
	on(context, 0.455, 0.545, 0.2, 0.5, fade('#0a0c1c', 0.5));
	on(context, 0.465, 0.535, 0.36, 0.46, '#e8d898');
	for (const up of [0.385, 0.415])
		on(context, 0.475, 0.525, up, up + 0.012, '#5c4c30');
}

//cobbles and a kerb, a lamp, a tree in its grate, a tram stop, the rack of bargain cassettes and a bicycle
function paintStreet(context, width, height) {
	const random = seeded(11);

	rect(context, 0, streetFloor, width, height - streetFloor, '#6c6860');
	for (let row = 0; row < 11; row++) {
		for (let x = -row % 2 * 3; x < width; x += 6)
			rect(context, x, streetFloor + 1 + row * 4, 5, 3, ['#8c8880', '#98948a', '#84807a', '#a09c90'][Math.floor(random() * 4)]);
	}
	rect(context, 0, streetFloor, width, 1, '#58544c');
	rect(context, 0, 190, width, 3, '#b0aca0');
	rect(context, 0, 193, width, 1, '#58544c');

	//the lamp
	rect(context, 21, 62, 2, 96, '#2c3038');
	rect(context, 19, 150, 6, 8, '#2c3038');
	rect(context, 16, 50, 12, 12, '#2c3038');
	rect(context, 18, 52, 8, 8, '#f0e8b0');
	rect(context, 14, 48, 16, 2, '#2c3038');

	//the tree
	ellipse(context, 302, 158, 12, 3, '#3c3c40');
	rect(context, 300, 96, 4, 62, '#5c4430');
	rect(context, 300, 96, 1, 62, '#74583c');
	for (const [x, y, wide, tall, color] of [[300, 82, 22, 20, '#3c6c34'], [288, 96, 14, 10, '#34602c'], [310, 68, 14, 12, '#3c6c34'],
		[296, 76, 12, 9, '#58883c'], [308, 64, 7, 5, '#58883c'], [286, 92, 6, 4, '#58883c']])
		ellipse(context, x, y, wide, tall, color);

	//the tram stop
	rect(context, 275, 112, 1, 44, '#808488');
	rect(context, 270, 102, 11, 10, '#c03028');
	rect(context, 271, 103, 9, 8, '#f0f0f0');
	rect(context, 272, 105, 7, 3, '#c03028');
	rect(context, 273, 108, 1, 1, '#202020');
	rect(context, 277, 108, 1, 1, '#202020');

	//the rack
	rect(context, 181, 128, 12, 24, '#40444c');
	rect(context, 181, 121, 12, 7, '#f8e040');
	rect(context, 183, 124, 8, 1, '#c03028');
	for (const [row, color] of films.slice(0, 4).entries()) {
		rect(context, 182, 130 + row * 5, 5, 4, color);
		rect(context, 187, 130 + row * 5, 5, 4, films[row + 1]);
	}

	//the bicycle
	for (const x of [213, 236]) {
		ellipse(context, x, 145, 7, 7, '#18181c');
		ellipse(context, x, 145, 5, 5, '#24283a');
		rect(context, x, 145, 1, 1, '#a0a4a8');
	}
	track(context, [[213, 145], [220, 135], [232, 135], [236, 145]], '#c83828', 1);
	track(context, [[220, 135], [225, 145], [232, 135]], '#c83828', 1);
	rect(context, 217, 133, 6, 2, '#18181c');
	rect(context, 231, 130, 1, 6, '#a0a4a8');
	rect(context, 230, 130, 5, 1, '#18181c');
}

//the film on the television and its light on the pavement, the neon over the door, which drops a letter now and then and is off
//while the rental is closed, and the turning reel
function paintLife(context, time, g) {
	const film = films[Math.floor(time / 1400) % films.length],
		out = time % 9000 < 700 && Math.floor(time / 60) % 2 ? Math.floor(time / 9000) % 4 : -1;

	on(context, 0.175, 0.255, 0.27, 0.47, film);
	on(context, 0.185 + Math.floor(time / 250) % 4 * 0.012, 0.21 + Math.floor(time / 250) % 4 * 0.012, 0.3, 0.4, '#ffffff60');
	on(context, 0.175, 0.255, 0.27 + time / 2000 % 1 * 0.19, 0.28 + time / 2000 % 1 * 0.19, '#ffffff30');
	polygon(context, [...front(0.12), ...front(0.32), front(0.32)[0] + 8, 158, front(0.12)[0] - 6, 159], fade(film, 0.16));
	for (const [index, letter] of [...'OPEN'].entries())
		lettering(context, letter, 148 + index * 6, 69, index === out || !isOpen(g) ? '#5c2444' : '#ff58b4', 0.054);

	ellipse(context, 153, 58, 7, 7, '#f0d040');
	for (let hole = 0; hole < 3; hole++) {
		const angle = time / 700 + hole * Math.PI * 2 / 3;
		rect(context, Math.round(153 + Math.cos(angle) * 4) - 1, Math.round(58 + Math.sin(angle) * 4) - 1, 2, 2, '#b82830');
	}
	rect(context, 152, 57, 2, 2, '#181828');
}

const boy = {
		coat: '#d0a030',
		pants: '#3c4c6c',
		shoes: '#e8e8e8',
		hair: '#4c3020',
		build: 'child',
		backpack: '#c03838',
		poses: { presses: { away: true, hands: [[0.6, 13], [15.4, 13]] } }
	},
	//cut out of cardboard
	hero = {
		coat: '#c89068',
		pants: '#3c4c2c',
		skin: '#d8a078',
		hair: '#3a2418',
		build: 'large',
		top: 'tee',
		poses: { aims: { hands: [[3, 25], [14, 21]], paint: ({ line }) => line([[8, 21], [21, 19.4]], '#18181c', 2) } },
		wear: context => rect(context, 3.6, 1.6, 8.8, 1.6, '#d02020')
	},
	replicant = {
		coat: '#0c1418',
		skin: '#b89078',
		hair: '#181818',
		top: 'coat',
		wear: context => {
			rect(context, 4, 5, 8, 2.6, '#000000');
			rect(context, 5, 5.4, 2, 0.8, '#40e0d0');
		}
	};

//the boy with his nose on the glass, who now and then stands on his toes
function paintBoy(context, time) {
	paintPerson(context, 77, time % 5000 < 700 ? 156 : 157, 32, boy, { dir: 'N', pose: 'presses' });
}
