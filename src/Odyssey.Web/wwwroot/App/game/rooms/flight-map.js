import { createSurface } from '../../engine/canvas.js';
import { ellipse, fade, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { ink, paintCompass, paintHill, paintPaper, paintRoute, progressAt, ride, setOut, spaced } from '../journey.js';
import { pointAt } from '../maps.js';
import { paintShaded } from '../view.js';
import { coasts, lakes, ranges, rivers } from '../world-map.js';

//The flights between Prague, Brazil and New York, shown as the train between Prague and Brno is: a red line creeps over an old map
//of the Atlantic, and the plane flies over the bottom of the map as in a double exposure.
//Every degree is as many pixels both ways, with 108 degrees west at the left edge and 72 degrees north at the top.
//The coasts end at 40 degrees east, so what lies there is moved out beyond the right edge.
//A flight has the place it leads to, and how far to the right its plane is over Prague (far) and over that place (near).
const degree = 2.1,
	place = ([longitude, latitude]) => [((longitude < 40 ? longitude : 60) + 108) * degree, (72 - latitude) * degree],
	prague = [14.4, 50.1],
	flights = {
		brazil: {
			to: [-58, -5.6],
			city: 'flightMap.brazil', //Brazil
			by: 'flightMap.toBrazil', //To Brazil...
			sound: 'propeller',
			plane: paintOldPlane,
			far: 270,
			near: 205
		},
		newYork: {
			to: [-74, 40.7],
			city: 'flightMap.newYork', //New York
			by: 'flightMap.toNewYork', //To New York...
			sound: 'jumbo',
			plane: paintJumbo,
			far: 235,
			near: 95
		}
	},
	flightTime = 6000,
	talkTime = 22000;

const sea = '#b4c0a8',
	//the sea along the coasts, from the open water to the shore: how wide a band is, and its colour
	shallows = [[11, '#a8bca8'], [7, '#98b4a8'], [3, '#84a8a4']],
	coast = '#7a5838',
	//what the lands are tinted with: the middle, half the width and height, the colour and how strong it is
	tints = [
		[60, 40, 70, 30, '#a8b878', 0.6], //the forests of Canada
		[165, 8, 40, 30, '#f8f4e8', 1], //the ice of Greenland
		[262, 42, 50, 34, '#b8c888', 0.7],
		[250, 100, 80, 34, '#dca868', 0.8], //the Sahara
		[270, 158, 50, 34, '#a4b870', 0.7],
		[100, 160, 50, 40, '#94b068', 0.9], //the jungle of the Amazon
		[20, 90, 40, 30, '#d8b078', 0.6]
	];

//they only place what is painted, so they are not kept in the saved game
let flight = flights.brazil,
	toPrague = false,
	ghost = null,
	clouds = null;

//the flight runs by itself and leads to the airport at the other end; a click hurries it up
export default {
	name: 'rooms.flightMap',
	music: null,
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'journey',
			draw: paintJourney
		}
	],
	//the plane is back at its start before the map fades in
	beforeEnter: (g, { from }) => {
		toPrague = from !== 'airport';
		flight = from === 'kennedyVilla' || from === 'airport' && g.flag('act2') ? flights.newYork : flights.brazil;
		setOut(g);
	},
	onEnter: async (g, { from }) => {
		await g.cutscene(async () => {
			g.sound(flight.sound);
			if (from === 'camp') {
				ride(g, 0.9, talkTime);
				await listenToDundy(g);
			}
			else {
				const firstClass = from === 'kennedyVilla';
				ride(g, 1, flightTime);
				await g.narrate(toPrague ? 'flightMap.backToPrague' : flight.by, firstClass ? flightTime / 2 : flightTime); //Back to Prague...
				if (firstClass)
					await g.say('flightMap.firstClassEvenSmoke'); //First class. Even the smoke is better here.
			}

			//the rest of the way, also after a click has put the lines away
			ride(g, 1, 1200);
		});

		//Dundy is taken all the way to Brno
		if (from === 'camp')
			await g.goTo('square', 'rescue');
		else if (toPrague)
			await g.goTo('airport', 'plane');
		else
			await g.goTo(flight === flights.newYork ? 'nyAirport' : 'brazilAirfield', 'plane');
	}
};

