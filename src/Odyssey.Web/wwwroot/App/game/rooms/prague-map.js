import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintShaded } from '../view.js';
import {
	destination, paintCase, paintCity, paintFrame, paintGabled, paintHere, paintLabels, paintLegend, paintLines, paintShop, paintSolid,
	paintStation, paintTree, paintWindows, plotOf, pointAt, ringRoad
} from '../maps.js';

const inAct2 = g => g.flag('act2'),
	knowsTopEditors = g => g.flag('fukDone') && g.flag('kennedyDone');

//the three underground lines as they ran in 1994, A green, B yellow and C red, each passing the places that stand by its stations,
//and the stations where two of them meet: Můstek, Muzeum and Florenc
const interchanges = [[184, 104], [200, 112], [206, 78]],
	lines = [
		{
			color: '#2a9a3a',
			stations: [[98, 46], [100, 84], [136, 84], [152, 90], interchanges[0], interchanges[1], [224, 122], [244, 122], [272, 122]]
		},
		{
			color: '#d0b020',
			stations: [[40, 140], [52, 142], [86, 138], [90, 130], [124, 130], [142, 124], [176, 124], interchanges[0], [196, 88],
				interchanges[2], [238, 72], [274, 72], [272, 52]]
		},
		{
			color: '#c02020',
			stations: [[214, 32], [210, 56], interchanges[2], [212, 100], interchanges[1], [182, 152], [170, 170], [218, 170], [254, 170],
				[268, 176]]
		}
	];

//the Vltava from the south: through the centre, east round Letná, then north and back west round Holešovice, and out to the north
const river = [[128, 200], [130, 176], [132, 150], [134, 128], [138, 108], [144, 92], [146, 76], [152, 62], [168, 56], [190, 54], [212, 50],
	[232, 46], [246, 36], [246, 22], [232, 12], [206, 10], [180, 16], [160, 20], [146, 14], [140, 0]];

//the embankment the tram runs along, and the railway to the main station
const embankment = [[150, 92], [144, 108], [140, 128], [138, 150], [136, 176], [134, 196]],
	railway = [[246, 98], [276, 90], [320, 94]];

