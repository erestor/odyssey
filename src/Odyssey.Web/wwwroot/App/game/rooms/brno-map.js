import { ellipse, fade, finish, glow, polygon, rect } from '../../engine/paint.js';
import {
	destination, lengthOf, paintCase, paintCity, paintFrame, paintGabled, paintHere, paintLabels, paintLegend, paintLines, paintShop,
	paintSolid, paintStation, paintTree, paintWindows, plotOf, pointAt, ringRoad
} from '../maps.js';
import invexMap from './invex-map.js';

const inAct1 = g => !g.flag('act2'),
	knowsRuska = g => g.flag('tired') || g.state.dialogs.napoleon?.chosen.includes('others'); //Napoleon has named Ted Johnson

//The tram lines on their routes of autumn 1994, traced from the real tracks. North is up; the centre is drawn larger than the suburbs.
//1 Řečkovice, Semilasso, Moravské náměstí, the station, Mendlovo náměstí, the exhibition grounds, Pisárky; 4 Náměstí Míru, Úvoz, Česká,
//Náměstí Svobody, the station, Křenová, Dělnický dům; 9 Lesná, Moravské náměstí, Česká, Husova, Mendlovo náměstí, Vídeňská, Starý Lískovec
const interchanges = [[173, 97], [161, 104], [194, 132], [107, 137]], //Moravské náměstí, Česká, the station and Mendlovo náměstí
	lines = [
		{
			color: '#c02020',
			stations: [[72, 23], [88, 31], [104, 39], [115, 45], [132, 56], [151, 70], [164, 81], [201, 115], [177, 137], [144, 140], [83, 140],
				[72, 136], [58, 126]],
			path: [[72, 23], [88, 31], [104, 39], [115, 45], [132, 56], [142, 62], [151, 70], [164, 81], [170, 92], [173, 97], [190, 106],
				[201, 115], [203, 119], [200, 128], [194, 132], [177, 137], [167, 140], [144, 140], [117, 141], [107, 137], [96, 141], [83, 140],
				[72, 136], [58, 126]]
		},
		{
			color: '#3060c0',
			stations: [[77, 85], [92, 100], [103, 102], [120, 103], [137, 108], [170, 114], [181, 126], [223, 131], [242, 133], [263, 128], [276, 121],
				[288, 115]],
			path: [[77, 85], [87, 97], [92, 100], [103, 102], [120, 103], [133, 109], [137, 108], [153, 106], [166, 106], [170, 114], [174, 120],
				[181, 126], [187, 132], [194, 132], [208, 132], [223, 131], [242, 133], [252, 133], [261, 135], [263, 128], [268, 127], [276, 121],
				[281, 117], [288, 115]]
		},
		{
			color: '#2a9a3a',
			stations: [[238, 39], [224, 47], [209, 52], [221, 62], [239, 77], [222, 83], [200, 90], [154, 126], [125, 132], [109, 145], [110, 154],
				[111, 163], [86, 172], [64, 175], [40, 174]],
			path: [[238, 39], [234, 43], [224, 47], [209, 52], [221, 62], [232, 71], [239, 77], [222, 83], [200, 90], [177, 97], [170, 97], [166, 103],
				[151, 103], [148, 108], [154, 126], [155, 130], [140, 132], [125, 132], [113, 132], [107, 137], [109, 145], [110, 154], [111, 163],
				[101, 169], [86, 172], [64, 175], [40, 174]]
		}
	],
	tramSpeed = 0.008; //pixels in a millisecond

//the Svratka round the west and the south, the Svitava in the east, and the railways: the main line from Prague down the valley of
//the Svitava through the station and on to the south, the one through Královo Pole, and those to the east and the west
const svratka = [[0, 26], [12, 34], [20, 36], [27, 48], [38, 51], [41, 62], [47, 72], [54, 87], [56, 112], [53, 141], [63, 155], [74, 156],
		[96, 149], [112, 147], [144, 154], [177, 156], [218, 166], [234, 175], [246, 186], [250, 200]],
	svitava = [[309, 0], [308, 16], [312, 26], [305, 38], [291, 37], [273, 42], [276, 53], [268, 65], [260, 68], [251, 83], [254, 98],
		[251, 134], [258, 158], [264, 182], [258, 192], [250, 200]],
	railway = [[320, 30], [300, 32], [286, 40], [280, 54], [273, 66], [268, 78], [267, 96], [256, 109], [242, 116], [218, 120], [206, 129],
		[194, 136], [178, 143], [168, 151], [166, 166], [166, 200]],
	railways = [
		railway,
		[[76, 0], [80, 14], [96, 20], [104, 31], [124, 36], [146, 37], [190, 42], [214, 45], [258, 43], [286, 40]],
		[[194, 136], [226, 138], [244, 143], [262, 137], [282, 142], [300, 156], [320, 178]],
		[[166, 172], [120, 183], [60, 181], [0, 186]]
	],
	stationPart = lengthOf(railway.slice(0, 12)) / lengthOf(railway); //how far along the main line the station is

//the lamp over the case shines from the upper left; the shadows on the map are of this ink
const ink = '#2a2418';