async function listenToDundy(g) {
	await g.narrate('flightMap.onFlightHomeDundyTalks'); //On the flight home Dundy talks without stopping.
	await g.say('dundy', 'flightMap.andLlamaAteMap'); //...and the llama ate the map, so we went by the stars, and the stars were wrong...
	await g.say('dundy', 'flightMap.lovelyManPiratesMainContact'); //...a lovely man, the Pirate's main contact, Shadow of the Beast. He has feathers. Anyway, in Quito...
	await g.say('flightMap.waitWho'); //Wait. Who?
	await g.say('dundy', 'flightMap.shadowOfBeastNow'); //Shadow of the Beast. Now, in Quito...
}

function paintBackground(context, width, height) {
	const random = seeded(1994),
		outlines = coasts.map(outline => outline.map(place)),
		land = createSurface(width, height, 1);

	rect(context, 0, 0, width, height, sea);
	for (const [wide, color] of shallows)
		paintCoasts(context, outlines, color, wide);

	//the net of the degrees, and the equator
	for (let line = -100; line < 40; line += 20)
		rect(context, Math.round(place([line, 0])[0]), 0, 1, height, fade(ink, 0.13));

	for (let line = 60; line > -20; line -= 20)
		rect(context, 0, Math.round(place([0, line])[1]), width, 1, fade(ink, line ? 0.13 : 0.35));

	//the lands are painted apart, so that their tints and hills end at the coasts
	outlines.forEach(outline => polygon(land.context, outline.flat(), '#ecdcae'));
	land.context.globalCompositeOperation = 'source-atop';
	for (const [x, y, wide, tall, color, strength] of tints)
		glow(land.context, x, y, wide * 1.4, tall * 1.4, color, strength, 6);

	for (const lake of lakes)
		polygon(land.context, lake.flatMap(place), '#84a8a4');

	for (const river of rivers)
		track(land.context, river.map(place), '#6c9cb4', 1);

	for (const [ridge, , high] of ranges) {
		const line = ridge.map(place),
			count = Math.ceil(Math.hypot(line.at(-1)[0] - line[0][0], line.at(-1)[1] - line[0][1]) / 6);

		for (let hill = 0; hill <= count; hill++) {
			const [x, y] = pointAt(line, hill / count);
			paintHill(land.context, Math.round(x + random() * 4 - 2), Math.round(y + random() * 4), high > 0.7 ? 3 : 2);
		}
	}

	context.drawImage(land.canvas, 0, 0, width, height);
	paintCoasts(context, outlines, coast, 1);

	spaced(context, 'AMERICA', 10, 76, 7);
	spaced(context, 'AFRICA', 240, 116, 10);
	spaced(context, 'OCEANUS', 128, 72, 8);
	spaced(context, 'ATLANTICUS', 114, 84, 8);
	paintCompass(context, 28, 152);
	paintShip(context, 98, 100);
	paintSerpent(context, 164, 146);
	paintPaper(context, width, height);
}

function paintCoasts(context, outlines, color, wide) {
	for (const outline of outlines)
		track(context, [...outline, outline[0]], color, wide);
}

//a ship under sail, printed on the sea
function paintShip(context, x, y) {
	polygon(context, [x, y, x + 15, y, x + 12, y + 5, x + 3, y + 5], coast);
	for (const [left, top, wide] of [[1, 8, 4], [6, 11, 5], [12, 7, 3]]) {
		rect(context, x + left, y - top - 1, 1, top + 1, coast);
		polygon(context, [x + left, y - top, x + left + wide - 1, y - top + 2, x + left + wide, y - 2, x + left - 1, y - 2], '#f8ecc8');
		rect(context, x + left + wide - 1, y - top + 2, 1, top - 4, '#b49468');
	}

	paintWaves(context, x - 3, y + 6, 4);
}