//the map of Prague: places appear as they become known, by the underground lines in docs/ACT2.md.
//the public places are there from the start of Act 2, the homes of the Score people once somebody names them.
//a place is done only once the story needs nothing more from it in the act; the house and the station are never done.
const map = {
	name: 'rooms.pragueMap',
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
		place({
			id: 'house',
			name: 'pragueMap.house',
			label: 'pragueMap.houseLabel',
			x: 262,
			y: 104,
			picture: paintSafeHouse,
			look: 'pragueMap.macrosporesSafeHouseByStrasnicka', //Macrospore's safe house, by the Strašnická station.
			exit: { room: 'house', entry: 'door' }
		}),
		place({
			id: 'station',
			name: 'pragueMap.station',
			label: 'pragueMap.stationLabel',
			x: 232,
			y: 86,
			picture: paintStation,
			look: 'pragueMap.mainStationTrainsToBrno', //The main station. Trains to Brno leave all the time.
			exit: { room: 'trainMap' }
		}),
		place({
			id: 'airport',
			name: 'pragueMap.airport',
			label: 'pragueMap.airport',
			x: 34,
			y: 12,
			picture: paintAirport,
			visible: g => g.flag('haquelPaid'),
			look: 'pragueMap.airportBusRideFromEdge', //The airport, a bus ride from the edge of the map.
			done: g => g.flag(inAct2(g) ? 'kennedyDone' : 'dundyFree'),
			exit: { room: 'airport', entry: 'map' }
		}),
		place({
			id: 'pizza',
			name: 'pragueMap.pizza',
			label: 'pragueMap.pizzaLabel',
			x: 200,
			y: 134,
			picture: paintKiosk,
			visible: inAct2,
			look: 'pragueMap.pizzaWindowWithMailboxNext', //A pizza window with a mailbox next to it. I. P. Pavlova, on the red line.
			done: g => g.flag('vladaFed') && g.flag('cardPosted'),
			exit: { room: 'pizzaWindow', entry: 'map' }
		}),
		place({
			id: 'orion',
			name: 'pragueMap.orion',
			label: 'pragueMap.orionLabel',
			x: 178,
			y: 70,
			picture: paintGlass,
			visible: inAct2,
			look: 'pragueMap.twoGlassBuildingsByNamesti', //Two glass buildings by Náměstí Republiky, on the yellow line. Orion Systems makes games, the exchange makes money.
			done: g => g.flag('gotStrikeBox') && (g.has('gold') || g.flag('goldLeft')),
			exit: { room: 'orionOutside', entry: 'map' }
		}),
		place({
			id: 'vision',
			name: 'pragueMap.vision',
			label: 'pragueMap.vision',
			x: 160,
			y: 106,
			picture: context => paintShop(context, '#3060c0'),
			visible: inAct2,
			look: 'pragueMap.visionGameShopAtNarodni', //The Vision game shop, at Národní třída on the yellow line.
			done: g => g.state.visited.vision, //only to look at
			exit: { room: 'visionOutside', entry: 'map' }
		}),
		place({
			id: 'court',
			name: 'pragueMap.court',
			label: 'pragueMap.courtLabel',
			x: 256,
			y: 54,
			picture: paintCourt,
			visible: inAct2,
			look: 'pragueMap.basketballCourtByInvalidovna', //A basketball court by Invalidovna, on the yellow line.
			done: g => g.flag('tookPepsi'),
			exit: { room: 'basketballCourt', entry: 'map' }
		}),
		place({
			id: 'irena',
			name: 'pragueMap.irena',
			label: 'pragueMap.irenaLabel',
			x: 302,
			y: 104,
			visible: g => inAct2(g) && g.flag('knowsIrena'),
			look: 'pragueMap.irenasFamilyHouseBySkalka', //Irena's family house, by Skalka. The end of the green line.
			done: g => g.flag('toldStory'),
			exit: { room: 'irenaHouse', entry: 'map' }
		}),
		place({
			id: 'bar',
			name: 'pragueMap.bar',
			label: 'pragueMap.barLabel',
			x: 106,
			y: 112,
			picture: paintBar,
			visible: g => g.flag('knowsPeterLee'),
			look: 'pragueMap.barWherePeterLeeDrinks', //The bar where Peter Lee drinks for the magazine. Anděl, on the yellow line.
			done: g => g.flag('billPaid'),
			exit: { room: 'barOutside', entry: 'map' }
		}),
		place({
			id: 'penguin',
			name: 'pragueMap.penguin',
			label: 'pragueMap.penguinLabel',
			x: 28,
			y: 146,
			picture: paintPenguin,
			visible: g => g.flag('knowsSimmers'),
			look: 'pragueMap.penguinsHouseAtNoveButovice', //Penguin's house, at Nové Butovice. The end of the yellow line.
			done: g => g.flag('penguinDone'),
			exit: { room: 'penguinHouse', entry: 'map' }
		}),
		place({
			id: 'bob',
			name: 'pragueMap.bob',
			label: 'pragueMap.bobLabel',
			x: 68,
			y: 124,
			picture: paintShack,
			visible: g => g.flag('knowsSimmers'),
			look: 'pragueMap.bobsShackByRadlicka', //Bob's shack, by Radlická on the yellow line.
			done: g => g.flag('bobDone'),
			exit: { room: 'bobShack', entry: 'map' }
		}),
		place({
			id: 'fuk',
			name: 'pragueMap.fuk',
			label: 'pragueMap.fukLabel',
			x: 290,
			y: 34,
			picture: paintBunker,
			visible: g => g.flag('knowsFuk'),
			look: 'pragueMap.fuksBunkerByCeskomoravskaOther', //Fuk's bunker, by Českomoravská. The other end of the yellow line.
			done: g => g.flag('fukRebuilt'), //after his four points he is still needed for the receiver
			exit: { room: 'fukBunker', entry: 'map' }
		}),
		place({
			id: 'uvula',
			name: 'pragueMap.uvula',
			label: 'pragueMap.uvulaLabel',
			x: 152,
			y: 152,
			picture: paintCave,
			visible: knowsTopEditors,
			look: 'pragueMap.uvulasCaveUnderVysehrad', //Uvula's cave, under Vyšehrad on the red line. Bring gold, or don't bother.
			done: g => g.flag('uvulaDone') && g.flag('gaveDiamond'),
			exit: { room: 'uvulaCave', entry: 'map' }
		}),
		place({
			id: 'vlada',
			name: 'pragueMap.vlada',
			label: 'pragueMap.vladaLabel',
			x: 236,
			y: 152,
			visible: knowsTopEditors,
			look: 'pragueMap.cptVladasHouseByRoztyly', //Cpt. Vlada's house, by Roztyly on the red line. He never opens the door.
			done: g => g.flag('vladaDone'),
			exit: { room: 'vladaHouse', entry: 'map' }
		}),
		place({
			id: 'ice',
			name: 'pragueMap.ice',
			label: 'pragueMap.iceLabel',
			x: 296,
			y: 160,
			picture: paintBlock,
			visible: g => g.flag('uvulaDone') && g.flag('vladaDone'),
			look: 'pragueMap.icesBlockOfFlats', //Ice's block of flats in Jižní Město, by Háje at the end of the red line. The ugliest building in Prague, on purpose.
			done: g => g.flag('iceDone'),
			exit: { room: 'iceBlock', entry: 'map' }
		}),
		place({
			id: 'andrew',
			name: 'pragueMap.andrew',
			label: 'pragueMap.andrewLabel',
			x: 118,
			y: 66,
			picture: paintTenement,
			visible: g => g.flag('iceDone'),
			look: 'pragueMap.andrewsTenementInMalaStrana', //Andrew's tenement in Malá Strana, by Malostranská on the green line. Mind the pavement.
			done: g => g.flag('andrewDone'),
			exit: { room: 'andrewStreet', entry: 'map' }
		}),
		place({
			id: 'olda',
			name: 'pragueMap.olda',
			label: 'pragueMap.oldaLabel',
			x: 80,
			y: 28,
			picture: paintTower,
			visible: g => g.flag('radioDone'),
			look: 'pragueMap.veryComputerisedHighRise', //A very computerised high-rise by Dejvická, the other end of the green line. Olda is here. After six.
			exit: { room: 'oldaBuilding', entry: 'map' }
		})
	]
};