//the map of Brno, by docs/ACT1.md and docs/SCREENS.md: the station, the Street, Invex, the school and Video-Boss are open from the start,
//Napoleon's house once the letter is read, and the other places once the story names them.
//Act 2 keeps only the station, Invex, the school and Video-Boss.
//a place is done only once the story needs nothing more from it in the act; the station and the Street are needed until the end of Act 1.
const map = {
	name: 'rooms.brnoMap',
	music: 'brno',
	map: true,
	background: paintBackground,
	onEnter: (g, { from }) => {
		if (from)
			g.setFlag('brnoFrom', from === 'school' ? 'square' : from); //the grammar school is on the square, one place on the map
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
			x: 196,
			y: 136,
			picture: paintStation,
			look: 'brnoMap.brnoMainStationTrains', //Brno main station. Trains to Prague leave all the time.
			exit: { room: 'trainMap' }
		}),
		place({
			id: 'napoleon',
			name: 'brnoMap.napoleon',
			label: 'brnoMap.napoleonLabel',
			x: 288,
			y: 66,
			visible: g => inAct1(g) && g.flag('readLetter'),
			look: 'brnoMap.addressFromBackOfNapoleons', //The address from the back of Napoleon's letter.
			done: g => g.flag('tired'),
			exit: { room: 'napoleonHouse', entry: 'street' }
		}),
		place({
			id: 'street',
			name: 'brnoMap.street',
			label: 'brnoMap.street',
			x: 190,
			y: 56,
			picture: paintStreet,
			visible: inAct1,
			look: 'brnoMap.shoppingStreetWithPhoneBooth', //The shopping street, with a phone booth, a directory, a shop, a pawnshop and a newsstand.
			exit: { room: 'street', entry: 'map' }
		}),
		place({
			id: 'invex',
			name: 'brnoMap.invex',
			label: 'brnoMap.invex',
			x: 84,
			y: 103,
			picture: paintPavilion,
			look: 'brnoMap.invexComputerFairAtBrno', //Invex, the computer fair at the Brno exhibition centre.
			done: g => invexMap.objects.every(object => !object.done || object.done(g)),
			exit: { room: 'invexMap' }
		}),
		place({
			id: 'school',
			name: 'brnoMap.school',
			label: 'brnoMap.school',
			x: 76,
			y: 36,
			picture: paintSchool,
			look: 'brnoMap.slovanskeNamestiWithGrammarSchool', //Slovanské náměstí, with the grammar school and a park.
			done: g => g.flag(inAct1(g) ? 'leftNote' : 'madeBattery'), //the leaf for the Pirate, and the lesson on the battery
			exit: { room: 'square', entry: 'map' }
		}),
		place({
			id: 'videoBoss',
			name: 'brnoMap.videoBoss',
			label: 'brnoMap.videoBoss',
			x: 134,
			y: 68,
			picture: context => paintShop(context, '#c03030'),
			look: 'brnoMap.videoBossVideoRental', //The Video-Boss video rental, in the centre of Brno.
			done: g => g.flag('rentedFilm'), //closed until there is something to rent
			exit: { room: 'videoBossOutside', entry: 'map' }
		}),
		place({
			id: 'ruska',
			name: 'brnoMap.ruska',
			label: 'brnoMap.ruska',
			x: 44,
			y: 20,
			picture: paintStreet,
			visible: g => inAct1(g) && knowsRuska(g),
			look: 'brnoMap.ruskaWhereTedJohnsonWalks', //Ruská, where Ted Johnson walks around all day.
			done: g => g.flag('tedComing'),
			interact: goToRuska
		}),
		place({
			id: 'silver',
			name: 'brnoMap.silver',
			label: 'brnoMap.silverLabel',
			x: 26,
			y: 130,
			picture: paintBlock,
			visible: g => inAct1(g) && g.flag('tedComing'),
			look: 'brnoMap.blockOfFlatsWhereSilver', //The block of flats where Silver lives.
			done: g => g.flag('knowsDolphine'),
			exit: { room: 'silverBlock', entry: 'map' }
		}),
		place({
			id: 'dolphine',
			name: 'brnoMap.dolphine',
			label: 'brnoMap.dolphineLabel',
			x: 282,
			y: 138,
			picture: paintShack,
			visible: g => inAct1(g) && g.flag('knowsDolphine'),
			look: 'brnoMap.dolphinesShackBigShotLives', //Dolphine's shack. The big shot lives modestly.
			done: g => g.flag('knowsLudwig'),
			exit: { room: 'dolphineHouse', entry: 'map' }
		}),
		place({
			id: 'cejl',
			name: 'brnoMap.cejl',
			label: 'brnoMap.cejl',
			x: 222,
			y: 92,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('knowsLudwig'),
			look: 'brnoMap.cejlOnWayToMartin', //Cejl, on the way to Martin Ludwig. Lovely neighbourhood, I hear.
			done: g => g.flag('gassedGang') && g.flag('dundyFree'), //Ludwig pays for reviews as long as there are flights to Brazil
			exit: { room: 'cejl', entry: 'map' }
		}),
		place({
			id: 'haquel',
			name: 'brnoMap.haquel',
			label: 'brnoMap.haquelLabel',
			x: 27,
			y: 72,
			picture: paintVilla,
			visible: g => inAct1(g) && g.flag('knowsHaquel'),
			look: 'brnoMap.villaOfHaquelPTickwa', //The villa of Haquel P. Tickwa, from the phone directory.
			done: g => g.flag('readNote'),
			exit: { room: 'haquelVilla', entry: 'map' }
		}),
		place({
			id: 'charvatska',
			name: 'brnoMap.charvatska',
			label: 'brnoMap.charvatska',
			x: 200,
			y: 10,
			visible: g => inAct1(g) && g.flag('knowsCharvatska'),
			look: 'brnoMap.houseOnCharvatskaThatShadow', //The house on Charvatská that Shadow named.
			done: g => g.flag('visitedCharvatska'),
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
	//cathedral on Petrov, the tenements round it, the factories along the Svitava, the estates at the edges (Komín, Nový Lískovec,
	//Bohunice, Lesná and Vinohrady), and the woods and parks: Lužánky, Kraví hora, Wilsonův les and Palackého vrch
	paintCity(context, width, height, {
		seed: 5,
		centre: [180, 114],
		old: [34, 24],
		town: [84, 52],
		edge: [142, 92],
		waters: [{ points: svratka, size: 6 }, { points: svitava, size: 4 }],
		bridges: [[109, 142, 110, 153], [48, 117, 63, 115], [245, 133, 258, 133], [246, 86, 258, 90], [176, 150, 174, 162]],
		rails: railways,
		greens: [[127, 120, 14, 8], [178, 75, 9, 6], [88, 76, 9, 6], [68, 101, 7, 10], [54, 30, 10, 6], [26, 14, 18, 8], [264, 14, 18, 7],
			[304, 128, 10, 6]],
		estates: [[4, 40, 34, 30], [4, 104, 42, 52], [30, 160, 66, 34], [214, 20, 48, 28], [284, 56, 32, 54]],
		works: [[226, 100, 52, 44], [256, 66, 18, 34], [176, 164, 76, 30]],
		avenues: [...lines.map(line => line.path), ringRoad(180, 116, 31, 22), [[58, 126], [60, 90], [50, 58], [30, 42], [0, 16]],
			[[142, 62], [196, 62], [221, 62]], [[263, 128], [290, 132], [320, 142]], [[103, 102], [104, 78], [94, 58], [96, 36]]],
		plots: [...places.map(plotOf), [118, 112, 22, 10], [155, 120, 15, 16], [250, 174, 70, 26]]
	});

	//the main square and the market of the old town
	polygon(context, [181, 112, 193, 114, 186, 124, 178, 121], '#e6dec6');
	rect(context, 185, 116, 1, 3, '#6a6a70');
	rect(context, 184, 115, 3, 1, '#b8b8c0');

	//the castle on Špilberk with its tower, and the cathedral with its two spires on Petrov, lit from the left
	paintSolid(context, 119, 121, 16, 5, 3, '#e4d4ac', '#a05a3a');
	paintSolid(context, 125, 116, 4, 6, 2, '#e4d4ac', '#a05a3a');
	paintWindows(context, 121, 118, 5, 1, [1, 2], [3, 0], '#6a5a48');
	paintSolid(context, 158, 135, 9, 6, 3, '#f0e4c0', '#6a5a50');
	for (const x of [158, 164]) {
		rect(context, x + 3, 121, 2, 10, fade(ink, 0.4));
		rect(context, x, 120, 3, 9, '#f0e4c0');
		rect(context, x + 2, 120, 1, 9, '#b8a880');
		polygon(context, [x, 120, x + 1, 112, x + 2, 112, x + 3, 120], '#3a4a48');
	}

	//the pavilions of the exhibition grounds by the river
	for (const [x, y, wide] of [[66, 149, 9], [80, 147, 9]])
		paintSolid(context, x, y, wide, 3, 2, '#d8d8e0', '#aab4c4');

	//the pool of light of the lamp, and the corner it does not reach
	glow(context, 60, 30, 240, 160, '#fff0c0', 0.4, 16);
	glow(context, 320, 200, 200, 130, '#4a4030', 0.35, 16);

	//the glass with the lamp mirrored in it, the lines drawn on it, the legend card with a tram, and the frame
	paintCase(context, width, height);
	paintLines(context, lines, '149', interchanges);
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
	const tram = tramAt(time),
		train = pointAt(railway, stationPart * (1 - time % 14000 / 14000)),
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

//where the tram is: it goes there and back along one line after another, always at the same speed
function tramAt(time) {
	const lengths = lines.map(line => lengthOf(line.path));
	let left = time * tramSpeed % (2 * lengths.reduce((sum, length) => sum + length, 0));
	for (const [index, length] of lengths.entries()) {
		if (left < 2 * length)
			return pointAt(lines[index].path, 1 - Math.abs(left / length - 1));

		left -= 2 * length;
	}

	return lines[0].path[0];
}
