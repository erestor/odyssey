import { dither, ellipse, polygon, rect } from '../../engine/paint.js';
import { track } from '../maps.js';
import { paintLinoleum, paintOn, plane } from '../view.js';

//a classroom off the school corridor: a teacher at the blackboard, students at their desks and the door back.
//It is seen in through its door, which is in the right wall near the front of the room: the wall with the windows is opposite,
//the front wall with the blackboard runs off to the right and the students face it from the left.
export const corner = 200,
	floor = 100,
	frontWall = plane(corner, floor, 80, 320, 150, 170);

const ceiling = 20,
	windows = [12, 110],
	board = [0.12, 0.8, 0.35, 0.8], //from, to, low, high
	//who sits in the rows when the subject has no students of its own, each with a sweater, trousers, hair and maybe long hair or a stripe
	quiet = [
		{ shirt: '#6c4c8c', pants: '#3c4c70', hair: '#3a2010' },
		{ shirt: '#b84840', pants: '#505058', hair: '#c8a048', long: true },
		{ shirt: '#3c6ca0', pants: '#3c4c70', hair: '#202020', stripe: '#e0d8c0' },
		{ shirt: '#5c8c50', pants: '#604830', hair: '#8a4a20', long: true },
		{ shirt: '#c89838', pants: '#3c4c70', hair: '#3a2010' },
		{ shirt: '#48506c', pants: '#505058', hair: '#6a4a2a', stripe: '#c84848' },
		{ shirt: '#a84868', pants: '#3c4c70', hair: '#202020', long: true },
		{ shirt: '#d8d0b8', pants: '#604830', hair: '#b07830', stripe: '#3c6ca0' },
		{ shirt: '#3c8080', pants: '#3c4c70', hair: '#4a3018' }
	];

//what differs between the subjects: paint adds to the walls, chalk writes on the blackboard, desk puts things on the desk of a student
//and bench on the teacher's. All but paint are drawn again and again, with the time. In a noisy class every other student whispers,
//and one who copies leans over to the desk in front.
export function classroom({ name, blackboard, students, paint, chalk, desk, bench, pupils = quiet, noisy = false }) {
	return {
		name,
		music: 'school',
		background: (context, width, height) => {
			paintBackground(context, width, height);
			paint(context);
		},
		walkArea: [234, 120, 306, 152, 316, 199, 4, 199, 4, 172, 196, 172, 234, 166],
		scaling: { top: 108, topScale: 0.92, bottom: 199, bottomScale: 1.1 },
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
				draw: paintFrame,
				walkTo: { x: 160, y: 194, dir: 'S' },
				exit: { room: 'schoolCorridor', entry: name.toLowerCase() }
			},
			{
				id: 'blackboard',
				name: 'Blackboard',
				polygon: [[0, 3], [1, 3], [1, 2], [0, 2]].flatMap(([along, up]) => frontWall(board[along], board[up])),
				baseline: 1,
				draw: chalk,
				look: g => g.say(typeof blackboard === 'function' ? blackboard(g) : blackboard)
			},
			{
				id: 'students',
				name: 'Students',
				x: 14,
				y: 88,
				width: 172,
				height: 76,
				baseline: 2,
				draw: (context, time, g) => {
					paintRain(context, time, g);
					for (const [index, pupil] of pupils.entries()) {
						const x = 22 + index % 3 * 54 + Math.floor(index / 3) * 6,
							y = 124 + Math.floor(index / 3) * 20;

						paintStudent(context, x, y, pupil, index, time, noisy);
						desk(context, x, y, index, time);
					}
				},
				look: g => g.say(students)
			},
			{
				id: 'bench',
				x: 0,
				y: 0,
				width: 0,
				height: 0,
				baseline: 162,
				draw: (context, time, g) => {
					paintBench(context);
					bench(context, time, g);
				}
			}
		]
	};
}

