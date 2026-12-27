import { ellipse, fade, finish, glow, polygon, rect } from '../../engine/paint.js';
import {
	destination, paintCase, paintCity, paintFrame, paintGabled, paintHere, paintLabels, paintLegend, paintLines, paintShop, paintSolid,
	paintStation, paintTree, paintWindows, plotOf, pointAt, ringRoad
} from '../maps.js';

const inAct1 = g => !g.flag('act2'),
	knowsRuska = g => g.flag('tired') || g.state.dialogs.napoleon?.chosen.includes('others'); //Napoleon has named Ted Johnson

//the tram lines: 1 from the estate in the south-west past the exhibition grounds through the centre and along Cejl, 4 from the station
//up to Slovanské náměstí, 9 from the villas in the north-west across the centre to the south-east
const hub = [[146, 104], [182, 104]],
	lines = [
		{
			color: '#c02020',
			stations: [[54, 160], [58, 146], [52, 124], [82, 118], [114, 110], ...hub, [200, 92], [226, 84], [244, 80], [272, 78], [306, 82]]
		},
		{
			color: '#3060c0',
			stations: [[178, 168], [184, 138], hub[1], [180, 74], [186, 48], [170, 28]]
		},
		{
			color: '#2a9a3a',
			stations: [[74, 38], [80, 54], [112, 60], [116, 88], [130, 98], ...hub, [196, 118], [198, 144], [208, 174]]
		}
	];

//the Svratka in the south-west and the Svitava in the east, and the railway through the station
const svratka = [[0, 136], [26, 141], [60, 143], [86, 156], [104, 176], [112, 200]],
	svitava = [[298, 0], [292, 30], [294, 60], [288, 92], [290, 124], [280, 150], [270, 176], [264, 200]],
	railway = [[0, 182], [60, 188], [110, 174], [146, 162], [180, 158], [236, 150], [270, 138], [320, 128]];

//the lamp over the case shines from the upper left; the shadows on the map are of this ink
const ink = '#2a2418';

