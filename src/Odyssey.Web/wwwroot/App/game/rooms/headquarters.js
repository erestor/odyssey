import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded } from '../../engine/paint.js';
import { dusk, lettering, paintDuskCloud } from '../view.js';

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
	//the same late afternoon as over Manhattan, with the sun low on the left
	blend(context, 0, 0, width, height, dusk, 48);
	for (const [x, y, length] of [[8, 30, 70], [236, 18, 80], [250, 52, 50]])
		paintDuskCloud(context, x, y, length, -60);

	//two towers of stone, their tops in the last sun and their feet in the shade of the street, with the inner sides seen from below,
	//and the tallest between them, of dark glass that mirrors the sky
	paintSide(context, height, -76, 8, 84, ['#7a6c6a', '#3e3a44', '#22222c']);
	paintSide(context, height, 84, -8, 70, ['#e8c098', '#a08a7c', '#4a4650']);
	paintTower(context, height, -150, -76, 84, ['#d8b48c', '#9a8c7c', '#4a4a54'], ['#5a6888', '#2a3040'], 4, false);
	paintTower(context, height, 84, 156, 70, ['#c8b0a0', '#828490', '#3a3c4a'], ['#5a6888', '#2a3040'], 4, false);
	paintTower(context, height, -66, 66, 16, ['#4a5c88', '#2a344c', '#141a28'], ['#9ab0d8', '#5a6c98', '#2a3a58', '#1a2232'], 6, true);

	//the sign glowing red in the dusk, and on the roof the antennas and a dish
	glow(context, 160, 26, 50, 18, '#f05040', 0.6);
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

	glow(context, 160, 194, 44, 14, '#f0d890', 0.6);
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
		glow(context, side > 0 ? x + 11 : x - 9, 152, 26, 18, '#f0e0a0', 0.7);
	}

	rect(context, 261, 168, 2, 32, '#2a2e38');
	rect(context, 257, 148, 10, 22, '#1a1e26');
	finish(context, width, height, { light: '#f8d8a8', shade: '#1a2048', tone: 0.2, vignette: 0.4, colors: 192 });
}

//a tower between two distances from the middle at street level, up to the y of its top, with rows of windows. Its face and its
//windows are shaded from the top down through the colors given. A glazed one is nearly all window, with the boardroom's floor lit at the top.
function paintTower(context, height, left, right, top, face, glass, columns, glazed) {
	shadeUp(context, height, left, right, top, face);
	const pitch = (right - left) / columns,
		random = seeded(columns * 7 + top),
		panes = ramp(glass, 16);

	for (let y = top + 22, step = 6; y < height; y += step, step++) {
		for (let column = 0; column < columns; column++) {
			const x = middle + (left + pitch * (column + (glazed ? 0.08 : 0.3))) * lean(y),
				lit = random() < 0.14 || glazed && y === top + 22;

			rect(context, Math.round(x), y, Math.round(pitch * (glazed ? 0.84 : 0.4) * lean(y)), glazed ? step - 2 : Math.ceil(step / 2),
				lit ? '#f0d890' : panes[Math.floor((y - top) / (height - top) * panes.length)]);
		}
	}
}

//the side of a tower that is seen from the middle of the street, along its edge and depth wide at street level (less than 0 to the left)
function paintSide(context, height, edge, depth, top, colors) {
	shadeUp(context, height, Math.min(edge, edge + depth), Math.max(edge, edge + depth), top, colors);
}

//a surface between two distances from the middle at street level, up to the y of its top, shaded from the top down through the colors
function shadeUp(context, height, left, right, top, colors) {
	const outline = [middle + left, height, middle + right, height, middle + right * lean(top), top, middle + left * lean(top), top];
	polygon(context, outline, colors[1]);
	context.save();
	context.beginPath();
	for (let i = 0; i < outline.length; i += 2)
		context.lineTo(outline[i], outline[i + 1]);

	context.clip();
	blend(context, 0, top, middle * 2, height - top, colors, 24);
	context.restore();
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
	ellipse(context, 100 + cloud, 96, 26, 7, fade('#b8c4e0', 0.3));
	ellipse(context, 118 + cloud, 90, 16, 6, fade('#b8c4e0', 0.3));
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
