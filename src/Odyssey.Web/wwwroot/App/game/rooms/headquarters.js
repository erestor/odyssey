import { gradient, polygon, rect } from '../../engine/paint.js';

//the towers are seen from the street and lean together towards a point high above the screen
const middle = 160,
	rise = 200,
	lean = y => (y + rise) / (200 + rise);

//prologue: the tallest of three skyscrapers, with the blinking Macrospore sign
export default {
	name: 'Macrospore',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'sign',
			x: 132,
			y: 24,
			width: 56,
			height: 6,
			draw: (context, time) => {
				if (Math.floor(time / 600) % 2 === 0)
					rect(context, 132, 24, 56, 6, '#e04040');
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
	gradient(context, 0, 0, width, height, ['#3a5a98', '#6a8ac0', '#b8c4d8']);
	paintTower(context, height, -150, -76, 84, '#5a6070', '#7a88a0', 3);
	paintTower(context, height, 84, 156, 70, '#5a6070', '#7a88a0', 3);
	paintTower(context, height, -66, 66, 16, '#3a4050', '#8a98b0', 5);
	rect(context, 130, 22, 60, 10, '#20242c');
}

//a tower between two distances from the middle at street level, up to the y of its top, with rows of windows
function paintTower(context, height, left, right, top, color, glass, columns) {
	polygon(context, [middle + left, height, middle + right, height, middle + right * lean(top), top, middle + left * lean(top), top], color);
	const pitch = (right - left) / columns;
	for (let y = top + 22, step = 6; y < height; y += step, step++) {
		for (let column = 0; column < columns; column++) {
			const x = middle + (left + pitch * (column + 0.2)) * lean(y);
			rect(context, Math.round(x), y, Math.round(pitch * 0.6 * lean(y)), Math.ceil(step / 2), glass);
		}
	}
}
