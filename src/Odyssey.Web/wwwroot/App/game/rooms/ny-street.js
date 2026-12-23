import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, speckle, track } from '../../engine/paint.js';
import { boxFaces, camera, dusk, leaning, paintBox, paintDuskCloud, paintInFront, paintOn, paintShadows, partPainter, shadeOn,
	smallLettering } from '../view.js';

//The street is seen flat on from the pavement Marinel walks on, by a camera at the height of a man's eyes: beyond the pavement is the
//kerb with what stands along it and the cab, then the road, and across it the jail and the towers. A place in the street is given as
//for camera in view.js, and what stands in it as boxes. What is nearest to the camera is seen by a camera that stands a little
//higher, so that it reaches below the screen.
const view = camera([160, 100], 59, 240),
	nearView = camera([160, 100], 70, 240),
	kerbZ = 280, //how far away the pavement ends
	farKerbZ = 530, //and the road
	frontsY = 126, //the foot of the houses across the road
	jail = leaning(6, 92, frontsY, 38, 600, 200),
	sunlight = '#f8c898',
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	faces = (box, seen = view) => Object.values(boxFaces(seen, box)).filter(Boolean),
	bar = (x, y, wide, tall) => [x, y, x + wide, y, x + wide, y + tall, x, y + tall],
	//what stands along the kerb: a trash can, the payphone under its hood, a newspaper box and the head of a parking meter
	trash = { left: -78, right: -60, high: 30, far: 270, near: 254 },
	phone = { left: -48, right: -22, low: 22, high: 62, far: 268, near: 256 },
	papers = { left: -16, right: 2, low: 7, high: 40, far: 270, near: 254 },
	meter = { left: 18.5, right: 25.5, low: 38, high: 47, far: 265, near: 259 },
	//and the lamp, the post of the payphone, the legs of the newspaper box, the parking meter and the traffic light, in pixels
	posts = [bar(60, 18, 3, 138), bar(58, 152, 7, 4), bar(60, 18, 20, 2), bar(74, 20, 10, 6), bar(63, 58, 32, 8), bar(125, 135, 4, 21),
		bar(122, 154, 10, 2), bar(146, 149, 2, 7), bar(159, 149, 2, 7), bar(180, 120, 2, 36), bar(300, 66, 3, 90), bar(298, 152, 7, 4)],
	//the shadows of all of them: from where to where across, from how high to how high
	standing = [[-109.5, -106.5, 0, 150], [-78, -60, 0, 30], [-37, -33, 0, 22], [-48, -22, 22, 62], [-16, 2, 0, 40], [21, 23, 0, 38],
		[18.5, 25.5, 38, 47], [148, 151, 0, 118], [144, 156, 90, 118]],
	//the cab waits at the kerb, and the others pass in two lanes: how many milliseconds one takes to go as far as a step, where it
	//starts, how far away its near side is, which way it goes and its colors
	cab = { right: 38, away: 288 },
	traffic = [[9.5, 500, 455, -1, ['#8a2a2a', '#6a1c1c', '#a84848']], [7.5, 0, 368, 1, ['#3a5a9a', '#2a4478', '#5a78b8']]],
	//nearest to the camera: a mailbox with its round top, a hydrant, and a manhole that steams
	mailbox = { left: -92, right: -66, high: 34, rise: 8, far: 164, near: 142 },
	hydrant = { right: 85, away: 165 },
	manhole = place(-26, 158),
	//the parts of the hydrant, each given by how far right of its middle and how high above its foot it starts, how wide and how tall
	//it is; the first six are its outline
	hydrantParts = [
		[-6, 3, 12, 3, '#a01818'],
		[-4, 20, 8, 17, '#c82020'],
		[-7, 16, 14, 5, '#c82020'],
		[-5, 22, 10, 2, '#a01818'],
		[-4, 26, 8, 4, '#c82020'],
		[-2, 28, 4, 2, '#a01818'],
		[-4, 20, 2, 17, '#a01818'],
		[2, 20, 2, 17, '#e85040'],
		[-7, 16, 2, 5, '#e8c040'],
		[5, 16, 2, 5, '#f0d468'],
		[-2, 16, 4, 5, '#a01818'],
		[-1, 15, 2, 3, '#e8c040'],
		[2, 26, 2, 4, '#e85040'],
		[-5, 11, 1, 4, '#5a5a60'],
		[-4, 8, 2, 1, '#5a5a60']
	];

