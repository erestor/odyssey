import { readLetter } from '../items.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintShaded } from '../view.js';
import {
	destination, inShade, paintCase, paintEstates, paintFrame, paintHere, paintLegend, paintLines, paintRoofs, paintShop, paintStation, pointAt
} from '../maps.js';

const inAct2 = g => g.flag('act2'),
	knowsTopEditors = g => g.flag('fukDone') && g.flag('kennedyDone');

//the stations of the three underground lines as they ran in 1994: A green, B yellow, C red
const lines = [
	{
		color: '#2a9a3a',
		stations: [[64, 58], [84, 66], [112, 78], [134, 86], [150, 96], [168, 102], [186, 106], [204, 106], [218, 106], [232, 108],
			[250, 112], [270, 116]]
	},
	{
		color: '#d0b020',
		stations: [[30, 168], [68, 152], [84, 146], [100, 138], [122, 120], [136, 108], [150, 96], [166, 84], [184, 78], [200, 72],
			[220, 66], [238, 62], [258, 58]]
	},
	{
		color: '#c02020',
		stations: [[172, 44], [176, 58], [184, 78], [178, 92], [168, 102], [164, 118], [160, 136], [168, 150], [174, 160], [180, 168],
			[190, 174], [206, 180], [222, 184], [236, 188], [252, 192]]
	}
];

//the Vltava from the south: through the centre, east round Letná, then north and back west round Holešovice, and out to the north
const river = [[118, 200], [121, 172], [125, 144], [129, 116], [136, 102], [142, 91], [140, 76], [142, 65], [150, 60], [164, 62], [180, 66],
	[206, 62], [226, 60], [240, 54], [251, 43], [250, 28], [234, 17], [206, 15], [178, 22], [156, 26], [140, 20], [132, 8], [130, 0]];

//the embankment the tram runs along, and the stations where two lines meet
const embankment = [[149, 92], [143, 108], [137, 124], [133, 146], [129, 170], [126, 196]],
	interchanges = [[150, 96], [168, 102], [184, 78]];