export default map;

const places = map.objects.filter(place => place.label);

//a destination, which is a house unless it has a picture of its own
function place(definition) {
	return destination({ picture: paintHouse, ...definition });
}

function paintHouse(context) {
	paintTree(context, 22, 18);
	paintGabled(context, 6, 19, 11, 7, 4, 5, '#ecdcb4', '#a03020');
	rect(context, 10, 14, 3, 5, '#5a3a20');
	rect(context, 7, 14, 2, 2, '#4a6a8a');
	rect(context, 14, 14, 2, 2, '#4a6a8a');
	rect(context, 11, 10, 2, 2, '#4a6a8a');
}

//the safe house flies a red flag, so that it is found at a glance
function paintSafeHouse(context) {
	paintGabled(context, 6, 19, 12, 7, 4, 5, '#ecdcb4', '#a03020');
	rect(context, 11, 14, 3, 5, '#5a3a20');
	rect(context, 7, 14, 2, 2, '#4a6a8a');
	rect(context, 15, 14, 2, 2, '#4a6a8a');
	rect(context, 14, 0, 1, 8, '#3a2a1c');
	rect(context, 15, 0, 6, 3, '#e02020');
	rect(context, 15, 3, 5, 1, '#a01818');
}

//a block of flats in strips of concrete and windows
function paintBlock(context) {
	paintSolid(context, 4, 19, 15, 16, 3, '#9a9a8a', '#b8b8a8');
	for (let y = 5; y < 18; y += 3)
		rect(context, 5, y, 13, 1, '#4a4a5a');

	rect(context, 10, 17, 3, 2, '#2a2a2a');
	rect(context, 4, 3, 15, 1, '#c8c8b8');
}

//a high-rise of glass, its aerial on the roof
function paintTower(context) {
	paintSolid(context, 8, 19, 9, 17, 3, '#7a8a9a', '#5a6a7a');
	paintWindows(context, 9, 3, 2, 5, [3, 2], [4, 3], '#b0d0e8');
	rect(context, 9, 3, 1, 14, fade('#ffffff', 0.35));
	rect(context, 11, 17, 3, 2, '#2a3a4a');
	rect(context, 14, 0, 1, 2, '#4a4a4a');
}

