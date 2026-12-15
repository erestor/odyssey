import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';

//the basketball court by Invalidovna: five players at streetball and a nerd guarding the ice box of Pepsi
export default {
	name: 'Basketball court',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'players',
			name: 'Players',
			x: 70,
			y: 96,
			width: 150,
			height: 60,
			draw: paintPlayers,
			walkTo: { x: 140, y: 170, dir: 'N' },
			look: g => g.say('Five players, streetball. Nobody passes, everybody shouts.'),
			interact: playBall
		},
		{
			id: 'hoop',
			name: 'Hoop',
			x: 120,
			y: 30,
			width: 30,
			height: 30,
			look: g => g.say('A hoop without a net. The net was stolen, or scored through.')
		},
		{
			id: 'icebox',
			name: 'Ice box',
			x: 268,
			y: 132,
			width: 34,
			height: 24,
			baseline: 157,
			draw: context => {
				rect(context, 268, 134, 34, 22, '#e0e0f0');
				rect(context, 268, 132, 34, 4, '#2050c0');
				rect(context, 278, 140, 14, 4, '#c02020');
			},
			walkTo: { x: 260, y: 170, dir: 'E' },
			look: g => g.say(g.flag('tookPepsi') ? 'The ice box, with the nerd sitting in it.' : 'An ice box full of cold Pepsi. Guarded.'),
			interact: takePepsi
		}
	]
};

async function playBall(g) {
	if (g.flag('playedBall')) {
		await g.say('Once was enough. My knees agree.');
		return;
	}

	await g.cutscene(async () => {
		g.sound('basketball');
		await g.narrate('Marinel joins the game. He scores once, by accident, and sweats for both teams.');
		await g.say('Now I\'ve earned a drink.');
	});
	g.setFlag('playedBall');
}

//the drinks are for the players, and even a player gets nothing until the nerd is given a little shove
export async function takePepsi(g) {
	if (g.flag('tookPepsi')) {
		await g.say('nerd', 'My trousers are frozen to the cans. Happy?');
		return;
	}

	if (!g.flag('playedBall')) {
		await g.say('nerd', 'Drinks are for players, mister.');
		return;
	}

	if (!g.flag('nerdRefused')) {
		await g.say('I played. Just one Pepsi?');
		await g.say('nerd', 'Forget it, pal.');
		g.setFlag('nerdRefused');
		return;
	}

	await g.cutscene(async () => {
		g.sound('iceBox');
		await g.narrate('Marinel gives the nerd a little shove. He sits down in the ice box, among the cans.');
		await g.say('nerd', 'Hey! That\'s... cold.');
		await g.say('Sorry. Thirsty.');
	});
	g.setFlag('tookPepsi');
	g.give('pepsi');
}

function paintPlayers(context, time) {
	const step = Math.floor(time / 200);
	for (let i = 0; i < 5; i++) {
		const x = 76 + i * 30 + (step + i * 3) % 6,
			jump = (step + i) % 4 === 0 ? 3 : 0;

		rect(context, x, 120 - jump, 8, 20, i % 2 ? '#e0e0e0' : '#c02020');
		rect(context, x + 1, 112 - jump, 6, 7, i % 3 ? '#d8b090' : '#8a6040');
		rect(context, x + 1, 140 - jump, 6, 14, '#2a2a3a');
	}

	const ball = Math.floor(time / 15) % 120;
	ellipse(context, 90 + ball, 104 - Math.abs(60 - ball) % 30, 3, 3, '#e07020');
}

function paintBackground(context, width, height) {
	//seen from above the near sideline, so the lines of the court show, running away to the hoop at the far end
	gradient(context, 0, 0, width, 76, ['#8aa8c8', '#b8c8d8']);
	for (let x = 0; x < width; x += 10)
		rect(context, x, 44, 1, 32, '#5a5a5a');

	rect(context, 0, 44, width, 2, '#5a5a5a');
	dither(context, 0, 74, width, streetFloor - 74, '#8a6a5a', '#7a5a4a', 0.25);
	rect(context, 60, 82, 200, 1, '#e0e0e0');
	polygon(context, [60, 82, 62, 82, 2, streetFloor, 0, streetFloor], '#e0e0e0');
	polygon(context, [258, 82, 260, 82, 320, streetFloor, 318, streetFloor], '#e0e0e0');
	polygon(context, [116, 82, 118, 82, 106, 116, 104, 116], '#e0e0e0');
	polygon(context, [152, 82, 154, 82, 166, 116, 164, 116], '#e0e0e0');
	rect(context, 104, 116, 62, 1, '#e0e0e0');

	//the hoop on its pole
	rect(context, 133, 40, 4, 44, '#4a4a4a');
	rect(context, 120, 30, 30, 22, '#f0f0f0');
	rect(context, 128, 50, 14, 2, '#e05020');
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#7a4a3a', '#6a3a2a']);
	rect(context, 0, 176, width, 1, '#e0e0e0');
	polygon(context, [159, streetFloor, 161, streetFloor, 163, height, 159, height], '#e0e0e0');
}