//the map of Prague: places appear as they become known, by the underground lines in docs/ACT2.md.
//the public places are there from the start of Act 2, the homes of the Score people once somebody names them.
const map = {
	name: 'Prague',
	music: 'prague',
	map: true,
	background: paintBackground,
	onEnter: (g, { from }) => {
		if (from)
			g.setFlag('pragueFrom', from);
	},
	objects: [
		{
			id: 'life',
			baseline: 1000,
			draw: paintLife
		},
		{
			id: 'house',
			name: 'Safe house',
			x: 240,
			y: 116,
			width: 20,
			height: 16,
			picture: paintSafeHouse,
			look: g => g.say('Macrospore\'s safe house, by the Strašnická station.'),
			exit: { room: 'house', entry: 'door' }
		},
		{
			id: 'station',
			name: 'Train to Brno',
			x: 186,
			y: 84,
			width: 24,
			height: 14,
			picture: paintStation,
			look: g => g.say('The main station. Trains to Brno leave all the time.'),
			interact: takeTrain
		},
		{
			id: 'airport',
			name: 'Airport',
			x: 20,
			y: 40,
			width: 24,
			height: 14,
			picture: paintAirport,
			visible: g => g.flag('haquelPaid'),
			look: g => g.say('The airport, a bus ride from the edge of the map.'),
			exit: { room: 'airport', entry: 'map' }
		},
		place({
			id: 'pizza',
			name: 'Pizza window',
			x: 168,
			y: 116,
			picture: paintKiosk,
			visible: inAct2,
			look: 'A pizza window with a mailbox next to it. I. P. Pavlova, on the red line.',
			exit: { room: 'pizzaWindow', entry: 'map' }
		}),
		place({
			id: 'orion',
			name: 'Orion Systems and the stock exchange',
			x: 148,
			y: 64,
			picture: paintGlass,
			visible: inAct2,
			look: 'Two glass buildings by Náměstí Republiky, on the yellow line. Orion Systems makes games, the exchange makes money.',
			exit: { room: 'orionOutside', entry: 'map' }
		}),
		place({
			id: 'vision',
			name: 'Vision',
			x: 140,
			y: 110,
			picture: context => paintShop(context, '#3060c0'),
			visible: inAct2,
			look: 'The Vision game shop, at Národní třída on the yellow line.',
			exit: { room: 'visionOutside', entry: 'map' }
		}),
		place({
			id: 'court',
			name: 'Basketball court',
			x: 212,
			y: 44,
			picture: paintCourt,
			visible: inAct2,
			look: 'A basketball court by Invalidovna, on the yellow line.',
			exit: { room: 'basketballCourt', entry: 'map' }
		}),
		place({
			id: 'irena',
			name: 'Irena\'s house',
			x: 262,
			y: 94,
			visible: g => inAct2(g) && g.flag('knowsIrena'),
			look: 'Irena\'s family house, by Skalka. The end of the green line.',
			exit: { room: 'irenaHouse', entry: 'map' }
		}),
		place({
			id: 'bar',
			name: 'Peter Lee\'s bar',
			x: 78,
			y: 120,
			picture: paintBar,
			visible: g => g.flag('knowsPeterLee'),
			look: 'The bar where Peter Lee drinks for the magazine. Anděl, on the yellow line.',
			exit: { room: 'barOutside', entry: 'map' }
		}),
		place({
			id: 'penguin',
			name: 'Penguin\'s house',
			x: 20,
			y: 174,
			picture: paintPenguin,
			visible: g => g.flag('knowsSimmers'),
			look: 'Penguin\'s house, at Nové Butovice. The end of the yellow line.',
			exit: { room: 'penguinHouse', entry: 'map' }
		}),
		place({
			id: 'bob',
			name: 'Bob\'s shack',
			x: 46,
			y: 134,
			picture: paintShack,
			visible: g => g.flag('knowsSimmers'),
			look: 'Bob\'s shack, by Radlická on the yellow line.',
			exit: { room: 'bobShack', entry: 'map' }
		}),
		place({
			id: 'fuk',
			name: 'Fuk\'s bunker',
			x: 262,
			y: 36,
			picture: paintBunker,
			visible: g => g.flag('knowsFuk'),
			look: 'Fuk\'s bunker, by Českomoravská. The other end of the yellow line.',
			exit: { room: 'fukBunker', entry: 'map' }
		}),
		place({
			id: 'uvula',
			name: 'Uvula\'s cave',
			x: 136,
			y: 132,
			picture: paintCave,
			visible: knowsTopEditors,
			look: 'Uvula\'s cave, under Vyšehrad on the red line. Bring gold, or don\'t bother.',
			exit: { room: 'uvulaCave', entry: 'map' }
		}),
		place({
			id: 'vlada',
			name: 'Cpt. Vlada\'s house',
			x: 214,
			y: 164,
			visible: knowsTopEditors,
			look: 'Cpt. Vlada\'s house, by Roztyly on the red line. He never opens the door.',
			exit: { room: 'vladaHouse', entry: 'map' }
		}),
		place({
			id: 'ice',
			name: 'Ice\'s block of flats',
			x: 244,
			y: 172,
			picture: paintBlock,
			visible: g => g.flag('uvulaDone') && g.flag('vladaDone'),
			look: 'Ice\'s block of flats in Jižní Město, by Háje at the end of the red line. The ugliest building in Prague, on purpose.',
			exit: { room: 'iceBlock', entry: 'map' }
		}),
		place({
			id: 'andrew',
			name: 'Andrew\'s tenement',
			x: 96,
			y: 60,
			picture: paintTenement,
			visible: g => g.flag('iceDone'),
			look: 'Andrew\'s tenement in Malá Strana, by Malostranská on the green line. Mind the pavement.',
			exit: { room: 'andrewStreet', entry: 'map' }
		}),
		place({
			id: 'olda',
			name: 'Office building in Dejvice',
			x: 44,
			y: 62,
			picture: paintTower,
			visible: g => g.flag('radioDone'),
			look: 'A very computerised high-rise by Dejvická, the other end of the green line. Olda is here. After six.',
			exit: { room: 'oldaBuilding', entry: 'map' }
		})
	]
};

export default map;

async function takeTrain(g) {
	await g.cutscene(async () => {
		g.sound('train');
		await g.narrate('By train to Brno...');
		if (!g.flag('readLetter')) {
			await g.say('Plenty of time to read that letter at last.');
			await readLetter(g);
		}
	});
	await g.goTo('brnoMap');
}

//a destination, which is a house unless it has a picture of its own
function place(definition) {
	return destination({ picture: paintHouse, ...definition });
}