//an old tenement with a cornice and a passage
function paintTenement(context) {
	paintSolid(context, 5, 19, 14, 14, 4, '#e0c8a0', '#8a5a48');
	rect(context, 4, 5, 16, 1, '#f0e0c0');
	paintWindows(context, 7, 7, 3, 2, [2, 3], [4, 4], '#3a3a4a');
	rect(context, 11, 15, 3, 4, '#2a2018');
}

//a rock with the mouth of a cave, and the walls of Vyšehrad on top
function paintCave(context) {
	polygon(context, [4, 19, 22, 19, 26, 16, 24, 14], fade('#20180c', 0.35));
	paintShaded(context, [1, 19, 3, 8, 9, 4, 17, 3, 21, 8, 23, 19], ['#b0ae96', '#8a8a72', '#646452'], 6);
	polygon(context, [17, 3, 21, 8, 23, 19, 18, 19], fade('#20180c', 0.3));
	rect(context, 7, 2, 10, 2, '#d8c8a0');
	for (let x = 7; x < 17; x += 2)
		rect(context, x, 1, 1, 1, '#d8c8a0');

	polygon(context, [8, 19, 9, 12, 12, 10, 15, 12, 16, 19], '#1a1a1a');
	rect(context, 10, 15, 1, 1, '#e0c020');
	rect(context, 13, 15, 1, 1, '#e0c020');
}

//the terminal with its control tower, and a plane on the apron
function paintAirport(context) {
	paintSolid(context, 1, 19, 15, 6, 3, '#c8c8d0', '#9aa0b0');
	paintWindows(context, 2, 15, 5, 1, [2, 2], [3, 0], '#4a6a8a');
	paintSolid(context, 3, 13, 3, 8, 2, '#a8a8b0', '#6a7080');
	rect(context, 2, 3, 5, 2, '#4a6a8a');
	rect(context, 18, 12, 2, 6, fade('#20180c', 0.3));
	rect(context, 16, 10, 9, 2, '#f4f4f4');
	rect(context, 19, 6, 2, 10, '#f4f4f4');
	rect(context, 24, 8, 1, 3, '#c02020');
}

//the pizza window under its awning, with the mailbox next to it
function paintKiosk(context) {
	paintSolid(context, 6, 19, 13, 10, 3, '#e8d0a0', '#a89070');
	for (let x = 5; x < 20; x += 2)
		rect(context, x, 10, 2, 3, x % 4 === 1 ? '#c03020' : '#f4f0e0');

	rect(context, 8, 13, 8, 3, '#3a2a1a');
	rect(context, 10, 14, 3, 1, '#e8b040');
	rect(context, 7, 16, 10, 1, '#f0e8d0');
	rect(context, 1, 13, 3, 6, '#e8c020');
	rect(context, 1, 15, 3, 1, '#3a3a3a');
}

//the two glass buildings by Náměstí Republiky
function paintGlass(context) {
	paintSolid(context, 1, 19, 9, 13, 3, '#8ab0d0', '#6a90b0');
	paintSolid(context, 13, 19, 9, 15, 3, '#9ac0d8', '#7aa0c0');
	for (const [x, top] of [[1, 6], [13, 4]]) {
		for (let y = top + 3; y < 16; y += 3)
			rect(context, x, y, 9, 1, '#5a7a98');

		rect(context, x + 1, top + 1, 2, 12, fade('#ffffff', 0.4));
		rect(context, x + 3, 16, 3, 3, '#2a3a4a');
	}
}

//a bunker of concrete under turf, its steel door and a periscope
function paintBunker(context) {
	ellipse(context, 14, 18, 12, 3, fade('#20180c', 0.35));
	ellipse(context, 12, 13, 11, 7, '#6a8a4a');
	ellipse(context, 10, 11, 7, 4, '#86a85c');
	rect(context, 1, 13, 22, 6, '#7c7c6c');
	rect(context, 1, 13, 22, 1, '#a0a090');
	rect(context, 17, 14, 6, 5, '#62625a');
	rect(context, 9, 13, 5, 6, '#2a2a2a');
	rect(context, 10, 14, 3, 5, '#4a4a4a');
	rect(context, 18, 4, 1, 4, '#4a4a4a');
	rect(context, 18, 4, 3, 1, '#4a4a4a');
}

