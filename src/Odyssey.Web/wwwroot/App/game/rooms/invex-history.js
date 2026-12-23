import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { hallFloor, hallRoom, paintDome, sideExit, visitorLooks } from '../invex.js';
import { paintPerson } from '../people.js';
import { lettering, paintShaded } from '../view.js';

//pavilion Sigma: the history of computers, one long hall of glass cases from the 1970s to just after the time of the story.
//it has no effect on the game, and stays open in Act 2
const width = 736,
	cases = [
		['intel', 'invexHistory.intel40041971', 'invexHistory.wholeComputerOnOneChip'], //Intel 4004, 1971 | A whole computer on one chip. The chip is smaller than the label.
		['pong', 'invexHistory.pong1972', 'invexHistory.playablePongCabinet', playPong], //Pong, 1972 | A playable Pong cabinet.
		['altair', 'invexHistory.altair88001975', 'invexHistory.switchesAndLightsNoScreen'], //Altair 8800, 1975 | Switches and lights, no screen. And they called that fun.
		['apple', 'invexHistory.appleIiAndIbmPc', 'invexHistory.appleIi1977AndIbm'], //Apple II and IBM PC | The Apple II, 1977, and the IBM PC, 1981. The competition. They'll never last.
		['spectrum', 'invexHistory.zxSpectrum1982', 'invexHistory.zxSpectrumLoadingProgram', g => g.say(['invexHistory.screeeechBrrrScreeeech', 'invexHistory.musicToSomebodysEars'])], //ZX Spectrum, 1982 | A ZX Spectrum loading a program from a cassette. | (screeeech, brrr, screeeech) | Music to somebody's ears.
		['tetris', 'invexHistory.tetris1984', 'invexHistory.tetrisMachineWithQueue', g => g.say('invexHistory.queueForTetrisIsLonger')], //Tetris, 1984 | A Tetris machine, with a queue. | The queue for Tetris is longer than the queue for virtual reality.
		['macintosh', 'invexHistory.macintosh1984', 'invexHistory.macintoshItSaysHelloNobody'], //Macintosh, 1984 | A Macintosh. It says hello. Nobody answers.
		['amiga', 'invexHistory.amiga1985', 'invexHistory.amigaRunningDemoBouncingBalls'], //Amiga, 1985 | An Amiga running a demo. Bouncing balls, forever.
		['web', 'invexHistory.worldWideWeb1991', 'invexHistory.worldWideWebCern1991', g => g.say('guide', 'invexHistory.nobodyKnowsWhat')], //World Wide Web, 1991 | The World Wide Web, CERN, 1991. | Nobody knows what it is for. Next.
		['doom', 'invexHistory.doom1993', 'invexHistory.doom1993EveryPlayerKnows'], //Doom, 1993 | "Doom, 1993. Every player knows the cheat codes: IDDQD, IDKFA..." Every player but me.
		['future', 'invexHistory.future', 'invexHistory.futureCuratorsPredictions', readFuture] //The Future | The Future. The curators' predictions.
	],
	//where each exhibit stands and how wide it is, its years on the wall, and the colour of its part of the line
	places = {
		intel: [62, 34, '1971', '#e0a030'],
		pong: [108, 30, '1972', '#e0a030'],
		altair: [150, 42, '1975', '#e0a030'],
		apple: [204, 60, '1977/81', '#e06030'],
		spectrum: [276, 50, '1982', '#d04070'],
		tetris: [338, 30, '1984', '#d04070'],
		macintosh: [428, 36, '1984', '#d04070'],
		amiga: [476, 42, '1985', '#d04070'],
		web: [572, 40, '1991', '#6060d0'],
		doom: [624, 38, '1993', '#6060d0'],
		future: [674, 52, '?', '#40c0f0']
	},
	//what the plaques say
	plaques = {
		intel: 'invexHistory.intel40041971FirstMicroprocessor', //"Intel 4004, 1971. The first microprocessor you could buy. 2,300 transistors."
		pong: 'invexHistory.pong1972FirstVideoGame', //"Pong, 1972. The first video game to become a hit."
		altair: 'invexHistory.altair88001975Sold', //"Altair 8800, 1975. Sold as a kit. 256 bytes of memory."
		apple: ['invexHistory.appleIi1977Computer', 'invexHistory.ibmPc1981Computer'], //"Apple II, 1977. A computer for the home, in colour." | "IBM PC, 1981. A computer for the office, in beige."
		spectrum: 'invexHistory.zxSpectrum1982Programs', //"ZX Spectrum, 1982. Programs are loaded from a cassette. Please be patient."
		tetris: 'invexHistory.tetris1984WrittenInMoscow', //"Tetris, 1984. Written in Moscow by Alexey Pajitnov. Please let the others play too."
		macintosh: 'invexHistory.macintosh1984MouseWindows', //"Macintosh, 1984. A mouse, windows and a friendly greeting."
		amiga: 'invexHistory.amiga19854096Colours', //"Amiga, 1985. 4,096 colours and stereo sound."
		web: 'invexHistory.worldWideWebCern1991Pages', //"World Wide Web, CERN, 1991. Pages that link to other pages."
		doom: 'invexHistory.doom1993EveryPlayerKnows' //"Doom, 1993. Every player knows the cheat codes: IDDQD, IDKFA..." Every player but me.
	},
	foot = 128, //the exhibits stand at this height in their cases
	cabinets = ['pong', 'tetris']; //these are to be played, so no glass

