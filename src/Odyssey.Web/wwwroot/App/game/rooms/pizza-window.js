import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { area, boxFaces, camera, lettering, paintBox, paintChimneySmoke, paintInFront, paintOn, partPainter, shadeOn,
	smallLettering } from '../view.js';

//The house front with the window runs away to the left: the camera stands over the rails of the tram, higher than a man, and looks
//along the front. A place is given as for camera in view.js, by how far right of the camera, how high and how far away it is; the front
//is a wall at one distance, and what stands out of it or in front of it is a box.
const view = camera([135, 62], 80, 340, -0.6),
	wall = 240, //how far away the house front is
	inside = 250, //and its inner face
	kerb = 160,
	corner = -280, //where the house ends
	front = (right, up) => view.spot(right, up, wall),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	ground = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	box = (x, y, wide, high) => [x, y, x + wide, y, x + wide, y + high, x, y + high],
	hatch = { left: -190, right: -80, low: 34, high: 78 }, //the opening of the window
	counter = { left: -194, right: -76, high: hatch.low, far: wall, near: 222 },
	onCounter = (right, up) => view.spot(right, up, counter.near),
	sill = view.flat(hatch.left, hatch.right, hatch.low, inside, wall),
	bell = view.spot(-170, hatch.low, 229).map(Math.round), //the slice under the glass bell
	napkins = view.spot(-112, hatch.low, 229).map(Math.round),
	till = { left: -104, right: -90, low: hatch.low, high: 42, far: 238, near: 227 },
	display = { left: -102, right: -93, low: 42, high: 46, far: 236, near: 232 },
	oven = { left: -212, right: -158, high: 100, far: 300, near: 276 },
	onOven = (right, up) => view.spot(right, up, oven.near),
	mouth = [-185, 44, 13], //the middle of the oven's mouth, how high it starts and half its width
	mailbox = { left: -219, right: -202, low: 31, high: 59, far: wall, near: 232 },
	onMailbox = (right, up) => view.spot(right, up, mailbox.near),
	bin = { left: -64, right: -50, high: 28, far: wall, near: 226 },
	awning = { left: -196, right: -74, high: 94, low: 85, out: 214 }, //from the wall down to its edge, which hangs out over the pavement
	table = { right: -28, away: 173, high: 36, wide: 12 }, //the standing table nearest to the camera
	ketchup = view.spot(-34, table.high, 172).map(Math.round),
	holder = view.spot(-23, table.high, 179).map(Math.round),
	plate = view.spot(-28, table.high, 165).map(Math.round),
	birds = [{ ...at(-70, 212), dir: -1 }, { ...at(-58, 208), dir: 1 }, { ...at(-66, 204), dir: 1 }],
	crumbs = place(-64, 208);

let scared = -Infinity; //when the pigeons last flew up

//the pizza window by I. P. Pavlova, with the mailbox next to it
export default {
	name: 'rooms.pizzaWindow',
	music: 'prague',
	background: paintBackground,
	//the pavement between the house and the kerb, round the counter and the bin, and the roadway down to the rails
	walkArea: [0, 141, ...ground([-284, 236], [-200, 236], [-200, 219], [-70, 219], [-44, 222]), 280, 199, 0, 199],
	scaling: { top: 139, topScale: 1.02, bottom: 199, bottomScale: 1.42 },
	entries: {
		map: { x: 24, y: 160, dir: 'E' }
	},
	objects: [
		{
			...sideExit('map', 'pizzaWindow.prague', 'left', 'pragueMap'),
			polygon: [0, 112, 16, 112, 16, 199, 0, 199],
			walkTo: { x: 8, y: 160, dir: 'W' }
		},
		{
			id: 'pigeons',
			baseline: crumbs[1] - 6,
			draw: paintPigeons
		},
		{
			id: 'fire',
			baseline: 140,
			draw: paintFire
		},
		{
			id: 'life',
			baseline: 152,
			draw: paintLife
		},
		{
			id: 'tram',
			baseline: 300,
			draw: paintTramShadow
		},
		{
			id: 'kiosk',
			name: 'pizzaWindow.kiosk',
			...area(onCounter, counter.left, counter.right, 0, counter.high + 6),
			walkTo: at(-134, 214, 'N'),
			look: g => g.say('pizzaWindow.pizzaWindowMargheritaSalami'), //A pizza window. Margherita, salami, and a "special" nobody asks about.
			interact: g => g.say('pizzaWindow.betterAskSeller') //Better ask the seller.
		},
		{
			id: 'mailbox',
			name: 'pizzaWindow.mailbox',
			...area(onMailbox, mailbox.left, mailbox.right + 4, mailbox.low, mailbox.high),
			walkTo: at(-232, 226, 'E'),
			look: g => g.say('pizzaWindow.mailboxCollectionEveryMorning'), //A mailbox. Collection every morning, it says.
			interact: g => g.say('pizzaWindow.iHaveNothingToPost'), //I have nothing to post.
			useItem: {
				registrationCard: g => g.say('pizzaWindow.withoutPasswordItsJustCard'), //Without the password it's just a card with a plane on it.
				filledCard: postCard
			}
		},
		{
			//the counter stands out of the wall in front of the seller, with what is on it
			id: 'counter',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: place(counter.left, counter.near)[1],
			picture: (context, width, height) => paintInFront(context, width, height, counterShapes(), paintBackground)
		},
		{
			//the standing table is in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, tableShapes(), paintBackground)
		}
	]
};

