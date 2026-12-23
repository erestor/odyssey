import { ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows, partPainter, smallLettering } from '../view.js';

//what the officer finds in Marinel's pockets, in this order, each worse than the last; the police keep all of it
const weapons = [
	{ item: 'waterPistol', officer: 'A gun!', marinel: 'A water pistol. It\'s green. Guns aren\'t green.' },
	{ item: 'rod', officer: 'A fishing rod. In your pocket.', marinel: 'It telescopes.' },
	{ item: 'softwareBadge', officer: 'A police badge. "SOFTWARE", in pencil. Impersonating an officer, too?', marinel: 'Only a software one.' },
	{ item: 'badge', officer: 'A police badge. Police of what?', marinel: 'It doesn\'t say. That\'s the beauty of it.' },
	{ item: 'bayonet', officer: 'A bayonet. Sir, this is getting worse.', marinel: 'It\'s for bread. Brazilian bread is very hard.' },
	{ item: 'magazine', officer: 'Ammunition. Of course.', marinel: 'Bitten, though. It hardly counts.' },
	{ item: 'launcher', officer: 'And what... what in God\'s name is THAT?', marinel: 'A Brazilian bullet launcher. It throws bullets, it doesn\'t fire them. Totally different.' },
	{ item: 'loadedLauncher', officer: 'And what... what in God\'s name is THAT? Is it loaded?', marinel: 'A Brazilian bullet launcher. Loaded, but it only throws them. Totally different.' }
];

//the last question before the cell; the sign over the checks says what not to answer
const questions = [
	{ marinel: 'A price list. It\'s sealed.', officer: 'Sealed. Of course it is.' },
	{ marinel: 'No, sir.', officer: 'That\'s what they all say.' },
	{ marinel: 'Only the bomb in the briefcase.' }
];

//The hall is seen from the end of the queue by a camera turned to the right, so its long wall runs away to the right: the queue and
//the two booths of passport control stand in front of it, customs behind them, and the doors to the city are in the wall at the far
//end. A place in the hall is given as for camera in view.js, and what stands in it as boxes. What is nearest to the camera is seen
//by a camera that stands a little higher, so that it reaches below the screen.
const view = camera([96, 46], 72, 300, 0.36),
	nearView = camera([96, 46], 89, 300, 0.36),
	backZ = 340, //how far away the long wall is
	endX = 400, //and how far to the right the one with the doors
	ceiling = 118,
	scaling = { top: 112, topScale: 0.92, bottom: 199, bottomScale: 1.55 },
	back = (right, up = 0) => view.spot(right, up, backZ),
	end = (away, up = 0) => view.spot(endX, up, away),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = (box, seen = view) => Object.values(boxFaces(seen, box)).filter(Boolean),
	//the two booths of passport control with their roofs and lamps, and what stands at customs
	booths = [{ left: 120, right: 165, high: 56, far: 285, near: 255 }, { left: 205, right: 250, high: 56, far: 285, near: 255 }],
	roof = ({ left, right, far, near }) => ({ left: left - 3, right: right + 3, low: 56, high: 61, far: far + 2, near: near - 5 }),
	lamp = ({ left, right, near }) =>
		({ left: (left + right) / 2 - 4, right: (left + right) / 2 + 4, low: 69, high: 77, far: near + 16, near: near + 8 }),
	desk = { left: 270, right: 372, high: 20, far: backZ, near: 318 },
	tunnel = { left: 300, right: 336, low: 20, high: 46, far: 338, near: 320 },
	bin = { left: 350, right: 364, high: 16, far: 312, near: 300 },
	sign = { left: 122, right: 248, low: 82, high: 112, away: 268 },
	doors = [275, 331, 64],
	//the queue stands along the wall between two ropes; its head is the nearest to the booths
	queueZ = 215,
	headX = 95,
	gap = 22,
	backPosts = [[10, 228], [40, 228], [70, 228]],
	frontPosts = [[18, 203], [48, 203], [78, 203], [108, 203]],
	barrier = [[272, 250], [243, 202], [214, 155]],
	//nearest to the camera: a traveller with his suitcase and the post of a rope
	traveller = { right: 20, away: 161, size: 1.9 },
	suitcase = { left: 34, right: 52, high: 26, far: 166, near: 158 },
	nearPost = [62, 160],
	//and a trolley with the luggage of somebody who has more of it
	trolley = { left: 120, right: 152, low: 6, high: 9, far: 130, near: 104 },
	luggage = [{ left: 122, right: 150, low: 9, high: 27, far: 127, near: 107 }, { left: 126, right: 146, low: 27, high: 39, far: 125, near: 110 }],
	handle = { left: 120, right: 152, low: 36, high: 39, far: 131, near: 129 },
	coats = ['#4a5a7a', '#6a5a4a', '#7a3a3a', '#3a6a5a'],
	cabEvery = 9000,
	//how often the first of the queue leaves it, and how far a traveller walks in a millisecond
	queueEvery = 6000,
	pace = 0.05,
	stop = { x: 176, y: 151, dir: 'E' };