//a New York street outside the prison: a taxi waiting, a payphone, passing cars
export default {
	name: 'rooms.nyStreet',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 157, 320, 157, 320, 199, 304, 199, 300, 186, 266, 186, 262, 199, 76, 199, 72, 180, 0, 180],
	scaling: { top: 157, topScale: 0.95, bottom: 199, bottomScale: 1.3 },
	entries: {
		prison: { x: 84, y: 172, dir: 'E', sound: 'steelDoor' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('nyStreet.freeInNewYork'); //Free. In New York, with my wallet, my briefcase and no idea where Kennedy lives.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'cars',
			baseline: 140,
			draw: paintCars
		},
		{
			id: 'prison',
			name: 'nyStreet.prison',
			x: 6,
			y: 38,
			width: 86,
			height: 88,
			look: g => g.say('nyStreet.prisonFromOutHere') //The prison. From out here it looks almost friendly. Almost.
		},
		{
			id: 'payphone',
			name: 'nyStreet.payphone',
			x: 114,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 127, y: 160, dir: 'N' },
			look: g => g.say('nyStreet.payphoneMacrosporeHotlineWorks'), //A payphone. The Macrospore hotline works from any booth, they said.
			interact: async g => {
				g.sound('dial');
				await g.say('nyStreet.helloHotlineHomePlease'); //Hello, hotline? Home, please.
				await g.narrate('nyStreet.recordingYourHotlinePlanDoes'); //A recording: "Your hotline plan does not include international calls. Goodbye."
				await g.say('nyStreet.macrosporeEvenOurPhones'); //Macrospore. Even our phones are cheap.
			}
		},
		{
			id: 'taxi',
			name: 'nyStreet.taxi',
			x: 186,
			y: 104,
			width: 134,
			height: 48,
			baseline: 150,
			draw: paintTaxi,
			walkTo: { x: 166, y: 163, dir: 'E' },
			look: g => g.say('nyStreet.yellowCabWaitingOutsidePrison'), //A yellow cab, waiting outside the prison. Good business, I suppose.
			interact: g => g.dialog('taxi')
		},
		{
			//what stands along the kerb stands in front of the cars
			id: 'kerb',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 156,
			picture: (context, width, height) => paintInFront(context, width, height, kerbShapes(), paintBackground)
		},
		{
			id: 'steam',
			baseline: 1000,
			draw: paintSteam
		},
		{
			//and the mailbox and the hydrant in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1001,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//Kennedy is so rich that every driver in New York knows him; his account works, and comes to mind once another way to pay has failed
export async function rideToKennedy(g) {
	await g.say('taxiDriver', 'nyStreet.kennedyKennedyWithVillaHalf'); //Kennedy? The Kennedy with the villa? Half the cabs in town drive his guests, and he pays for every one.
	await g.say('taxiDriver', 'nyStreet.whosPayingPalNotYou'); //Who's paying, pal? Not you, by the look of you.
	const kennedy = 'nyStreet.putItOnMrKennedys', //Put it on Mr. Kennedy's account.
		answers = ['nyStreet.illPayInCzechCrowns', 'nyStreet.putItOnMacrosporesAccount', 'nyStreet.illPayWhenWeGet', //I'll pay in Czech crowns. | Put it on Macrospore's account. | I'll pay when we get there.
			...g.flag('taxiRefused') ? [kennedy] : []],
		replies = ['nyStreet.crownsWhatIsThatBoard', 'nyStreet.macroWhatNeverHeard', 'nyStreet.sureAndImStatue'], //Crowns? What is that, a board game? | Macro-what? Never heard of them. | Sure. And I'm the Statue of Liberty.
		choice = await g.choose(answers, { shuffle: true });

	await g.say(answers[choice]);
	if (answers[choice] !== kennedy) {
		await g.say('taxiDriver', replies[choice]);
		g.setFlag('taxiRefused');
		return;
	}

	await g.cutscene(async () => {
		await g.say('taxiDriver', 'nyStreet.mrKennedysAccountWhyDidnt'); //Mr. Kennedy's account? Why didn't you say so. Hop in.
		g.sound('car');
		await g.narrate('nyStreet.cabCrossesManhattanThenBridge'); //The cab crosses Manhattan, then a bridge, then a great deal of lawn.
	});
	await g.goTo('kennedyVilla', 'taxi');
}

//what stands along the kerb, as shapes; the lights of the traffic light change, so its head is left out
function kerbShapes() {
	return [...posts, ...[trash, phone, papers, meter].flatMap(box => faces(box)),
		view.facing(trash.left - 1, trash.right + 1, 28, 31, trash.near)];
}

//the faces of the mailbox: its front, the half of its round top that is seen, and the side with the arch of the top
function mailboxFaces() {
	const { left, right, high, rise, far, near } = mailbox,
		middle = (near + far) / 2,
		arch = Array.from({ length: 9 }, (_, step) =>
			nearView.spot(right, high + rise * Math.sin(Math.PI * step / 8), near + (far - near) * step / 8)).flat();

	return {
		front: nearView.facing(left, right, -20, high, near),
		top: [...nearView.spot(left, high, near), ...nearView.spot(right, high, near), ...nearView.spot(right, high + rise, middle),
			...nearView.spot(left, high + rise, middle)],
		side: [...nearView.spot(right, -20, near), ...arch, ...nearView.spot(right, -20, far)]
	};
}

//the mailbox and the hydrant, as shapes
function nearShapes() {
	const [x, y] = nearView.spot(hydrant.right, 0, hydrant.away),
		size = nearView.scale(hydrant.away);

	return [...Object.values(mailboxFaces()), ...hydrantParts.slice(0, 6).map(([left, top, wide, tall]) =>
		bar(Math.round(x + left * size), Math.round(y - top * size), Math.round(wide * size), Math.round(tall * size)))];
}

//a car as boxes, with its tail at a place across when it goes to the right and its nose there when it goes to the left: the body
//with the boot and the bonnet, the cabin with its windows, the wheels and the lights
function paintCar(context, right, away, dir, [body, shade, light]) {
	const far = away + 56,
		at = along => dir > 0 ? right + along : right + 150 - along,
		span = (from, to) => [Math.min(at(from), at(to)), Math.max(at(from), at(to))],
		box = (from, to, low, high, inset = 0) =>
			({ left: span(from, to)[0], right: span(from, to)[1], low, high, far: far - inset, near: away + inset }),
		glass = '#8ab0d0',
		size = view.scale(away);

	polygon(context, view.flat(right - 34, right + 146, 0, far + 3, away - 5), fade('#24203c', 0.4));
	paintBox(context, view, box(0, 150, 6, 28), { top: light, side: shade, front: body });
	face(context, ...span(0, 150), 6, 14, away, shade);
	paintBox(context, view, box(44, 96, 28, 44, 4), { top: light, side: shade, front: body });
	polygon(context, [...view.spot(at(36), 28, away + 4), ...view.spot(at(44), 44, away + 4), ...view.spot(at(44), 28, away + 4)], glass);
	polygon(context, [...view.spot(at(106), 28, away + 4), ...view.spot(at(96), 44, away + 4), ...view.spot(at(96), 28, away + 4)], glass);
	face(context, ...span(47, 68), 30, 42, away + 4, glass);
	face(context, ...span(72, 93), 30, 42, away + 4, glass);
	face(context, ...span(49, 57), 38, 40, away + 4, '#c0d8e8');
	face(context, ...span(146, 150), 17, 23, away, '#f8f0a0');
	face(context, ...span(0, 3), 17, 23, away, '#e83030');
	face(context, ...span(-2, 152), 6, 9, away, '#5a5a5a');
	for (const wheel of [28, 122]) {
		const [x, y] = view.spot(at(wheel), 10, away).map(Math.round);
		ellipse(context, x, y, Math.round(10 * size), Math.round(10 * size), '#1a1a1a');
		ellipse(context, x, y, Math.round(4 * size), Math.round(4 * size), '#b8b8b8');
	}
}

//the cars in the two lanes; the one in the far lane goes to the left
function paintCars(context, time) {
	for (const [pace, offset, away, dir, colors] of traffic) {
		const gone = (time / pace + offset) % 900 - 450;
		paintCar(context, (dir > 0 ? gone : -gone) - 75, away, dir, colors);
	}
}

//the cab: a checkered stripe, a lit sign on the roof, and its driver's elbow room
function paintTaxi(context, time) {
	const { right, away } = cab,
		sign = { left: right + 60, right: right + 86, low: 44, high: 51, far: away + 34, near: away + 24 },
		[x, y] = view.spot(sign.left, sign.high, sign.near).map(Math.round);

	paintCar(context, right, away, 1, ['#e8c020', '#c8a010', '#f0d448']);
	for (let along = 2; along < 148; along += 8)
		face(context, right + along, right + along + 4, 19, 22, away, '#1a1a1a');

	face(context, right + 70, right + 70.8, 9, 30, away, '#a88010');
	face(context, right + 60, right + 65, 25, 26, away, '#3a3a3a');
	face(context, right + 76, right + 81, 25, 26, away, '#3a3a3a');
	paintBox(context, view, sign, { top: '#f8f0c0', side: '#a8a080', front: Math.floor(time / 900) % 5 ? '#f8f0c0' : '#c8c0a0' });
	smallLettering(context, 'TAXI', x + 3, y + 1, '#1a1a1a');
}

//dawn after the night in the cell: the sun is coming up at the right end of the street, past the edge of the picture; the fronts
//turned to the camera are still in cool shade with only their tops and right edges caught, the pavement is lit across, and what
//stands on it throws a long shadow to the left
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, frontsY, dusk, 40);
	for (const [x, y, wide] of [[40, 16, 30], [150, 30, 44], [250, 12, 36]])
		paintDuskCloud(context, x - wide, y, wide * 2, 340);

	const random = seeded(7),
		windows = ramp(['#2e3444', '#363c4c', '#5a5466', '#a88884', '#d8a890'], 14);

	//seen from the pavement, so the towers lean together and run out of the top of the picture
	for (let x = 92; x < width; x += 24) {
		const tower = leaning(x, x + 23, frontsY, -40 + Math.floor(random() * 60), 600, 200);
		shadeOn(context, tower, 0, 1, 0, 1, random() < 0.5 ? ['#b48474', '#765c60', '#4a4454', '#3a3848'] :
			['#c49880', '#866a68', '#58505e', '#44404e'], 16);

		paintOn(context, tower, 0, 0.1, 0, 1, fade('#14142c', 0.3));
		paintOn(context, tower, 0.95, 1, 0, 1, fade(sunlight, 0.3));
		for (let up = 0.08; up < 0.95; up += 0.07) {
			paintOn(context, tower, 0.15, 0.85, up, up + 0.03, windows[Math.min(13, Math.floor(up * 14))]);
			if (random() < 0.4)
				paintOn(context, tower, 0.2 + random() * 0.4, 0.45 + random() * 0.4, up, up + 0.03, '#f0d890');
		}
	}

	for (let y = 70; y < frontsY; y += 4)
		rect(context, 0, y, width, 4, fade('#c8a0a8', (y - 70) / (frontsY - 70) * 0.4));

	paintJail(context);
	paintRoad(context, width);
	glow(context, 330, 124, 140, 54, sunlight, 0.9, 16);
	paintPavement(context, width, height);
	paintKerbside(context);
	paintMailbox(context);
	paintHydrant(context);
	finish(context, width, height, { light: '#f8d8b0', shade: '#1a1a38', tone: 0.18, vignette: 0.3, colors: 192 });
}