export default {
	name: 'rooms.invexHistory',
	music: 'invex',
	width,
	background: paintBackground,
	//the ropes keep everybody off the cases
	walkArea: [0, 156, width, 156, width, 199, 0, 199],
	scaling: hallRoom.scaling,
	entries: {
		score: { x: 30, y: 180, dir: 'E' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('guide', 'invexHistory.welcomeToHistoryOfComputers'); //Welcome to the history of computers. Nineteen seventy-one. Nineteen seventy-two. Please do not touch the glass.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		sideExit('score', 'invexHistory.scoreStand', 'left', 'invexScore', 'exhibition'),
		...cases.map(([id, name, look, interact]) => ({
			id,
			name,
			x: places[id][0],
			y: 88,
			//the queue belongs to Tetris
			width: places[id][1] + (id === 'tetris' ? 52 : 0),
			height: 62,
			walkTo: { x: places[id][0] + places[id][1] / 2, y: 160, dir: 'N' },
			look: g => g.say(look),
			interact: interact ?? (g => g.say('guide', 'invexHistory.pleaseDoNotTouchGlass')) //Please do not touch the glass.
		})),
		//they lie over the exhibits, so they come after them
		...cases.map(([id]) => {
			const [x, y, wide, high] = plaqueOf(id),
				read = id === 'future' ? readFuture : g => g.say(plaques[id]);

			return {
				id: id + 'Plaque',
				name: id === 'future' ? 'invexHistory.plaques' : 'invexHistory.plaque',
				x: x - 2,
				y: y - 2,
				width: wide + 4,
				height: high + 4,
				walkTo: { x: places[id][0] + places[id][1] / 2, y: 160, dir: 'N' },
				look: read,
				interact: read
			};
		})
	]
};

//the place of a plaque: on the plinth, low on a cabinet, and five of them side by side under The Future
function plaqueOf(id) {
	const [x, wide] = places[id];
	if (id === 'future')
		return [x + 3, foot + 5, 44, 11];

	return cabinets.includes(id) ? [x + 1, 142, 12, 7] : [x + wide / 2 - 7, foot + 5, 14, 8];
}

async function playPong(g) {
	await g.say('invexHistory.iPutInCoinHow'); //I put in a coin. How hard can it be?
	await g.wait(1200);
	await g.say(['invexHistory.150ToMachine', 'invexHistory.itWasWarmUp']); //15:0. To the machine. | It was a warm-up.
}

async function readFuture(g) {
	await g.say([
		'invexHistory.windows95NextYearSony', //"Windows 95, next year. A Sony PlayStation. The DVD."
		'invexHistory.pocketTelephoneThatTakesPhotographs', //"A pocket telephone that takes photographs." Who would want that?
		'invexHistory.by2010EveryoneWillShop', //"By 2010, everyone will shop, read the news and buy their games over a worldwide network." And who would read magazines then?
		'invexHistory.chessWillFallToComputers', //"Chess will fall to computers within a few years. But a computer that beats a master of Go, the hardest board game of all? Not in our lifetime." Go? Never heard of it.
		'invexHistory.oneDayComputersWillTalk' //"One day computers will talk, write and answer questions like people. They may even write game reviews."
	]);
	//Marinel eyes the guide, who does not react
	g.face('W');
	await g.say('invexHistory.somePeopleCantDo'); //Some people can't do that either.
}

//the light: the hall is kept dark, so that a warm spotlight over every case picks out its exhibit, lights the wall behind it and
//leaves a pool on the polished floor in front; the screens of the old machines and the case of The Future add their cool glow
function paintBackground(context, roomWidth, height) {
	paintDome(context, roomWidth, 50);
	for (let y = 0; y < 50; y++)
		rect(context, 0, y, roomWidth, 1, fade('#0c1024', 0.8 - y / 50 * 0.3));

	blend(context, 0, 50, roomWidth, hallFloor - 50, ['#181c30', '#242a46', '#2e3656'], 16);
	rect(context, 0, 50, roomWidth, 2, '#12162a');
	rect(context, 0, 57, roomWidth, 1, '#0a0c16');
	for (let x = 0; x < roomWidth; x += 46)
		rect(context, x, 52, 1, hallFloor - 52, fade('#0c0e1c', 0.5));

	rect(context, 0, hallFloor - 3, roomWidth, 3, '#10142a');
	blend(context, 0, hallFloor, roomWidth, height - hallFloor, ['#262840', '#30324c', '#24263a'], 16);
	for (let y = hallFloor + 5; y < height; y += 5 + (y - hallFloor) / 5)
		rect(context, 0, Math.round(y), roomWidth, 1, fade('#14162a', 0.4));

	for (const [id, place] of Object.entries(places))
		paintPlace(context, id, ...place);

	paintIntel(context);
	paintPong(context);
	paintAltair(context);
	paintComputers(context);
	paintSpectrum(context);
	paintTetris(context);
	paintMacintosh(context);
	paintAmiga(context);
	paintWeb(context);
	paintDoom(context);
	paintFuture(context);
	paintScreenLight(context);
	for (const [id, [x, wide]] of Object.entries(places)) {
		if (!cabinets.includes(id))
			paintGlass(context, x, wide, id === 'future');
		if (id !== 'future')
			paintPlaque(context, ...plaqueOf(id));
	}

	paintFurniture(context);
	finish(context, roomWidth, height, { light: '#fff0c8', shade: '#0c0e20', tone: 0.18, vignette: 0.25, colors: 192 });
}

//the screens light up what stands round them: where each one is in its place, and the colour of its light
function paintScreenLight(context) {
	for (const [id, x, y, color] of [['pong', 15, 108, '#c8d0ff'], ['tetris', 15, 108, '#b0a8ff'], ['apple', 14, 105, '#70f090'],
		['apple', 42, 104, '#70e080'], ['spectrum', 16, 106, '#a090ff'], ['macintosh', 16, 101, '#e0ecff'], ['amiga', 21, 103, '#d0a0ff'],
		['web', 20, 105, '#e0e4ff'], ['doom', 15, 102, '#ffa070']])
		glow(context, places[id][0] + x, y, 18, 14, color, 0.3, 12);
}

//the light of an exhibit, its piece of the line of years, its plinth and its reflection on the floor
function paintPlace(context, id, x, wide, years, color) {
	const middle = x + wide / 2,
		ids = Object.keys(places),
		next = places[ids[ids.indexOf(id) + 1]],
		until = next ? next[0] + next[1] / 2 : width;

	glow(context, middle, 98, wide * 0.75 + 6, 36, '#ffe8b8', 0.35, 12);
	polygon(context, [middle - 3, 60, middle + 3, 60, x + wide + 4, hallFloor, x - 4, hallFloor], '#fff0c01f');
	polygon(context, [middle - 2, 60, middle + 2, 60, x + wide - 5, hallFloor, x + 5, hallFloor], '#fff0c01f');
	glow(context, middle, hallFloor + 10, wide * 0.7 + 4, 10, '#e8d8b8', 0.35, 12);
	for (let line = 0; line < 30; line++)
		rect(context, x + line % 2, hallFloor + 2 + line, wide - line % 2 * 2, 1, fade('#e0d8c8', 0.2 * (1 - line / 30)));
	rect(context, middle - 3, 56, 6, 4, '#0c0e18');
	glow(context, middle, 61, 7, 4, '#fff4d0', 0.9, 10);
	rect(context, middle - 2, 60, 4, 1, '#fffbe0');

	rect(context, middle, 80, until - middle, 2, color);
	ellipse(context, middle, 81, 3, 3, '#f4f0e0');
	ellipse(context, middle, 81, 2, 2, color);
	lettering(context, years, Math.round(middle - years.length * 3), 68, '#f4f0e0');
	if (cabinets.includes(id))
		return;

	//the plinth with its plaque, lit from above
	paintShaded(context, [x, foot, x + wide, foot, x + wide, hallFloor, x, hallFloor],
		id === 'future' ? ['#c4ccd8', '#9aa2ae', '#646c7a'] : ['#7c5e44', '#54402e', '#30221a'], 10);

	rect(context, x, foot, wide, 2, id === 'future' ? '#f0f6fc' : '#a07c5a');
	rect(context, x + wide - 3, foot + 2, 3, hallFloor - foot - 2, fade('#100808', 0.4));
}

function paintPlaque(context, x, y, wide, high) {
	rect(context, x, y, wide, high, '#f0e8d0');
	for (let line = y + 2; line < y + high - 1; line += 2)
		rect(context, x + 2, line, wide - 4 - line % 3, 1, '#7a7058');
}

//the glass over an exhibit
function paintGlass(context, x, wide, future) {
	polygon(context, [x + wide * 0.2, 90, x + wide * 0.45, 90, x + wide * 0.2, foot, x, foot, x, foot - 10], '#ffffff24');
	const edge = future ? '#80e0ff' : '#98a8c8';
	rect(context, x, 89, wide, 1, edge);
	rect(context, x, 89, 1, foot - 89, edge);
	rect(context, x + wide - 1, 89, 1, foot - 89, edge);
}

//one chip on a cushion, smaller than its label, and the magnifying glass to find it with
function paintIntel(context) {
	const [x] = places.intel;
	rect(context, x + 4, 115, 26, 12, '#f0e8d0');
	lettering(context, '4004', x + 6, 117, '#3a3020');
	rect(context, x + 25, 99, 2, 16, '#8a8e98');
	track(context, [[x + 21, 101], [x + 26, 101]], '#8a8e98', 2);
	ellipse(context, x + 14, 101, 9, 9, '#c8a040');
	ellipse(context, x + 14, 101, 7, 7, '#c0dcec');
	rect(context, x + 11, 99, 7, 4, '#e8e4dc');
	rect(context, x + 13, 100, 3, 2, '#d8a830');
	for (let leg = x + 11; leg < x + 18; leg += 2) {
		rect(context, leg, 98, 1, 1, '#d8a830');
		rect(context, leg, 103, 1, 1, '#d8a830');
	}

	rect(context, x + 10, 96, 2, 1, '#ffffff');
}

//a cabinet to be played, its screen is left to paintLife
function paintCabinet(context, x, color, shade, name, letters) {
	paintShaded(context, [x + 2, 88, x + 28, 88, x + 28, 118, x + 30, 124, x + 30, hallFloor, x, hallFloor, x, 124, x + 2, 118],
		[color, color, shade], 12);

	rect(context, x + 26, 88, 2, 30, shade);
	rect(context, x + 28, 124, 2, hallFloor - 124, shade);
	//the sign over the screen is as wide as its name
	const wide = name.length * 6 + 3,
		left = x + 15 - Math.floor(wide / 2);

	rect(context, left - 1, 87, wide + 2, 12, color);
	rect(context, left, 88, wide, 10, '#101018');
	lettering(context, name, left + 2, 90, letters);
	rect(context, x + 4, 99, 22, 18, '#08080c');
	polygon(context, [x + 2, 119, x + 28, 119, x + 30, 125, x, 125], '#c0c0c8');
	rect(context, x + 11, 132, 8, 9, shade);
	rect(context, x + 14, 134, 2, 4, '#101018');
}

function paintPong(context) {
	const [x] = places.pong;
	paintCabinet(context, x, '#d8a020', '#a07410', 'PONG', '#f8f0d0');
	for (const knob of [x + 7, x + 22]) {
		ellipse(context, knob, 122, 2, 2, '#3a3a44');
		rect(context, knob, 120, 1, 1, '#ffffff');
	}
}

//switches and lights, no screen
function paintAltair(context) {
	const [x] = places.altair;
	rect(context, x + 4, 105, 34, 22, '#3a5a80');
	rect(context, x + 4, 105, 34, 2, '#6a8ab0');
	rect(context, x + 6, 108, 30, 14, '#20242c');
	rect(context, x + 4, 123, 34, 2, '#d8d8d8');
	for (let place = 0; place < 9; place++) {
		rect(context, x + 8 + place * 3, 115, 1, 3, '#e0e0e0');
		rect(context, x + 8 + place * 3, 119, 1, 2, place % 3 ? '#e0e0e0' : '#c04040');
	}
}

//the Apple II and the IBM PC
function paintComputers(context) {
	const [x] = places.apple;
	rect(context, x + 5, 98, 20, 16, '#d8ccac');
	rect(context, x + 7, 100, 14, 11, '#0c1c10');
	polygon(context, [x + 5, 115, x + 25, 115, x + 28, 127, x + 2, 127], '#e0d4b4');
	polygon(context, [x + 6, 119, x + 24, 119, x + 25, 124, x + 5, 124], '#5a4838');
	for (let key = x + 7; key < x + 24; key += 3)
		rect(context, key, 121, 2, 1, '#a89880');

	rect(context, x + 6, 116, 1, 2, '#50a040');
	rect(context, x + 7, 116, 1, 2, '#e0a030');
	rect(context, x + 8, 116, 1, 2, '#c04040');

	rect(context, x + 34, 97, 20, 16, '#c8c4b8');
	rect(context, x + 36, 99, 13, 11, '#081408');
	rect(context, x + 51, 101, 1, 2, '#4a4a4a');
	rect(context, x + 31, 113, 26, 9, '#d0ccc0');
	rect(context, x + 31, 121, 26, 1, '#8a867a');
	rect(context, x + 40, 115, 7, 5, '#202020');
	rect(context, x + 48, 115, 7, 5, '#202020');
	rect(context, x + 41, 117, 5, 1, '#707070');
	rect(context, x + 49, 117, 5, 1, '#707070');
	rect(context, x + 32, 124, 24, 3, '#b8b4a8');
	rect(context, x + 34, 125, 20, 1, '#6a665c');
}

//the Spectrum, its cassette recorder and a small TV
function paintSpectrum(context) {
	const [x] = places.spectrum;
	rect(context, x + 4, 96, 25, 20, '#2a2226');
	rect(context, x + 26, 99, 1, 2, '#a0a0a0');
	rect(context, x + 26, 103, 1, 2, '#a0a0a0');
	track(context, [[x + 10, 96], [x + 5, 90]], '#a0a0a8', 1);
	rect(context, x + 8, 116, 16, 2, '#1a1418');

	rect(context, x + 4, 119, 25, 8, '#16161a');
	for (let row = 0; row < 3; row++) {
		for (let key = 0; key < 7; key++)
			rect(context, x + 6 + key * 3, 120 + row * 2, 2, 1, '#8a8a94');
	}

	for (const [stripe, color] of ['#e03030', '#e0d030', '#30b040', '#3080e0'].entries())
		polygon(context, [x + 25 - stripe, 127, x + 26 - stripe, 127, x + 29, 123 - stripe, x + 29, 122 - stripe], color);

	rect(context, x + 33, 112, 14, 15, '#3a3a40');
	rect(context, x + 33, 112, 14, 1, '#6a6a74');
	rect(context, x + 35, 114, 10, 6, '#d0c8b0');
	rect(context, x + 35, 123, 10, 2, '#a0a0a8');
	track(context, [[x + 29, 121], [x + 33, 121]], '#8a8a94', 1);
}

function paintTetris(context) {
	const [x] = places.tetris;
	paintCabinet(context, x, '#8a2438', '#5e1424', 'TETRIS', '#f0d040');
	rect(context, x + 7, 121, 1, 2, '#202020');
	ellipse(context, x + 7, 120, 1, 1, '#e03030');
	rect(context, x + 19, 121, 2, 2, '#e0d030');
	rect(context, x + 23, 121, 2, 2, '#e0d030');
}

function paintMacintosh(context) {
	const [x] = places.macintosh;
	rect(context, x + 5, 92, 24, 31, '#dcd4bc');
	rect(context, x + 27, 92, 2, 31, '#aea68e');
	rect(context, x + 7, 94, 19, 15, '#8a846e');
	rect(context, x + 16, 114, 9, 1, '#4a4638');
	rect(context, x + 8, 116, 2, 2, '#50a0c0');
	rect(context, x + 5, 121, 24, 2, '#b8b098');
	rect(context, x + 4, 124, 20, 3, '#d0c8b0');
	rect(context, x + 5, 125, 18, 1, '#8a846e');
	rect(context, x + 27, 124, 5, 3, '#dcd4bc');
}

function paintAmiga(context) {
	const [x] = places.amiga;
	rect(context, x + 7, 92, 28, 22, '#d8d0bc');
	rect(context, x + 9, 94, 24, 18, '#3a3a3a');
	rect(context, x + 4, 114, 34, 8, '#e0d8c4');
	rect(context, x + 4, 121, 34, 1, '#a09884');
	rect(context, x + 26, 117, 10, 1, '#4a4a4a');
	rect(context, x + 6, 124, 25, 3, '#d8d0bc');
	rect(context, x + 8, 125, 21, 1, '#8a8270');
	rect(context, x + 33, 124, 4, 3, '#d8d0bc');
}

//a grey workstation
function paintWeb(context) {
	const [x] = places.web;
	rect(context, x + 5, 92, 30, 26, '#26262c');
	rect(context, x + 15, 118, 10, 4, '#1c1c22');
	rect(context, x + 11, 121, 18, 1, '#3a3a42');
	rect(context, x + 6, 124, 22, 3, '#3a3a42');
	rect(context, x + 8, 125, 18, 1, '#7a7a84');
	rect(context, x + 31, 124, 4, 3, '#3a3a42');
}

function paintDoom(context) {
	const [x] = places.doom;
	rect(context, x + 3, 92, 25, 22, '#d8d0b8');
	rect(context, x + 5, 94, 21, 17, '#202020');
	rect(context, x + 11, 114, 9, 4, '#b0a890');
	rect(context, x + 30, 95, 6, 32, '#d8d0b8');
	rect(context, x + 31, 98, 4, 2, '#a09880');
	rect(context, x + 31, 102, 4, 1, '#4a4a4a');
	rect(context, x + 31, 120, 2, 1, '#40e060');
	rect(context, x + 4, 122, 23, 4, '#c8c0a8');
	rect(context, x + 6, 123, 19, 1, '#807860');
}

//nothing to show but a question mark, a board of Go and the five plaques with the predictions
function paintFuture(context) {
	const [x, wide] = places.future;
	glow(context, x + wide / 2, 108, wide, 34, '#60d0ff', 0.35, 14);
	blend(context, x + 1, 90, wide - 2, foot - 90, ['#103858', '#1c6890', '#48b0d8'], 16);
	rect(context, x + 24, 103, 23, 23, '#d8a850');
	rect(context, x + 46, 103, 1, 23, '#8a6020');
	rect(context, x + 22, 126, 27, 2, '#5a4020');
	for (let line = 1; line < 22; line += 3) {
		rect(context, x + 24 + line, 104, 1, 20, '#a87c38');
		rect(context, x + 25, 103 + line, 20, 1, '#a87c38');
	}

	for (const [stone, [column, row]] of [[1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3], [1, 4], [4, 4], [5, 1], [2, 5], [5, 5], [3, 4]].entries())
		rect(context, x + 24 + column * 3, 102 + row * 3, 3, 3, stone % 2 ? '#181818' : '#f8f8f8');

	for (let plaque = 0; plaque < 5; plaque++)
		paintPlaque(context, x + 3 + plaque * 9, foot + 5, 8, 11);
}

//ropes, signs, a bench, and the chair where the guide spends his days with a thermos
function paintFurniture(context) {
	for (const [from, to] of [[58, 100], [146, 198], [198, 270], [270, 332], [424, 470], [470, 522], [568, 618], [618, 668], [668, 730]]) {
		const sag = (from + to) / 2;
		track(context, [[from, 141], [from + (sag - from) / 2, 145], [sag, 146], [to - (to - sag) / 2, 145], [to, 141]], '#a82038', 2);
		for (const x of [from, to]) {
			rect(context, x - 1, 139, 2, 14, '#d0a840');
			rect(context, x - 2, 138, 4, 2, '#f0d070');
			rect(context, x - 3, 153, 6, 1, '#a07c28');
		}
	}

	//do not touch
	for (const x of [102, 522, 564]) {
		ellipse(context, x, 112, 5, 5, '#d02828');
		ellipse(context, x, 112, 3, 3, '#f8f8f8');
		rect(context, x - 1, 111, 2, 3, '#303030');
		track(context, [[x - 3, 115], [x + 2, 109]], '#d02828', 1);
	}

	rect(context, 528, 138, 34, 3, '#a87c50');
	rect(context, 528, 138, 34, 1, '#c89c6c');
	rect(context, 531, 141, 2, 11, '#8a8e98');
	rect(context, 557, 141, 2, 11, '#8a8e98');

	rect(context, 16, 120, 2, 33, '#8a5c34');
	rect(context, 16, 122, 3, 12, '#a87444');
	rect(context, 16, 137, 14, 3, '#a87444');
	rect(context, 28, 140, 2, 13, '#8a5c34');
	rect(context, 22, 127, 5, 10, '#2c6a4a');
	rect(context, 22, 125, 5, 3, '#d8d8d8');
	rect(context, 22, 131, 5, 1, '#d8d8d8');
}

//what moves here: everything with a screen or a light, and the queue for Tetris
function paintLife(context, time) {
	lifePong(context, places.pong[0] + 5, time);
	lifeAltair(context, places.altair[0] + 8, time);
	lifeComputers(context, places.apple[0], time);
	lifeSpectrum(context, places.spectrum[0] + 6, time);
	lifeTetris(context, places.tetris[0] + 10, time);
	lifeMacintosh(context, places.macintosh[0] + 8, time);
	lifeAmiga(context, places.amiga[0] + 10, time);
	lifeWeb(context, places.web[0] + 7, time);
	lifeDoom(context, places.doom[0] + 6, time);

	//the question mark glows
	lettering(context, '?', places.future[0] + 5, 99, fade('#e0ffff', 0.75 + Math.sin(time / 700) * 0.25), 0, 3);

	//one plays, the others wait and shift from foot to foot
	for (let place = 3; place >= 0; place--) {
		const shift = Math.floor(time / 1700 + place * 1.7) % 4 === 0 ? 1 : 0;
		paintPerson(context, (place ? 366 : 360) + place * 13 + shift, 154, 40 + place % 2 * 3, visitorLooks[[6, 1, 3, 2][place]],
			{ dir: 'W', pose: place ? null : 'plays', time: time + place * 900 });
	}
}

//a value that runs from 0 to size and back
function bounce(value, size) {
	const way = value % (size * 2);
	return Math.round(way < size ? way : size * 2 - way);
}

function lifePong(context, x, time) {
	const ballX = bounce(time / 70, 15),
		ballY = bounce(time / 110, 13);

	rect(context, x, 100, 20, 16, '#08080c');
	for (let y = 100; y < 116; y += 3)
		rect(context, x + 9, y, 1, 2, '#8a8a8a');

	rect(context, x + 1, 100 + Math.min(11, Math.max(0, ballY - 1)), 1, 5, '#ffffff');
	rect(context, x + 18, 100 + Math.min(11, Math.max(0, ballY - 2)), 1, 5, '#ffffff');
	rect(context, x + 2 + ballX, 101 + ballY, 1, 1, '#ffffff');
}

function lifeAltair(context, x, time) {
	const random = seeded(Math.floor(time / 260));
	for (let row = 0; row < 2; row++) {
		for (let light = 0; light < 9; light++)
			rect(context, x + light * 3, 109 + row * 3, 1, 1, random() > 0.5 ? '#ff4030' : '#5a1814');
	}
}

//both wait for a command
function lifeComputers(context, x, time) {
	const on = Math.floor(time / 500) % 2;
	rect(context, x + 9, 102, 8, 1, '#50e070');
	rect(context, x + 9, 105, 1, 1, '#50e070');
	rect(context, x + 11, 105, 2, 1, on ? '#50e070' : '#0c1c10');
	rect(context, x + 38, 101, 7, 1, '#40c050');
	rect(context, x + 38, 103, 9, 1, '#40c050');
	rect(context, x + 38, 106, 2, 1, '#40c050');
	rect(context, x + 41, 107, 2, 1, on ? '#081408' : '#40c050');
}

//the stripes of a loading program round a picture that grows line by line, and the reels of the cassette
function lifeSpectrum(context, x, time) {
	const data = time % 12000 > 3000,
		colors = data ? ['#2030d0', '#e0d830'] : ['#d03030', '#30d0d0'],
		lines = data ? Math.floor((time % 12000 - 3000) / 900) : 0,
		offset = Math.floor(time / 60);

	for (let y = 0; y < 16; y++)
		rect(context, x, 98 + y, 19, 1, colors[Math.floor((y + offset * (data ? 3 : 1)) / (data ? 1 : 2)) % 2]);

	rect(context, x + 3, 101, 13, 10, '#d8d8d8');
	for (let line = 0; line < lines; line++)
		rect(context, x + 4 + line % 3, 101 + line, 11 - line % 4, 1, line % 2 ? '#3040c0' : '#c030a0');

	for (const reel of [x + 31, x + 36]) {
		rect(context, reel, 115, 3, 3, '#4a4438');
		rect(context, reel + [0, 1, 2, 1][offset % 4], 115 + [1, 0, 1, 2][offset % 4], 1, 1, '#f0f0f0');
	}
}

//blocks of 2x2 pixels that fall into a well of 5x8
function lifeTetris(context, x, time) {
	const step = Math.floor(time / 450),
		piece = Math.floor(step / 6) % 3,
		row = step % 6,
		shapes = [[[0, 0], [1, 0], [0, 1], [1, 1]], [[2, 0], [3, 0], [3, 1], [4, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]]],
		colors = ['#f0d030', '#e04040', '#b050e0'];

	rect(context, x - 5, 100, 20, 16, '#08080c');
	rect(context, x - 1, 100, 1, 16, '#8a8a9a');
	rect(context, x + 10, 100, 1, 16, '#8a8a9a');
	for (const [column, high] of [1, 1, 0, 1, 1].entries()) {
		for (let block = 0; block < high; block++)
			rect(context, x + column * 2, 114 - block * 2, 2, 2, column % 2 ? '#40b0e0' : '#40c060');
	}

	for (const [column, line] of shapes[piece])
		rect(context, x + column * 2, 100 + (row + line) * 2, 2, 2, colors[piece]);
}

//it writes hello, letter by letter
function lifeMacintosh(context, x, time) {
	const hello = ['X.......X.X....', 'X....X..X.X....', 'XX..XXX.X.X..X.', 'X.X.X...X.X.X.X', 'X.X..XX.X.X..X.'],
		shown = Math.floor(time % 9000 / 130);

	rect(context, x, 95, 17, 13, '#e8ecf0');
	for (const [row, line] of hello.entries()) {
		for (let column = 0; column < Math.min(line.length, shown); column++) {
			if (line[column] === 'X')
				rect(context, x + 1 + column, 99 + row, 1, 1, '#202028');
		}
	}
}

//a chequered ball that bounces before a grid
function lifeAmiga(context, x, time) {
	const ballX = 4 + bounce(time / 130, 14),
		ballY = 12 - Math.round(Math.abs(Math.sin(time / 420)) * 8),
		turn = Math.floor(time / 160);

	rect(context, x, 95, 22, 16, '#b0b0b8');
	for (let line = 1; line < 22; line += 4)
		rect(context, x + line, 95, 1, 16, '#a050b0');
	for (let line = 1; line < 16; line += 4)
		rect(context, x, 95 + line, 22, 1, '#a050b0');

	for (let row = -3; row <= 3; row++) {
		for (let column = -3; column <= 3; column++) {
			if (row * row + column * column < 12)
				rect(context, x + ballX + column, 95 + ballY + row, 1, 1, (column + turn + 8 >> 1) + (row + 8 >> 1) & 1 ? '#e02020' : '#ffffff');
		}
	}
}

//a page of text with links, and the pointer looking for one worth a click
function lifeWeb(context, x, time) {
	rect(context, x, 94, 26, 22, '#d8d8d8');
	rect(context, x, 94, 26, 3, '#5a5a64');
	rect(context, x + 2, 99, 14, 2, '#101010');
	for (let line = 0; line < 6; line++) {
		rect(context, x + 2, 103 + line * 2, 20 - line * 5 % 8, 1, '#6a6a6a');
		rect(context, x + 4 + line * 7 % 12, 103 + line * 2, 5, 1, '#2030e0');
	}

	const pointerX = x + 12 + Math.round(Math.sin(time / 900) * 8),
		pointerY = 106 + Math.round(Math.sin(time / 1300) * 5);

	rect(context, pointerX, pointerY, 1, 3, '#000000');
	rect(context, pointerX + 1, pointerY + 1, 1, 1, '#000000');
}

//a corridor that comes nearer, the gun and the bar with the health
function lifeDoom(context, x, time) {
	rect(context, x, 95, 19, 6, '#3a3430');
	rect(context, x, 101, 19, 7, '#5a4030');
	for (let wall = 0; wall < 3; wall++) {
		const near = (wall + time / 900 % 1) / 3,
			wide = Math.round(2 + near * near * 8),
			high = Math.round(1 + near * near * 6);

		rect(context, x + 9 - wide, 101 - high, 1, high * 2, '#a07048');
		rect(context, x + 9 + wide, 101 - high, 1, high * 2, '#a07048');
	}

	rect(context, x + 8, 100, 3, 2, '#100808');
	const sway = Math.round(Math.sin(time / 260)),
		shot = time % 3100 < 120;
	if (shot)
		rect(context, x + 8 + sway, 102, 3, 2, '#f8e060');

	rect(context, x + 9 + sway, 104, 1, 4, '#c0c0c0');
	rect(context, x + 8 + sway, 106, 3, 2, '#707078');
	rect(context, x, 108, 19, 2, '#8a8a8a');
	rect(context, x + 2, 108, 4, 1, '#d02020');
	rect(context, x + 8, 108, 3, 2, '#e0b090');
	rect(context, x + 13, 108, 4, 1, '#d02020');
}