function paintFrame(context) {
	for (const [x, y, width, height] of [[0, 0, 320, 5], [0, 0, 8, 200], [312, 0, 8, 200]])
		rect(context, x, y, width, height, '#4c2e18');
	rect(context, 2, 2, 1, 198, '#7c4c28');
	rect(context, 317, 2, 1, 198, '#7c4c28');
	rect(context, 7, 5, 1, 191, '#2c180c');
	rect(context, 312, 5, 1, 191, '#2c180c');
	rect(context, 8, 4, 304, 1, '#2c180c');
	rect(context, 8, 196, 304, 4, '#6c5040');
	rect(context, 8, 196, 304, 1, '#a08464');
}

function paintBackground(context, width) {
	paintLinoleum(context, [floor, 107, 117, 131, 150, 175, 200], 150);
	rect(context, 0, 0, width, ceiling, '#e8e4d4');
	for (const x of [40, 130]) {
		rect(context, x, 10, 54, 4, '#b8b4a4');
		rect(context, x + 2, 10, 50, 2, '#ffffff');
	}

	dither(context, 0, ceiling, corner, floor - ceiling, '#dcd8c4', '#d0ccb6', 0.25);
	rect(context, 0, ceiling, corner, 2, '#f4f0e4');
	dither(context, 0, 76, corner, floor - 76, '#7a9c7a', '#6c8e6c', 0.2);
	rect(context, 0, 75, corner, 1, '#3c5c44');
	rect(context, 0, floor - 3, corner, 3, '#5c4030');

	paintOn(context, frontWall, 0, 1, 0, 1, '#ccc8b2', '#c0bca6', 0.25);
	paintOn(context, frontWall, 0, 1, 0.975, 1, '#e4e0d0');
	paintOn(context, frontWall, 0, 1, 0, 0.3, '#6c8e6c', '#608260', 0.2);
	paintOn(context, frontWall, 0, 1, 0.3, 0.312, '#34543c');
	paintOn(context, frontWall, 0, 1, 0, 0.035, '#503828');

	for (const x of windows)
		paintWindow(context, x);

	const [from, to, low, high] = board;
	paintOn(context, frontWall, from - 0.02, to + 0.015, low - 0.025, high + 0.02, '#8c5c34');
	paintOn(context, frontWall, from, to, low, high, '#24483a', '#2a5040', 0.3);
	paintOn(context, frontWall, from - 0.01, to + 0.01, low - 0.03, low - 0.01, '#b47c48');
	paintOn(context, frontWall, 0.62, 0.69, low - 0.01, low + 0.012, '#e8c850');
}

//the park in autumn behind the panes, and two plants that do not like it here
function paintWindow(context, x) {
	rect(context, x - 1, 29, 32, 45, '#b0ac98');
	rect(context, x, 30, 30, 43, '#f8f6ec');
	rect(context, x + 2, 32, 26, 39, '#a8cce8');
	context.save();
	context.beginPath();
	context.rect(x + 2, 32, 26, 39);
	context.clip();
	for (const [dx, y, size, color] of [[6, 64, 6, '#b0642a'], [14, 60, 7, '#d09838'], [23, 63, 5, '#7a7a34'], [18, 68, 6, '#b87030'],
		[8, 70, 6, '#c88830']])
		ellipse(context, x + dx, y, size, size, color);
	context.restore();

	rect(context, x + 14, 32, 2, 39, '#f8f6ec');
	rect(context, x + 2, 43, 26, 1, '#f8f6ec');
	rect(context, x + 12, 55, 1, 4, '#909080');
	rect(context, x - 3, 73, 36, 3, '#fffcf0');
	rect(context, x - 3, 76, 36, 1, '#9c9884');
	for (const [dx, leaf] of [[4, '#7c8438'], [22, '#94702c']]) {
		rect(context, x + dx, 69, 5, 4, '#b06038');
		rect(context, x + dx + 2, 63, 1, 6, leaf);
		track(context, [[x + dx + 2, 64], [x + dx - 1, 67]], leaf, 1);
		track(context, [[x + dx + 2, 63], [x + dx + 5, 67]], leaf, 1);
	}
}

