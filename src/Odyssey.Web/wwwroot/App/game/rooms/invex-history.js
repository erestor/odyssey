import { rect } from '../../engine/paint.js';
import { hallFloor, paintHall, sideExit } from '../invex.js';

//pavilion Sigma: the history of computers, one long hall of glass cases from the 1970s to just after the time of the story.
//it has no effect on the game, and stays open in Act 2
const width = 640,
	cases = [
		['intel', 'Intel 4004, 1971', 'A whole computer on one chip. The chip is smaller than the label.'],
		['pong', 'Pong, 1972', 'A playable Pong cabinet.', playPong],
		['altair', 'Altair 8800, 1975', 'Switches and lights, no screen. And they called that fun.'],
		['apple', 'Apple II and IBM PC', 'The Apple II, 1977, and the IBM PC, 1981. The competition. They\'ll never last.'],
		['spectrum', 'ZX Spectrum, 1982', 'A ZX Spectrum loading a program from a cassette.', g => g.say(['(screeeech, brrr, screeeech)', 'Music to somebody\'s ears.'])],
		['tetris', 'Tetris, 1984', 'A Tetris machine, with a queue.', g => g.say('The queue for Tetris is longer than the queue for virtual reality.')],
		['macintosh', 'Macintosh, 1984', 'A Macintosh. It says hello. Nobody answers.'],
		['amiga', 'Amiga, 1985', 'An Amiga running a demo. Bouncing balls, forever.'],
		['web', 'World Wide Web, 1991', 'The World Wide Web, CERN, 1991.', g => g.say('guide', 'Nobody knows what it is for. Next.')],
		['doom', 'Doom, 1993', '"Doom, 1993. Every player knows the cheat codes: IDDQD, IDKFA..." Every player but me.'],
		['future', 'The Future', 'The Future. The curators\' predictions.', readFuture]
	];

export default {
	name: 'History of computers',
	music: 'invex',
	width,
	background: paintBackground,
	walkArea: [0, hallFloor, width, hallFloor, width, 199, 0, 199],
	scaling: { top: hallFloor, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		score: { x: 30, y: 180, dir: 'E' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('guide', 'Welcome to the history of computers. Nineteen seventy-one. Nineteen seventy-two. Please do not touch the glass.');
	},
	objects: [
		sideExit('score', 'Score stand', 'left', 'invexScore', 'exhibition'),
		...cases.map(([id, name, look, interact], index) => ({
			id,
			name,
			x: 60 + index * 52,
			y: 96,
			width: 40,
			height: 44,
			walkTo: { x: 80 + index * 52, y: 158, dir: 'N' },
			look: g => g.say(look),
			interact: interact ?? (g => g.say('guide', 'Please do not touch the glass.'))
		}))
	]
};

async function playPong(g) {
	await g.say('I put in a coin. How hard can it be?');
	await g.wait(1200);
	await g.say(['15:0. To the machine.', 'It was a warm-up.']);
}

async function readFuture(g) {
	await g.say([
		'"Windows 95, next year. A Sony PlayStation. The DVD."',
		'"A pocket telephone that takes photographs." Who would want that?',
		'"By 2010, everyone will shop, read the news and buy their games over a worldwide network." And who would read magazines then?',
		'"Chess will fall to computers within a few years. But a computer that beats a master of Go, the hardest board game of all? ' +
			'Not in our lifetime." Go? Never heard of it.',
		'"One day computers will talk, write and answer questions like people. They may even write game reviews."'
	]);
	//Marinel eyes the guide, who does not react
	g.face('W');
	await g.say('Some people can\'t do that either.');
}

function paintBackground(context, roomWidth, height) {
	paintHall(context, roomWidth, height, '#c8c4d8');
	for (let index = 0; index < cases.length; index++) {
		const x = 60 + index * 52;
		rect(context, x, 96, 40, 44, '#7a8ab0');
		rect(context, x + 2, 98, 36, 30, '#a8c0e0');
		rect(context, x + 12, 110, 16, 12, '#4a4a5a');
		rect(context, x, 128, 40, 12, '#5a4a3a');
	}
}