//the pizza for Cpt. Vlada, paid from the wallet; the special is a margherita with an olive
export async function orderPizza(g) {
	if (g.has('pizza')) {
		await g.say('pizzaSeller', 'pizzaWindow.youveGotOneAlreadyEat'); //You've got one already. Eat it while it's hot.
		await g.say('pizzaWindow.itsNotForMe'); //It's not for me.
		return;
	}

	const answers = ['pizzaWindow.margherita', 'pizzaWindow.salami', 'pizzaWindow.special', 'pizzaWindow.notNowThanks']; //Margherita. | Salami. | The special. | Not now, thanks.
	await g.say('pizzaSeller', 'pizzaWindow.pizzaMargheritaSalamiOrSpecial'); //Pizza? Margherita, salami, or the special.
	const choice = await g.choose(answers);
	await g.say(answers[choice]);
	if (choice === 3)
		return;

	if (choice === 2)
		await g.say('pizzaSeller', 'pizzaWindow.nobodyOrdersSpecialItsMargherita'); //Nobody orders the special. It's a margherita with an olive.

	g.sound('coins');
	await g.narrate('pizzaWindow.marinelPaysFromWallet'); //Marinel pays from the wallet.
	await g.say('pizzaSeller', 'pizzaWindow.inBoxDontTiltIt'); //In a box. Don't tilt it.
	g.give('pizza');
}

async function postCard(g) {
	g.sound('letterbox');
	g.take('filledCard');
	g.setFlag('cardPosted');
	await g.narrate('pizzaWindow.marinelPostsCardToSpectral'); //Marinel posts the card to Spectral Software.
	await g.say('pizzaWindow.collectionEveryMorningIllSleep'); //Collection every morning. I'll sleep on it.
}

//paints only what falls into a shape, given as a flat coordinate list
function within(context, flat, paint) {
	context.save();
	context.beginPath();
	for (let i = 0; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);

	context.clip();
	paint();
	context.restore();
}

//a shape turned so that it runs clockwise: shapes that run against each other would cut holes into each other where they overlap
function clockwise(shape) {
	let twice = 0;
	for (let i = 0; i < shape.length; i += 2)
		twice += shape[i] * shape[(i + 3) % shape.length] - shape[(i + 2) % shape.length] * shape[i + 1];

	if (twice >= 0)
		return shape;

	const turned = [];
	for (let i = shape.length - 2; i >= 0; i -= 2)
		turned.push(shape[i], shape[i + 1]);

	return turned;
}

//a round top that lies flat, so high above the ground, as a shape
function disc(right, away, up, radius, corners = 20) {
	return Array.from({ length: corners }, (_, index) => view.spot(right + Math.cos(index * 2 * Math.PI / corners) * radius, up,
		away + Math.sin(index * 2 * Math.PI / corners) * radius)).flat();
}

//how far a line along the house front drops for each pixel across, at a height and between two places; for lettering
function slopeOf(from, to, up) {
	const [x0, y0] = front(from, up),
		[x1, y1] = front(to, up);

	return (y1 - y0) / (x1 - x0);
}

//what is in front of the seller: the counter that stands out of the wall, its sill in the window and what stands on it
function counterShapes() {
	const [bellX, bellY] = bell,
		[napkinX, napkinY] = napkins;

	return [...faces(counter), sill, ...faces(till), ...faces(display), box(bellX - 10, bellY - 13, 20, 15),
		box(napkinX - 5, napkinY - 11, 10, 12)].map(clockwise);
}

//the standing table with what was left on it
function tableShapes() {
	const { right, away, high, wide } = table,
		[ketchupX, ketchupY] = ketchup,
		[holderX, holderY] = holder;

	return [disc(right, away, high, wide), disc(right, away, high - 2, wide), view.facing(right - 2, right + 2, -20, high, away),
		box(ketchupX - 6, ketchupY - 25, 12, 26), box(holderX - 7, holderY - 13, 14, 14)].map(clockwise);
}

function paintBackground(context, width, height) {
	paintDistance(context);
	paintStreet(context);
	paintPark(context);
	paintWall(context);
	paintDoor(context);
	paintKitchen(context);
	paintWindow(context);
	paintCounter(context);
	paintSigns(context);
	paintMailbox(context);
	paintBin(context);
	paintTable(context);
	finish(context, width, height, { light: '#f8e0b0', shade: '#2a2440', tone: 0.15, vignette: 0.3, colors: 192 });
}

