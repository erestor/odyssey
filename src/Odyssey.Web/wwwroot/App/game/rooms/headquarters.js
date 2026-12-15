import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { lettering } from '../view.js';

//the towers are seen from the street and lean together towards a point high above the screen
const middle = 160,
	rise = 200,
	lean = y => (y + rise) / (200 + rise);

//prologue: the tallest of three skyscrapers, with the Macrospore sign
export default {
	name: 'Macrospore',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			draw: paintLife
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
	//the same late afternoon as over Manhattan
	gradient(context, 0, 0, width, height, ['#4a6aa8', '#7a94c4', '#c8c4c8', '#f0c890']);
	for (const [x, y, length] of [[8, 30, 70], [236, 18, 80], [250, 52, 50]]) {
		dither(context, x, y, length, 2, '#e8dcd8', '#c8c8d8', 0.4);
		dither(context, x + 6, y + 2, length - 14, 1, '#f0b890', '#e8dcd8', 0.4);
	}

	//two towers of stone, and the tallest between them, of dark glass
	paintTower(context, height, -150, -76, 84, '#8a8478', '#3a4458', 4, false);
	paintTower(context, height, 84, 156, 70, '#7a7c86', '#3a4458', 4, false);
	paintTower(context, height, -66, 66, 16, '#1e2636', '#3a4a68', 6, true);

	//the sign, and on the roof the antennas and a dish
	rect(context, 126, 20, 68, 13, '#10141c');
	rect(context, 127, 21, 66, 11, '#20242c');
	lettering(context, 'MACROSPORE', 131, 23, '#f05040');
	rect(context, 150, 2, 1, 14, '#3a3e48');
	rect(context, 148, 10, 5, 1, '#3a3e48');
	rect(context, 172, 6, 1, 10, '#3a3e48');
	rect(context, 137, 13, 1, 3, '#3a3e48');
	ellipse(context, 137, 11, 4, 3, '#c8ccd4');
	rect(context, 137, 10, 1, 2, '#3a3e48');

	//the entrance: a canopy with the company's mark, and the revolving doors under it
	rect(context, 122, 188, 76, 12, '#141a26');
	for (const x of [126, 142, 163, 179]) {
		rect(context, x, 190, 15, 10, '#2a3a54');
		rect(context, x + 7, 190, 1, 10, '#8a8f9c');
	}

	polygon(context, [126, 178, 194, 178, 204, 186, 116, 186], '#9a9eaa');
	rect(context, 116, 186, 88, 3, '#5a5e6a');
	rect(context, 154, 179, 12, 6, '#f05040');
	lettering(context, 'M', 157, 178, '#f0f0f0');

	//the flagpole, the street lamps and the post of the traffic light
	rect(context, 232, 118, 2, 82, '#c8ccd4');
	rect(context, 231, 116, 4, 2, '#e8d090');
	for (const [x, side] of [[38, 1], [282, -1]]) {
		rect(context, x, 148, 2, 52, '#2a2e38');
		rect(context, side > 0 ? x : x - 10, 148, 12, 2, '#2a2e38');
		rect(context, side > 0 ? x + 8 : x - 12, 150, 6, 3, '#f0e0a0');
	}

	rect(context, 261, 168, 2, 32, '#2a2e38');
	rect(context, 257, 148, 10, 22, '#1a1e26');
}

//a tower between two distances from the middle at street level, up to the y of its top, with rows of windows.
//A glazed one is nearly all window, with the boardroom's floor lit at the top.
function paintTower(context, height, left, right, top, color, glass, columns, glazed) {
	polygon(context, [middle + left, height, middle + right, height, middle + right * lean(top), top, middle + left * lean(top), top], color);
	const pitch = (right - left) / columns,
		random = seeded(columns * 7 + top);

	for (let y = top + 22, step = 6; y < height; y += step, step++) {
		for (let column = 0; column < columns; column++) {
			const x = middle + (left + pitch * (column + (glazed ? 0.08 : 0.3))) * lean(y),
				lit = random() < 0.14 || glazed && y === top + 22;

			rect(context, Math.round(x), y, Math.round(pitch * (glazed ? 0.84 : 0.4) * lean(y)), glazed ? step - 2 : Math.ceil(step / 2),
				lit ? '#f0d890' : glass);
		}
	}
}

//a cloud passing over the glass, the warning light, the flag, the traffic light, a plane high above and cabs going by
function paintLife(context, time) {
	const cloud = Math.floor(time / 160) % 220 - 60,
		top = 16;

	context.save();
	context.beginPath();
	context.moveTo(middle - 66, 176);
	context.lineTo(middle + 66, 176);
	context.lineTo(middle + 66 * lean(top), 46);
	context.lineTo(middle - 66 * lean(top), 46);
	context.clip();
	ellipse(context, 100 + cloud, 96, 26, 7, '#8a9cbc', '#3a4a68', 0.6);
	ellipse(context, 118 + cloud, 90, 16, 6, '#8a9cbc', '#3a4a68', 0.6);
	context.restore();
	if (Math.floor(time / 700) % 2)
		rect(context, 149, 0, 3, 2, '#f04030');

	for (let i = 0; i < 3; i++) {
		const y = 120 + Math.round(Math.sin(time / 300 - i) * 1.5);
		rect(context, 234 + i * 5, y, 5, 9, '#f05040');
		rect(context, 234 + i * 5, y + 3, 5, 3, '#f0f0f0');
	}

	const phase = Math.floor(time / 2500) % 3;
	[['#f04030', '#4a1a16'], ['#f0c030', '#4a3c12'], ['#40d060', '#143a1e']].forEach(([on, off], light) =>
		rect(context, 260, 150 + light * 6, 4, 4, light === phase ? on : off));

	const plane = Math.floor(time / 70) % 460 - 60,
		cab = Math.floor(time / 12) % 760 - 80;

	for (let trail = 0; trail < 7; trail++)
		rect(context, plane - 4 - trail * 4, 7, 2, 1, '#dce0ee');

	rect(context, plane, 6, 8, 2, '#e8e8f0');
	rect(context, plane + 3, 4, 2, 6, '#e8e8f0');
	rect(context, cab, 193, 46, 7, '#e8c020');
	rect(context, cab + 6, 196, 34, 4, '#2a3448');
	rect(context, cab + 19, 190, 8, 3, '#f0f0e0');
}
