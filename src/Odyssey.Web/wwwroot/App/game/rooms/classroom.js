import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { outline, paintOn, paintShaded, plane } from '../view.js';

//a classroom off the school corridor: a teacher at the blackboard, students at their desks and the door back.
//It is seen in through its door, which is in the right wall near the front of the room: the wall with the windows is opposite,
//the front wall with the blackboard runs off to the right and the students face it from the left.
export const corner = 200,
	floor = 100,
	frontWall = plane(corner, floor, 80, 320, 150, 170);

const ceiling = 20,
	windows = [12, 110],
	board = [0.12, 0.8, 0.35, 0.8], //from, to, low, high
	//who sits in the rows when the subject has no students of its own, each with the look of a person (people.js) and maybe a stripe on the sweater
	quiet = [
		{ coat: '#6c4c8c', pants: '#3c4c70', hair: '#3a2010' },
		{ coat: '#b84840', pants: '#505058', hair: '#c8a048', cut: 'long', build: 'woman' },
		{ coat: '#3c6ca0', pants: '#3c4c70', hair: '#202020', stripe: '#e0d8c0' },
		{ coat: '#5c8c50', pants: '#604830', hair: '#8a4a20', cut: 'long', build: 'woman' },
		{ coat: '#c89838', pants: '#3c4c70', hair: '#3a2010' },
		{ coat: '#48506c', pants: '#505058', hair: '#6a4a2a', stripe: '#c84848' },
		{ coat: '#a84868', pants: '#3c4c70', hair: '#202020', cut: 'long', build: 'woman' },
		{ coat: '#d8d0b8', pants: '#604830', hair: '#b07830', stripe: '#3c6ca0' },
		{ coat: '#3c8080', pants: '#3c4c70', hair: '#4a3018' }
	],
	//where the student of the given place sits, the feet at y; a row behind starts a little to the right
	seat = index => [22 + index % 3 * 54 + Math.floor(index / 3) * 6, 124 + Math.floor(index / 3) * 20],
	sun = '#f8d8a8';