//past the corner of the house: the sky of the afternoon and the roofs across the square
function paintDistance(context) {
	blend(context, 0, 0, 70, 112, ['#7c9cc8', '#a4bcd8', '#d8d4c0', '#f0dcb0'], 16);
	rect(context, 0, 50, 70, 60, '#a8a0a4');
	polygon(context, [0, 50, 8, 42, 24, 42, 30, 50], '#8c7474');
	polygon(context, [28, 54, 36, 46, 60, 46, 60, 54], '#9c8480');
	rect(context, 26, 50, 2, 60, '#989094');
	for (let floor = 0; floor < 3; floor++) {
		for (const x of [4, 12, 20, 32, 40])
			rect(context, x, 58 + floor * 12, 4, 6, '#6c7088');
	}
}

//small cobbles and the rail of the tram in the roadway, the kerb, and the slabs of the pavement up to the house
function paintStreet(context) {
	const random = seeded(7);

	rect(context, 0, 100, 320, 100, '#5c5850');
	polygon(context, view.flat(-600, corner - 12, 0, 560, 60), '#8a867c');
	speckle(context, 0, 112, 44, 50, '#9c988c', 90, 5);
	speckle(context, 0, 112, 44, 50, '#74706a', 70, 6);
	for (let away = 40; away < kerb - 6; away += 7) {
		for (let right = -340 - away % 2 * 4; right < -50; right += 9) {
			const [x, y] = view.spot(right, 0, away),
				color = ['#84807a', '#8c8880', '#787470', '#949088'][Math.floor(random() * 4)];

			if (x > -14 && x < 330 && y < 206)
				polygon(context, view.flat(right, right + 8, 0, away + 6, away), color);
		}
	}
	polygon(context, view.flat(-600, 40, 0, 139, 136), '#c8ccd0');
	polygon(context, view.flat(-600, 40, 0, 138, 137), '#3c3c40');

	polygon(context, view.flat(corner - 12, 60, 0, wall, kerb), '#807c70');
	for (let away = kerb + 3; away < wall; away += 15.4) {
		for (let right = corner - 12 - Math.round(away) % 2 * 8; right < 60; right += 16) {
			const color = ['#a8a498', '#b0ac9e', '#a09c90', '#b4b0a4'][Math.floor(random() * 4)];
			polygon(context, view.flat(Math.max(corner - 12, right) + 0.5, right + 15.5, 0, away + 14.9, away + 0.5), color);
		}
	}
	polygon(context, view.flat(corner - 12, 60, 0, kerb + 3, kerb), '#c4c0b4');
	polygon(context, view.flat(corner - 15, corner - 12, 0, 560, kerb), '#c4c0b4');
	polygon(context, view.facing(corner - 15, 60, -3, 0, kerb), '#6c685e');

	//the shadows at the foot of the house, of the counter and of the bin
	polygon(context, view.flat(corner, 60, 0, wall, wall - 3), '#00000028');
	polygon(context, view.flat(counter.left - 3, counter.right, 0, counter.near, counter.near - 6), '#00000030');
	polygon(context, view.flat(bin.left - 4, bin.right, 0, bin.near, bin.near - 5), '#00000030');
	for (const [right, away] of [[-72, 214], [-62, 210], [-67, 203], [-56, 206], [-76, 207]]) {
		const [x, y] = place(right, away);
		rect(context, x, y, 1, 1, '#e8c888');
	}
}

//across the side street: the wall of a park and the trees over it
function paintPark(context) {
	const side = -420;

	for (const [x, y, wide, high, color] of [[8, 78, 15, 20, '#4c7040'], [30, 72, 17, 24, '#587c44'], [20, 84, 14, 14, '#446838']])
		ellipse(context, x, y, wide, high, color);

	for (const [x, y, wide, high] of [[5, 70, 8, 8], [27, 62, 10, 9], [38, 74, 6, 7]])
		ellipse(context, x, y, wide, high, '#7c9c54');

	polygon(context, view.along(side, 0, 30, 420, 250), '#b0a48c');
	polygon(context, view.along(side, 30, 33, 420, 250), '#d0c4a8');
	polygon(context, view.along(side, 0, 5, 420, 250), '#8c8474');
	for (let away = 270; away < 420; away += 26)
		polygon(context, view.along(side, 0, 35, away + 5, away), '#9c9078');
}