//the map of Brno, by docs/ACT1.md and docs/SCREENS.md: the station, the Street, Invex, the school and Video-Boss are open from the start,
//Napoleon's house once the letter is read, and the other places once the story names them.
//Act 2 keeps only the station, Invex, the school and Video-Boss.
const map = {
	name: 'rooms.brnoMap',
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
			baseline: 1000,
			draw: paintLife
		},
		place({
			id: 'station',
			name: 'brnoMap.station',
			label: 'brnoMap.stationLabel',
			x: 160,
			y: 150,
			picture: paintStation,
			look: 'brnoMap.brnoMainStationTrains', //Brno main station. Trains to Prague leave all the time.
			exit: { room: 'trainMap' }
		}),
		place({
			id: 'napoleon',
			name: 'brnoMap.napoleon',
			label: 'brnoMap.napoleonLabel',
			x: 94,
			y: 66,
			visible: g => inAct1(g) && g.flag('readLetter'),
			look: 'brnoMap.addressFromBackOfNapoleons', //The address from the back of Napoleon's letter.
			exit: { room: 'napoleonHouse', entry: 'street' }
		}),
		place({
			id: 'street',
			name: 'brnoMap.street',
			label: 'brnoMap.street',
			x: 164,
			y: 86,
			picture: paintStreet,
			visible: inAct1,
			look: 'brnoMap.shoppingStreetWithPhoneBooth', //The shopping street, with a phone booth, a directory, a shop, a pawnshop and a newsstand.
			exit: { room: 'street', entry: 'map' }
		}),
		place({
			id: 'invex',
			name: 'brnoMap.invex',
			label: 'brnoMap.invex',
			x: 30,
			y: 104,
			picture: paintPavilion,
			look: 'brnoMap.invexComputerFairAtBrno', //Invex, the computer fair at the Brno exhibition centre.
			exit: { room: 'invexMap' }
		}),
		place({
			id: 'school',
			name: 'brnoMap.school',
			label: 'brnoMap.schoolLabel',
			x: 142,
			y: 10,
			picture: paintSchool,
			look: 'brnoMap.slovanskeNamestiWithGrammarSchool', //Slovanské náměstí, with the grammar school and a park.
			exit: { room: 'square', entry: 'map' }
		}),
		place({
			id: 'videoBoss',
			name: 'brnoMap.videoBoss',
			label: 'brnoMap.videoBoss',
			x: 218,
			y: 100,
			picture: context => paintShop(context, '#c03030'),
			look: 'brnoMap.videoBossVideoRental', //The Video-Boss video rental, in the centre of Brno.
			exit: { room: 'videoBossOutside', entry: 'map' }
		}),
		place({
			id: 'ruska',
			name: 'brnoMap.ruska',
			label: 'brnoMap.ruska',
			x: 206,
			y: 30,
			picture: paintStreet,
			visible: g => inAct1(g) && knowsRuska(g),
			look: 'brnoMap.ruskaWhereTedJohnsonWalks', //Ruská, where Ted Johnson walks around all day.
			interact: goToRuska
		}),
		place({
			id: 'silver',
			name: 'brnoMap.silver',
			label: 'brnoMap.silverLabel',
			x: 26,
			y: 152,
			picture: paintBlock,
			visible: g => inAct1(g) && g.flag('tedComing'),
			look: 'brnoMap.blockOfFlatsWhereSilver', //The block of flats where Silver lives.
			exit: { room: 'silverBlock', entry: 'map' }
		}),
		place({
			id: 'dolphine',
			name: 'brnoMap.dolphine',
			label: 'brnoMap.dolphineLabel',
			x: 222,
			y: 156,
			picture: paintShack,
			visible: g => inAct1(g) && g.flag('knowsDolphine'),
			look: 'brnoMap.dolphinesShackBigShotLives', //Dolphine's shack. The big shot lives modestly.
			exit: { room: 'dolphineHouse', entry: 'map' }
		}),
		place({
			id: 'cejl',
			name: 'brnoMap.cejl',
			label: 'brnoMap.cejl',
			x: 262,
			y: 58,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('knowsLudwig'),
			look: 'brnoMap.cejlOnWayToMartin', //Cejl, on the way to Martin Ludwig. Lovely neighbourhood, I hear.
			exit: { room: 'cejl', entry: 'map' }
		}),
		place({
			id: 'haquel',
			name: 'brnoMap.haquel',
			label: 'brnoMap.haquelLabel',
			x: 50,
			y: 30,
			picture: paintVilla,
			visible: g => inAct1(g) && g.flag('knowsHaquel'),
			look: 'brnoMap.villaOfHaquelPTickwa', //The villa of Haquel P. Tickwa, from the phone directory.
			exit: { room: 'haquelVilla', entry: 'map' }
		}),
		place({
			id: 'charvatska',
			name: 'brnoMap.charvatska',
			label: 'brnoMap.charvatska',
			x: 252,
			y: 8,
			visible: g => inAct1(g) && g.flag('knowsCharvatska'),
			look: 'brnoMap.houseOnCharvatskaThatShadow', //The house on Charvatská that Shadow named.
			exit: { room: 'charvatska', entry: 'map' }
		})
	]
};

export default map;

//Ruská shows as soon as Napoleon names it, but the dream of Elba comes first
async function goToRuska(g) {
	if (!g.flag('tired'))
		await g.say('brnoMap.iHaventFinishedWithNapoleon'); //I haven't finished with Napoleon yet.
	else if (!g.flag('dreamDone'))
		await g.say('brnoMap.iCanBarelyKeepMyEyes'); //I can barely keep my eyes open. Bed first.
	else
		await g.goTo('ruska', 'map');
}

const places = map.objects.filter(place => place.label);

//a destination, which is a house unless it has a picture of its own
function place(definition) {
	return destination({ picture: paintHouse, ...definition });
}

function paintHouse(context) {
	paintTree(context, 3, 18);
	paintGabled(context, 7, 19, 11, 7, 4, 5, '#dcd4c4', '#5a5a6a');
	rect(context, 11, 14, 3, 5, '#3a2a1a');
	rect(context, 8, 14, 2, 2, '#4a6a8a');
	rect(context, 15, 14, 2, 2, '#4a6a8a');
	rect(context, 12, 10, 2, 2, '#4a6a8a');
}

//a villa behind its garden wall, with a turret
function paintVilla(context) {
	paintTree(context, 2, 17);
	paintGabled(context, 5, 18, 13, 8, 4, 5, '#f4ecdc', '#8a3a2a');
	paintSolid(context, 16, 18, 4, 12, 2, '#f4ecdc', '#8a3a2a');
	polygon(context, [15, 6, 18, 2, 22, 5, 22, 6], '#8a3a2a');
	paintWindows(context, 7, 12, 2, 1, [2, 3], [5, 0], '#4a6a8a');
	rect(context, 10, 14, 3, 4, '#5a3a20');
	rect(context, 17, 8, 2, 3, '#4a6a8a');
	rect(context, 0, 18, 26, 1, '#c8c0b0');
	rect(context, 0, 19, 26, 1, '#9a9488');
}