//and what the old mapmakers were sure lives in it
function paintSerpent(context, x, y) {
	for (const [hump, size] of [[8, 5], [18, 4], [27, 3]]) {
		ellipse(context, x + hump, y, size, size, coast);
		ellipse(context, x + hump, y + 1, size - 2, size - 1, sea);
	}

	track(context, [[x + 1, y], [x, y - 6], [x + 1, y - 9]], coast, 2);
	polygon(context, [x + 2, y - 11, x - 5, y - 9, x - 5, y - 7, x + 2, y - 7], coast);
	rect(context, x - 1, y - 10, 1, 1, '#f8ecc8');
	rect(context, x - 4, y + 1, 37, 5, sea);
	paintWaves(context, x - 4, y + 1, 8);
}

function paintWaves(context, x, y, count) {
	for (let wave = 0; wave < count; wave++)
		track(context, [[x + wave * 5, y + 1], [x + wave * 5 + 2, y], [x + wave * 5 + 4, y + 1]], '#6c8c88', 1);
}

//the shortest way over the globe between two places, as points of the screen
function shortestWay(from, to) {
	const [a, b] = [from, to].map(([longitude, latitude]) => {
			const [east, north] = [longitude, latitude].map(angle => angle * Math.PI / 180);
			return [Math.cos(north) * Math.cos(east), Math.cos(north) * Math.sin(east), Math.sin(north)];
		}),
		angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);

	return Array.from({ length: 25 }, (_, step) => {
		const [x, y, z] = a.map((value, axis) => value * Math.sin((1 - step / 24) * angle) + b[axis] * Math.sin(step / 24 * angle));
		return place([Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))].map(value => value * 180 / Math.PI));
	});
}

//what moves: the plane over the bottom of the map, and the red line between the two cities
function paintJourney(context, time, g) {
	flight.way = flight.way ?? shortestWay(prague, flight.to);
	paintGhost(context, time, progressAt(time));
	paintRoute(context, time, part => pointAt(flight.way, toPrague ? 1 - part : part),
		[[g.translate('rooms.pragueMap'), flight.way[0].map(Math.round), 1], [g.translate(flight.city), flight.way.at(-1).map(Math.round), -1]]);
}

//The plane among its clouds, painted apart so that the map shows evenly through all of it. It always flies to the right there and is
//mirrored on the way over the ocean to the west. It crosses the picture between far and near as the journey goes on.
function paintGhost(context, time, progress) {
	ghost = ghost ?? createSurface(320, 200, 1);
	clouds = clouds ?? [paintClouds(3, 12, 7, '#d8ccb4', '#f0e6d0'), paintClouds(8, 9, 12, '#c8b8a0', '#fff8e8')];
	const surface = ghost.context,
		x = flight.near + (flight.far - flight.near) * (toPrague ? progress : 1 - progress);

	surface.clearRect(0, 0, 320, 200);
	drift(surface, clouds[0], time / 60, 160);
	surface.save();
	surface.translate(Math.round(toPrague ? x : 320 - x), 0);
	flight.plane(surface, time);
	surface.restore();
	drift(surface, clouds[1], time / 22, 168);

	context.save();
	if (!toPrague) {
		context.translate(320, 0);
		context.scale(-1, 1);
	}

	context.globalAlpha = 0.78;
	context.drawImage(ghost.canvas, 0, 0, 320, 200);
	context.restore();
}