//the weather outside, once it rains
function paintRain(context, time, g) {
	if (!g.flag('raining'))
		return;

	for (const x of windows) {
		for (const pane of [x + 2, x + 16]) {
			rect(context, pane, 32, 12, 31, '#38405890');
			for (let drop = 0; drop < 5; drop++)
				rect(context, pane + 1 + drop * 7 % 10, 32 + (time / 25 + drop * 13) % 28, 1, 3, '#c8d4e8a0');
		}
	}
}

//a student from the side, sitting on a chair at a desk with a notebook; the feet are at y. Some write, some whisper to the one behind.
function paintStudent(context, x, y, { shirt, pants, hair, long, stripe, copies }, index, time, noisy) {
	const whispers = !copies && (noisy ? index % 2 === 1 && (time + index * 1900) % 8000 < 5500 : index % 4 === 1 && time % 9000 < 3500),
		lean = copies && time % 7000 < 4500 ? 4 : 0,
		writing = whispers ? 0 : Math.round(Math.sin(time / 130 + index * 2) * (Math.sin(time / 1700 + index) > -0.3 ? 1 : 0)),
		//the head is drawn looking to the right and turned round for a whisper
		head = (left, top, wide, tall, color) => rect(context, whispers ? x + 8 - left - wide : x + left + lean, y - top, wide, tall, color);

	rect(context, x - 3, y - 23, 2, 23, '#8c6038');
	rect(context, x - 3, y - 23, 2, 8, '#b88450');
	rect(context, x - 3, y - 9, 12, 2, '#b88450');
	rect(context, x + 7, y - 7, 2, 7, '#8c6038');
	rect(context, x, y - 13, 12, 4, pants);
	rect(context, x + 9, y - 10, 3, 9, pants);
	rect(context, x + 9, y - 2, 6, 2, '#2c2420');
	rect(context, x, y - 25, 8, 13, shirt);
	if (stripe)
		rect(context, x, y - 20, 8, 2, stripe);
	rect(context, x, y - 25, 2, 13, '#00000028');

	head(2, 27, 4, 3, '#d8a080');
	head(1, 34, 7, 8, '#e8b898');
	head(8, 31, 1, 2, '#e8b898');
	head(6, 32, 1, 2, '#202020');
	head(6, 28, 2, 1, whispers && Math.floor(time / 160) % 2 ? '#602020' : '#c07868');
	head(0, 36, 8, 3, hair);
	head(0, 34, 3, long ? 13 : 5, hair);

	//the desk, then the arm on it
	rect(context, x + 14, y - 13, 2, 13, '#50585c');
	rect(context, x + 36, y - 13, 2, 13, '#50585c');
	polygon(context, [x + 14, y - 19, x + 42, y - 19, x + 40, y - 15, x + 11, y - 15], '#d0a468');
	rect(context, x + 11, y - 15, 29, 2, '#94683c');
	polygon(context, [x + 17, y - 18, x + 25, y - 18, x + 24, y - 15, x + 15, y - 15], '#f8f6ec');
	track(context, [[x + 4, y - 22], [x + 7, y - 16], [x + 14 + writing, y - 16]], shirt, 3);
	rect(context, x + 15 + writing, y - 18, 3, 3, '#e8b898');
	if (!whispers)
		rect(context, x + 18 + writing, y - 20, 1, 3, '#2848a0');
}

//the teacher's bench between the blackboard and the class, with its top at the height of the hands
function paintBench(context) {
	polygon(context, [224, 106, 229, 140, 229, 163, 224, 124], '#8c8c80');
	rect(context, 200, 140, 29, 23, '#c8c8bc');
	for (let y = 140; y < 163; y += 6)
		rect(context, 200, y, 29, 1, '#a0a094');
	for (let x = 206; x < 229; x += 6)
		rect(context, x, 142, 1, 21, '#a0a094');
	rect(context, 200, 160, 29, 3, '#5c5c54');
	polygon(context, [201, 106, 224, 106, 230, 141, 199, 141], '#ecece4', '#e0e0d6', 0.3);
	rect(context, 199, 140, 31, 2, '#b0b0a4');
}
