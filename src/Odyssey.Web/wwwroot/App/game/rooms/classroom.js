import { dither, rect, speckle } from '../../engine/paint.js';

//a classroom off the school corridor: a teacher at the blackboard, students at their desks and the door back
const floor = 150;

export function classroom({ name, blackboard, students, extra = [] }) {
	return {
		name,
		music: 'school',
		background: paintBackground,
		walkArea: [0, floor, 320, floor, 320, 199, 0, 199],
		scaling: { top: floor, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
		entries: {
			door: { x: 30, y: 182, dir: 'E', sound: 'door' }
		},
		objects: [
			{
				id: 'door',
				name: 'Corridor',
				polygon: [0, floor, 14, floor, 14, 199, 0, 199],
				walkTo: { x: 10, y: 182, dir: 'W' },
				exit: { room: 'schoolCorridor', entry: name.toLowerCase() }
			},
			{
				id: 'blackboard',
				name: 'Blackboard',
				x: 100,
				y: 30,
				width: 120,
				height: 50,
				look: g => g.say(typeof blackboard === 'function' ? blackboard(g) : blackboard)
			},
			{
				id: 'students',
				name: 'Students',
				x: 40,
				y: 110,
				width: 240,
				height: 30,
				look: g => g.say(students)
			},
			...extra
		]
	};
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, floor, '#d8d0c0', '#c8c0b0', 0.25);
	rect(context, 100, 30, 120, 50, '#2a4a3a');
	speckle(context, 104, 34, 112, 42, '#e8e8e0', 40, 5);
	for (let x = 40; x < 280; x += 60)
		rect(context, x, 126, 44, 6, '#8a6a4a');

	speckle(context, 40, 110, 240, 16, '#4a3a5a', 60, 13);
	dither(context, 0, floor, width, height - floor, '#8a7a6a', '#7a6a5a', 0.3);
}