//a bank of clouds as wide as the screen, whose ends meet: so many clouds, each about so big, with the light on their tops
function paintClouds(seed, count, size, shade, light) {
	const random = seeded(seed),
		bank = createSurface(320, 40, 1),
		puffs = Array.from({ length: count * 4 }, (_, puff) => [(Math.floor(puff / 4) + random() * 0.9) * 320 / count,
			26 + random() * 12, size * (0.6 + random() * 0.6)].map(Math.round));

	puffs.sort((a, b) => a[1] - b[1]);
	for (const [color, up, less] of [[shade, 0, 0], [light, 1, 2]]) {
		for (const [x, y, wide] of puffs) {
			for (const turn of [-320, 0, 320])
				ellipse(bank.context, x + turn, y - up, wide * 2 - less * 2, wide - less, color);
		}
	}

	return bank.canvas;
}

//goes by to the left, over and over
function drift(context, bank, gone, y) {
	const x = -Math.round(gone % 320);
	context.drawImage(bank, x, y);
	context.drawImage(bank, x + 320, y);
}

//The plane to Brazil with its middle at 0, as it stands at the gate in Prague: two propellers, a patch, and a dent for every stone.
//It is thrown about, and one of its engines smokes
function paintOldPlane(context, time) {
	const left = -46,
		y = Math.round(134 + Math.sin(time / 700) * 2 + Math.sin(time / 190) * 0.8);

	for (let puff = 0; puff < 7; puff++) {
		const age = (puff + time / 260 % 1) / 7;
		ellipse(context, Math.round(left + 34 - age * 90), Math.round(y + 27 - age * 12), Math.round(2 + age * 6), Math.round(2 + age * 4),
			fade('#5a5048', 0.6 * (1 - age)));
	}

	//the far wing with its engine, behind the body
	polygon(context, [left + 50, y + 16, left + 64, y + 16, left + 56, y + 8, left + 47, y + 8], '#8c8c84');
	polygon(context, [left + 48, y + 11, left + 54, y + 8, left + 66, y + 9, left + 68, y + 11, left + 66, y + 13, left + 54, y + 13], '#a4a49c');
	paintPropeller(context, left + 68, y + 10, 8, time + 40);

	polygon(context, [left + 8, y + 17, left, y, left + 10, y, left + 24, y + 15], '#c8c8c0');
	polygon(context, [left + 3, y + 4, left + 1, y, left + 10, y, left + 13, y + 4], '#3a5a8a');
	paintShaded(context, [left + 5, y + 17, left + 22, y + 14, left + 70, y + 14, left + 80, y + 17, left + 90, y + 23, left + 86, y + 28,
		left + 70, y + 31, left + 30, y + 30], ['#f4f4ec', '#e0e0d8', '#b8b8b0', '#8c8c84'], 8);
	polygon(context, [left + 70, y + 15, left + 77, y + 16, left + 83, y + 20, left + 71, y + 20], '#405868');
	rect(context, left + 76, y + 16, 1, 4, '#d0d0c8');
	rect(context, left + 12, y + 22, 74, 2, '#3a5a8a');
	for (let window = left + 28; window < left + 66; window += 7)
		rect(context, window, y + 17, 4, 3, '#405868');

	rect(context, left + 24, y + 25, 7, 4, '#a88c68');
	for (const [dentX, dentY] of [[18, 20], [38, 26], [62, 26], [74, 26], [47, 28], [80, 25]]) {
		rect(context, left + dentX, y + dentY, 2, 1, '#78786c');
		rect(context, left + dentX, y + dentY + 1, 2, 1, '#f4f4ec');
	}

	polygon(context, [left + 2, y + 17, left + 18, y + 17, left + 8, y + 21, left - 4, y + 21], '#a0a098');
	polygon(context, [left + 38, y + 26, left + 62, y + 26, left + 38, y + 43, left + 22, y + 43], '#989890');
	track(context, [[left + 62, y + 26], [left + 38, y + 42]], '#dcdcd4', 1);
	polygon(context, [left + 38, y + 34, left + 46, y + 31, left + 62, y + 31, left + 65, y + 34, left + 62, y + 37, left + 46, y + 37], '#d4d4cc');
	polygon(context, [left + 38, y + 34, left + 65, y + 34, left + 62, y + 37, left + 46, y + 37], '#8c8c84');
	rect(context, left + 46, y + 33, 5, 1, '#5a5048');
	paintPropeller(context, left + 65, y + 34, 11, time);
}

