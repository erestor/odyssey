import { gradient, rect } from '../../engine/paint.js';

//prologue: the tallest of three skyscrapers, with the blinking Macrospore sign
export default {
	name: 'Macrospore',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'sign',
			x: 128,
			y: 14,
			width: 64,
			height: 8,
			draw: (context, time) => {
				if (Math.floor(time / 600) % 2 === 0)
					rect(context, 128, 14, 64, 8, '#e04040');
			}
		}
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('Macrospore headquarters.');
			await g.wait(800);
		});
		await g.goTo('boardroom');
	}
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, height, ['#4a6aa8', '#8aa8d0', '#d8d8e0']);
	rect(context, 40, 70, 60, 130, '#5a6070');
	rect(context, 220, 60, 60, 140, '#5a6070');
	rect(context, 120, 24, 80, 176, '#3a4050');
	for (let y = 30; y < 196; y += 8) {
		for (let x = 126; x < 196; x += 10)
			rect(context, x, y, 6, 4, '#8a98b0');
	}
	rect(context, 126, 12, 68, 12, '#20242c');
}