function paintHouse(context) {
	polygon(context, [0, 7, 10, 0, 20, 7], '#a03020');
	polygon(context, [10, 0, 20, 7, 10, 7], '#7a2418');
	rect(context, 3, 7, 14, 9, '#e8d8b0');
	inShade(context, 13, 7, 4, 9);
	rect(context, 8, 10, 4, 6, '#5a3a20');
}

//the safe house flies a red flag, so that it is found at a glance
function paintSafeHouse(context) {
	polygon(context, [0, 9, 10, 3, 20, 9], '#a03020');
	polygon(context, [10, 3, 20, 9, 10, 9], '#7a2418');
	rect(context, 3, 9, 14, 7, '#e8d8b0');
	inShade(context, 13, 9, 4, 7);
	rect(context, 8, 11, 4, 5, '#5a3a20');
	rect(context, 10, 0, 1, 4, '#3a2a1c');
	rect(context, 11, 0, 5, 2, '#e02020');
}

function paintBlock(context) {
	rect(context, 2, 0, 16, 16, '#9a9a8a');
	for (let y = 2; y < 15; y += 3)
		rect(context, 4, y, 12, 1, '#5a5a6a');

	inShade(context, 14, 0, 4, 16);
}

function paintTower(context) {
	rect(context, 5, 0, 12, 16, '#7a8a9a');
	for (let y = 2; y < 14; y += 3)
		rect(context, 7, y, 8, 2, '#b0d0e8');

	rect(context, 9, 13, 4, 3, '#2a3a4a');
	inShade(context, 13, 0, 4, 16);
}

function paintTenement(context) {
	rect(context, 2, 2, 16, 14, '#e0c8a0');
	rect(context, 2, 0, 16, 3, '#a08060');
	for (const x of [5, 12])
		rect(context, x, 5, 3, 4, '#3a3a4a');

	rect(context, 8, 11, 4, 5, '#2a2018');
	inShade(context, 14, 0, 4, 16);
}

function paintCave(context) {
	polygon(context, [0, 16, 4, 4, 12, 0, 18, 6, 20, 16], '#7a7a6a');
	polygon(context, [12, 0, 18, 6, 20, 16, 13, 16], '#5e5e52');
	polygon(context, [6, 16, 8, 9, 12, 8, 14, 16], '#1a1a1a');
}

function paintAirport(context) {
	rect(context, 0, 6, 24, 8, '#c8c8d0');
	rect(context, 2, 0, 4, 6, '#8a8a90');
	rect(context, 10, 2, 12, 2, '#f0f0f0');
	rect(context, 15, 0, 2, 6, '#f0f0f0');
}

function paintKiosk(context) {
	rect(context, 2, 4, 16, 12, '#e8d0a0');
	rect(context, 2, 2, 16, 3, '#c03020');
	rect(context, 5, 7, 10, 4, '#3a2a1a');
	rect(context, 0, 9, 3, 7, '#e8c020');
	inShade(context, 14, 4, 4, 12);
}

function paintGlass(context) {
	rect(context, 0, 6, 9, 10, '#8ab0d0');
	rect(context, 11, 6, 9, 10, '#9ac0d8');
	rect(context, 0, 6, 9, 1, '#e0f0ff');
	rect(context, 11, 6, 9, 1, '#e0f0ff');
	rect(context, 3, 11, 3, 5, '#3a4a5a');
	rect(context, 14, 11, 3, 5, '#3a4a5a');
	inShade(context, 6, 7, 3, 9);
	inShade(context, 17, 7, 3, 9);
}

function paintBunker(context) {
	ellipse(context, 10, 12, 10, 6, '#7a7a6a');
	rect(context, 0, 12, 20, 4, '#6a6a5a');
	rect(context, 8, 9, 4, 7, '#2a2a2a');
}

function paintCourt(context) {
	rect(context, 0, 6, 20, 10, '#c86a3a');
	rect(context, 9, 6, 2, 10, '#f0f0f0');
	rect(context, 1, 2, 1, 8, '#8a8a8a');
	rect(context, 18, 2, 1, 8, '#8a8a8a');
	rect(context, 0, 2, 3, 2, '#f0f0f0');
	rect(context, 17, 2, 3, 2, '#f0f0f0');
}