//the arrival hall in New York: the checks, where the police already know about the unpaid ticket
export default {
	name: 'New York airport',
	music: 'newYork',
	background: paintBackground,
	walkArea: [...place(112, 206), ...place(140, 206), ...place(140, 238), ...place(232, 238), 250, 124, 268, 141, 300, 153, 316, 157, 316, 166,
		214, 170, 208, 192, 116, 192, 136, 150],
	scaling,
	entries: {
		plane: { x: 152, y: 186, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'plane')
			return;

		await g.cutscene(async () => {
			await g.narrate('New York.');
			await g.say('Back home, and nobody at the office knows. Let\'s keep it that way. Just walk through like a man with nothing to hide.');
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			//the booths stand in front of those who have passed them
			id: 'booths',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 3,
			picture: (context, width, height) => paintInFront(context, width, height, boothShapes(), paintBackground)
		},
		{
			id: 'boothLife',
			baseline: 4,
			draw: paintBoothLife
		},
		{
			id: 'checks',
			name: 'Passport control',
			...area((right, up) => view.spot(right, up, booths[0].near), booths[0].left, booths[1].right, 0, 61),
			walkTo: stop,
			look: g => g.say('Passport control, then customs, then a lot of uniforms. Then New York.'),
			interact: arrest
		},
		{
			id: 'exit',
			name: 'Way out',
			...area((away, up) => end(away, up), doors[0], doors[1], 0, doors[2] + 16),
			walkTo: stop,
			look: g => g.say('The way out to the city. Behind the checks, of course.'),
			interact: arrest
		},
		{
			id: 'sign',
			name: 'Sign',
			...area((right, up) => view.spot(right, up, sign.away), sign.left, sign.right, sign.low, sign.high),
			look: g => g.say('"No fruit. No meat. No jokes about bombs." The last line is underlined. Twice.')
		},
		{
			id: 'travellers',
			name: 'Travellers',
			x: 0,
			y: 72,
			width: 128,
			height: 84,
			baseline: place(108, 203)[1],
			draw: paintQueue,
			look: g => g.say('Travellers, every one of them with a stamp in the passport and a paid ticket. Smug.')
		},
		{
			//the traveller at the end of the queue, his suitcase and the post stand in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//the police know the ticket was never paid; an officer empties Marinel's pockets, and the harmless things wait in the guard room.
//a joke about a bomb ends the game
export async function arrest(g) {
	await g.cutscene(async () => {
		await g.walk(stop.x, stop.y);
		g.face(g.actor('customsOfficer'));
		await g.say('customsOfficer', 'Hold it. Mr. Marinel Smith?');
		await g.say('Who\'s asking?');
		await g.say('customsOfficer', 'The airline. Prague telexed us. One ticket to New York, never paid for.');
		await g.say('A misunderstanding. The money is on its way.');
		await g.say('customsOfficer', 'So are you. Empty your pockets, sir. Slowly.');
		for (const weapon of weapons.filter(weapon => g.has(weapon.item))) {
			g.take(weapon.item);
			await g.say('customsOfficer', weapon.officer);
			await g.say(weapon.marinel);
		}

		await g.say('customsOfficer', 'Anything else you want to tell me? Think before you answer, sir. There\'s a sign.');
		const answer = questions[await g.choose(questions.map(question => question.marinel), { shuffle: true })];
		await g.say(answer.marinel);
		if (!answer.officer)
			await jokeAboutBomb(g);

		await g.say('customsOfficer', answer.officer);
		await g.say('customsOfficer', 'Officers!');
		await g.say('policeman', 'You have the right to remain silent. Use it, pal.');
	});
	g.setFlag('nyStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('prisonCell', 'arrest');
}

async function jokeAboutBomb(g) {
	await g.say('customsOfficer', '...');
	await g.say('It was a joke.');
	g.sound('siren');
	await g.narrate('Forty policemen, six dogs and a robot later...');
	await g.say('customsOfficer', 'The judge liked it too. Twenty years.');
	await g.gameOver('Twenty years for one joke. When Marinel Smith gets out, nobody remembers what a floppy disk was.');
}

//how big a figure painted into the hall is with its feet at a height of the screen: as big as Marinel would be there
function sizeAt(y) {
	const { top, topScale, bottom, bottomScale } = scaling;
	return y < top ? (y - 46) / 72 : topScale + (bottomScale - topScale) * Math.min(1, (y - top) / (bottom - top));
}

//a booth with its roof and the lamp over it, as shapes
function boothShapes() {
	return booths.flatMap(booth => [...faces(booth), ...faces(roof(booth)), ...faces(lamp(booth)), ...faces({ ...lamp(booth), low: 61 })]);
}

//the parts of the traveller nearest to the camera, each given by how far right of his middle and how high above his feet it starts,
//how wide and how tall it is; the first four are his outline
const travellerParts = [
	[-10, 43, 20, 43, '#b08c58'],
	[-5, 47, 10, 4, '#d8b480'],
	[-5, 55, 10, 8, '#4a3424'],
	[-8, 59, 16, 5, '#6a5a48'],
	[-6, 20, 5, 20, '#3a3a44'],
	[1, 20, 5, 20, '#44444e'],
	[-8, 43, 16, 27, '#c09c64'],
	[-8, 43, 3, 27, fade('#3a2a10', 0.25)],
	[5, 43, 3, 27, fade('#fff0c8', 0.3)],
	[-1, 28, 1, 12, fade('#3a2a10', 0.35)],
	[-8, 31, 16, 2, '#8a6c40'],
	[-10, 42, 3, 19, '#a88450'],
	[7, 42, 3, 19, '#d0ac74'],
	[-10, 23, 3, 3, '#d8a888'],
	[7, 23, 3, 3, '#e8b898'],
	[-5, 46, 10, 3, '#d8b480'],
	[-3, 48, 6, 2, '#e0b090'],
	[-4, 55, 8, 8, '#4a3424'],
	[-5, 51, 1, 3, '#e0b090'],
	[4, 51, 1, 3, '#e8c0a0'],
	[-8, 55, 16, 2, '#5a4a3a'],
	[-5, 59, 10, 4, '#6a5a48'],
	[2, 59, 3, 4, fade('#fff0c8', 0.2)],
	[-5, 56, 10, 1, '#2a2018']
];

//the traveller, his suitcase with its handle and the post, as shapes
function nearShapes() {
	const [x, y] = nearView.spot(traveller.right, 0, traveller.away),
		[postX, postY] = nearView.spot(nearPost[0], 34, nearPost[1]),
		outline = travellerParts.slice(0, 4).map(([left, top, wide, tall]) => {
			const from = Math.round(x + left * traveller.size),
				to = Math.round(x + (left + wide) * traveller.size),
				high = Math.round(y - top * traveller.size),
				low = Math.round(y - (top - tall) * traveller.size);

			return [from, high, to, high, to, low, from, low];
		});

	return [...outline, ...faces(suitcase, nearView), ...faces({ left: 39, right: 47, low: 26, high: 30, far: 163, near: 161 }, nearView),
		[postX - 5, postY - 2, postX + 6, postY - 2, postX + 6, 200, postX - 5, 200],
		...[{ ...trolley, low: 0 }, ...luggage, handle, { ...handle, low: 9, right: handle.left + 2 }].flatMap(box => faces(box, nearView))];
}

//daylight comes in through the doors at the far end and falls along the hall towards the camera; the strip lights under the ceiling
//light the rest evenly, and what stands in the hall throws its shadow to the left
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#3e424e');
	paintShaded(context, view.facing(-60, endX, 0, ceiling, backZ), ['#a4a8b2', '#b0b4bc', '#c0c4ca', '#d2d6da'], 20, true);
	paintShaded(context, view.along(endX, 0, ceiling, backZ, 230), ['#9aa0ac', '#868c9a'], 6, true);
	paintShaded(context, [...back(-60), ...back(endX), ...end(230), width, height, 0, height], ['#b4b6b4', '#a4a6a4', '#929492', '#7e807e'], 16);
	paintWall(context);
	paintFloor(context, width, height);
	paintExit(context);
	paintCustoms(context);
	paintRope(context, backPosts);
	booths.forEach((booth, index) => paintBooth(context, booth, index + 1));
	paintSign(context);
	paintRope(context, barrier);
	paintNear(context);
	finish(context, width, height, { light: '#f0f4f8', shade: '#2a2c44', tone: 0.15, vignette: 0.25, colors: 192 });
}

//the long wall: the strip lights over it, the flag, the welcome, the clock and the camera
function paintWall(context) {
	const [poleX, poleY] = place(40, 334),
		poleTop = Math.round(back(40, 104)[1]),
		[posterX, posterY] = back(75, 88).map(Math.round),
		[clockX, clockY] = back(345, 90).map(Math.round),
		[cameraX, cameraY] = back(378, 104).map(Math.round);

	for (let right = -20; right < endX - 40; right += 62) {
		for (const away of [322, 262, 202])
			lay(context, right, right + 40, ceiling - 0.2, away + 12, away, '#f8f8e8');

		face(context, right + 50, right + 52, 14, ceiling, backZ, fade('#5a5e6a', 0.25));
	}

	face(context, -60, endX, 0, 14, backZ, fade('#4a4e5a', 0.4));
	face(context, -60, endX, 13, 14, backZ, fade('#f0f4f8', 0.5));
	polygon(context, view.along(endX, 0, 14, backZ, 230), fade('#3a3e4a', 0.4));

	//the flag hangs from a pole with an eagle on top
	rect(context, poleX, poleTop, 2, poleY - poleTop, '#c8a848');
	rect(context, poleX + 1, poleTop, 1, poleY - poleTop, '#8a7430');
	rect(context, poleX - 2, poleY - 2, 6, 2, '#8a7430');
	rect(context, poleX - 2, poleTop - 3, 6, 3, '#c8a848');
	rect(context, poleX - 4, poleTop - 2, 10, 1, '#e8c868');
	for (let column = 0; column < 26; column++) {
		const drop = Math.round(column / 8);
		for (let stripe = 0; stripe < 9; stripe++) {
			rect(context, poleX + 2 + column, poleTop + 3 + drop + stripe * 2, 1, 2,
				column < 11 && stripe < 5 ? '#2a3a8a' : stripe % 2 ? '#f0f0f0' : '#c02020');
		}
	}

	for (let star = 0; star < 6; star++)
		rect(context, poleX + 3 + star % 3 * 3 + (star > 2 ? 1 : 0), poleTop + 5 + Math.floor(star / 3) * 4, 1, 1, '#f0f0f0');

	rect(context, posterX, posterY, 36, 30, '#5a4a3a');
	rect(context, posterX + 1, posterY + 1, 34, 28, '#e8e0c8');
	rect(context, posterX + 3, posterY + 3, 30, 16, '#6890c8');
	rect(context, posterX + 3, posterY + 15, 30, 4, '#3a5a8a');
	for (const [x, tall] of [[5, 6], [9, 9], [24, 8], [28, 5]])
		rect(context, posterX + x, posterY + 16 - tall, 3, tall, '#4a4e6a');

	rect(context, posterX + 17, posterY + 8, 2, 8, '#70a890');
	rect(context, posterX + 16, posterY + 13, 4, 3, '#8a8a88');
	rect(context, posterX + 15, posterY + 5, 1, 4, '#70a890');
	rect(context, posterX + 15, posterY + 4, 1, 1, '#f8d040');
	smallLettering(context, 'WELCOME', posterX + 4, posterY + 22, '#2a3a5a');

	ellipse(context, clockX, clockY, 7, 7, '#3a3e4a');
	ellipse(context, clockX, clockY, 6, 6, '#f0f0e8');
	for (let hour = 0; hour < 12; hour++)
		rect(context, Math.round(clockX + Math.sin(hour * Math.PI / 6) * 5), Math.round(clockY - Math.cos(hour * Math.PI / 6) * 5), 1, 1, '#202028');

	track(context, [[clockX, clockY], [clockX + 2, clockY - 2]], '#202028', 1);
	track(context, [[clockX, clockY], [clockX, clockY - 4]], '#202028', 1);
	smallLettering(context, 'NYC', clockX - 5, clockY + 10, '#5a5e6a');
	rect(context, cameraX + 2, cameraY - 4, 2, 4, '#3a3e4a');
}

//grey terrazzo in big slabs, the daylight of the doors and the strip lights lying on it, and the shadows of what stands on it
function paintFloor(context, width, height) {
	speckle(context, 0, 96, width, height - 96, '#b8bab6', 500, 41);
	speckle(context, 0, 96, width, height - 96, '#70726e', 360, 42);
	for (let away = 310; away > 120; away -= 30)
		track(context, [view.spot(-60, 0, away), view.spot(endX, 0, away)], fade('#5a5c5a', 0.3), 1);

	for (let right = 0; right < endX; right += 30)
		track(context, [back(right), view.spot(right, 0, 96)], fade('#5a5c5a', 0.3), 1);

	polygon(context, [...end(doors[0] - 4), ...end(doors[1]), ...view.spot(250, 0, 336), ...view.spot(200, 0, 262)], fade('#e4eefa', 0.22));
	polygon(context, [...end(doors[0] + 8), ...end(doors[1] - 8), ...view.spot(290, 0, 330), ...view.spot(270, 0, 280)], fade('#f0f8ff', 0.2));
	for (const [right, away] of [[70, 250], [190, 225], [300, 240], [160, 160]])
		glow(context, ...place(right, away), Math.round(46 * view.scale(away, right)), Math.round(9 * view.scale(away, right)), '#f8f8f0', 0.2, 12);

	paintShadows(context, width, height, [
		...booths.map(({ left, far, near }) => view.flat(left - 16, left, 0, far, near - 8)),
		...booths.map(({ left, right, near }) => view.flat(left - 16, right, 0, near, near - 8)),
		view.flat(desk.left - 10, desk.right, 0, desk.near, desk.near - 5),
		view.flat(bin.left - 5, bin.right, 0, bin.near, bin.near - 3)
	], '#20222c', 0.28);
	lay(context, 104, 262, 0, 246, 243.5, '#e8c030');
	smallLettering(context, 'WAIT HERE', place(132, 240)[0], place(132, 240)[1] + 2, fade('#e8c030', 0.85));
}

//the wall at the far end with the glass doors: the city in daylight
function paintExit(context) {
	const [from, to, high] = doors,
		on = (far, near, low, top, color) => polygon(context, view.along(endX, low, top, far, near), color),
		[signX, signY] = end(318, 79).map(Math.round),
		[glowX, glowY] = end(300, 30).map(Math.round);

	glow(context, glowX, glowY, 50, 50, '#e8f0ff', 0.3, 14);
	on(to + 3, from - 3, 0, high + 3, '#3a3e4a');
	paintShaded(context, view.along(endX, 2, high, to, from), ['#8ab4e0', '#b4d0ec', '#d8e4f0'], 10);
	for (const [away, wide, tall] of [[278, 7, 14], [287, 6, 24], [296, 8, 18], [306, 6, 30], [313, 7, 20], [322, 7, 26]])
		on(away + wide, away, 18, 18 + tall, away % 2 ? '#6a7a9a' : '#7c8cac');

	on(to, from, 2, 18, '#5c5c60');
	on(to, from, 9, 10, '#e8c030');
	on(304, 302, 2, high, '#3a3e4a');
	on(322, 284, 69, 80, '#1a5a2a');
	rect(context, signX, signY, 19, 9, '#2a8a3a');
	smallLettering(context, 'EXIT', signX + 2, signY + 2, '#f0f0f0');
}

//customs behind the checks: the X-ray machine on its belt, and the bin of fruit that never made it to New York
function paintCustoms(context) {
	const [fruitX, fruitY] = view.spot(357, bin.high, 306).map(Math.round);
	paintBox(context, view, desk, { top: '#8a8e96', side: '#4a4e5a', front: '#70747c' });
	lay(context, desk.left, desk.right, desk.high + 0.1, 335, 323, '#24262c');
	face(context, desk.left, desk.right, 0, 3, desk.near, '#3a3e4a');
	paintBox(context, view, tunnel, { top: '#8a8e9c', side: '#3a3e4a', front: '#5a5e6c' });
	polygon(context, view.along(tunnel.left, 21, 39, 335, 323), '#101014');
	for (let away = 324; away < 335; away += 3)
		polygon(context, view.along(tunnel.left, 28, 39, away + 1, away), '#3a3e4a');

	face(context, tunnel.left, tunnel.right, 41, 46, tunnel.near, '#7a7e8c');
	face(context, 318, 332, 26, 39, tunnel.near, '#203a2a');
	face(context, 322, 328, 30, 34, tunnel.near, '#60c080');
	paintBox(context, view, bin, { top: '#2a4a2a', side: '#2a502a', front: '#3a6a3a' });
	face(context, bin.left, bin.right, bin.high - 2, bin.high, bin.near, '#4a8a4a');
	for (const [x, y, color] of [[-3, -1, '#e88020'], [1, -2, '#c02020'], [4, 0, '#e8d030'], [-1, 1, '#e8d030']])
		ellipse(context, fruitX + x, fruitY + y, 2, 2, color);
}

//a booth of passport control: the officer behind its glass, the ledge for the passports, the number, the roof and the lamp on it
function paintBooth(context, booth, number) {
	const { left, right, near, far } = booth,
		middle = (left + right) / 2,
		[plateX, plateY] = view.spot(middle, 20, near).map(Math.round),
		{ low, high, near: front } = lamp(booth);

	paintBox(context, view, { ...booth, high: 30 }, { side: '#4a4e5a', front: '#6a6e7c' });
	face(context, left + 3, right - 3, 3, 26, near, fade('#2a2c38', 0.2));
	face(context, left, right, 0, 3, near, '#3a3e4a');
	polygon(context, view.along(left, 4, 26, far - 3, near + 3), fade('#2a2c38', 0.25));
	paintShaded(context, view.along(left, 30, 56, far, near), ['#5a7286', '#7e98ac'], 6, true);
	paintShaded(context, view.facing(left, right, 30, 56, near), ['#b4cee0', '#9ab6ca'], 6);
	face(context, middle - 8, middle + 8, 30, 42, near, '#c8d0e0');
	face(context, middle - 8, middle - 5, 30, 42, near, '#a8b0c0');
	face(context, middle - 0.6, middle + 0.6, 30, 41, near, '#2a3a5a');
	face(context, middle - 4, middle + 4, 42, 50, near, '#d8b090');
	face(context, middle - 4, middle + 4, 49, 52, near, '#3a2a1a');
	face(context, middle - 4, middle - 3, 46, 50, near, '#3a2a1a');
	face(context, left + 5, left + 7, 32, 54, near, fade('#f8f8f8', 0.5));
	face(context, left + 9, left + 10, 32, 54, near, fade('#f8f8f8', 0.3));
	face(context, left, left + 2, 30, 56, near, '#5a5e6a');
	face(context, right - 2, right, 30, 56, near, '#5a5e6a');
	polygon(context, view.along(left, 30, 56, far, far - 2), '#3a3e4a');
	paintBox(context, view, { left: left - 1, right: right + 1, low: 29, high: 31, far: near, near: near - 5 },
		{ top: '#e0e0d8', side: '#8a8a84', front: '#b8b8b0' });
	rect(context, plateX - 4, plateY - 4, 8, 8, '#202028');
	smallLettering(context, `${number}`, plateX - 2, plateY - 3, '#f0f0f0');
	paintBox(context, view, roof(booth), { top: '#b4b8c4', side: '#5a5e6a', front: '#8a8e9a' });
	face(context, middle - 1, middle + 1, 61, low, front + 4, '#3a3e4a');
	paintBox(context, view, lamp(booth), { top: '#3a3e4a', side: '#14141a', front: '#202028' });
	face(context, middle - 2.5, middle + 2.5, low + 1.5, high - 1.5, front, '#e04030');
}

//the board that hangs over the checks, which the officer points to in the end
function paintSign(context) {
	const { left, right, low, high, away } = sign,
		[x, y] = view.spot((left + right) / 2, low, away).map(Math.round);

	for (const rod of [left + 12, right - 12])
		face(context, rod, rod + 1.2, high, ceiling, away, '#5a5e6a');

	face(context, left, right, low, high, away, '#101018');
	face(context, left + 1.5, right - 1.5, low + 1.5, high - 1.5, away, '#202028');
	smallLettering(context, 'NO FRUIT', x - 15, y - 25, '#f0f0f0');
	smallLettering(context, 'NO MEAT', x - 13, y - 18, '#f0f0f0');
	smallLettering(context, 'NO JOKES ABOUT BOMBS', x - 39, y - 11, '#f8d040');
	rect(context, x - 39, y - 5, 79, 1, '#f8d040');
	rect(context, x - 39, y - 3, 79, 1, '#f8d040');
}

//brass posts with a rope sagging from one to the next, each at its place in the hall
function paintRope(context, places, seen = view) {
	places.forEach(([right, away], index) => {
		const size = seen.scale(away, right),
			[x, y] = seen.spot(right, 0, away).map(Math.round),
			top = Math.round(seen.spot(right, 32, away)[1]),
			wide = Math.max(2, Math.round(size * 1.6));

		if (index) {
			const [fromX, fromY] = seen.spot(places[index - 1][0], 31, places[index - 1][1]).map(Math.round);
			track(context, [[fromX, fromY], [(fromX + x) / 2, (fromY + top) / 2 + 3 * size], [x, top + 1]], '#a02828', size > 1.5 ? 2 : 1);
		}

		rect(context, x - wide + 1, y - 1, wide * 3 - 2, 2, '#8a7430');
		rect(context, x, top, wide, y - top, '#c8a848');
		rect(context, x, top, 1, y - top, '#f0d878');
		rect(context, x - 1, top - 2, wide + 2, 3, '#e8c868');
	});
}

//nearest to the camera: the last traveller of the queue from behind, in his coat and hat, his suitcase beside him, and the post
//from which the rope of the queue runs away into the hall
function paintNear(context) {
	const [x, y] = nearView.spot(traveller.right, 0, traveller.away),
		part = partPainter(context, x, y, 1, traveller.size, true),
		on = (from, to, low, high, color) => polygon(context, nearView.facing(from, to, low, high, suitcase.near), color),
		[postX, postY] = nearView.spot(nearPost[0], 31, nearPost[1]).map(Math.round),
		[cornerX, cornerY] = view.spot(frontPosts[3][0], 31, frontPosts[3][1]).map(Math.round);

	track(context, [[postX, postY], [(postX + cornerX) / 2 + 2, (postY + cornerY) / 2 + 8], [cornerX, cornerY]], '#a02828', 1);
	polygon(context, nearView.flat(suitcase.left - 12, suitcase.right, 0, suitcase.near + 2, suitcase.near - 8), fade('#20222c', 0.28));
	travellerParts.slice(4).forEach(shape => part(...shape));
	paintBox(context, nearView, suitcase, { top: '#b87848', side: '#5a3018', front: '#8a4a28' });
	paintShaded(context, nearView.facing(suitcase.left, suitcase.right, 0, suitcase.high, suitcase.near), ['#a05c30', '#8a4a28', '#70381c'], 6);
	on(suitcase.left, suitcase.right, suitcase.high - 1, suitcase.high, '#d09060');
	for (const strap of [suitcase.left + 3, suitcase.right - 5]) {
		on(strap, strap + 2, 0, suitcase.high, '#4a2810');
		on(strap, strap + 2, 17, 19.4, '#c8a848');
	}

	on(41, 47, 13, 19, '#e8e0c8');
	on(42, 46, 15, 17, '#c02020');
	paintBox(context, nearView, { left: 39, right: 47, low: 26, high: 30, far: 163, near: 161 }, { top: '#3a2a1a', front: '#2a1c10' });
	on(40.5, 45.5, 26, 28.4, '#b87848');
	paintRope(context, [nearPost], nearView);
	paintTrolley(context);
}

//a luggage trolley: two suitcases on its platform, and the bar to push it by
function paintTrolley(context) {
	const [big, small] = luggage,
		on = (from, to, low, high, away, color) => polygon(context, nearView.facing(from, to, low, high, away), color);

	polygon(context, nearView.flat(trolley.left - 14, trolley.right, 0, trolley.far, trolley.near - 8), fade('#20222c', 0.28));
	for (const [right, away] of [[trolley.left + 2, trolley.far - 4], [trolley.left + 2, trolley.near + 2], [trolley.right - 5, trolley.near + 2]])
		paintBox(context, nearView, { left: right, right: right + 3, high: 6, far: away + 3, near: away - 3 }, { side: '#14141a', front: '#2a2a32' });

	for (const right of [handle.left, handle.right - 2])
		paintBox(context, nearView, { ...handle, left: right, right: right + 2, low: 9, high: 36 }, { side: '#8a8e96', front: '#c8ccd4' });

	paintBox(context, nearView, handle, { top: '#e0e4ec', side: '#8a8e96', front: '#c8ccd4' });
	paintBox(context, nearView, trolley, { top: '#a8acb4', side: '#5a5e6a', front: '#8a8e96' });
	paintBox(context, nearView, big, { top: '#5a7eb0', side: '#22385a', front: '#3a5a8a' });
	paintShaded(context, nearView.facing(big.left, big.right, big.low, big.high, big.near), ['#466a9c', '#3a5a8a', '#2c4670'], 6);
	on(big.left, big.right, big.high - 1, big.high, big.near, '#7a9ccc');
	on(big.left, big.right, 17.4, 18.6, big.near, '#22385a');
	on(134, 138, 15.5, 20.5, big.near, '#c8a848');
	on(124, 131, 20, 25, big.near, '#e8e0c8');
	on(125, 130, 21.5, 23, big.near, '#c02020');
	paintBox(context, nearView, small, { top: '#c8604a', side: '#5a1c14', front: '#983428' });
	on(small.left, small.right, small.high - 1, small.high, small.near, '#e08068');
	for (const strap of [small.left + 3, small.right - 5])
		on(strap, strap + 2, small.low, small.high, small.near, '#5a1c14');

	on(134, 138, small.high, small.high + 2.4, small.near + 7, '#2a1c10');
}

//the clock goes, the camera pans, a bag rides through the X-ray, a cab goes by, and those who have their stamp leave for the city
function paintLife(context, time) {
	const second = Math.floor(time / 1000) % 60 * Math.PI / 30,
		pan = Math.round(Math.sin(time / 2500) * 3),
		cab = doors[1] - time % cabEvery / 2600 * 80,
		bag = desk.left + 2 + time % 7000 / 7000 * (desk.right - desk.left - 12),
		[clockX, clockY] = back(345, 90).map(Math.round),
		[cameraX, cameraY] = back(378, 104).map(Math.round),
		from = Math.max(doors[0], cab),
		to = Math.min(doors[1], cab + 24);

	track(context, [[clockX, clockY], [Math.round(clockX + Math.sin(second) * 5), Math.round(clockY - Math.cos(second) * 5)]], '#c02020', 1);
	rect(context, cameraX - 1 + pan, cameraY, 8, 4, '#2c2c34');
	rect(context, pan < 0 ? cameraX - 2 + pan : cameraX + 7 + pan, cameraY + 1, 1, 2, '#70c8f0');
	rect(context, cameraX + 2 + pan, cameraY, 1, 1, time % 1600 < 800 ? '#f02020' : '#601010');
	if (to > from) {
		polygon(context, view.along(endX, 4, 11, to, from), '#f0c020');
		if (to - from > 14)
			polygon(context, view.along(endX, 11, 15, to - 6, from + 6), '#a0b8c8');
	}

	polygon(context, view.along(endX, 2, doors[2], 304, 302), '#3a3e4a');
	if (bag + 8 < tunnel.left || bag > tunnel.right) {
		paintBox(context, view, { left: bag, right: bag + 8, low: desk.high, high: desk.high + 6, far: 333, near: 326 },
			{ top: '#9a6a3a', side: '#4a2a12', front: '#7a4a2a' });
	}

	paintLeaving(context, time, true);
}

//the lamps over the booths change, a stamp comes down, and whoever is next walks up to a booth
function paintBoothLife(context, time) {
	for (const [index, booth] of booths.entries()) {
		const open = Math.floor(time / 5000 + index) % 2,
			stamping = (time + index * 1300) % 2600 < 260,
			middle = (booth.left + booth.right) / 2,
			{ low, high, near } = lamp(booth);

		face(context, middle - 2.5, middle + 2.5, low + 1.5, high - 1.5, near, open ? '#40e060' : '#e04030');
		face(context, middle - 2.5, middle - 1, high - 3, high - 1.5, near, '#f8f8f8');
		face(context, middle + 9, middle + 12, stamping ? 31 : 34, stamping ? 34 : 37, booth.near, '#2a3a5a');
		face(context, middle + 6, middle + 9, 31, 34.5, booth.near, '#c8d0e0');
	}

	paintLeaving(context, time, false);
}

//The queue moves on by itself, whatever Marinel is doing: every few seconds the first traveller walks to a booth, is stamped and leaves
//for the city through the gate, the others close up, and when only two are left three more come in from the plane.
function paintQueue(context, time) {
	const now = time + queueEvery * 3,
		left = Math.floor(now / queueEvery) + 1,
		since = now % queueEvery;

	for (let who = left; who < left + 6; who++) {
		const spot = who - left,
			moved = Math.min(1, Math.max(0, (since - spot * 150) / 600)),
			came = (now - arrival(who)) * pace - 40;

		if (came > -40) {
			paintTraveller(context, Math.min(headX - gap * (spot + 1) + gap * moved, came), queueZ, who,
				came < headX - gap * spot || moved % 1 > 0, time);
		}
	}

	paintRope(context, frontPosts);
}

//those who have left the queue: the ones who have passed the booths, which stand in front of them, or the ones still in front of the booths
function paintLeaving(context, time, passed) {
	const now = time + queueEvery * 3,
		left = Math.floor(now / queueEvery) + 1;

	for (let who = left - 3; who < left; who++) {
		const spot = along(wayOut(who), (now - who * queueEvery) * pace);
		if (spot && (spot[1] > booths[0].near) === passed)
			paintTraveller(context, spot[0], spot[1], who, spot[2], time);
	}
}

//when a traveller joins the queue: they come in threes, as soon as the three before them have left it
function arrival(who) {
	return (Math.floor(who / 3) * 3 - 2) * queueEvery + who % 3 * 1300;
}

//from the head of the queue to a booth, where the stamp takes its time, then through the gate between the booths, past customs
//and out to the city
function wayOut(who) {
	const booth = booths[who % 2],
		window = (booth.left + booth.right) / 2 + 6,
		front = booth.near - 6;

	return [[headX, queueZ], [128, front], [window, front], [window, front, 5000 * pace], [185, front], [185, 296], [392, 296], [398, 303]];
}

//where somebody is who has gone so far along a path, and whether he is walking; a point of the path may hold him up for a while
function along(path, gone) {
	for (let index = 1; index < path.length; index++) {
		const [x0, y0] = path[index - 1],
			[x1, y1, wait] = path[index],
			long = wait ?? Math.hypot(x1 - x0, y1 - y0);

		if (gone < long)
			return [x0 + (x1 - x0) * gone / long, y0 + (y1 - y0) * gone / long, !wait];

		gone -= long;
	}

	return null;
}

//a traveller at his place in the hall, from the side, with what he carries: a suitcase, a hat, a child or a bag from the duty-free
function paintTraveller(context, right, away, who, walking, time) {
	const [x, y] = view.spot(right, 0, away),
		step = walking ? Math.floor(time / 150) % 2 : 0,
		skin = who % 3 ? '#d8b090' : '#8a6040',
		hair = who % 2 ? '#3a2a1a' : '#b0a898',
		part = partPainter(context, Math.round(x), Math.round(y), 1, sizeAt(y), true);

	part(-3 - step, 18, 3, 16, '#2a2a34');
	part(step, 18, 3, 16, '#3a3a44');
	part(-3 - step, 2, 5, 2, '#18141a');
	part(step, 2, 5, 2, '#18141a');
	part(-5, 42, 10, 26, coats[who % 4]);
	part(-5, 42, 2, 26, '#00000028');
	part(-1, 39, 3, 14, '#00000030');
	part(-1 + step, 26, 3, 3, skin);
	part(-3, 52, 7, 10, skin);
	part(-4, 52, 4, 7, hair);
	part(-3, 53, 7, 3, hair);
	part(2, 48, 1, 2, '#202028');
	if (who % 3 === 0) {
		part(-4, 55, 9, 4, '#5a4a3a');
		part(-5, 52, 12, 1, '#5a4a3a');
	}

	if (who % 2) {
		part(7, 15, 9, 13, '#7a4a2a');
		part(7, 15, 9, 1, '#a06a3a');
		part(10, 19, 3, 4, '#202028');
	}

	if (who % 5 === 2) {
		part(-12, 9, 4, 9, '#3a3a3a');
		part(-13, 22, 6, 13, '#c03028');
		part(-13, 30, 6, 8, '#d8b090');
		part(-13, 31, 5, 3, '#6a4a2a');
	}

	if (who % 4 === 1)
		part(-10, 26, 5, 12, '#f0e040');
}