//a court of red asphalt with its lines and two baskets
function paintCourt(context) {
	polygon(context, [1, 19, 5, 8, 24, 8, 22, 19], '#c86a3a');
	polygon(context, [2, 18, 6, 9, 23, 9, 21, 18], '#d0784a');
	track(context, [[3, 18], [6, 9]], '#f4f0e0', 1);
	track(context, [[20, 18], [23, 9]], '#f4f0e0', 1);
	rect(context, 13, 9, 1, 10, '#f4f0e0');
	ellipse(context, 13, 13, 3, 2, '#f4f0e0');
	ellipse(context, 13, 13, 2, 1, '#d0784a');
	for (const x of [2, 23]) {
		rect(context, x + 1, 6, 1, 9, fade('#20180c', 0.3));
		rect(context, x, 4, 1, 10, '#8a8a8a');
		rect(context, x - 1, 3, 3, 3, '#f4f4f4');
		rect(context, x, 5, 1, 1, '#e06020');
	}
}

//a bar with a neon sign over its door
function paintBar(context) {
	paintSolid(context, 4, 19, 15, 11, 4, '#a89070', '#6a5a4a');
	rect(context, 3, 4, 17, 5, '#2a1a2a');
	rect(context, 4, 5, 15, 3, '#e040a0');
	rect(context, 6, 6, 4, 1, '#40e0e0');
	rect(context, 12, 6, 5, 1, '#e0e040');
	rect(context, 10, 13, 4, 6, '#3a2a1a');
	rect(context, 5, 12, 3, 4, '#e0a040');
	rect(context, 15, 12, 3, 4, '#e0a040');
}

//Penguin's house looks like its owner
function paintPenguin(context) {
	ellipse(context, 15, 18, 9, 2, fade('#20180c', 0.35));
	polygon(context, [5, 19, 5, 8, 12, 1, 19, 8, 19, 19], '#202028');
	polygon(context, [16, 5, 19, 8, 19, 19, 16, 19], '#14141a');
	polygon(context, [8, 19, 8, 10, 12, 6, 16, 10, 16, 19], '#f0f0f0');
	rect(context, 10, 4, 1, 1, '#f0f0f0');
	rect(context, 13, 4, 1, 1, '#f0f0f0');
	rect(context, 11, 6, 2, 2, '#e8a020');
	rect(context, 11, 14, 2, 5, '#5a3a20');
}

//a shack of boards with a stove pipe and a wood pile
function paintShack(context) {
	paintSolid(context, 5, 19, 13, 7, 3, '#8a6a40', '#5a4a3a');
	rect(context, 4, 11, 15, 2, '#6a5a48');
	for (const x of [8, 12, 16])
		rect(context, x, 13, 1, 6, '#6c5230');

	rect(context, 9, 14, 3, 5, '#3a2a1a');
	rect(context, 16, 5, 1, 6, '#5a5a5a');
	rect(context, 0, 16, 4, 3, '#7a5a34');
	rect(context, 0, 17, 4, 1, '#5a4024');
}