function paintBar(context) {
	rect(context, 2, 6, 16, 10, '#a89070');
	rect(context, 1, 2, 18, 4, '#e040a0');
	rect(context, 4, 3, 4, 2, '#40e0e0');
	rect(context, 11, 3, 5, 2, '#e0e040');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
	inShade(context, 14, 6, 4, 10);
}

function paintPenguin(context) {
	polygon(context, [4, 16, 4, 6, 10, 0, 16, 6, 16, 16], '#202028');
	polygon(context, [7, 16, 7, 8, 10, 5, 13, 8, 13, 16], '#f0f0f0');
	rect(context, 9, 4, 2, 2, '#e8a020');
}

function paintShack(context) {
	rect(context, 2, 6, 16, 10, '#8a6a40');
	rect(context, 0, 4, 20, 3, '#5a4a3a');
	rect(context, 14, 0, 3, 5, '#6a6a6a');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
	inShade(context, 14, 7, 4, 9);
}

function paintBackground(context, width, height) {
	//The city from above, a model under the glass of a case lit by a warm lamp above its upper left corner: the light falls off
	//towards the lower right, and what stands up or lies on the glass casts its shadow down and to the right.
	//the ground with its streets, the parks of Stromovka, Letná and Petřín, the old roofs of the centre and the estates at the edges
	blend(context, 0, 0, width, height, ['#dad2ae', '#c8bf9c', '#b0a888', '#958e78'], 32);
	speckle(context, 4, 4, width - 8, height - 8, fade('#4a4030', 0.14), 1400, 3);
	speckle(context, 4, 4, width - 8, height - 8, fade('#fff8e0', 0.16), 600, 5);
	paintPark(context, 144, 38, 15, 7);
	paintPark(context, 160, 50, 15, 5);
	paintPark(context, 112, 108, 10, 12);
	ellipse(context, 162, 96, 28, 20, '#cab69a');
	ellipse(context, 162, 96, 26, 18, '#c6aa8c');
	ellipse(context, 128, 90, 11, 14, '#cab69a');
	ellipse(context, 128, 90, 9, 12, '#c6aa8c');
	paintEstates(context, [[188, 150, 124, 44, 26], [4, 142, 60, 30, 12], [276, 70, 40, 70, 12], [56, 10, 70, 30, 12], [270, 4, 46, 26, 6]], 7);

	//the Vltava in its embankments, the upper left one in shade and the lower right one in the light, with the lamp glinting
	//on the water, its islands and bridges
	track(context, shifted(river, -1, -1), '#8a8470', 7);
	track(context, shifted(river, 1, 1), '#dcd4b4', 7);
	track(context, river, '#4a729e', 7);
	track(context, shifted(river, 1, 1), '#5882ae', 4);
	track(context, shifted(river, 1, 1), '#6a92bc', 2);
	const random = seeded(11);
	for (let glint = 0; glint < 24; glint++) {
		const [x, y] = pointAt(river, random());
		rect(context, Math.round(x) - 1, Math.round(y), 1 + Math.floor(random() * 3), 1, '#9cbcd8');
	}

	ellipse(context, 127, 131, 2, 5, '#6a8a58');
	ellipse(context, 127, 130, 2, 5, '#8cac6a');
	ellipse(context, 132, 109, 2, 4, '#6a8a58');
	ellipse(context, 132, 108, 2, 4, '#8cac6a');
	ellipse(context, 194, 65, 7, 2, '#6a8a58');
	ellipse(context, 194, 64, 7, 2, '#8cac6a');
	for (const [x1, y1, x2, y2] of [[135, 95, 147, 99], [130, 112, 141, 116], [124, 128, 134, 131], [120, 150, 130, 152], [136, 80, 146, 82],
		[148, 55, 151, 66], [166, 57, 164, 68], [182, 61, 180, 72], [206, 57, 207, 68], [236, 51, 244, 60], [176, 17, 180, 28]]) {
		track(context, [[x1 + 1, y1 + 1], [x2 + 1, y2 + 1]], '#38587c', 2);
		track(context, [[x1, y1], [x2, y2]], '#e0d8c0', 2);
	}

	//the castle with the cathedral on its hill, the tower on Petřín, the roofs and the twin spires of the Old Town,
	//and Vyšehrad on its rock, lit from the upper left
	ellipse(context, 129, 80, 11, 4, fade('#2a2014', 0.3));
	ellipse(context, 128, 78, 11, 4, '#a8a078');
	ellipse(context, 127, 77, 8, 2, '#bcb48c');
	upright(context, 119, 75, 18, 3, '#e0d0a8');
	rect(context, 119, 74, 18, 1, '#a05a3a');
	upright(context, 125, 67, 2, 7, '#5a5a60');
	upright(context, 128, 65, 2, 9, '#5a5a60');
	upright(context, 131, 70, 1, 4, '#5a5a60');
	rect(context, 125, 67, 1, 7, '#7a7a80');
	rect(context, 128, 65, 1, 9, '#7a7a80');
	upright(context, 112, 99, 1, 8, '#4a4a4a');
	upright(context, 111, 105, 3, 1, '#4a4a4a');
	paintRoofs(context, 147, 82, 34, 28, 34, 8);
	upright(context, 157, 84, 1, 6, '#4a4a50');
	upright(context, 160, 84, 1, 6, '#4a4a50');
	upright(context, 156, 90, 6, 3, '#d8c8a0');
	polygon(context, [131, 166, 134, 156, 147, 154, 151, 166], fade('#2a2014', 0.3));
	paintShaded(context, [129, 164, 132, 154, 145, 152, 149, 164], ['#aaa890', '#86866e', '#646452'], 8);
	track(context, [[130, 163], [132, 155], [145, 153]], '#c8c4a4', 1);
	upright(context, 137, 146, 1, 6, '#4a4a50');
	upright(context, 140, 146, 1, 6, '#4a4a50');
	upright(context, 136, 150, 6, 3, '#d8c8a0');

	//the pool of light of the lamp
	glow(context, 110, 64, 210, 150, '#fff2cc', 0.5, 16);

	//the glass of the case with the lamp mirrored in it, and on it the underground lines, with larger stations where two lines meet,
	//and the legend, all of them casting their shadows on the city below
	paintCase(context, width, height);
	paintLines(context, lines, 'ABC', interchanges);
	paintLegend(context, 48, 174, 'PRAHA 1994', lines, 'ABC');
	paintFrame(context, width, height);
	finish(context, width, height, { light: '#fff0c8', shade: '#2a2030', tone: 0.15, vignette: 0.35, colors: 192 });
}