//a shack of boards and tin, with a barrel and a stove pipe
function paintShack(context) {
	paintSolid(context, 4, 19, 14, 7, 3, '#8a7a60', '#5a4a3a');
	rect(context, 3, 11, 16, 2, '#6a5a48');
	for (const x of [7, 11, 15])
		rect(context, x, 13, 1, 6, '#6c5e48');

	rect(context, 9, 14, 3, 5, '#3a2a1a');
	rect(context, 15, 6, 1, 5, '#4a4a4a');
	rect(context, 21, 15, 3, 4, '#7a4a30');
	rect(context, 21, 16, 3, 1, '#4a4a4a');
}

//a block of flats of concrete panels, a balcony to each flat
function paintBlock(context) {
	paintSolid(context, 6, 19, 12, 17, 3, '#b4b4ac', '#d4d4cc');
	paintWindows(context, 7, 4, 4, 5, [2, 2], [3, 3], '#4a5a7a');
	paintWindows(context, 7, 6, 4, 5, [2, 1], [3, 3], '#8a8a84');
	rect(context, 11, 17, 2, 2, '#3a3a3a');
}

//a street of shops: three fronts of different heights with their awnings
function paintStreet(context) {
	paintSolid(context, 1, 19, 8, 10, 3, '#c8b890', '#8c5a44');
	paintSolid(context, 9, 19, 7, 13, 3, '#d8a888', '#7a6658');
	paintSolid(context, 16, 19, 7, 9, 3, '#c8c8a8', '#9a7050');
	for (const [x, wide, color] of [[1, 8, '#c03030'], [9, 7, '#3a7a4a'], [16, 7, '#3050a0']]) {
		rect(context, x, 14, wide, 2, color);
		rect(context, x + 1, 16, wide - 2, 3, '#3a3a4a');
	}

	paintWindows(context, 2, 11, 2, 1, [2, 2], [4, 0], '#4a5a7a');
	paintWindows(context, 10, 8, 2, 2, [2, 2], [3, 3], '#4a5a7a');
	paintWindows(context, 17, 11, 2, 1, [2, 2], [3, 0], '#4a5a7a');
}

//the round pavilion of the exhibition grounds under its dome, with flags
function paintPavilion(context) {
	ellipse(context, 15, 17, 12, 3, fade(ink, 0.35));
	ellipse(context, 13, 11, 12, 6, '#9aa8b8');
	ellipse(context, 12, 10, 10, 5, '#b8c4d0');
	ellipse(context, 10, 8, 5, 2, '#d8e0e8');
	rect(context, 1, 11, 24, 6, '#e0e0e4');
	ellipse(context, 13, 17, 12, 2, '#e0e0e4');
	rect(context, 1, 11, 24, 1, '#f4f4f4');
	for (let x = 3; x < 24; x += 3)
		rect(context, x, 13, 1, 4, '#8a98b0');

	rect(context, 11, 14, 4, 5, '#3a3a5a');
	rect(context, 13, 1, 1, 5, '#4a4a4a');
	rect(context, 14, 1, 4, 2, '#c02020');
}

//the grammar school: a long front with a gable in the middle
function paintSchool(context) {
	paintSolid(context, 1, 19, 21, 10, 3, '#dcc8a0', '#8a4a3a');
	paintGabled(context, 8, 19, 7, 11, 3, 3, '#e4d0a8', '#8a4a3a');
	paintWindows(context, 2, 11, 2, 2, [2, 2], [3, 4], '#4a5a7a');
	paintWindows(context, 16, 11, 2, 2, [2, 2], [3, 4], '#4a5a7a');
	rect(context, 10, 15, 3, 4, '#5a3a20');
	rect(context, 10, 10, 3, 3, '#4a5a7a');
}