//the prison across the road: barred windows, wire along the roof, a watchtower, a steel door under its name
function paintJail(context) {
	shadeOn(context, jail, 0, 1, 0, 0.86, ['#a89290', '#7e7a84', '#62646e'], 12);
	shadeOn(context, jail, 0, 1, 0.86, 1, ['#8a7a78', '#6a666a'], 6);
	paintOn(context, jail, 0, 0.12, 0, 1, fade('#14142c', 0.25));
	paintOn(context, jail, 0.97, 1, 0, 1.16, fade(sunlight, 0.4));
	for (let along = 0.08; along < 0.95; along += 0.145) {
		for (const up of [0.44, 0.6, 0.76]) {
			paintOn(context, jail, along, along + 0.06, up, up + 0.1, '#2a2a34');
			paintOn(context, jail, along + 0.027, along + 0.033, up, up + 0.1, '#7a7682');
		}
	}

	for (let along = 0; along < 1; along += 0.05)
		track(context, [jail(along, 1), jail(along + 0.025, 1.04), jail(along + 0.05, 1)], '#3a3a44', 1);

	paintOn(context, jail, 0.02, 0.2, 1, 1.16, '#7a6a6c');
	paintOn(context, jail, 0.16, 0.2, 1, 1.16, fade(sunlight, 0.3));
	paintOn(context, jail, 0.05, 0.17, 1.06, 1.12, '#a88a8c');
	paintOn(context, jail, -0.01, 0.23, 1.16, 1.2, '#3a3a40');
	rect(context, 42, 99, 14, 27, '#34343e');
	rect(context, 42, 99, 14, 1, '#5a5a66');
	rect(context, 48, 100, 1, 26, '#2a2a34');
	rect(context, 52, 112, 2, 2, '#c8a848');
	rect(context, 39, 125, 20, 1, '#b8a8a4');
	rect(context, 27, 88, 44, 9, '#d0c4bc');
	smallLettering(context, 'CITY JAIL', 31, 90, '#2a2a34');
}