//what differs between the subjects: entry is the door in the corridor, paint adds to the walls, chalk writes on the blackboard,
//desk puts things on the desk of a student and bench on the teacher's. All but paint are drawn again and again, with the time.
//While noisy(g) is true the students shout, stand up and throw paper at each other, otherwise one who copies leans over to the desk in front.
//A lesson that goes on by itself is the chatter of the room.
export function classroom({ name, entry, blackboard, students, paint, chalk, desk, bench, pupils = quiet, noisy = () => false, chatter, onEnter }) {
	return {
		name,
		music: 'school',
		chatter,
		onEnter,
		background: (context, width, height) => {
			paintBackground(context, width, height, pupils);
			paint(context);
			//the light of the windows in the air, over what stands by the window wall
			for (const x of windows)
				polygon(context, [x + 2, 32, x + 28, 32, ...sunlit(x, 1, 32), ...sunlit(x, 0, 32), x + 2, 71], fade('#f8e0a8', 0.07));
			finish(context, width, height, { light: sun, shade: '#2a2430', tone: 0.18, vignette: 0.3, colors: 192 });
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
				name: 'classroom.door',
				polygon: [0, 188, 320, 188, 320, 199, 0, 199],
				baseline: 1000,
				draw: paintFrame,
				walkTo: { x: 160, y: 194, dir: 'S' },
				exit: { room: 'schoolCorridor', entry }
			},
			{
				id: 'blackboard',
				name: 'classroom.blackboard',
				polygon: [[0, 3], [1, 3], [1, 2], [0, 2]].flatMap(([along, up]) => frontWall(board[along], board[up])),
				baseline: 1,
				draw: chalk,
				look: g => g.say(typeof blackboard === 'function' ? blackboard(g) : blackboard)
			},
			{
				id: 'students',
				name: 'classroom.students',
				x: 14,
				y: 88,
				width: 172,
				height: 76,
				baseline: 2,
				draw: (context, time, g) => {
					paintRain(context, time, g);
					for (const [index, pupil] of pupils.entries()) {
						const [x, y] = seat(index);
						paintStudent(context, x, y, pupil, index, time, noisy(g));
						desk(context, x, y, index, time);
					}

					if (noisy(g))
						paintPaperBalls(context, time);
				},
				look: g => g.say(typeof students === 'function' ? students(g) : students)
			},
			{
				id: 'bench',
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

//The light: a clear autumn afternoon going to evening, with the sun low on the left beyond the windows, and the room seen against it.
//The panes are the brightest, the window wall round them is in its own shadow but for their glow, the sun lays the panes slanting
//across the floor towards the camera and catches the blackboard wall by the corner, and the room darkens towards the door.
function paintBackground(context, width, height, pupils) {
	paintFloor(context, width, height, pupils);

	//the ceiling, lit from below by the floor before the windows, with the lamps switched off
	paintShaded(context, [0, 0, 260, 0, corner, ceiling, 0, ceiling], ['#8c8474', '#b8ac94', '#dcd0b4'], 12);
	for (const x of [40, 130]) {
		rect(context, x, 10, 54, 4, '#8c8270');
		rect(context, x + 2, 10, 50, 2, '#d0c8b4');
		rect(context, x + 2, 12, 50, 1, fade(sun, 0.4));
	}

	//the window wall, a little darker under the ceiling and in the green dado, with the glass glowing on the plaster round it
	blend(context, 0, ceiling, corner, 75 - ceiling, ['#d6c8a4', '#e8d8b2', '#e0cca4'], 12);
	blend(context, 0, 75, corner, floor - 75, ['#668a64', '#749a70', '#6a946a'], 8);
	for (const x of windows)
		glow(context, x + 15, 52, 46, 42, '#fce4b8', 0.6, 16);

	rect(context, 0, ceiling, corner, 2, '#d8ccb0');
	rect(context, 0, 75, corner, 1, '#2e4232');
	rect(context, 0, floor - 3, corner, 3, '#3e2c20');
	rect(context, 0, floor - 3, corner, 1, '#5e4430');

	//the blackboard wall, which the sun catches by the corner, dark towards the door
	paintShaded(context, outline(frontWall, 0, 1, 0.3, 1), ['#e8d8b2', '#e0cca4', '#b89c74', '#7c6a50'], 16, true);
	paintShaded(context, outline(frontWall, 0, 1, 0, 0.3), ['#749a70', '#6a946a', '#46664a', '#2e4432'], 16, true);
	glow(context, 214, 70, 30, 46, '#f8dcb0', 0.4, 12);
	paintOn(context, frontWall, 0, 1, 0.975, 1, fade('#f8ecd0', 0.5));
	paintOn(context, frontWall, 0, 1, 0.3, 0.312, '#2a3e2c');
	paintOn(context, frontWall, 0, 1, 0, 0.035, '#3a2a1e');
	paintOn(context, frontWall, 0, 1, 0.03, 0.035, fade('#a07850', 0.5));
	rect(context, corner, ceiling, 1, floor - ceiling, fade('#2a2018', 0.25));

	for (const x of windows)
		paintWindow(context, x);

	//the blackboard in its frame, with the windows mirrored dimly in it
	const [from, to, low, high] = board;
	paintOn(context, frontWall, from - 0.02, to + 0.015, low - 0.025, high + 0.02, '#6a4428');
	paintOn(context, frontWall, from - 0.02, from - 0.012, low - 0.025, high + 0.02, '#b07c4c');
	paintShaded(context, outline(frontWall, from, to, low, high), ['#2c5646', '#24483a', '#1a382c'], 12, true);
	for (const [far, near, strength] of [[0.18, 0.27, 0.12], [0.29, 0.32, 0.08]]) {
		polygon(context, [...frontWall(far, high), ...frontWall(near, high), ...frontWall(near - 0.06, low), ...frontWall(far - 0.06, low)],
			fade('#a8c8b4', strength));
	}

	paintOn(context, frontWall, from - 0.01, to + 0.01, low - 0.03, low - 0.01, '#9c6c3e');
	paintOn(context, frontWall, from - 0.01, to + 0.01, low - 0.013, low - 0.01, '#d8a068');
	paintOn(context, frontWall, 0.62, 0.69, low - 0.01, low + 0.012, '#e8c850');
}

//the linoleum, lit before the windows and darker towards the door, its squares running away towards the middle of the window wall.
//The sun lays the panes on it, and the desks and the bench throw their shadows towards the camera and to the right.
//paintLinoleum in view.js dithers its squares, so they are drawn here as a fade over a shaded floor.
function paintFloor(context, width, height, pupils) {
	const rows = [floor, 107, 117, 131, 150, 175, 200],
		across = (column, y) => [150 + column * (y - 30) * 0.21, y];

	paintShaded(context, [0, floor, width, floor, width, height, 0, height], ['#d4c4a0', '#b4a484', '#8c7e66', '#605848'], 24);
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = row % 2 - 11; column < 10; column += 2) {
			polygon(context, [...across(column, rows[row]), ...across(column + 1, rows[row]), ...across(column + 1, rows[row + 1]),
				...across(column, rows[row + 1])], fade('#1c2018', 0.1));
		}
	}

	for (const x of windows) {
		glow(context, x + 34, floor + 14, 56, 18, '#f8d098', 0.6, 12);
		for (const [left, right] of [[0, 0.46], [0.54, 1]]) {
			for (const [top, bottom] of [[32, 43], [44, 71]]) {
				polygon(context, [...sunlit(x, left, top), ...sunlit(x, right, top), ...sunlit(x, right, bottom),
					...sunlit(x, left, bottom)], fade('#fce0a8', 0.65));
			}
		}
	}

	context.beginPath();
	for (const index of pupils.keys()) {
		const [x, y] = seat(index);
		shadow(context, [x - 3, y, x + 38, y, x + 50, y + 6, x + 9, y + 6]);
	}

	shadow(context, [200, 163, 229, 163, 242, 171, 213, 171]);
	context.fillStyle = fade('#1a1c16', 0.28);
	context.fill();
}

//where the sun through a place of a window falls on the floor: across the glass from 0 to 1 and at the given height of the wall.
//The higher the place, the farther from the wall the light falls, and the farther, the more to the right
function sunlit(x, along, y) {
	const depth = floor + 4 + (71 - y) * 1.3,
		wall = x + 2 + 26 * along;

	return [150 + (wall - 150) * (depth - 30) / 70 + (depth - floor) * 1.6, depth];
}

//adds a polygon to the path of the shadows, so that the shadows that overlap keep one strength
function shadow(context, flat) {
	context.moveTo(flat[0], flat[1]);
	for (let i = 2; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);
	context.closePath();
}

//the park in autumn behind the panes, lit from the left by the low sun, which stands behind the trees in the left window,
//and two plants on the sill against the light
function paintWindow(context, x) {
	rect(context, x - 1, 29, 32, 45, '#867a62');
	rect(context, x, 30, 30, 43, '#c4baa2');
	blend(context, x + 2, 32, 26, 39, ['#6c98cc', '#98b8d8', '#d8d4bc', '#f4d09c'], 16);
	clipped(context, [[x + 2, 32, 26, 39]], () => {
		if (x === windows[0]) {
			glow(context, x + 7, 54, 18, 16, '#fff4d0', 1.4, 8);
			ellipse(context, x + 7, 54, 3, 3, '#fffcec');
		}

		rect(context, x + 2, 62, 26, 9, '#9c8c58');
		rect(context, x + 2, 62, 26, 1, '#c8b47c');
		for (const [dx, y, size, color] of [[6, 64, 6, '#b0642a'], [14, 60, 7, '#d09838'], [23, 63, 5, '#7a7a34'], [18, 68, 6, '#b87030'],
			[8, 70, 6, '#c88830']]) {
			ellipse(context, x + dx, y, size, size, color);
			ellipse(context, x + dx + 2, y + 2, size - 1, size - 1, fade('#4a2a1c', 0.35));
			rect(context, x + dx - size + 1, y - 2, 1, 3, fade('#fff0c0', 0.6));
		}
	});

	rect(context, x + 14, 32, 2, 39, '#b4aa92');
	rect(context, x + 14, 32, 1, 39, '#e8dcc0');
	rect(context, x + 2, 43, 26, 1, '#b4aa92');
	rect(context, x + 12, 55, 1, 4, '#6a6454');
	rect(context, x - 3, 73, 36, 3, '#e8dcc0');
	rect(context, x - 3, 73, 36, 1, '#fff4d8');
	rect(context, x - 3, 76, 36, 2, fade('#1e1a14', 0.35));
	for (const [dx, leaf] of [[4, '#4c5828'], [22, '#6a4c20']]) {
		rect(context, x + dx, 69, 5, 4, '#7c4028');
		rect(context, x + dx, 69, 1, 4, '#d88a58');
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

const pencil = ({ line }, x) => line([[x + 1.4, 17.4], [x + 0.4, 21.8]], '#2848a0', 0.8),
	studentPoses = {
		writes: {
			frames: 6,
			fps: 6,
			side: true,
			lean: 0.1,
			hands: index => [[18.2 + index % 3 * 0.7, 19.4], [17, 19.8]],
			paint: (brush, index) => pencil(brush, 18.4 + index % 3 * 0.7)
		},
		copies: { side: true, lean: 0.42, hands: [[18, 13.6], [16.4, 14.6]] },
		whispers: { side: true, turned: true, hands: [[16.4, 21], [17, 21]] },
		//the arm drawn back, and after the throw
		throws: { frames: 2, side: true, hands: index => [index ? [20, 9] : [4.6, 5], [15, 19]] },
		cheers: { frames: 2, fps: 5, side: true, hands: index => [[17 + index, 1 + index * 2], [8 - index, 2 + index * 2]] }
	},
	//who throws paper at whom in a noisy class, and when in the round
	throwers = [[0, 5, 0], [6, 2, 900], [5, 3, 1700], [2, 7, 2500]],
	throwRound = 3400,
	drawBack = 500, //how long the arm is drawn back
	throwFlight = 700,
	dressed = new Map();

//the whole look of a student, made once
function lookOf(student, stripe) {
	if (!dressed.has(student)) {
		dressed.set(student, {
			top: 'sweater',
			...student,
			poses: studentPoses,
			wear: context => stripe && rect(context, 5, 20, 6, 1.8, stripe)
		});
	}

	return dressed.get(student);
}

//a student from the side, sitting on a chair at a desk with a notebook; the feet are at y. Some write, some whisper to the one behind.
//In a noisy class nobody writes
function paintStudent(context, x, y, student, index, time, noisy) {
	const { stripe, copies } = student,
		whispers = !copies && index % 4 === 1 && time % 9000 < 3500,
		writes = Math.sin(time / 1700 + index) > -0.3;

	rect(context, x - 3, y - 23, 2, 23, '#8c6038');
	rect(context, x - 3, y - 23, 2, 8, '#b88450');
	rect(context, x - 3, y - 9, 12, 2, '#b88450');
	rect(context, x + 7, y - 7, 2, 7, '#8c6038');

	//the desk with the notebook
	rect(context, x + 14, y - 13, 2, 13, '#50585c');
	rect(context, x + 36, y - 13, 2, 13, '#50585c');
	polygon(context, [x + 14, y - 19, x + 42, y - 19, x + 40, y - 15, x + 11, y - 15], '#d0a468');
	rect(context, x + 11, y - 15, 29, 2, '#94683c');
	polygon(context, [x + 17, y - 18, x + 25, y - 18, x + 24, y - 15, x + 15, y - 15], '#f8f6ec');

	if (noisy) {
		paintPerson(context, x + 4, y, 50, lookOf(student, stripe), rowdy(index, time));
		return;
	}

	paintPerson(context, x + 4, y, 50, lookOf(student, stripe), {
		dir: 'E',
		sitting: true,
		talking: whispers,
		pose: whispers ? 'whispers' : copies && time % 7000 < 4500 ? 'copies' : 'writes',
		time: writes ? time + index * 430 : index * 430
	});
}

//what a student does in a noisy class: two are on their feet, those who throw do it in turns, and the rest shout across the room
function rowdy(index, time) {
	const [, whom, from] = throwers.find(([who]) => who === index) ?? [],
		moment = from === undefined ? Infinity : (time - from + throwRound) % throwRound;

	if (moment < drawBack + 350)
		return { dir: isBehind(index, whom) ? 'W' : 'E', pose: 'throws', index: moment < drawBack ? 0 : 1, talking: true, time };

	const standing = index === 4 || index === 7 && time % 9000 < 6000;
	return { dir: 'E', sitting: !standing, pose: standing ? 'cheers' : 'whispers', talking: (time + index * 1300) % 3100 < 2300, time: time + index * 430 };
}

function isBehind(index, whom) {
	return seat(whom)[0] < seat(index)[0];
}

//the balls of paper in the air
function paintPaperBalls(context, time) {
	for (const [who, whom, from] of throwers) {
		const flight = ((time - from + throwRound) % throwRound - drawBack) / throwFlight;
		if (flight < 0 || flight > 1)
			continue;

		const [startX, startY] = seat(who),
			[endX, endY] = seat(whom),
			hand = isBehind(who, whom) ? -4 : 12,
			x = Math.round(startX + hand + (endX + 6 - startX - hand) * flight),
			y = Math.round(startY - 44 + (endY - startY + 6) * flight - Math.sin(flight * Math.PI) * 16);

		rect(context, x - 1, y - 1, 3, 3, '#f8f6ec');
		rect(context, x, y + 1, 2, 1, '#b8b8ac');
	}
}

//the teacher's bench between the blackboard and the class, with its top at the height of the hands
function paintBench(context) {
	polygon(context, [224, 106, 229, 140, 229, 163, 224, 124], '#6c6a62');
	rect(context, 200, 140, 29, 23, '#a8a698');
	rect(context, 200, 140, 1, 23, '#d8d0bc');
	for (let y = 140; y < 163; y += 6)
		rect(context, 200, y, 29, 1, fade('#3a3830', 0.3));
	for (let x = 206; x < 229; x += 6)
		rect(context, x, 142, 1, 21, fade('#3a3830', 0.3));
	rect(context, 200, 160, 29, 3, '#46443e');
	polygon(context, [201, 106, 224, 106, 230, 141, 199, 141], '#e8e2d2');
	polygon(context, [200, 124, 227, 124, 230, 141, 199, 141], fade('#6a6050', 0.12));
	rect(context, 199, 140, 31, 2, '#d0c8b4');
	polygon(context, [201, 106, 202, 106, 200, 141, 199, 141], '#fff4dc');
}
