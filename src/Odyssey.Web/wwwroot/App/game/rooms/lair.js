import { dither, polygon, rect, seeded } from '../../engine/paint.js';

//the lair is seen from above the door: two walls meet in the far corner, the drives stand along the left one
//and the screens and the desk along the right one. A point on a wall is given by how far it is from the corner (0-1)
//and how high up the wall (0-1).
const corner = 190,
	leftWall = (along, up) => [corner * (1 - along), 90 + 40 * along - up * (70 + 35 * along)],
	rightWall = (along, up) => [corner + 130 * along, 90 + 35 * along - up * (70 + 25 * along)],
	desk = [214, 104, 286, 120, 272, 138, 200, 122],
	monitors = [0.2, 0.46, 0.72];

//the blinking drives of the lair, also seen when the officers search it after the arrest
export const drives = {
	id: 'drives',
	x: 0,
	y: 0,
	width: 190,
	height: 130,
	draw: (context, time) => {
		const random = seeded(Math.floor(time / 200));
		for (let i = 0; i < 12; i++) {
			const [x, y] = leftWall(0.11 + Math.floor(i / 2) * 0.15 + i % 2 * 0.05, 0.72);
			rect(context, Math.round(x), Math.round(y), 3, 2, random() < 0.5 ? '#40ff40' : '#104010');
		}
	}
};

//the screens on the bench, where lines of a copy in progress come and go
export const screens = {
	id: 'screens',
	x: 190,
	y: 0,
	width: 130,
	height: 130,
	draw: (context, time) => {
		const random = seeded(Math.floor(time / 300));
		for (const monitor of monitors) {
			for (let line = 0; line < 3; line++) {
				const up = 0.52 - line * 0.07;
				paintOn(context, rightWall, monitor + 0.03, monitor + 0.05 + random() * 0.1, up, up + 0.03, '#40e060');
			}
		}
	}
};

//prologue cutaway: the Pirate's lair in the dark, where only his hands are seen labelling the disks in the light of the desk
export default {
	name: 'A lair in Brno',
	music: 'lair',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		drives,
		screens
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('Meanwhile, somewhere in Brno...');
			await g.wait(1800);
		});
		await g.goTo('boardroom', 'table');
	}
};

//the walls of drives and screens, the desk and the boxes of disks with the Dark Force label
export function paintLair(context, width, height) {
	polygon(context, [0, 0, corner, 0, corner, 90, 0, 130], '#26262f', '#1c1c26', 0.4);
	polygon(context, [corner, 0, width, 0, width, 125, corner, 90], '#1e1e28', '#16161e', 0.4);
	polygon(context, [0, 130, corner, 90, width, 125, width, height, 0, height], '#3a2a1a', '#30221a', 0.3);
	for (let rack = 0; rack < 6; rack++)
		paintOn(context, leftWall, 0.08 + rack * 0.15, 0.19 + rack * 0.15, 0.2, 0.85, '#3a3a44');

	paintOn(context, rightWall, 0.12, 0.98, 0.2, 0.26, '#4a3a2a');
	for (const monitor of monitors) {
		paintOn(context, rightWall, monitor, monitor + 0.18, 0.28, 0.62, '#c8c0b0');
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.32, 0.58, '#0a2010');
	}

	paintDesk(context, '#6a4a2a');
	for (let stack = 0; stack < 4; stack++) {
		for (let box = 0; box <= stack % 2; box++) {
			const x = 30 + stack * 32, y = 128 - stack * 7 - box * 20;
			rect(context, x, y, 26, 20, box ? '#7a6a4a' : '#6a5a3a');
			rect(context, x + 4, y + 5, 18, 7, '#202020');
			rect(context, x + 6, y + 7, 14, 3, '#c02020');
		}
	}
}

function paintDesk(context, color) {
	polygon(context, [200, 122, 272, 138, 272, 150, 200, 134], '#4a3018');
	polygon(context, [272, 138, 286, 120, 286, 132, 272, 150], '#3a2410');
	polygon(context, desk, color);
}

//a rectangle on a wall, between two distances from the corner and two heights
function paintOn(context, wall, from, to, low, high, color) {
	polygon(context, [...wall(from, high), ...wall(to, high), ...wall(to, low), ...wall(from, low)], color);
}

function paintBackground(context, width, height) {
	paintLair(context, width, height);

	//the dark, and the desk in the light of its lamp with the Pirate's hands putting on a label
	context.globalAlpha = 0.72;
	rect(context, 0, 0, width, height, '#000008');
	context.globalAlpha = 1;
	paintDesk(context, '#8a6a3a');
	dither(context, 238, 114, 12, 9, '#202060', '#2a2a70', 0.3);
	rect(context, 240, 116, 8, 3, '#c02020');
	rect(context, 227, 116, 10, 5, '#d0986c');
	rect(context, 251, 121, 10, 5, '#d0986c');
	rect(context, 219, 113, 9, 6, '#5a4a6a');
	rect(context, 260, 124, 9, 6, '#5a4a6a');
}