function paintBackground(context, width, height) {
	//Prague on a picture map lit by a warm lamp above its upper left corner: the Old Town in the bend of the Vltava, the castle on its
	//hill and Petřín across the river, the tenements round them, the factories of Holešovice, Vysočany and Smíchov, and the
	//estates at the edges; what stands up or lies on the glass casts its shadow down and to the right
	paintCity(context, width, height, {
		seed: 7,
		centre: [176, 100],
		old: [38, 25],
		town: [94, 58],
		edge: [152, 96],
		waters: [{ points: river, size: 7 }],
		bridges: [[139, 82, 152, 86], [137, 96, 150, 100], [130, 124, 142, 128], [127, 142, 138, 144], [125, 164, 136, 166], [176, 50, 178, 60],
			[208, 46, 210, 56], [238, 36, 250, 44], [200, 5, 202, 15]],
		rails: [railway],
		greens: [[84, 100, 13, 9], [124, 50, 14, 6], [180, 41, 16, 5], [198, 24, 13, 5], [10, 100, 7, 15], [262, 195, 18, 4], [312, 140, 6, 12]],
		estates: [[200, 176, 116, 20], [262, 136, 56, 44], [4, 126, 62, 64], [56, 4, 70, 18], [286, 60, 32, 36]],
		works: [[216, 14, 26, 28], [96, 140, 30, 36], [262, 14, 56, 44]],
		avenues: [...lines.map(line => line.stations), ringRoad(176, 100, 40, 27), embankment, [[98, 46], [44, 32]], [[52, 142], [0, 130]],
			[[272, 122], [320, 130]], [[268, 176], [320, 192]], [[214, 32], [222, 0]]],
		plots: [...places.map(plotOf), [112, 40, 26, 10], [150, 86, 12, 14], [78, 88, 10, 12], [57, 175, 70, 25]]
	});

	//the castle with the cathedral on its hill, the tower on Petřín, and the twin spires of the Old Town, lit from the upper left
	paintGabled(context, 122, 46, 5, 6, 8, 3, '#c8c0a8', '#4a5a58');
	for (const x of [118, 122]) {
		upright(context, x, 34, 3, 10, '#d0c8b0');
		rect(context, x + 2, 34, 1, 10, '#a8a088');
		polygon(context, [x, 34, x + 1, 28, x + 2, 28, x + 3, 34], '#3a4a48');
	}

	paintSolid(context, 111, 50, 24, 5, 3, '#ecdcb4', '#a05a3a');
	paintWindows(context, 113, 47, 8, 1, [1, 2], [3, 0], '#6a5a48');
	polygon(context, [80, 98, 83, 84, 84, 84, 87, 98], fade('#2a2014', 0.3));
	polygon(context, [79, 97, 82, 83, 83, 83, 86, 97, 84, 97, 83, 90, 82, 90, 81, 97], '#4a4a4a');
	rect(context, 81, 87, 3, 1, '#6a6a6a');
	paintSolid(context, 152, 99, 7, 4, 2, '#dccca4', '#6a5a50');
	for (const x of [152, 156]) {
		upright(context, x, 88, 2, 8, '#d0c098');
		polygon(context, [x, 88, x + 1, 83, x + 2, 88], '#4a4a52');
	}

	//the pool of light of the lamp
	glow(context, 110, 64, 210, 150, '#fff2cc', 0.4, 16);
	glow(context, 320, 200, 200, 130, '#4a4030', 0.3, 16);

	//the glass of the case with the lamp mirrored in it, and on it the underground lines, with larger stations where two lines meet,
	//and the legend, all of them casting their shadows on the city below
	paintCase(context, width, height);
	paintLines(context, lines, 'ABC', interchanges);
	paintLegend(context, 58, 175, 'PRAHA 1994', lines, 'ABC');
	paintFrame(context, width, height);
	finish(context, width, height, { light: '#fff0c8', shade: '#2a2030', tone: 0.15, vignette: 0.35, colors: 192 });
}

//something standing up out of the map, with its shadow to the right
function upright(context, x, y, width, height, color) {
	rect(context, x + width, y + 1, 1, height, fade('#2a2014', 0.35));
	rect(context, x, y, width, height, color);
}

//what moves on the map: a boat on the river, a tram along the embankment, a train on one line after another, the labels of the places,
//and an arrow at the place Marinel has come from
function paintLife(context, time, g) {
	const boat = pointAt(river, time / 90000 % 1),
		tram = pointAt(embankment, Math.abs(time / 12000 % 2 - 1)),
		train = pointAt(lines[Math.floor(time / 8000) % lines.length].stations, time % 8000 / 8000),
		from = g.flag('pragueFrom'),
		here = map.objects.find(place => from && place.exit?.room === from);

	rect(context, Math.round(boat[0]) - 2, Math.round(boat[1]) - 1, 4, 2, '#f0f0f0');
	rect(context, Math.round(boat[0]) - 1, Math.round(boat[1]) - 2, 2, 1, '#c02020');
	rect(context, Math.round(tram[0]) - 1, Math.round(tram[1]) - 1, 3, 3, '#c02020');
	rect(context, Math.round(tram[0]), Math.round(tram[1]), 1, 1, '#f0e8d0');
	rect(context, Math.round(train[0]) - 1, Math.round(train[1]) - 1, 3, 3, '#ffffff');
	paintLabels(context, g, places);
	paintHere(context, time, here);
}