//the pavement across the road and the road, lighter on its far side where the low sun glances off it: two lanes, a crossing
//in front of the jail, and the kerb
function paintRoad(context, width) {
	const near = place(0, kerbZ)[1],
		far = place(0, farKerbZ)[1],
		lane = place(0, 440)[1];

	rect(context, 0, frontsY, width, far - frontsY, '#a89490');
	blend(context, 0, far, width, near - far, ['#6a6272', '#4a4854', '#3e3e48'], 12);
	speckle(context, 0, far, width, near - far, '#56545e', 120, 71);
	rect(context, 0, far, width, 1, '#5a5460');
	for (let x = 4; x < width; x += 24)
		rect(context, x, lane, 12, 1, '#e8d8a0');

	for (let stripe = -152; stripe < -104; stripe += 13)
		polygon(context, view.flat(stripe, stripe + 7, 0, farKerbZ - 6, kerbZ + 6), fade('#f0e8e0', 0.6));
}

//the long shadow of what stands between two places across and two heights: the low sun on the right lays it out to the left and
//a little towards the camera
function fallLeft(left, right, low, high) {
	const at = (across, up) => view.spot(across - up * 1.1, 0, 262 - up * 0.14);
	return [...at(left, low), ...at(right, low), ...at(right, high), ...at(left, high)];
}