//the front of a tenement at I. P. Pavlova: plaster with a moulding over a plinth of stone, and the drainpipe at its corner
function paintWall(context) {
	const random = seeded(59),
		plaster = [...front(corner, 160), ...front(40, 160), ...front(40, 0), ...front(corner, 0)];

	shadeOn(context, front, corner, 40, 0, 160, ['#c8bc9c', '#d4c098', '#ccb48a', '#c4aa80'], 16, true);
	within(context, plaster, () => {
		speckle(context, 40, 0, 280, 195, '#b8a47c', 600, 3);
		speckle(context, 40, 0, 280, 195, '#dccaa4', 380, 4);
		for (const [right, up, wide, high] of [[-240, 100, 9, 6], [-150, 128, 14, 7]]) {
			const [x, y] = front(right, up).map(Math.round);
			ellipse(context, x, y, wide, high, '#b09c78');
			ellipse(context, x + 1, y + 1, wide - 3, high - 3, '#a08060', '#b09c78', 0.5);
		}
	});
	paintOn(context, front, corner, 40, 118, 122, '#e4d4b0');
	paintOn(context, front, corner, 40, 116, 118, '#a8946c');
	paintOn(context, front, corner, 40, 114.5, 116, '#00000020');

	paintOn(context, front, corner, 40, 0, 20, '#8c8880');
	for (let row = 0; row < 2; row++) {
		for (let right = corner - row * 13; right < 40; right += 26) {
			const color = ['#989488', '#8c8880', '#a09c90'][Math.floor(random() * 3)];
			paintOn(context, front, Math.max(corner, right), right + 25, row * 9, row * 9 + 8.4, color);
			paintOn(context, front, Math.max(corner, right), right + 25, row * 9 + 7.6, row * 9 + 8.4, '#b4b0a4');
		}
	}
	paintOn(context, front, corner, 40, 18, 20, '#b8b4a8');
	paintOn(context, front, corner, 40, 17, 18, '#6c685e');

	paintOn(context, front, corner + 2, corner + 5.5, 0, 160, '#7c8488');
	paintOn(context, front, corner + 2, corner + 3, 0, 160, '#a8b0b4');
	paintOn(context, front, corner + 4.7, corner + 5.5, 0, 160, '#5c6468');
	for (const up of [30, 76, 122])
		paintOn(context, front, corner + 1, corner + 6.5, up, up + 2, '#5c6468');
}

//the house door no. 12 with its step and its bells
function paintDoor(context) {
	const [plateX, plateY] = front(-256.5, 79.5).map(Math.round);

	paintOn(context, front, -271, -233, 0, 68, '#a8946c');
	paintOn(context, front, -271, -233, 67, 68, '#c8b48c');
	paintOn(context, front, -268, -236, 0, 64, '#4c3424');
	paintOn(context, front, -266, -238, 52, 62, '#2c3844');
	paintOn(context, front, -266, -252, 57, 62, '#44566c');
	paintOn(context, front, -252.7, -251.3, 0, 64, '#2c1c14');
	for (const leaf of [-266, -250]) {
		for (const [low, high] of [[26, 48], [4, 22]]) {
			paintOn(context, front, leaf, leaf + 12, low, high, '#5c4430');
			paintOn(context, front, leaf + 2, leaf + 10, low + 2, high - 2, '#3c2a1c');
		}
	}
	paintOn(context, front, -250.6, -249, 25, 30, '#c8a848');
	paintBox(context, view, { left: -271, right: -233, high: 3, far: wall, near: 233 }, { top: '#a8a498', side: '#686458', front: '#787468' });
	paintOn(context, front, -259, -246, 71, 81, '#28488c');
	smallLettering(context, '12', plateX, plateY, '#f4f0e8');

	paintOn(context, front, -231, -225, 28, 50, '#a8acb0');
	paintOn(context, front, -230.2, -225.8, 29.5, 48.5, '#30343c');
	for (let button = 0; button < 5; button++) {
		paintOn(context, front, -229.6, -227.6, 31 + button * 3.4, 33 + button * 3.4, '#e8e4d0');
		paintOn(context, front, -227, -226.2, 31 + button * 3.4, 33 + button * 3.4, '#c8a848');
	}
}

