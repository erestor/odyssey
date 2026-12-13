import { readLetter } from '../items.js';
import { dither, ellipse, polygon, rect } from '../../engine/paint.js';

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

//the map of Prague: places appear as they become known, by the underground lines in docs/ACT2.md.
//the public places are there from the start of Act 2, the homes of the Score people once somebody names them.
export default {
	name: 'Prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'house',
			name: 'Safe house',
			x: 240,
			y: 116,
			width: 20,
			height: 16,
			picture: paintHouse,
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
			picture: paintShop,
			visible: inAct2,
			look: 'The Vision game shop, at Národní třída on the yellow line.'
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

async function takeTrain(g) {
	await g.cutscene(async () => {
		await g.narrate('By train to Brno...');
		if (!g.flag('readLetter')) {
			await g.say('Plenty of time to read that letter at last.');
			await readLetter(g);
		}
	});
	await g.goTo('brnoMap');
}

//a destination with a picture, a look line and the screen it leads to; places whose screens are not built yet say so
function place({ id, name, x, y, picture = paintHouse, visible, look, exit }) {
	return {
		id,
		name,
		x,
		y,
		width: 20,
		height: 16,
		picture,
		visible,
		look: g => g.say(look),
		...exit ? { exit } : { interact: g => g.say('This part of Prague is not in the game yet.') }
	};
}

function paintHouse(context) {
	polygon(context, [0, 7, 10, 0, 20, 7], '#a03020');
	rect(context, 3, 7, 14, 9, '#e8d8b0');
	rect(context, 8, 10, 4, 6, '#5a3a20');
}

function paintBlock(context) {
	rect(context, 2, 0, 16, 16, '#9a9a8a');
	for (let y = 2; y < 15; y += 3)
		rect(context, 4, y, 12, 1, '#5a5a6a');
}

function paintTower(context) {
	rect(context, 5, 0, 12, 16, '#7a8a9a');
	for (let y = 2; y < 14; y += 3)
		rect(context, 7, y, 8, 2, '#b0d0e8');

	rect(context, 9, 13, 4, 3, '#2a3a4a');
}

function paintTenement(context) {
	rect(context, 2, 2, 16, 14, '#e0c8a0');
	rect(context, 2, 0, 16, 3, '#a08060');
	for (const x of [5, 12])
		rect(context, x, 5, 3, 4, '#3a3a4a');

	rect(context, 8, 11, 4, 5, '#2a2018');
}

function paintCave(context) {
	polygon(context, [0, 16, 4, 4, 12, 0, 18, 6, 20, 16], '#7a7a6a');
	polygon(context, [6, 16, 8, 9, 12, 8, 14, 16], '#1a1a1a');
}

function paintAirport(context) {
	rect(context, 0, 6, 24, 8, '#c8c8d0');
	rect(context, 2, 0, 4, 6, '#8a8a90');
	rect(context, 10, 2, 12, 2, '#f0f0f0');
	rect(context, 15, 0, 2, 6, '#f0f0f0');
}

function paintStation(context) {
	rect(context, 0, 2, 24, 12, '#d8c8a8');
	rect(context, 0, 0, 24, 3, '#6a4030');
	rect(context, 4, 6, 4, 8, '#3a3a5a');
	rect(context, 16, 6, 4, 8, '#3a3a5a');
}

function paintKiosk(context) {
	rect(context, 2, 4, 16, 12, '#e8d0a0');
	rect(context, 2, 2, 16, 3, '#c03020');
	rect(context, 5, 7, 10, 4, '#3a2a1a');
	rect(context, 0, 9, 3, 7, '#e8c020');
}

function paintGlass(context) {
	rect(context, 0, 6, 9, 10, '#8ab0d0');
	rect(context, 11, 6, 9, 10, '#9ac0d8');
	rect(context, 0, 6, 9, 1, '#e0f0ff');
	rect(context, 11, 6, 9, 1, '#e0f0ff');
	rect(context, 3, 11, 3, 5, '#3a4a5a');
	rect(context, 14, 11, 3, 5, '#3a4a5a');
}

function paintShop(context) {
	rect(context, 2, 4, 16, 12, '#d8c8a8');
	rect(context, 3, 5, 14, 3, '#3060c0');
	rect(context, 7, 10, 6, 6, '#3a3a4a');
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
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#c8b890', '#b8a880', 0.4);

	//the Vltava, and the underground lines with their stations
	track(context, [[126, 200], [132, 160], [128, 130], [124, 100], [122, 80], [132, 60], [160, 52], [200, 54], [240, 44], [280, 30], [320, 24]],
		'#6a8ab0', 6);
	for (const line of lines)
		track(context, line.stations, line.color, 2);

	for (const line of lines) {
		for (const [x, y] of line.stations) {
			rect(context, x - 2, y - 2, 4, 4, '#2a2a2a');
			rect(context, x - 1, y - 1, 2, 2, '#f0f0f0');
		}
	}
	rect(context, 0, 0, width, 2, '#5a4030');
	rect(context, 0, height - 2, width, 2, '#5a4030');
}

//a thick line through the points, stamped in squares
function track(context, points, color, size) {
	for (let i = 1; i < points.length; i++) {
		const [x1, y1] = points[i - 1],
			[x2, y2] = points[i],
			steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));

		for (let step = 0; step <= steps; step++) {
			const x = x1 + (x2 - x1) * step / steps,
				y = y1 + (y2 - y1) * step / steps;

			rect(context, Math.round(x - size / 2), Math.round(y - size / 2), size, size, color);
		}
	}
}
