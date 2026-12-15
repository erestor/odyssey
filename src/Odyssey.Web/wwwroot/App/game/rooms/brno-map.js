import { dither, ellipse, polygon, rect } from '../../engine/paint.js';
import { paintCase, paintEstates, paintFrame, paintHere, paintLegend, paintLines, paintRoofs, pointAt, track } from '../maps.js';

const inAct1 = g => !g.flag('act2');

//the tram lines: 1 from the exhibition grounds through the centre and along Cejl, 4 from the station up to Slovanské náměstí,
//9 from the villas in the north-west across the centre to the east
const lines = [
	{
		color: '#c02020',
		stations: [[42, 160], [70, 142], [100, 130], [134, 122], [160, 126], [186, 114], [210, 98], [240, 90], [272, 84], [300, 80]]
	},
	{
		color: '#3060c0',
		stations: [[162, 156], [164, 140], [160, 126], [168, 100], [166, 82], [162, 64], [160, 46]]
	},
	{
		color: '#2a9a3a',
		stations: [[70, 76], [102, 84], [138, 88], [168, 100], [200, 104], [234, 112], [266, 120]]
	}
];

//the Svratka in the south-west and the Svitava in the east, and the railway from the station
const svratka = [[0, 112], [30, 122], [60, 132], [84, 150], [100, 170], [110, 186], [118, 200]],
	svitava = [[268, 0], [262, 30], [264, 60], [258, 92], [260, 124], [250, 148], [244, 172], [240, 200]],
	railway = [[0, 186], [60, 196], [120, 184], [162, 176], [210, 166], [262, 150], [320, 140]];

//the map of Brno, by docs/ACT1.md and docs/SCREENS.md: the station, the Street, Invex, the school and Video-Boss are open from the start,
//Napoleon's house once the letter is read, and the other places once the story names them.
//Act 2 keeps only the station, Invex, the school and Video-Boss.
const map = {
	name: 'Brno',
	music: 'brno',
	map: true,
	background: paintBackground,
	onEnter: (g, { from }) => {
		if (from)
			g.setFlag('brnoFrom', from);
	},
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1000,
			draw: paintLife
		},
		{
			id: 'station',
			name: 'Train to Prague',
			x: 150,
			y: 160,
			width: 24,
			height: 14,
			picture: paintStation,
			look: g => g.say('Brno main station. Trains to Prague leave all the time.'),
			interact: async g => {
				g.sound('train');
				await g.cutscene(() => g.narrate('By train to Prague...'));
				await g.goTo('pragueMap');
			}
		},
		place({
			id: 'napoleon',
			name: 'Napoleon\'s house',
			x: 96,
			y: 92,
			visible: g => inAct1(g) && g.flag('readLetter'),
			look: 'The address from the back of Napoleon\'s letter.',
			exit: { room: 'napoleonHouse', entry: 'street' }
		}),
		place({
			id: 'street',
			name: 'Street',
			x: 160,
			y: 112,
			picture: paintStreet,
			visible: inAct1,
			look: 'The shopping street, with a phone booth, a directory, a shop, a pawnshop and a newsstand.',
			exit: { room: 'street', entry: 'map' }
		}),
		place({
			id: 'invex',
			name: 'Invex',
			x: 30,
			y: 140,
			picture: paintPavilion,
			look: 'Invex, the computer fair at the Brno exhibition centre.',
			exit: { room: 'invexMap' }
		}),
		place({
			id: 'school',
			name: 'Slovanské náměstí',
			x: 150,
			y: 24,
			picture: paintSchool,
			look: 'Slovanské náměstí, with the grammar school and a park.',
			exit: { room: 'square', entry: 'map' }
		}),
		place({
			id: 'videoBoss',
			name: 'Video-Boss',
			x: 200,
			y: 108,
			picture: paintShop,
			look: 'The Video-Boss video rental, in the centre of Brno.',
			exit: { room: 'videoBossOutside', entry: 'map' }
		}),
		place({
			id: 'ruska',
			name: 'Ruská',
			x: 270,
			y: 100,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('dreamDone'),
			look: 'Ruská, where Ted Johnson walks around all day.',
			exit: { room: 'ruska', entry: 'map' }
		}),
		place({
			id: 'silver',
			name: 'Silver\'s block of flats',
			x: 50,
			y: 170,
			picture: paintBlock,
			visible: g => inAct1(g) && g.flag('tedComing'),
			look: 'The block of flats where Silver lives.',
			exit: { room: 'silverBlock', entry: 'map' }
		}),
		place({
			id: 'dolphine',
			name: 'Dolphine\'s house',
			x: 210,
			y: 176,
			picture: paintShack,
			visible: g => inAct1(g) && g.flag('knowsDolphine'),
			look: 'Dolphine\'s shack. The big shot lives modestly.',
			exit: { room: 'dolphineHouse', entry: 'map' }
		}),
		place({
			id: 'cejl',
			name: 'Cejl',
			x: 230,
			y: 70,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('knowsLudwig'),
			look: 'Cejl, on the way to Martin Ludwig. Lovely neighbourhood, I hear.',
			exit: { room: 'cejl', entry: 'map' }
		}),
		place({
			id: 'haquel',
			name: 'Haquel\'s villa',
			x: 60,
			y: 56,
			picture: paintVilla,
			visible: g => inAct1(g) && g.flag('knowsHaquel'),
			look: 'The villa of Haquel P. Tickwa, from the phone directory.',
			exit: { room: 'haquelVilla', entry: 'map' }
		}),
		place({
			id: 'charvatska',
			name: 'Charvatská',
			x: 200,
			y: 20,
			visible: g => inAct1(g) && g.flag('knowsCharvatska'),
			look: 'The house on Charvatská that Shadow named.',
			exit: { room: 'charvatska', entry: 'map' }
		})
	]
};