//behind the window: the brick oven, the salamis on their hooks, and the table with the dough and a stack of boxes
function paintKitchen(context) {
	const back = (right, up) => view.spot(right, up, 300),
		[center, spring, half] = mouth,
		arch = (wide, tall) => [...onOven(center - wide, spring), ...Array.from({ length: 9 }, (_, index) =>
			onOven(center - Math.cos(index * Math.PI / 8) * wide, spring + 8 + Math.sin(index * Math.PI / 8) * tall)).flat(),
		...onOven(center + wide, spring)],
		[glowX, glowY] = onOven(center, spring + 8).map(Math.round),
		bench = { left: -134, right: -84, high: 36, far: 300, near: 272 };

	within(context, view.facing(hatch.left, hatch.right, hatch.low, hatch.high, wall), () => {
		shadeOn(context, back, -260, -40, 0, 120, ['#5c4434', '#4c3628', '#3a2a20'], 10);
		polygon(context, view.along(-216, 0, 120, 300, inside), '#34261c');
		for (let up = 40; up < 84; up += 6)
			paintOn(context, back, -160, -60, up, up + 0.8, '#00000028');

		//the oven
		paintBox(context, view, oven, { side: '#5c2c20', front: '#7c4030' });
		for (let row = 0; row < 17; row++) {
			for (let right = oven.left - row % 2 * 4; right < oven.right; right += 8) {
				const color = ['#8c4c38', '#7c4030', '#985840'][(row + Math.round(right / 8) + 80) % 3];
				paintOn(context, onOven, Math.max(oven.left, right), Math.min(oven.right, right + 7.2), 34 + row * 4, 37.2 + row * 4, color);
			}
			polygon(context, view.along(oven.right, 34.4 + row * 4, 37.2 + row * 4, oven.far, oven.near), row % 2 ? '#6c3426' : '#74382a');
		}
		polygon(context, arch(half + 4, 11), '#a8a094');
		polygon(context, arch(half, 8), '#140c08');
		paintOn(context, onOven, center - half + 2, center + half - 2, spring, spring + 2.4, '#b04818');
		paintOn(context, onOven, center - half + 5, center + half - 6, spring + 0.6, spring + 2.4, '#e88828');
		paintBox(context, view, { left: center - half - 8, right: center + half + 8, low: spring - 3, high: spring, far: oven.near, near: 269 },
			{ top: '#c0b8ac', side: '#787064', front: '#989084' });

		//the rail with the salamis, a cheese and a ham
		paintOn(context, back, -152, -70, 72, 73, '#6c6c70');
		for (const [hook, long] of [[-142, 20], [-134, 15]]) {
			paintOn(context, back, hook + 1.3, hook + 2.1, 69, 72, '#c8b890');
			paintOn(context, back, hook, hook + 3.6, 69 - long, 69, '#8c3028');
			paintOn(context, back, hook, hook + 1, 69 - long, 69, '#b04c3c');
			for (let dot = 3; dot < long; dot += 4)
				paintOn(context, back, hook + 2, hook + 3, 69 - dot - 1, 69 - dot, '#e8d0c0');
		}
		for (const [hook, color, wide, tall] of [[-122, '#e8e0c8', 3, 5], [-112, '#b8703c', 4, 6]]) {
			const [x, y] = back(hook, 62).map(Math.round);
			paintOn(context, back, hook - 0.4, hook + 0.4, 66, 72, '#c8b890');
			ellipse(context, x, y, wide, tall, color);
		}

		//the table with the dough and the boxes
		paintBox(context, view, bench, { top: '#c8a468', side: '#6c5030', front: '#8c6c40' });
		for (const [right, away, wide] of [[-124, 284, 6], [-113, 290, 5]]) {
			const [x, y] = view.spot(right, bench.high + 1, away).map(Math.round);
			ellipse(context, x, y, wide, 3, '#f0e4c4');
			rect(context, x - wide + 2, y + 1, wide * 2 - 4, 1, '#c8b890');
		}
		for (let lid = 0; lid < 6; lid++) {
			const low = bench.high + lid * 3;
			paintBox(context, view, { left: -103, right: -86, low, high: low + 3, far: 298, near: 280 },
				{ top: '#f0e8d4', side: '#b8ac94', front: lid % 2 ? '#e8e0cc' : '#d8d0bc' });
			paintOn(context, (right, up) => view.spot(right, up, 280), -97, -92, low + 1, low + 2, '#c03028');
		}

		glow(context, glowX, glowY, 34, 26, '#f08830', 0.5);
		polygon(context, view.along(hatch.left, hatch.low, hatch.high, inside, wall), '#b4a888');
		paintOn(context, front, hatch.left, hatch.right, 70, hatch.high, '#00000048');
		paintOn(context, front, hatch.left, hatch.right, 64, 70, '#00000020');
	});
}

//the frame of the window with the shutter rolled up over it; the awning is in paintLife
function paintWindow(context) {
	const shutter = { left: hatch.left - 3, right: hatch.right + 3, low: 82, high: 90, far: wall, near: 234 };

	paintOn(context, front, hatch.left - 5, hatch.right + 5, hatch.high, 82, '#e8dcc0');
	paintOn(context, front, hatch.left - 5, hatch.left, hatch.low, hatch.high, '#e8dcc0');
	paintOn(context, front, hatch.right, hatch.right + 5, hatch.low, hatch.high, '#c8bca0');
	paintOn(context, front, hatch.left - 5, hatch.right + 5, 81.2, 82, '#f8f0dc');
	paintBox(context, view, shutter, { side: '#5c6064', front: '#8c9094' });
	for (let slat = 83; slat < 90; slat += 2)
		paintOn(context, (right, up) => view.spot(right, up, shutter.near), shutter.left, shutter.right, slat, slat + 0.8, '#a8acb0');
}

