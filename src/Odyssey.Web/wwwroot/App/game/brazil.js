import { dither, ellipse, gradient, rect } from '../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from './brno.js';

//shared parts of the Brazil screens: the ground, the exits at the sides, which lead to the jungle map by default, and the jungle behind
export const groundFloor = streetFloor;

export const groundRoom = streetRoom;

export function jungleExit(id, name, side, room = 'jungleMap', entry = undefined) {
	return sideExit(id, name, side, room, entry);
}

export function paintJungle(context, width) {
	gradient(context, 0, 0, width, groundFloor, ['#70a8d8', '#a0c8e0', '#d0e0c0']);
	for (let x = -10; x < width; x += 36) {
		rect(context, x + 14, 70, 6, groundFloor - 70, '#5a3a1a');
		ellipse(context, x + 17, 64, 26, 22, '#2a6a2a', '#3a8a3a', 0.4);
	}
}

export function paintGround(context, width, height, light = '#a8885a', dark = '#987848') {
	dither(context, 0, groundFloor, width, height - groundFloor, light, dark, 0.4);
}