//a propeller seen from its side, too fast for the eye: a blur with the blades flashing in it
function paintPropeller(context, x, y, radius, time) {
	const blade = Math.round(Math.abs(Math.sin(time / 55)) * radius);
	rect(context, x, y - radius, 2, radius * 2, fade('#e8e4d8', 0.55));
	rect(context, x, y - blade, 2, blade * 2, '#403428');
	rect(context, x, y - 1, 4, 2, '#c83030');
}

//the jumbo to New York with its middle at 0, calm and big, drawing its trails over the sky
function paintJumbo(context, time) {
	const left = -78,
		y = Math.round(116 + Math.sin(time / 1300) * 1.5);

	for (const [engine, up] of [[62, 47], [82, 40]]) {
		for (let part = 0; part < 12; part++)
			rect(context, left + engine - (part + 1) * 16, y + up, 16, 3, fade('#fffcf0', 0.6 - part * 0.05));
	}

	//the far wing, behind the body
	polygon(context, [left + 82, y + 22, left + 100, y + 22, left + 80, y + 8, left + 72, y + 8], '#98a0a8');
	polygon(context, [left + 6, y + 22, left - 4, y - 4, left + 10, y - 4, left + 32, y + 19], '#2848a0');
	polygon(context, [left + 1, y + 8, left - 1, y + 3, left + 17, y + 3, left + 21, y + 8], '#c83038');
	paintShaded(context, [left + 2, y + 21, left + 30, y + 18, left + 104, y + 18, left + 113, y + 12, left + 136, y + 12,
		left + 146, y + 17, left + 154, y + 24, left + 156, y + 28, left + 152, y + 32, left + 140, y + 35, left + 44, y + 35],
		['#fcfcf8', '#f4f4f0', '#dcdcdc', '#a0a4ac'], 10);
	rect(context, left + 14, y + 26, 141, 2, '#2848a0');
	rect(context, left + 20, y + 29, 135, 1, '#c83038');
	polygon(context, [left + 137, y + 13, left + 142, y + 15, left + 147, y + 19, left + 138, y + 19], '#304858');
	for (let window = left + 112; window < left + 135; window += 4)
		rect(context, window, y + 15, 2, 2, '#405868');

	for (let window = left + 28; window < left + 146; window += 4)
		rect(context, window, y + 22, 2, 2, '#405868');

	for (const door of [40, 76, 108, 142])
		rect(context, left + door - 1, y + 20, 1, 9, '#a0a4a8');

	polygon(context, [left + 4, y + 23, left + 24, y + 23, left + 8, y + 29, left - 8, y + 29], '#a0a8b0');
	for (const [engine, up] of [[82, 38], [62, 45]]) {
		rect(context, left + engine, y + up, 17, 7, '#d8dce0');
		rect(context, left + engine, y + up + 5, 17, 2, '#989ca4');
		rect(context, left + engine + 15, y + up, 2, 7, '#383c40');
	}

	polygon(context, [left + 76, y + 31, left + 110, y + 31, left + 56, y + 55, left + 44, y + 55], '#a0a8b0');
	track(context, [[left + 110, y + 31], [left + 57, y + 54]], '#e4e8ec', 1);
	polygon(context, [left + 44, y + 55, left + 40, y + 49, left + 44, y + 49, left + 54, y + 55], '#c83038');

	//the lights on the wing and the back
	if (time % 1200 < 120)
		glow(context, left + 50, y + 55, 7, 7, '#ff4030', 1, 5);

	if (time % 1200 > 600 && time % 1200 < 720)
		glow(context, left + 90, y + 17, 7, 7, '#ffffff', 1, 5);
}