//the counter that stands out of the wall: a slab on a front of tiles, and on it a slice under a glass bell, the napkins and the till
function paintCounter(context) {
	const { left, right, high, near } = counter,
		[bellX, bellY] = bell,
		[napkinX, napkinY] = napkins,
		tile = (right - left) / 19;

	polygon(context, sill, '#c8c4b8');
	paintBox(context, view, counter, { top: '#e4e0d4', side: '#a09c90' });
	for (let row = 0; row < 5; row++) {
		for (let column = 0; column < 19; column++) {
			paintOn(context, onCounter, left + column * tile, left + (column + 1) * tile, row * 6.2, (row + 1) * 6.2,
				(row + column) % 2 ? '#e8e4d8' : '#b83c30');
		}
		for (let column = 0; column < 2; column++) {
			polygon(context, view.along(right, row * 6.2, (row + 1) * 6.2, wall - column * 9, wall - (column + 1) * 9),
				(row + column) % 2 ? '#8c2c24' : '#b0aca0');
		}
	}
	paintOn(context, onCounter, left, right, 29, 31, '#00000040');
	paintOn(context, onCounter, left, right, 31, high, '#d8d4c8');
	paintOn(context, onCounter, left, right, high - 0.8, high, '#f4f0e8');
	paintOn(context, onCounter, left, right, 31, 31.8, '#989488');
	polygon(context, view.along(right, 31, high, wall, near), '#a8a498');

	rect(context, bellX - 9, bellY - 1, 18, 2, '#a8acb0');
	polygon(context, [bellX - 7, bellY - 1, bellX + 6, bellY - 1, bellX, bellY - 9], '#e8b848');
	rect(context, bellX - 2, bellY - 5, 2, 2, '#c03028');
	rect(context, bellX + 1, bellY - 3, 2, 2, '#c03028');
	polygon(context, [bellX - 9, bellY - 1, bellX - 7, bellY - 11, bellX + 7, bellY - 11, bellX + 9, bellY - 1], '#ffffff30');
	rect(context, bellX - 6, bellY - 11, 12, 1, '#ffffff70');
	rect(context, bellX - 1, bellY - 13, 3, 2, '#d8dce0');
	rect(context, napkinX - 4, napkinY - 8, 9, 8, '#a8acb0');
	rect(context, napkinX - 4, napkinY - 8, 1, 8, '#d0d4d8');
	rect(context, napkinX - 3, napkinY - 11, 7, 4, '#f4f4f0');
	paintBox(context, view, till, { top: '#70747c', side: '#34383c', front: '#50545c' });
	paintBox(context, view, display, { top: '#8c9098', side: '#44484c', front: '#70747c' });
	paintOn(context, (right, up) => view.spot(right, up, display.near), display.left + 1, display.right - 1, 43, 45, '#80e080');
}

//the painted sign over the window, the plate with the name of the street and the chalkboard
function paintSigns(context) {
	const pizza = front(-176, 116.5).map(Math.round),
		pizzaSlope = slopeOf(-176, -120, 108),
		street = front(-70, 110).map(Math.round),
		streetSlope = slopeOf(-70, -30, 105);

	paintOn(context, front, -183, -87, 96, 120, '#3c2418');
	paintOn(context, front, -181, -89, 98, 118, '#b02820');
	paintOn(context, front, -181, -89, 117, 118, '#d04838');
	lettering(context, 'PIZZA', pizza[0] + 1, pizza[1] + 1 - pizza[0] * pizzaSlope, '#782018', pizzaSlope, 2);
	lettering(context, 'PIZZA', pizza[0], pizza[1] - pizza[0] * pizzaSlope, '#f8e8b0', pizzaSlope, 2);
	polygon(context, [...front(-113, 115), ...front(-94, 111.5), ...front(-108, 100.5)], '#e8b848');
	polygon(context, [...front(-113, 115), ...front(-94, 111.5), ...front(-94.5, 109.5), ...front(-112, 113)], '#b87838');
	for (const [right, up] of [[-107, 109], [-102, 109.5], [-107, 105]])
		paintOn(context, front, right, right + 2, up, up + 2, '#c03028');

	paintOn(context, front, -75, -25, 96, 114, '#f4f0e8');
	paintOn(context, front, -74, -26, 97, 113, '#b02020');
	lettering(context, 'I. P. Pavlova', street[0], street[1] - street[0] * streetSlope, '#f4f0e8', streetSlope);

	//the chalkboard: three lines, the last one never wiped off by a sleeve
	paintOn(context, front, -69, -45, 43, 85, '#8c6438');
	paintOn(context, front, -67.5, -46.5, 45, 83, '#28342c');
	paintOn(context, front, -58, -56.5, 85, 86.5, '#30302c');
	for (const [row, long] of [[0, 14], [1, 10], [2, 12]]) {
		const up = 76 - row * 11;
		for (let dot = 0; dot < long; dot += 1) {
			const from = -65.5 + dot * 0.75,
				low = up + (dot * 7 + row) % 3 % 2 * 0.7;

			if (dot % 5 !== 4)
				paintOn(context, front, from, from + 0.6, low, up + 1.4 + dot % 2 * 0.8, '#e8e8e0');
		}
		paintOn(context, front, -65.5, -61.5, up - 4, up - 3.2, '#a8a8a0');
		paintOn(context, front, -53, -49, up - 4, up - 3.2, row === 2 ? '#e8c040' : '#a8a8a0');
	}
	paintOn(context, front, -51, -49.5, 50.5, 52, '#58a048');
}