//a park seen from above, its trees lit on the upper left and casting their shadow on the ground to the lower right
function paintPark(context, x, y, rx, ry) {
	ellipse(context, x + 1, y + 2, rx, ry, fade('#2a2014', 0.3));
	ellipse(context, x, y, rx, ry, '#6a9048');
	ellipse(context, x - 1, y - 1, rx - 2, ry - 2, '#7ca254');
	ellipse(context, x - 2, y - 2, Math.round(rx / 2), Math.round(ry / 2), '#92b468');
}

//something standing up out of the model, with its shadow to the right
function upright(context, x, y, width, height, color) {
	rect(context, x + width, y + 1, 1, height, fade('#2a2014', 0.35));
	rect(context, x, y, width, height, color);
}

//the points moved by so many pixels
function shifted(points, dx, dy) {
	return points.map(([x, y]) => [x + dx, y + dy]);
}

//what moves on the map: a boat on the river, a tram along the embankment, a train on one line after another,
//and a blinking frame round the place Marinel has come from
function paintLife(context, time, g) {
	const boat = pointAt(river, time / 90000 % 1),
		tram = pointAt(embankment, Math.abs(time / 12000 % 2 - 1)),
		train = pointAt(lines[Math.floor(time / 8000) % lines.length].stations, time % 8000 / 8000),
		from = g.flag('pragueFrom'),
		here = map.objects.find(place => from === 'brnoMap' ? place.id === 'station' : from && place.exit?.room === from);

	rect(context, Math.round(boat[0]) - 2, Math.round(boat[1]) - 1, 4, 2, '#f0f0f0');
	rect(context, Math.round(boat[0]) - 1, Math.round(boat[1]) - 2, 2, 1, '#c02020');
	rect(context, Math.round(tram[0]) - 1, Math.round(tram[1]) - 1, 3, 3, '#c02020');
	rect(context, Math.round(tram[0]), Math.round(tram[1]), 1, 1, '#f0e8d0');
	rect(context, Math.round(train[0]) - 1, Math.round(train[1]) - 1, 3, 3, '#ffffff');
	paintHere(context, time, here);
}
