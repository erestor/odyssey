import { blend, clipped, ellipse, fade, finish, glow, polygon, ramp, rect, seeded } from '../../engine/paint.js';
import { dusk, lettering, paintDuskCloud } from '../view.js';

//the towers are seen from the street and lean together towards a point high above the screen
const middle = 160,
	rise = 200,
	lean = y => (y + rise) / (200 + rise),
	//the cab's way: where it comes from, where it stops with its back door at the entrance and where it goes, and how long each part takes
	cab = { from: -165, stop: 115, to: 325, arriving: 3000, standing: 2400, leaving: 2400 };

//the letters of the company's name on the flag, by their rows
const logo = {
	M: ['##..##', '######', '######', '##..##', '##..##', '##..##', '##..##'],
	A: ['.###.', '##.##', '##.##', '#####', '##.##', '##.##', '##.##'],
	C: ['.####', '##...', '##...', '##...', '##...', '##...', '.####'],
	R: ['####.', '##.##', '##.##', '####.', '##.##', '##.##', '##.##'],
	O: ['.###.', '##.##', '##.##', '##.##', '##.##', '##.##', '.###.'],
	S: ['.####', '##...', '##...', '.###.', '...##', '...##', '####.'],
	P: ['####.', '##.##', '##.##', '####.', '##...', '##...', '##...'],
	E: ['#####', '##...', '##...', '####.', '##...', '##...', '#####']
};

//when the cab came; it only places what is painted, so it is not kept in the saved game
let arrival = -Infinity;

//prologue: the tallest of three skyscrapers, with the Macrospore sign
export default {
	name: 'rooms.headquarters',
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
		arrival = g.time;
		//the shot takes its time, also when a click puts the caption away
		await g.cutscene(() => Promise.all([g.narrate('headquarters.macrosporeHeadquarters', 4500), g.wait(8900)])); //Macrospore headquarters.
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

//a cloud passing over the glass, the warning light, the flag, the traffic light, a plane high above and the cab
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

	paintFlag(context, 234, 118, time);
	const phase = Math.floor(time / 2500) % 3;
	[['#f04030', '#4a1a16'], ['#f0c030', '#4a3c12'], ['#40d060', '#143a1e']].forEach(([on, off], light) =>
		rect(context, 260, 150 + light * 6, 4, 4, light === phase ? on : off));

	//the plane passes behind the antennas, the dish and the warning light
	const sky = [[0, 0, 133, 20], [141, 0, 7, 20], [153, 0, 19, 20], [173, 0, 147, 20], [133, 0, 8, 8], [148, 2, 2, 8], [151, 2, 2, 8]];
	clipped(context, sky, () => paintPlane(context, Math.floor(time / 70) % 480 - 60, 9, time));
	paintCabRide(context, time - arrival);
}

//the company's flag with its top left corner at the pole: its name in slanted red letters, the first half of them cut by the lines
//that run into them from the pole. It waves the more the farther it is from the pole, with its folds in the shade
function paintFlag(context, x, y, time) {
	const wide = 73,
		cloth = ['#ece8e4', '#dcd8da', '#ccc8d0'],
		wave = column => Math.sin(time / 260 - column / 13),
		lift = column => y + Math.round(wave(column) * Math.min(1.6, column / 10)),
		dot = (column, row, color) => rect(context, x + column, lift(column) + 4 + row, 1, 1, color);

	for (let column = 0; column < wide; column++)
		rect(context, x + column, lift(column), 1, 15, cloth[Math.floor(Math.max(0, wave(column + 8)) * 2.9)]);

	for (const [row, length] of [[1, 6], [3, 6], [5, 5]]) {
		for (let column = 1; column <= length; column++)
			dot(column, row, '#e03038');
	}

	let left = 8;
	for (const [index, letter] of [...'MACROSPORE'].entries()) {
		for (const [row, dots] of logo[letter].entries()) {
			const cut = index < 5 && (row === 2 || row === 4);
			for (let column = 0; column < dots.length; column++) {
				if (dots[column] === '#')
					dot(left + column + Math.floor((6 - row) / 3), row, cut ? '#f0948e' : '#e03038');
			}
		}

		left += logo[letter][0].length + 1;
	}
}

//the cab slows down to the entrance and stands there while its fare gets out on the far side, then drives on with an empty back seat
function paintCabRide(context, age) {
	const { from, stop, to, arriving, standing, leaving } = cab,
		left = age - arriving - standing,
		coming = 1 - Math.min(1, age / arriving),
		going = Math.max(0, left / leaving),
		out = age - arriving - 900; //the fare first pays, then leans to the door

	if (going < 1)
		paintCab(context, Math.round(stop + (from - stop) * coming * coming + (to - stop) * going * going), out < 0 ? 0 : out < 300 ? 2 : null);
}