//the orange box of the post with its horn and the times of collection
function paintMailbox(context) {
	const { left, right, low, high } = mailbox;

	paintOn(context, front, left - 2, right + 1, low - 3, high - 2, '#00000028');
	paintBox(context, view, mailbox, { top: '#f8b048', side: '#b8600c', front: '#e8841c' });
	paintOn(context, onMailbox, left - 0.6, right + 0.6, high - 2.6, high, '#c86c10');
	paintOn(context, onMailbox, left, right, high - 3.2, high - 2.6, '#f8a038');
	paintOn(context, onMailbox, left + 2, right - 2, high - 8.5, high - 5.5, '#2c2420');
	polygon(context, [...onMailbox(left + 4.5, low + 15), ...onMailbox(right - 5.5, low + 17), ...onMailbox(right - 4, low + 13),
		...onMailbox(right - 5.5, low + 10.5), ...onMailbox(left + 6, low + 11)], '#28488c');
	paintOn(context, onMailbox, left + 7, right - 7.5, low + 12.5, low + 14.5, '#e8841c');
	paintOn(context, onMailbox, left + 3, right - 3, low + 2.5, low + 8, '#f4f0e0');
	for (const up of [low + 4, low + 6])
		paintOn(context, onMailbox, left + 4, right - 4, up, up + 0.8, '#585450');
}

//the bin that holds what the table could not, and a box that missed it
function paintBin(context) {
	const [x, y] = view.spot(-57, bin.high, 233).map(Math.round),
		onBin = (right, up) => view.spot(right, up, bin.near);

	paintBox(context, view, bin, { top: '#1c2c24', side: '#2c4434', front: '#3c5c48' });
	paintOn(context, onBin, bin.left, bin.left + 2, 0, bin.high, '#587c64');
	paintOn(context, onBin, bin.left, bin.right, bin.high - 3, bin.high, '#2c4434');
	paintOn(context, onBin, bin.left + 4, bin.right - 4, 10, 18, '#587c64');
	polygon(context, [x - 13, y + 1, x + 8, y - 12, x + 13, y - 7, x - 6, y + 4], '#a89c84');
	polygon(context, [x - 12, y, x + 8, y - 11, x + 12, y - 7, x - 6, y + 3], '#e0d8c0');
	polygon(context, [x - 8, y - 3, x + 14, y - 14, x + 16, y - 10, x - 4, y + 2], '#988c74');
	polygon(context, [x - 7, y - 3, x + 13, y - 13, x + 15, y - 10, x - 4, y + 1], '#c8c0a8');
	rect(context, x + 1, y - 9, 5, 2, '#c03028');
	paintBox(context, view, { left: -88, right: -76, high: 2.4, far: 238, near: 228 }, { top: '#e8e0cc', side: '#a89c84', front: '#c8c0a8' });
}

//the standing table nearest to the camera: a ketchup bottle, the napkins and what somebody left of a slice
function paintTable(context) {
	const { right, away, high, wide } = table,
		[ketchupX, ketchupY] = ketchup,
		[holderX, holderY] = holder,
		[plateX, plateY] = plate;

	polygon(context, view.facing(right - 2, right + 2, -20, high, away), '#8c9094');
	polygon(context, view.facing(right - 2, right - 1, -20, high, away), '#c8ccd0');
	polygon(context, view.facing(right + 1, right + 2, -20, high, away), '#5c6064');
	polygon(context, disc(right, away, high - 2, wide), '#989488');
	polygon(context, disc(right, away, high, wide), '#e8e4d8');
	polygon(context, disc(right - 1, away + 1, high, wide - 2.5), '#f4f0e4');

	ellipse(context, plateX, plateY, 13, 4, '#fcfcf4');
	ellipse(context, plateX, plateY, 9, 2, '#e0dcd0');
	polygon(context, [plateX - 8, plateY, plateX + 4, plateY - 3, plateX + 7, plateY, plateX - 4, plateY + 2], '#c89848');
	rect(context, plateX - 3, plateY - 1, 3, 1, '#a87030');

	rect(context, ketchupX - 5, ketchupY - 16, 10, 16, '#c03028');
	rect(context, ketchupX - 5, ketchupY - 16, 2, 16, '#e05040');
	rect(context, ketchupX + 3, ketchupY - 16, 2, 16, '#901c18');
	polygon(context, [ketchupX - 5, ketchupY - 16, ketchupX - 2, ketchupY - 21, ketchupX + 2, ketchupY - 21, ketchupX + 5, ketchupY - 16],
		'#c03028');
	rect(context, ketchupX - 2, ketchupY - 25, 4, 4, '#f4f0e8');
	rect(context, ketchupX - 4, ketchupY - 11, 8, 6, '#f4e8c0');
	rect(context, ketchupX - 2, ketchupY - 9, 4, 2, '#c03028');
	ellipse(context, ketchupX, ketchupY, 6, 2, '#00000030');

	rect(context, holderX - 6, holderY - 9, 13, 9, '#a8acb0');
	rect(context, holderX - 6, holderY - 9, 2, 9, '#d8dce0');
	rect(context, holderX + 5, holderY - 9, 2, 9, '#70747c');
	rect(context, holderX - 4, holderY - 13, 9, 5, '#f8f8f4');
	rect(context, holderX - 4, holderY - 13, 9, 1, '#d8d8d0');
}