//the pavement: its slabs run towards the middle of the street, and the manhole steams
function paintPavement(context, width, height) {
	const top = place(0, kerbZ)[1],
		[x, y] = manhole;

	blend(context, 0, top, width, height - top, ['#a89490', '#96888c', '#847c86', '#78707e'], 24);
	for (const away of [248, 220, 196, 174, 156, 142])
		rect(context, 0, place(0, away)[1], width, 1, fade('#2a2a3a', 0.3));

	for (let right = -390; right < 400; right += 30)
		track(context, [place(right, kerbZ), place(right, 130)], fade('#2a2a3a', 0.3), 1);

	speckle(context, 0, top + 2, width, height - top - 2, '#6a6474', 90, 72);
	rect(context, 0, top - 1, width, 1, '#34323e');
	rect(context, 0, top, width, 1, '#d8c4b4');
	paintShadows(context, width, height, standing.map(upright => fallLeft(...upright)), '#24203c', 0.45);
	ellipse(context, x, y, 21, 8, '#3a3640');
	ellipse(context, x, y, 19, 7, '#5e5a66');
	ellipse(context, x, y, 15, 5, '#4a4650');
	for (let row = -4; row < 5; row += 2)
		rect(context, x - 12 + Math.abs(row), y + row, 24 - Math.abs(row) * 2, 1, '#6a6672');

	rect(context, x - 8, y - 1, 2, 2, '#1a1a20');
	rect(context, x + 6, y - 1, 2, 2, '#1a1a20');
	rect(context, x - 14, y - 6, 28, 1, fade(sunlight, 0.4));
}