//an airliner high above, seen from below and flying to the right, with its tail at x
function paintPlane(context, x, y, time) {
	for (let trail = 0; trail < 9; trail++) {
		rect(context, x - 5 - trail * 5, y - 3, 3, 1, fade('#f0e4dc', 0.7 - trail * 0.07));
		rect(context, x - 5 - trail * 5, y + 2, 3, 1, fade('#f0e4dc', 0.7 - trail * 0.07));
	}

	//the wings and the tailplane swept back on both sides, the engines under the wings, and the belly in the last sun
	for (const side of [-1, 1]) {
		polygon(context, [x + 15, y, x + 10, y, x + 5, y + side * 8, x + 7, y + side * 8], '#b4b8cc');
		polygon(context, [x + 3, y, x + 1, y, x - 2, y + side * 4, x, y + side * 4], '#b4b8cc');
		rect(context, x + 10, y + side * 3 - (side < 0 ? 1 : 0), 3, 1, '#6a7088');
	}

	polygon(context, [x, y, x + 2, y - 1, x + 22, y - 1, x + 25, y, x + 22, y + 1, x + 2, y + 1], '#e8c8a8');
	rect(context, x + 3, y, 19, 1, '#c8a088');
	if (Math.floor(time / 600) % 2)
		rect(context, x + 12, y, 1, 1, '#f04030');
}

//a yellow cab going by close to the camera, so that the bottom of the screen cuts it off at the door handles; its back is at x.
//The fare on the back seat leans to the door by so many pixels, or is null once he is out
function paintCab(context, x, fare) {
	const yellow = '#e8c020',
		shade = '#b08c14',
		glass = '#26324a';

	//the trunk, the cabin and the hood, with the last light along the roof
	polygon(context, [x, 191, x + 6, 188, x + 30, 188, x + 42, 174, x + 86, 174, x + 100, 188, x + 132, 190, x + 138, 194, x + 138, 200,
		x, 200], yellow);
	rect(context, x + 43, 174, 43, 1, '#f8e480');
	rect(context, x + 6, 188, 24, 1, '#f8e480');
	rect(context, x + 100, 188, 32, 1, '#f8e480');
	rect(context, x, 197, 138, 3, shade);

	//the windows with the driver and a fare behind him, and the pillars between them
	polygon(context, [x + 33, 188, x + 44, 176, x + 60, 176, x + 60, 188], glass);
	polygon(context, [x + 63, 176, x + 85, 176, x + 96, 188, x + 63, 188], glass);
	polygon(context, [x + 86, 176, x + 85, 176, x + 96, 188, x + 97, 188], '#4a5c80');
	if (fare !== null) {
		ellipse(context, x + 51 - fare, 183 + fare, 3, 4 - fare, '#10141c');
		rect(context, x + 47 - fare, 186, 9, 2, '#10141c');
	}

	ellipse(context, x + 76, 182, 3, 4, '#10141c');
	rect(context, x + 72, 186, 9, 2, '#10141c');
	rect(context, x + 84, 184, 5, 1, '#10141c');
	polygon(context, [x + 46, 177, x + 50, 177, x + 42, 186, x + 38, 186], fade('#a8c0e8', 0.25));
	polygon(context, [x + 66, 177, x + 69, 177, x + 61, 187, x + 58, 187], fade('#a8c0e8', 0.25));

	//the sign on the roof, the chequered band along the doors, the door gaps and the handles
	rect(context, x + 53, 164, 25, 9, '#f8f0c8');
	rect(context, x + 53, 164, 25, 1, '#fffce8');
	rect(context, x + 52, 173, 27, 1, '#3a3a40');
	lettering(context, 'TAXI', x + 55, 165, '#1a1a1e');
	for (let square = 0; square < 46; square++)
		rect(context, x + square * 3, 191 + square % 2 * 2, 3, 2, square * 3 < 30 || square * 3 > 100 ? shade : '#1a1a1e');

	rect(context, x + 30, 190, 72, 1, shade);
	rect(context, x + 61, 188, 1, 12, shade);
	rect(context, x + 31, 189, 1, 11, shade);
	rect(context, x + 98, 189, 1, 11, shade);
	rect(context, x + 54, 196, 5, 1, '#d8dce4');
	rect(context, x + 90, 196, 5, 1, '#d8dce4');

	//the lights: red behind, and in front the headlamp throwing its light ahead
	rect(context, x, 192, 2, 4, '#e03828');
	rect(context, x + 136, 194, 2, 3, '#fff4c8');
	glow(context, x + 140, 196, 18, 8, '#f8e8b0', 0.5, 8);
}
