import { dither, polygon, rect, seeded } from '../../engine/paint.js';

//a classroom off the school corridor: a teacher at the blackboard, students at their desks and the door back.
//It is seen in through its door, which is in the right wall near the front of the room: the wall with the windows is opposite,
//the front wall with the blackboard runs off to the right and the students face it from the left.
const corner = 200,
	floor = 100,
	frontWall = (along, up = 0) => [corner + 120 * along, floor + 50 * along - up * (80 + 90 * along)],
	board = [...frontWall(0.12, 0.8), ...frontWall(0.8, 0.8), ...frontWall(0.8, 0.35), ...frontWall(0.12, 0.35)],
	shirts = ['#4a3a5a', '#8a3030', '#3a5a8a', '#5a7a4a', '#a08a4a'],
	hairs = ['#3a2010', '#6a4a2a', '#c8a848', '#202020'];

export function classroom({ name, blackboard, students, extra = [] }) {
	return {
		name,
		music: 'school',
		background: paintBackground,
		walkArea: [196, 108, 306, 152, 316, 199, 4, 199, 4, 172, 190, 172],
		scaling: { top: 108, topScale: 0.75, bottom: 199, bottomScale: 1.1 },
		entries: {
			door: { x: 160, y: 190, dir: 'N', sound: 'door' }
		},
		objects: [
			{
				//the frame of the door the room is seen through, in front of everybody
				id: 'door',
				name: 'Corridor',
				polygon: [0, 188, 320, 188, 320, 199, 0, 199],
				baseline: 1000,
				draw: context => {
					rect(context, 0, 0, 320, 5, '#3a2414');
					rect(context, 0, 0, 8, 200, '#3a2414');
					rect(context, 312, 0, 8, 200, '#3a2414');
					rect(context, 8, 196, 304, 4, '#5a4030');
				},
				walkTo: { x: 160, y: 194, dir: 'S' },
				exit: { room: 'schoolCorridor', entry: name.toLowerCase() }
			},
			{
				id: 'blackboard',
				name: 'Blackboard',
				polygon: board,
				look: g => g.say(typeof blackboard === 'function' ? blackboard(g) : blackboard)
			},
			{
				id: 'students',
				name: 'Students',
				x: 14,
				y: 96,
				width: 172,
				height: 70,
				look: g => g.say(students)
			},
			...extra
		]
	};
}

function paintBackground(context, width, height) {
	//the wall with the windows, the front wall with the blackboard and the floor
	dither(context, 0, 0, corner, floor, '#d8d0c0', '#c8c0b0', 0.25);
	for (let x = 20; x < corner - 40; x += 60) {
		rect(context, x, 34, 40, 44, '#f0f0e8');
		rect(context, x + 2, 36, 17, 40, '#a8c8e0');
		rect(context, x + 21, 36, 17, 40, '#a8c8e0');
	}

	polygon(context, [...frontWall(0), ...frontWall(1), ...frontWall(1, 1), ...frontWall(0, 1)], '#c8c0b0', '#b8b0a0', 0.25);
	polygon(context, [0, floor, corner, floor, width, 150, width, height, 0, height], '#8a7a6a', '#7a6a5a', 0.3);
	polygon(context, board, '#2a4a3a');
	for (let line = 0; line < 4; line++) {
		const up = 0.72 - line * 0.08;
		polygon(context, [...frontWall(0.2, up), ...frontWall(0.5 + line % 2 * 0.2, up), ...frontWall(0.5 + line % 2 * 0.2, up - 0.02),
			...frontWall(0.2, up - 0.02)], '#e8e8e0');
	}

	//the students at their desks, all facing the blackboard
	const random = seeded(13);
	for (let row = 0; row < 3; row++) {
		for (let column = 0; column < 3; column++) {
			const x = 24 + column * 54 + row * 6,
				y = 122 + row * 20;

			rect(context, x, y - 14, 9, 14, shirts[Math.floor(random() * shirts.length)]);
			rect(context, x + 1, y - 22, 7, 8, '#d0986c');
			rect(context, x, y - 23, 7, 3, hairs[Math.floor(random() * hairs.length)]);
			rect(context, x + 8, y - 10, 22, 3, '#8a6a4a');
			rect(context, x + 27, y - 7, 2, 7, '#6a4a2a');
		}
	}
}