//along the kerb: a lamp with the street's name, a trash can, the payphone under its hood with the handset on its cord and a torn
//phone book, a newspaper box, a parking meter and a traffic light; the sun catches the right edge of each
function paintKerbside(context) {
	const [phoneX, phoneY] = view.spot(phone.left, phone.high, phone.near).map(Math.round),
		rim = fade(sunlight, 0.5);

	glow(context, 79, 27, 16, 10, '#f8e0a0', 0.4, 12);
	rect(context, 60, 18, 3, 138, '#2a2a34');
	rect(context, 58, 152, 7, 4, '#2a2a34');
	rect(context, 60, 18, 20, 2, '#2a2a34');
	rect(context, 74, 20, 10, 4, '#3a3a44');
	rect(context, 76, 24, 6, 2, '#f8f0c0');
	rect(context, 63, 58, 32, 8, '#1a5a2a');
	smallLettering(context, 'W 34 ST', 65, 60, '#f0f0f0');
	rect(context, 62, 20, 1, 136, rim);

	paintBox(context, view, trash, { top: '#2a3a2a', side: '#8a9a7a', front: '#4a5a4a' });
	for (let slat = trash.left + 1.5; slat < trash.right; slat += 3.5)
		face(context, slat, slat + 1, 0, trash.high - 2, trash.near, '#2a3a2a');

	face(context, trash.left - 1, trash.right + 1, trash.high - 2, trash.high + 1, trash.near, '#6a7a6a');
	face(context, trash.left + 4, trash.left + 11, trash.high + 1, trash.high + 4, trash.near, '#e8e0c8');
	face(context, trash.right, trash.right + 1, 0, trash.high + 1, trash.near, rim);

	rect(context, 125, 135, 4, 21, '#3a3a40');
	rect(context, 122, 154, 10, 2, '#2a2a2e');
	paintBox(context, view, phone, { side: '#5a7ab8', front: '#2a4a8a' });
	rect(context, phoneX, phoneY, 24, 10, '#1a3a7a');
	smallLettering(context, 'PHONE', phoneX + 3, phoneY + 3, '#f0f0f0');
	rect(context, phoneX + 3, phoneY + 12, 18, 23, '#1a2030');
	rect(context, phoneX + 6, phoneY + 14, 10, 17, '#8a8a90');
	rect(context, phoneX + 8, phoneY + 16, 6, 3, '#c8d0c8');
	for (let key = 0; key < 12; key++)
		rect(context, phoneX + 8 + key % 3 * 2, phoneY + 21 + Math.floor(key / 3) * 2, 1, 1, '#2a2a2a');

	rect(context, phoneX + 17, phoneY + 14, 2, 11, '#101010');
	track(context, [[phoneX + 18, phoneY + 25], [phoneX + 20, phoneY + 32], [phoneX + 15, phoneY + 33]], '#101010', 1);
	rect(context, phoneX + 4, phoneY + 38, 8, 3, '#e8d870');
	rect(context, phoneX + 23, phoneY, 1, 38, rim);
	glow(context, phoneX + 12, phoneY + 22, 16, 14, '#c8d8f8', 0.25);

	rect(context, 146, 149, 2, 7, '#1a1a1a');
	rect(context, 159, 149, 2, 7, '#1a1a1a');
	paintBox(context, view, papers, { top: '#e87848', front: '#c85a28' });
	face(context, papers.left + 3, papers.right - 3, 19, 35, papers.near, '#e8e0c8');
	face(context, papers.left + 4.5, papers.right - 4.5, 30, 32.5, papers.near, '#3a3a3a');
	face(context, papers.left + 4.5, papers.right - 7, 26.5, 27.5, papers.near, '#8a8a8a');
	face(context, papers.left + 4.5, papers.right - 5, 23.5, 24.5, papers.near, '#8a8a8a');
	face(context, papers.left + 6, papers.right - 6, 13, 14.5, papers.near, '#f0c8a0');
	face(context, papers.right - 1, papers.right, papers.low, papers.high, papers.near, rim);

	rect(context, 180, 120, 2, 36, '#5a5a60');
	paintBox(context, view, meter, { top: '#b0b0b8', side: '#5a5a62', front: '#8a8a90' });
	face(context, meter.left + 1.5, meter.right - 1.5, meter.low + 3, meter.high - 2, meter.near, '#e8e0c8');
	rect(context, 181, 120, 1, 36, rim);

	rect(context, 300, 44, 3, 112, '#2a2a2e');
	rect(context, 298, 152, 7, 4, '#2a2a2e');
	rect(context, 296, 40, 11, 26, '#1a1a1a');
	rect(context, 302, 66, 1, 90, rim);
	rect(context, 306, 40, 1, 26, rim);
}