function paintBackground(context, width, height) {
	//Brno on a picture map lit by the lamp at the upper left: the old town inside its ring with the castle hill of Špilberk and the
	//cathedral on Petrov, the tenements round it, the villas on the slope in the north-west, the factories along the Svitava and
	//the estates at the edges
	paintCity(context, width, height, {
		seed: 5,
		centre: [166, 112],
		old: [40, 27],
		town: [84, 56],
		edge: [142, 92],
		waters: [{ points: svratka, size: 6 }, { points: svitava, size: 4 }],
		bridges: [[56, 138, 60, 150], [92, 158, 82, 164], [286, 76, 298, 80], [284, 110, 296, 112], [270, 138, 286, 142]],
		rails: [railway, [[150, 162], [128, 200]], [[176, 158], [186, 200]]],
		greens: [[150, 62, 15, 7], [118, 120, 15, 9], [14, 12, 16, 8], [308, 150, 9, 16], [96, 30, 9, 5], [236, 190, 14, 5]],
		estates: [[2, 144, 56, 50], [84, 4, 44, 24], [296, 92, 22, 60], [172, 180, 60, 16], [294, 4, 24, 40]],
		works: [[250, 96, 36, 60], [196, 140, 56, 40], [86, 164, 50, 14]],
		avenues: [...lines.map(line => line.stations), ringRoad(166, 112, 42, 29), [[160, 46], [150, 30]], [[244, 80], [252, 34]],
			[[114, 110], [70, 96], [0, 84]], [[198, 144], [232, 176]]],
		plots: [...places.map(plotOf), [108, 110, 22, 10], [140, 118, 14, 16], [250, 174, 70, 26]]
	});

	//the main square and the market of the old town
	polygon(context, [169, 119, 181, 121, 174, 131, 166, 128], '#e6dec6');
	rect(context, 173, 123, 1, 3, '#6a6a70');
	rect(context, 172, 122, 3, 1, '#b8b8c0');

	//the castle on Špilberk with its tower, and the cathedral with its two spires on Petrov, lit from the left
	paintSolid(context, 109, 119, 16, 5, 3, '#e4d4ac', '#a05a3a');
	paintSolid(context, 115, 114, 4, 6, 2, '#e4d4ac', '#a05a3a');
	paintWindows(context, 111, 116, 5, 1, [1, 2], [3, 0], '#6a5a48');
	paintSolid(context, 142, 133, 9, 6, 3, '#f0e4c0', '#6a5a50');
	for (const x of [142, 148]) {
		rect(context, x + 3, 119, 2, 10, fade(ink, 0.4));
		rect(context, x, 118, 3, 9, '#f0e4c0');
		rect(context, x + 2, 118, 1, 9, '#b8a880');
		polygon(context, [x, 118, x + 1, 110, x + 2, 110, x + 3, 118], '#3a4a48');
	}

	//the pavilions of the exhibition grounds by the river
	for (const [x, y, wide] of [[6, 132, 12], [46, 114, 10]])
		paintSolid(context, x, y, wide, 3, 2, '#d8d8e0', '#aab4c4');

	//the pool of light of the lamp, and the corner it does not reach
	glow(context, 60, 30, 240, 160, '#fff0c0', 0.4, 16);
	glow(context, 320, 200, 200, 130, '#4a4030', 0.35, 16);

	//the glass with the lamp mirrored in it, the lines drawn on it, the legend card with a tram, and the frame
	paintCase(context, width, height);
	paintLines(context, lines, '149', [hub[0], hub[1]]);
	paintLegend(context, 250, 174, 'BRNO 1994', lines, '149');
	rect(context, 310, 176, 1, 2, '#3a2a1c');
	rect(context, 306, 178, 8, 4, '#c02020');
	rect(context, 307, 179, 2, 1, '#f0e8d0');
	rect(context, 311, 179, 2, 1, '#f0e8d0');
	paintFrame(context, width, height);
	finish(context, width, height, { light: '#f8e4b8', shade: '#2a2638', tone: 0.15, vignette: 0.4, colors: 192 });
}

//what moves on the map: a tram on one line after another, a train leaving the station, the labels of the places, and an arrow
//at the place Marinel has come from
function paintLife(context, time, g) {
	const tram = pointAt(lines[Math.floor(time / 9000) % lines.length].stations, Math.abs(time % 9000 / 4500 - 1)),
		train = pointAt(railway, 0.5 - time % 14000 / 14000 * 0.5),
		from = g.flag('brnoFrom');

	rect(context, Math.round(tram[0]) - 1, Math.round(tram[1]), 5, 3, fade(ink, 0.3));
	rect(context, Math.round(train[0]) - 2, Math.round(train[1]), 7, 3, fade(ink, 0.3));
	rect(context, Math.round(tram[0]) - 2, Math.round(tram[1]) - 1, 5, 3, '#f0e8d0');
	rect(context, Math.round(tram[0]) - 2, Math.round(tram[1]), 5, 1, '#c02020');
	rect(context, Math.round(train[0]) - 3, Math.round(train[1]) - 1, 7, 3, '#2a2a34');
	rect(context, Math.round(train[0]) - 3, Math.round(train[1]) - 1, 2, 3, '#c02020');
	paintLabels(context, g, places);
	paintHere(context, time, map.objects.find(place => from && place.exit?.room === from));
}
