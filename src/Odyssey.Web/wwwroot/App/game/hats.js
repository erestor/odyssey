import { rect } from '../engine/paint.js';

//hats of the placeholder figures, painted on a head that starts at the row 0, has its eyes in the row 6 and is 8 pixels wide;
//there are 5 rows of room above it
const felt = '#16161e',
	edge = '#3a3a48';

//the cocked hat of the Emperor, worn with its corners over the shoulders, plain but for the cockade
export function emperorHat(context, facing) {
	if (facing === 'E') {
		rect(context, 6, -4, 5, 1, edge);
		rect(context, 4, -3, 8, 1, felt);
		rect(context, 3, -2, 10, 2, felt);
		rect(context, 2, 0, 12, 2, felt);
		rect(context, 1, 2, 14, 1, felt);
		paintCockade(context, 7, '#3050b0', '#f0f0f0', '#d03030');
		return;
	}

	paintBroad(context, edge);
	if (facing === 'S')
		paintCockade(context, 10, '#3050b0', '#f0f0f0', '#d03030');
}

//the cocked hat of a British officer, worn with a corner over the nose, edged with gold lace and with a plume
export function officerHat(context, facing) {
	if (facing === 'E') {
		paintBroad(context, '#c8a848');
		paintCockade(context, 7, '#c8a848', felt, '#c8a848');
	}
	else {
		paintEnd(context);
		rect(context, 7, -1, 2, 3, '#c8a848');
	}

	rect(context, 10, -5, 2, 3, '#f0f0f0');
	rect(context, 10, -2, 2, 2, '#d03030');
}

//the hat seen on its broad side, its corners hanging a little
function paintBroad(context, lace) {
	rect(context, 5, -4, 6, 1, lace);
	rect(context, 3, -3, 10, 1, lace);
	rect(context, 5, -3, 6, 1, felt);
	rect(context, 2, -2, 12, 1, felt);
	rect(context, 1, -1, 14, 1, felt);
	rect(context, 0, 0, 16, 3, felt);
	rect(context, 0, 3, 3, 1, felt);
	rect(context, 13, 3, 3, 1, felt);
	rect(context, 3, 2, 10, 1, lace);
}

//the hat seen on its end, one corner towards the camera
function paintEnd(context) {
	rect(context, 6, -4, 5, 2, felt);
	rect(context, 5, -2, 7, 2, felt);
	rect(context, 4, 0, 9, 3, felt);
	rect(context, 8, -3, 1, 5, edge);
}

function paintCockade(context, x, left, middle, right) {
	rect(context, x, -2, 1, 3, left);
	rect(context, x + 1, -2, 1, 3, middle);
	rect(context, x + 2, -2, 1, 3, right);
}

//feathers in a band, and the necklace of teeth below
export function chiefHat(context, facing) {
	for (const [x, y, color] of [[3, -2, '#3c8484'], [5, -4, '#c83c28'], [7, -5, '#e0a838'], [9, -4, '#c83c28'], [11, -2, '#3c8484']]) {
		rect(context, x, y, 2, 4 - y, color);
		rect(context, x, y, 1, 1, '#f0e4c8');
	}

	rect(context, 3, 2, 10, 2, '#24180c');
	rect(context, 4, 2, 8, 1, '#e0a838');
	if (facing === 'N')
		return;

	rect(context, 4, 13, 8, 1, '#24180c');
	for (let x = 4; x < 12; x += 2)
		rect(context, x, 14, 1, x === 6 || x === 8 ? 3 : 2, '#f0e4c8');
}

//a fisherman's hat in camouflage, and what else he has brought for a day off: the submachine gun on his back
export function anglerGear(context, facing) {
	paintGun(context, facing);

	const [left, wide] = facing === 'E' ? [3, 11] : [2, 12];
	rect(context, left + 2, -2, wide - 4, 3, '#6c7c40');
	rect(context, left, 1, wide, 2, '#4c5c2c');
	rect(context, left + 3, -2, 2, 2, '#4c5c2c');
	rect(context, left + 6, -1, 2, 2, '#948050');
	rect(context, left + 1, 1, 3, 1, '#948050');
	rect(context, left + wide - 4, 0, 1, 2, '#e04c3c');
}

//the guard's beret, pulled down on one side, and the same gun
export function guardGear(context, facing) {
	const east = facing === 'E';
	paintGun(context, facing);
	rect(context, 4, -2, east ? 7 : 8, 2, '#7c2c2c');
	rect(context, east ? 2 : 3, 0, 10, 2, '#7c2c2c');
	rect(context, 5, -2, 4, 1, '#a44840');
	rect(context, east ? 2 : 12, 1, 2, 3, '#5c1c20');
	if (facing !== 'N')
		rect(context, 9, 0, 2, 2, '#e0c048');
}

//a submachine gun on the back, with its strap across the chest
function paintGun(context, facing) {
	const steel = '#282c30',
		shine = '#70787c',
		strap = '#8c7848';

	if (facing === 'E') {
		rect(context, 2, 11, 3, 13, steel);
		rect(context, 3, 8, 1, 3, steel);
		rect(context, 0, 17, 2, 6, steel);
		rect(context, 2, 24, 2, 4, '#6c4828');
		rect(context, 4, 12, 1, 8, shine);
		rect(context, 5, 14, 2, 1, strap);
		rect(context, 7, 15, 2, 2, strap);
		rect(context, 9, 17, 2, 2, strap);
	}
	else if (facing === 'N') {
		for (let step = 0; step < 10; step++)
			rect(context, 2 + step, 26 - step, 3, 2, step < 3 ? '#6c4828' : steel);
		rect(context, 12, 13, 2, 4, steel);
		rect(context, 9, 21, 2, 5, steel);
	}
	else {
		rect(context, 12, 9, 2, 4, steel);
		for (let step = 0; step < 9; step++)
			rect(context, 11 - step, 13 + step, 2, 1, strap);
	}
}