//the fire in the oven, behind the seller
function paintFire(context, time) {
	const [center, spring, half] = mouth,
		[x, y] = onOven(center, spring + 2).map(Math.round),
		flicker = Math.sin(time / 130) + Math.sin(time / 57) * 0.6,
		wide = Math.round((onOven(center + half, spring)[0] - onOven(center - half, spring)[0]) / 5);

	for (let flame = 0; flame < 5; flame++) {
		const tall = 4 + Math.sin(time / 90 + flame * 2.1) * 2 + flicker * 0.6;
		rect(context, x + (flame - 2.5) * wide, Math.round(y - tall), wide - 1, Math.round(tall), flame % 2 ? '#e8a020' : '#d04010');
	}
	ellipse(context, x, y - 5, 18, 12, fade('#f08830', 0.12 + flicker * 0.03));
	paintChimneySmoke(context, time, x + 3, y - 14, '#f0f0f0', { period: 2600, alpha: 0.3, drift: [6, -16], growth: [4, 3] });
}

//the awning in the wind: stripes seen from below, and a scalloped edge that the wind lifts
function paintLife(context, time) {
	const { left, right, high, low, out } = awning,
		wide = (right - left) / 14;

	for (let stripe = 0; stripe < 14; stripe++) {
		const from = left + stripe * wide,
			to = from + wide,
			lift = Math.sin(time / 420 + stripe * 0.8) * 0.7 + Math.sin(time / 1700) * 0.5,
			hem = low - 4.5 + lift;

		polygon(context, [...view.spot(from, high, wall), ...view.spot(to, high, wall), ...view.spot(to, low, out), ...view.spot(from, low, out)],
			stripe % 2 ? '#c8c0a8' : '#982420');
		polygon(context, view.facing(from, to, hem, low, out), stripe % 2 ? '#f0e8d0' : '#c03028');
		polygon(context, view.facing(from + 1.5, to - 1.5, hem - 1.2, hem + 0.2, out), stripe % 2 ? '#f0e8d0' : '#c03028');
	}
	polygon(context, [...view.spot(right, high, wall), ...view.spot(right, low, out), ...view.spot(right, low - 4.5, out)], '#701c18');
}

//the shadow of a tram that goes by behind the camera, over the street and everybody on it
function paintTramShadow(context, time) {
	const head = time % 31000 * 0.22 - 620,
		edge = right => Math.min(60, right);

	if (head > 420)
		return;

	for (const car of [0, 134]) {
		const from = head - car - 124,
			to = head - car;

		if (from > 60)
			continue;

		polygon(context, view.flat(from, edge(to), 0, 212, 124), '#0c0c1830');
		for (let pane = from + 12; pane < to - 14 && pane < 48; pane += 17)
			polygon(context, view.flat(pane, pane + 11, 0, 196, 176), '#f8f0d018');
	}
}

//Pigeons after the crumbs by the bin. They fly up when Marinel comes near, stay away while he is there, and walk back when he has gone.
function paintPigeons(context, time, g) {
	const { player } = g;
	if (Math.hypot(player.x - crumbs[0], player.y - crumbs[1]) < 34)
		scared = time - scared < 7500 ? Math.max(scared, time - 900) : time;

	const away = time - scared,
		up = Math.min(1, away / 900),
		back = Math.max(0, (away - 5000) / 2500);

	for (const [index, bird] of birds.entries()) {
		const flies = away < 5000,
			gone = flies ? up : Math.max(0, 1 - back),
			x = Math.round(bird.x + gone * (46 + index * 12) * (flies ? 1 : 0) + (flies ? 0 : gone * (70 + index * 9))),
			y = Math.round(bird.y - (flies ? gone * (84 + index * 14) : 0)),
			part = partPainter(context, x, y, flies ? 1 : bird.dir * (gone > 0 ? -1 : 1), 1.4, true),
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