export default map;

//a destination with a picture, a look line and the screen it leads to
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
		exit
	};
}

function paintHouse(context) {
	polygon(context, [0, 7, 10, 0, 20, 7], '#5a5a6a');
	rect(context, 3, 7, 14, 9, '#d8d0c0');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
}

function paintVilla(context) {
	polygon(context, [0, 6, 10, 0, 20, 6], '#8a3a2a');
	rect(context, 2, 6, 16, 10, '#f0e8d8');
	rect(context, 5, 9, 3, 3, '#4a6a8a');
	rect(context, 12, 9, 3, 3, '#4a6a8a');
}

function paintShack(context) {
	rect(context, 2, 6, 16, 10, '#8a7a60');
	rect(context, 0, 4, 20, 3, '#5a4a3a');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
}

function paintBlock(context) {
	rect(context, 2, 0, 16, 16, '#a8a8a0');
	for (let y = 2; y < 14; y += 4) {
		rect(context, 4, y, 4, 2, '#4a5a7a');
		rect(context, 12, y, 4, 2, '#4a5a7a');
	}
}

function paintStreet(context) {
	rect(context, 0, 6, 20, 4, '#6a6a6a');
	rect(context, 2, 0, 6, 6, '#c8b890');
	rect(context, 12, 0, 6, 6, '#d0a080');
	rect(context, 4, 10, 6, 6, '#b8a080');
	rect(context, 12, 10, 6, 6, '#c8c0a0');
}

function paintShop(context) {
	rect(context, 2, 4, 16, 12, '#d8c8a8');
	rect(context, 3, 5, 14, 3, '#c03030');
	rect(context, 7, 10, 6, 6, '#3a3a4a');
}

function paintPavilion(context) {
	rect(context, 0, 6, 20, 10, '#d8d8e0');
	polygon(context, [0, 6, 10, 0, 20, 6], '#5a7ab0');
	rect(context, 8, 10, 4, 6, '#3a3a5a');
}

function paintSchool(context) {
	rect(context, 0, 4, 20, 12, '#d8c8a0');
	rect(context, 0, 2, 20, 3, '#8a4a3a');
	for (let x = 2; x < 18; x += 4)
		rect(context, x, 7, 2, 3, '#4a5a7a');

	rect(context, 8, 12, 4, 4, '#5a3a20');
}

function paintStation(context) {
	rect(context, 0, 2, 24, 12, '#d8c8a8');
	rect(context, 0, 0, 24, 3, '#6a4030');
	rect(context, 4, 6, 4, 8, '#3a3a5a');
	rect(context, 16, 6, 4, 8, '#3a3a5a');
}

