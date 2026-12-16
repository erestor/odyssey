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