//the mailbox: blue, with its round top, the door for the letters in it and what it is for on its front
function paintMailbox(context) {
	const { left, right, high, rise, far, near } = mailbox,
		{ front, top, side } = mailboxFaces(),
		middle = (near + far) / 2,
		[x, y] = nearView.spot(left + 3, 29, near).map(Math.round),
		on = (from, to, low, tall, color) => polygon(context, nearView.facing(from, to, low, tall, near), color);

	polygon(context, side, '#6a88d0');
	polygon(context, top, '#3a5aaa');
	polygon(context, [...nearView.spot(left + 3, high + 1.5, near + 1.5), ...nearView.spot(right - 3, high + 1.5, near + 1.5),
		...nearView.spot(right - 3, high + rise - 1.5, middle - 4), ...nearView.spot(left + 3, high + rise - 1.5, middle - 4)], '#2a4696');
	track(context, [nearView.spot(left + 9, high + 4, near + 4), nearView.spot(right - 9, high + 4, near + 4)], '#c8d0e0', 1);
	track(context, [nearView.spot(left, high + rise, middle), nearView.spot(right, high + rise, middle)], '#7a98dc', 1);
	polygon(context, front, '#2a4a9a');
	on(left, right, high - 1.2, high, '#4a6ab8');
	on(left + 3, right - 3, 21, 29, '#e8e8f0');
	smallLettering(context, 'US MAIL', x + 3, y + 4, '#2a4a9a');
	on(left + 3, right - 3, 17, 18, '#1a3a7a');
	on(left, left + 2, -20, high, fade('#14142c', 0.3));
	on(right - 0.8, right, -20, high, fade(sunlight, 0.6));
}

//the hydrant: red, with yellow caps and a chain
function paintHydrant(context) {
	const [x, y] = nearView.spot(hydrant.right, 0, hydrant.away).map(Math.round),
		part = partPainter(context, x, y, 1, nearView.scale(hydrant.away), true);

	for (const [left, top, wide, tall, color] of hydrantParts)
		part(left, top, wide, tall, color);
}

//steam rises from the manhole in front of everybody
function paintSteam(context, time) {
	const [x, y] = manhole;
	for (let puff = 0; puff < 6; puff++) {
		const age = (time / 1800 + puff / 6) % 1;
		ellipse(context, Math.round(x + Math.sin(age * 5 + puff) * 6), Math.round(y - 2 - age * 60), Math.round(5 + age * 11),
			Math.round(3 + age * 7), fade('#e8e8e8', 0.3 * (1 - age)));
	}
}

//the light changes, pigeons peck by the cab, and a sheet of newspaper blows along the kerb
function paintLife(context, time) {
	const phase = Math.floor(time / 4000) % 3,
		sheet = time % 14000,
		gutter = place(0, kerbZ)[1] - 2;

	rect(context, 299, 43 + phase * 8, 5, 5, ['#30d040', '#e8c020', '#e83030'][phase]);
	glow(context, 301, 45 + phase * 8, 8, 8, ['#30d040', '#e8c020', '#e83030'][phase], 0.5);
	for (const [x, offset] of [[236, 0], [249, 700]]) {
		const peck = (time + offset) % 1600 < 300 ? 2 : 0;
		rect(context, x, 151, 7, 3, '#6a6a78');
		rect(context, x + 6, 149 + peck, 2, 2, '#5a5a68');
		rect(context, x + 8, 150 + peck, 1, 1, '#e8a030');
		rect(context, x + 3, 154, 1, 1, '#c86a50');
	}

	if (sheet < 6000) {
		const x = Math.round(sheet / 18),
			flip = Math.floor(sheet / 200) % 2;

		rect(context, x, gutter - flip, 5, 2 + flip, '#e8e0c8');
		rect(context, x + 1, gutter + 1, 3, 1, '#8a8a8a');
	}
}