function paintBackground(context, width, height) {
	//the city from above: Lužánky park, the wooded hill of Špilberk, the villas on the slope and the estates at the edges
	dither(context, 0, 0, width, height, '#c0c4a0', '#b0b890', 0.4);
	ellipse(context, 186, 58, 16, 8, '#8aa868', '#a0b078', 0.4);
	ellipse(context, 122, 100, 16, 11, '#7a9a5a', '#8aa868', 0.4);
	paintEstates(context, [[200, 150, 112, 44, 16], [4, 164, 40, 30, 8], [276, 6, 40, 60, 10], [6, 6, 110, 30, 14], [280, 100, 34, 40, 6]], 5);
	paintRoofs(context, 36, 44, 70, 34, 16, 6);

	//the Svratka and the Svitava with their bridges, and the railway through the station
	track(context, svratka, '#5a80a8', 6);
	track(context, svratka, '#7098c0', 2);
	track(context, svitava, '#5a80a8', 4);
	track(context, svitava, '#7098c0', 2);
	for (const [x1, y1, x2, y2] of [[26, 116, 22, 128], [66, 130, 60, 142], [96, 160, 86, 166], [256, 84, 268, 86], [254, 116, 266, 118],
		[246, 152, 256, 156]])
		track(context, [[x1, y1], [x2, y2]], '#e0d8c0', 2);

	track(context, railway, '#6a6a6a', 1);
	for (let sleeper = 0.02; sleeper < 1; sleeper += 0.03) {
		const [x, y] = pointAt(railway, sleeper);
		rect(context, Math.round(x), Math.round(y) - 1, 1, 3, '#6a6a6a');
	}

	track(context, [[150, 178], [130, 200]], '#6a6a6a', 1);
	track(context, [[170, 176], [176, 200]], '#6a6a6a', 1);

	//the exhibition grounds by the river with their pavilions
	rect(context, 12, 134, 12, 6, '#d8d8e0');
	ellipse(context, 60, 150, 6, 4, '#d8d8e0');
	ellipse(context, 60, 150, 3, 2, '#5a7ab0');
	rect(context, 16, 150, 10, 5, '#c8c8d0');
	rect(context, 52, 160, 8, 4, '#d8d8e0');

	//the old town inside its ring of streets: the roofs, the main square and the market
	ellipse(context, 168, 112, 37, 27, '#8a7a5a');
	ellipse(context, 168, 112, 35, 25, '#c8a890', '#c0c4a0', 0.4);
	paintRoofs(context, 142, 94, 50, 36, 46, 9);
	polygon(context, [168, 94, 178, 97, 171, 108], '#e8e0c8');
	rect(context, 150, 112, 7, 6, '#e8e0c8');

	//the castle on Špilberk, and the cathedral with its two spires on Petrov
	rect(context, 114, 94, 16, 6, '#e0d0a8');
	rect(context, 114, 93, 16, 1, '#a05a3a');
	rect(context, 118, 96, 8, 2, '#a8a078');
	rect(context, 120, 89, 2, 4, '#e0d0a8');
	ellipse(context, 148, 130, 6, 4, '#a8a078');
	rect(context, 144, 126, 8, 5, '#d8c8a0');
	rect(context, 145, 117, 2, 9, '#4a4a50');
	rect(context, 149, 117, 2, 9, '#4a4a50');

	//the glass of the case, and on it the tram lines, the legend with a tram and the frame
	paintCase(context, width, height);
	paintLines(context, lines, '149');
	paintLegend(context, 250, 174, 'BRNO 1994', lines, '149');
	rect(context, 310, 176, 1, 2, '#3a2a1c');
	rect(context, 306, 178, 8, 4, '#c02020');
	rect(context, 307, 179, 2, 1, '#f0e8d0');
	rect(context, 311, 179, 2, 1, '#f0e8d0');
	paintFrame(context, width, height);
}

//what moves on the map: a tram on one line after another, a train leaving the station, and a blinking frame round the place
//Marinel has come from
function paintLife(context, time, g) {
	const tram = pointAt(lines[Math.floor(time / 9000) % lines.length].stations, Math.abs(time % 9000 / 4500 - 1)),
		train = pointAt(railway, 0.5 - time % 14000 / 14000 * 0.5),
		from = g.flag('brnoFrom');

	rect(context, Math.round(tram[0]) - 2, Math.round(tram[1]) - 1, 5, 3, '#f0e8d0');
	rect(context, Math.round(tram[0]) - 2, Math.round(tram[1]), 5, 1, '#c02020');
	rect(context, Math.round(train[0]) - 3, Math.round(train[1]) - 1, 7, 3, '#2a2a34');
	rect(context, Math.round(train[0]) - 3, Math.round(train[1]) - 1, 2, 3, '#c02020');
	paintHere(context, time, map.objects.find(place => from === 'pragueMap' ? place.id === 'station' : from && place.exit?.room === from));
}
