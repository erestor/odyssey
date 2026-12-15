import { dither, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the shack is seen at three quarters: the front with the door and the window, and the gable end to the left
const front = plane(108, streetFloor, 72, 232, 150, 60),
	gable = plane(108, streetFloor, 72, 70, 150, 58);

//Bob's wooden shack by Radlická, with smoke from the chimney: the fireplace heats, the power is saved for the computer
export default {
	name: 'Bob\'s shack',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'smoke',
			x: 206,
			y: 0,
			width: 0,
			height: 0,
			draw: paintSmoke
		},
		{
			id: 'window',
			name: 'Window',
			...area(front, 0.71, 0.935, 0.42, 0.69),
			walkTo: { x: 210, y: 166, dir: 'N' },
			look: g => g.say('A monitor glows inside, and a fire burns. The computer gets the power, the fireplace does the heating.'),
			interact: g => g.say('I knock on doors, not windows.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.323, 0.516, 0, 0.76),
			walkTo: { x: 160, y: 170, dir: 'N' },
			look: g => g.say('A plank door. No bell. Bell would use power.'),
			interact: knock,
			useItem: {
				recommendation: g => g.say('The name is still blank. Bob will want a name on it.'),
				filledRecommendation: showRecommendation
			}
		}
	]
};

async function knock(g) {
	g.sound('knock');
	await g.say('(knock knock)');
	await g.wait(600);
	if (!g.flag('bobLetIn')) {
		await g.say('bob', 'Nobody\'s home. Especially not for Macrospore.');
		return;
	}

	await g.say('bob', 'It\'s open, pilot.');
	await g.goTo('bobInside', 'door');
}

//Penguin's recommendation gets Marinel in, but not yet trusted
async function showRecommendation(g) {
	await g.say('bob', 'Who\'s there?');
	await g.say('A friend of Penguin. With a recommendation.');
	await g.say('bob', 'Slide it under the door.');
	g.take('filledRecommendation');
	g.sound('paper');
	await g.narrate('Marinel slides the recommendation under the door.');
	await g.say('bob', [
		'Penguin\'s stamp. Hm.',
		'Come in. But don\'t touch the joystick.'
	]);
	g.setFlag('bobLetIn');
	await g.goTo('bobInside', 'door');
}

function paintSmoke(context, time) {
	for (let i = 0; i < 6; i++) {
		const rise = (time / 60 + i * 10) % 60;
		rect(context, 206 + Math.floor(Math.sin(rise / 9 + i) * 4), 56 - Math.floor(rise), 6, 4, '#c8c8c8');
	}
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#98a8b8', '#b8c4cc']);
	dither(context, 0, 80, width, streetFloor - 80, '#5a7a3a', '#4a6a2a', 0.3);

	//the shack of planks with its roof, chimney, window and door, and a woodpile
	paintOn(context, gable, 0, 1, 0, 1, '#7a5a3c');
	polygon(context, [...gable(0, 1), ...gable(1, 1), ...gable(0.5, 1.5)], '#7a5a3c');
	paintOn(context, front, 0, 1, 0, 1, '#8a6a48');
	for (let up = 0.1; up < 1; up += 0.11)
		paintOn(context, front, 0, 1, up, up + 0.015, '#6a4a30');

	polygon(context, [...gable(0.5, 1.52), 213, 50, 237, 92, 104, 86], '#5a3a2a');
	rect(context, 204, 56, 10, 22, '#7a5a4a');
	paintOn(context, front, 0.71, 0.935, 0.42, 0.69, '#ffd890');
	paintOn(context, front, 0.815, 0.83, 0.42, 0.69, '#5a3a20');
	paintOn(context, front, 0.323, 0.516, 0, 0.76, '#5a3a20');
	paintOn(context, front, 0.47, 0.485, 0.34, 0.39, '#8a8a8a');
	for (let row = 0; row < 3; row++) {
		for (let log = 0; log < 4 - row; log++)
			rect(context, 252 + row * 5 + log * 10, 148 - row * 8, 9, 8, '#7a5030');
	}

	paintPavement(context, width, height);
}
