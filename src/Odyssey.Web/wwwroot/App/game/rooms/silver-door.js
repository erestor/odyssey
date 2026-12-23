import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintShaded, smallLettering } from '../view.js';

//the light of the corridor is on a timer: it goes out for a while in every round, and somebody presses the button again
const lightRound = 26000,
	darkTime = 4500;

//a weak bare bulb hangs from the ceiling above the door, a little to the left of its middle; what stands out of the wall casts a
//short shadow below it and away from the bulb
const bulb = 150,
	shadow = fade('#140c0c', 0.4),
	lamplight = '#f8d890';

//Silver's door, a close-up: he opens only when Ted comes along
export default {
	name: 'rooms.silverDoor',
	music: 'brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'life',
			draw: paintLife
		},
		{
			id: 'back',
			name: 'silverDoor.back',
			polygon: [0, 170, 320, 170, 320, 200, 0, 200],
			exit: { room: 'silverBlock', entry: 'door' }
		},
		{
			id: 'peephole',
			name: 'silverDoor.peephole',
			x: 147,
			y: 57,
			width: 27,
			height: 19,
			look: g => g.say('silverDoor.peepholeSomethingMovesBehindIt') //A peephole. Something moves behind it.
		},
		{
			id: 'handle',
			name: 'silverDoor.handle',
			x: 196,
			y: 104,
			width: 18,
			height: 10,
			interact: async g => {
				g.sound('locked');
				await g.say('silverDoor.lockedOfCourse'); //Locked, of course.
			}
		},
		{
			id: 'bell',
			name: 'silverDoor.bell',
			x: 226,
			y: 78,
			width: 31,
			height: 34,
			look: g => g.say('silverDoor.bellAndNamePlateSilver'), //A bell, and a name plate: "Silver".
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('buzzer');
	await g.say('silverDoor.ring'); //(ring)
	if (!g.flag('tedComing') || g.flag('knowsDolphine')) {
		await g.say('silver', 'silverDoor.whoIsIt'); //Who is it?
		await g.say('silverDoor.manFromMacrosporeIdLike'); //A man from Macrospore. I'd like to ask about Excalibur.
		await g.say('silver', 'silverDoor.neverHeardOfItGo'); //Never heard of it. Go away.
		return;
	}

	await g.say('silver', 'silverDoor.whoIsIt'); //Who is it?
	await g.say('ted', 'silverDoor.itsMeTedOpenUp'); //It's me, Ted. Open up, I hear you have new games.
	await g.say('silver', 'silverDoor.tedComeInWhosSuit'); //Ted? Come in. Who's the suit?
	await g.goTo('silverFlat', 'door');
}

function paintBackground(context, width, height) {
	paintWall(context, width);
	paintFloor(context, width, height);
	paintNeighbour(context);
	paintLift(context);
	paintDoor(context);
	paintLocks(context);
	paintStickers(context);
	paintBell(context);
	paintDoorstep(context);
	paintLamplight(context);
	finish(context, width, height, { light: '#f8dca0', shade: '#16141c', tone: 0.2, vignette: 0.5, colors: 192 });
}

//the shadow of a thing standing out of the wall, painted before the thing itself
function castShadow(context, x, y, width, height) {
	rect(context, x + Math.sign(x + width / 2 - bulb), y + 2, width, height, shadow);
}

//the bulb lights the top of the door and the wall round it, and leaves a pool on the floor before the mat
function paintLamplight(context) {
	glow(context, bulb, -12, 190, 150, lamplight, 0.45, 14);
	glow(context, bulb + 8, 184, 110, 16, lamplight, 0.3, 12);
}

//ochre plaster above glossy green paint that reaches up to the shoulder, with a dark line where they meet; both are lightest
//under the bulb and fall into gloom towards the floor
function paintWall(context, width) {
	blend(context, 0, 0, width, 84, ['#c4b08a', '#ac9a76', '#8e7c5c'], 16);
	blend(context, 0, 84, width, 78, ['#5e8264', '#4c6a52', '#36503e'], 16);
	for (let x = 4; x < width; x += 37) {
		rect(context, x, 86, 2, 74, fade('#a8d0ac', 0.18));
		rect(context, x + 3, 88, 1, 70, fade('#a8d0ac', 0.18));
	}

	//the gloss of the paint shows the bulb as a soft streak beside the door
	glow(context, bulb, 90, 150, 6, '#e0ecc8', 0.35, 8);
	rect(context, 0, 82, width, 2, '#2c3a2e');
	rect(context, 0, 84, width, 1, fade('#c8dcb8', 0.3));
	blend(context, 0, 162, width, 8, ['#4a463e', '#34302a'], 4);
	rect(context, 0, 162, width, 1, '#7a766a');

	//plaster that fell off beside the frame, down to the bricks, and a crack running from it to the ceiling
	polygon(context, [226, 30, 238, 26, 246, 34, 242, 46, 232, 50, 226, 44], '#d8ccb0');
	polygon(context, [227, 33, 236, 29, 242, 35, 239, 44, 231, 47, 227, 42], '#9a5a42', '#8a4e38', 0.3);
	rect(context, 227, 37, 14, 1, '#b8a48c');
	rect(context, 233, 31, 1, 6, '#b8a48c');
	rect(context, 230, 38, 1, 8, '#b8a48c');
	track(context, [[227, 34], [236, 30], [241, 35]], fade('#2a140c', 0.5), 1);
	track(context, [[240, 28], [246, 18], [243, 10], [249, 0]], '#7a6c50', 1);
	polygon(context, [52, 112, 58, 110, 60, 116, 54, 119], '#c8c0a8');
	polygon(context, [262, 148, 268, 146, 270, 154, 264, 156], '#c8c0a8');

	//a child's sun, house and man, as high as a child can reach
	const chalk = '#d8e0d0';
	for (const [color, points] of [
		[chalk, [[64, 154], [64, 142], [76, 142], [76, 154], [64, 154]]],
		['#d87a60', [[62, 142], [70, 134], [78, 142]]],
		[chalk, [[69, 154], [69, 148], [72, 148], [72, 154]]],
		['#80a8d8', [[85, 144], [85, 150], [82, 156]]],
		['#80a8d8', [[85, 150], [88, 156]]],
		['#80a8d8', [[81, 145], [89, 147]]]
	])
		track(context, points, color, 1);

	ellipse(context, 85, 141, 2, 2, '#80a8d8');
	ellipse(context, 84, 127, 3, 3, '#e8d060');
	for (const [dx, dy] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, -4], [-4, 4], [4, 4]])
		rect(context, 84 + dx, 127 + dy, 1, 1, '#e8d060');

	//the button of the light beside the door
	castShadow(context, 80, 92, 9, 11);
	rect(context, 80, 92, 9, 11, '#d0ccbc');
	rect(context, 80, 92, 9, 1, '#ece8d8');
	rect(context, 82, 94, 5, 7, '#b4b0a0');
}

//terrazzo in big tiles, darkest at the foot of the wall and towards the camera
function paintFloor(context, width, height) {
	blend(context, 0, 170, width, height - 170, ['#3e3832', '#5e564a', '#585044', '#3a342e'], 12);
	speckle(context, 0, 170, width, 30, '#8a8272', 150, 4);
	speckle(context, 0, 170, width, 30, '#2e2a24', 130, 9);
	rect(context, 0, 170, width, 1, '#24201a');
	rect(context, 0, 181, width, 1, fade('#24201a', 0.45));
	for (let x = -60; x <= 60; x += 15)
		track(context, [[160 + x * 3, 170], [160 + x * 4, 199]], fade('#24201a', 0.45), 1);
}

//the frame of the neighbour's door on the left, and the pram parked in front of it
function paintNeighbour(context) {
	blend(context, 0, 20, 42, 150, ['#7a8480', '#5a6460', '#3e4644'], 10);
	rect(context, 40, 20, 2, 150, '#8e9894');
	blend(context, 0, 26, 35, 144, ['#ac9064', '#8c7048', '#5e4a30'], 12);
	for (let x = 3; x < 34; x += 6)
		rect(context, x, 27, 1, 143, fade('#3a2814', 0.3));

	rect(context, 34, 26, 1, 144, '#2e3432');
	castShadow(context, 24, 98, 7, 24);
	castShadow(context, 18, 103, 11, 3);
	rect(context, 24, 98, 7, 24, '#b0b4b8');
	rect(context, 30, 98, 1, 24, '#d8dce0');
	rect(context, 18, 103, 11, 3, '#8a9096');
	rect(context, 18, 103, 11, 1, '#c8ccd0');

	//the pram: a deep navy body, its hood up at the left, and the handle at the right; it stands in its own shadow
	ellipse(context, 26, 185, 32, 5, shadow);
	paintShaded(context, [4, 148, 4, 136, 10, 126, 20, 121, 27, 122, 27, 148], ['#18203c', '#2c3a68', '#41538e'], 8, true);
	track(context, [[27, 147], [18, 136], [10, 127]], '#1a2240', 1);
	track(context, [[27, 147], [23, 133], [21, 122]], '#1a2240', 1);
	track(context, [[10, 126], [20, 121], [27, 122]], '#5a6ca8', 1);
	paintShaded(context, [2, 146, 54, 146, 49, 162, 8, 162], ['#44569a', '#2c3a68', '#18203c'], 8);
	rect(context, 2, 145, 52, 2, '#c8ccd0');
	rect(context, 28, 141, 20, 5, '#e8c8d0');
	rect(context, 28, 141, 20, 1, '#f4e0e4');
	track(context, [[52, 146], [60, 132], [64, 132]], '#c8ccd0', 2);
	track(context, [[12, 162], [46, 178]], '#a0a4a8', 1);
	track(context, [[46, 162], [12, 178]], '#a0a4a8', 1);
	for (const x of [13, 46]) {
		ellipse(context, x, 178, 8, 8, '#26262a');
		ellipse(context, x, 178, 6, 6, '#8a867c');
		rect(context, x - 5, 178, 11, 1, '#c8ccd0');
		rect(context, x, 173, 1, 11, '#c8ccd0');
		ellipse(context, x, 178, 1, 1, '#e0e4e8');
	}
}

//the lift on the right with its narrow window and the call button, and the railing of the stairs that lead down in front of it
function paintLift(context) {
	blend(context, 276, 24, 44, 146, ['#5e666e', '#4a525a', '#363c44'], 8);
	blend(context, 280, 28, 40, 142, ['#8a949c', '#6e7880', '#4e565e'], 12);
	rect(context, 280, 28, 1, 142, '#a8b2ba');
	rect(context, 296, 50, 12, 62, '#3e464c');
	paintLiftWindow(context, '#20262c');
	castShadow(context, 284, 100, 4, 18);
	rect(context, 284, 100, 4, 18, '#c8ccd0');
	rect(context, 287, 100, 1, 18, '#8a9096');
	castShadow(context, 262, 92, 10, 16);
	rect(context, 262, 92, 10, 16, '#b8bcc0');
	rect(context, 263, 93, 8, 14, '#a0a4a8');

	//the railing is nearest to the camera, dark against the lift, with the light of the bulb along its edges
	track(context, [[274, 132], [319, 132]], '#4e321a', 4);
	rect(context, 274, 131, 46, 1, '#a87648');
	rect(context, 274, 134, 46, 1, fade('#0c0806', 0.5));
	for (let x = 282; x < 320; x += 9) {
		rect(context, x, 135, 2, 50, '#262e32');
		rect(context, x, 135, 1, 50, fade('#a8b4b4', 0.3));
	}

	rect(context, 274, 134, 4, 56, '#1e2629');
	rect(context, 274, 134, 1, 56, fade('#a8b4b4', 0.35));
	rect(context, 274, 180, 46, 2, '#262e32');
	rect(context, 278, 180, 42, 1, fade('#a8b4b4', 0.3));
}

//the glass of the lift door with the wire in it
function paintLiftWindow(context, color) {
	rect(context, 298, 52, 8, 58, color);
	for (let y = 55; y < 110; y += 6)
		rect(context, 298, y, 8, 1, '#6a747c');

	rect(context, 301, 52, 1, 58, '#6a747c');
}

//a steel frame, and laminate that pretends to be wood, worn through round the handle and scuffed by shoes
function paintDoor(context) {
	const random = seeded(38);

	//the frame stands out of the wall and throws a narrow shadow on either side
	rect(context, 93, 18, 3, 152, shadow);
	rect(context, 224, 18, 3, 152, shadow);
	blend(context, 96, 16, 128, 154, ['#a0aca8', '#7a8682', '#525c58'], 12);
	rect(context, 96, 16, 128, 2, '#c0ccc4');
	rect(context, 96, 16, 2, 154, '#9ca8a4');
	rect(context, 222, 16, 2, 154, '#48524e');
	rect(context, 103, 23, 114, 147, '#2a2420');
	blend(context, 104, 24, 112, 143, ['#8c6442', '#704b2d', '#4c3020'], 16);
	for (let x = 105; x < 215; x += 3) {
		//the grain runs down in broken lines that bend a little
		for (let y = 24; y < 160; y += 14 + Math.floor(random() * 20)) {
			rect(context, x + Math.floor(random() * 3), y, 1, Math.min(167 - y, 8 + Math.floor(random() * 22)),
				random() < 0.5 ? fade('#2e1808', 0.35) : fade('#c09468', 0.25));
		}
	}

	for (const [x, y] of [[130, 120], [186, 40]]) {
		for (const size of [7, 5, 3])
			ellipse(context, x, y, Math.ceil(size / 2), size, size === 5 ? fade('#b08458', 0.3) : fade('#2e1808', 0.4));
	}

	//the head of the frame shades the top of the door set back in it
	rect(context, 104, 24, 112, 3, fade('#140a04', 0.45));
	for (const hinge of [38, 92, 146]) {
		castShadow(context, 101, hinge, 4, 10);
		rect(context, 101, hinge, 4, 10, '#b0b8b8');
		rect(context, 101, hinge, 4, 1, '#e0e8e4');
		rect(context, 101, hinge + 5, 4, 1, '#5a6462');
	}

	rect(context, 188, 92, 10, 34, fade('#c09464', 0.35));
	speckle(context, 106, 150, 108, 16, '#9a7450', 70, 7);
	speckle(context, 106, 154, 108, 12, '#2e1c10', 60, 8);
	for (const [x, y, wide] of [[122, 158, 9], [150, 161, 14], [172, 156, 7], [190, 162, 10]])
		track(context, [[x, y], [x + wide, y - 2]], '#2a180c', 1);

	//the number of the flat in brass, catching the bulb along its top edges
	for (const [color, shift, edge] of [[fade('#140a04', 0.6), 1, false], ['#d8b458', 0, false], ['#f8e8a8', 0, true]]) {
		for (const [x, y, wide, tall] of [
			[151, 36, 7, 2], [156, 36, 2, 13], [152, 42, 5, 2], [151, 47, 7, 2],
			[162, 36, 7, 2], [162, 36, 2, 13], [167, 36, 2, 13], [162, 42, 7, 2], [162, 47, 7, 2]
		])
			rect(context, x + shift, y + shift, wide, edge ? 1 : tall, color);
	}

	//the peephole in its brass ring, with the light of the flat in the lens
	ellipse(context, 161, 68, 13, 9, shadow);
	ellipse(context, 160, 66, 13, 9, '#8a6a28');
	ellipse(context, 160, 66, 12, 8, '#b08a38');
	ellipse(context, 160, 65, 11, 7, '#ecd080');
	ellipse(context, 160, 66, 10, 6, '#1a1a1a');
	paintLens(context, '#e8c878');
}

function paintLens(context, color) {
	ellipse(context, 160, 66, 9, 5, color);
	rect(context, 154, 63, 2, 1, '#ffffff');
}

//the handle on its plate, and the three locks Silver added: a round one, one with bolts, and one with a number to set
function paintLocks(context) {
	for (const [x, y, wide, tall] of [[198, 94, 13, 36], [197, 104, 18, 6], [194, 54, 22, 13], [193, 137, 23, 11]])
		castShadow(context, x, y, wide, tall);

	ellipse(context, 206, 82, 6, 6, shadow);
	rect(context, 198, 94, 13, 36, '#8a7434');
	rect(context, 199, 95, 11, 34, '#c8b060');
	rect(context, 199, 95, 1, 34, '#e8d488');
	rect(context, 197, 105, 18, 6, '#7a6428');
	rect(context, 197, 104, 18, 5, '#d8c070');
	rect(context, 197, 104, 18, 1, '#f0e0a0');
	rect(context, 203, 118, 3, 3, '#1a1a1a');
	rect(context, 204, 120, 1, 4, '#1a1a1a');

	ellipse(context, 205, 80, 6, 6, '#70787c');
	ellipse(context, 205, 80, 5, 5, '#c8d0d4');
	ellipse(context, 205, 80, 2, 2, '#8a9296');
	rect(context, 205, 79, 1, 3, '#1a1a1a');

	rect(context, 194, 54, 22, 13, '#3a3e44');
	rect(context, 195, 55, 20, 11, '#5a6068');
	rect(context, 203, 58, 4, 5, '#c8b060');
	rect(context, 205, 59, 1, 3, '#1a1a1a');
	for (const [x, y] of [[196, 56], [213, 56], [196, 64], [213, 64]])
		rect(context, x, y, 1, 1, '#b0b8c0');

	rect(context, 193, 137, 23, 11, '#8a9094');
	rect(context, 194, 138, 21, 9, '#b8c0c4');
	for (const [dial, mark] of [0, 2, 1, 3].entries()) {
		rect(context, 195 + dial * 5, 139, 4, 7, '#2a2a2e');
		rect(context, 196 + dial * 5, 140 + mark, 2, 2, '#e8e8e0');
	}
}

//what Silver stuck on his door: a dragon, and a sign that keeps salesmen away
function paintStickers(context) {
	//the dragon breathes fire at nobody
	rect(context, 110, 84, 30, 22, '#e8e0b8');
	rect(context, 111, 85, 28, 20, '#283048');
	track(context, [[114, 102], [118, 99], [125, 100], [129, 95], [129, 91]], '#50a850', 2);
	polygon(context, [118, 99, 115, 88, 121, 92, 126, 88, 126, 99], '#388838');
	rect(context, 129, 89, 5, 3, '#50a850');
	rect(context, 131, 89, 1, 1, '#f0f040');
	rect(context, 134, 91, 2, 2, '#f0a030');
	rect(context, 136, 92, 2, 2, '#e05020');
	rect(context, 119, 101, 2, 3, '#50a850');
	rect(context, 125, 101, 2, 3, '#50a850');

	//a man with a suitcase, crossed out
	ellipse(context, 161, 94, 12, 12, '#c02828');
	ellipse(context, 161, 94, 9, 9, '#f0f0e8');
	rect(context, 159, 86, 3, 3, '#202020');
	rect(context, 158, 90, 5, 6, '#202020');
	rect(context, 158, 96, 2, 5, '#202020');
	rect(context, 161, 96, 2, 5, '#202020');
	rect(context, 164, 95, 4, 4, '#202020');
	track(context, [[154, 87], [168, 101]], '#c02828', 2);
}

//a yellowed button, and Silver's name punched into label tape that does not quite cover whoever lived here before
function paintBell(context) {
	castShadow(context, 232, 79, 12, 15);
	rect(context, 232, 79, 13, 16, '#8a8468');
	rect(context, 232, 79, 12, 15, '#d8cc9c');
	rect(context, 232, 79, 12, 1, '#ece4c0');
	ellipse(context, 238, 87, 3, 3, '#a89868');
	ellipse(context, 238, 87, 2, 2, '#ece0b0');
	rect(context, 226, 97, 30, 14, '#d8ceb0');
	rect(context, 226, 110, 30, 1, '#8a8468');
	smallLettering(context, 'KREIVAS', 227, 98, '#8a7e68');
	rect(context, 227, 102, 28, 8, '#a02020');
	rect(context, 227, 102, 28, 1, '#c04040');
	smallLettering(context, 'SILVER', 229, 104, '#f4f0f0');
}

//the mat with its slippers, and the boxes of floppy disks he has used up
function paintDoorstep(context) {
	paintShaded(context, [116, 173, 198, 173, 206, 190, 108, 190], ['#5e5040', '#544836', '#40362a'], 8);
	paintShaded(context, [121, 175, 193, 175, 199, 187, 115, 187], ['#8a7650', '#74623f', '#5e5034'], 8);
	rect(context, 140, 178, 34, 6, fade('#3e3222', 0.3));
	for (let x = 109; x < 206; x += 3)
		rect(context, x, 190, 1, 2, '#544836');

	for (const [x, y] of [[124, 182], [135, 185]]) {
		ellipse(context, x - 1, y + 2, 4, 6, shadow);
		ellipse(context, x, y, 4, 6, '#2e2a3a');
		ellipse(context, x, y + 1, 3, 4, '#b89878');
		polygon(context, [x - 4, y - 1, x + 4, y - 1, x + 3, y - 6, x - 3, y - 6], '#7a3848');
		rect(context, x - 3, y - 5, 6, 1, '#9a5064');
	}

	//the stack throws its shadow to the right, on the floor and up the wall
	polygon(context, [256, 187, 265, 187, 264, 170, 262, 142, 259, 142], shadow);
	for (const [index, [shift, color, side]] of [
		[0, '#2a4a8a', '#1c3260'], [2, '#d8d4c8', '#a8a498'], [-1, '#a03030', '#702020'], [1, '#2a2a30', '#18181c'], [4, '#d89830', '#a06c1c']
	].entries()) {
		const x = 228 + shift,
			y = 178 - index * 9;

		rect(context, x, y, 24, 8, color);
		rect(context, x + 24, y, 4, 8, side);
		rect(context, x, y, 28, 1, '#e8e8e0');
		rect(context, x + 3, y + 3, 11, 3, '#f0ece0');
		rect(context, x + 5, y + 4, 7, 1, '#6a6a70');
	}

	//the last one lies open and empty
	polygon(context, [232, 142, 256, 142, 259, 136, 236, 136], '#a06c1c');
	polygon(context, [234, 141, 255, 141, 257, 138, 237, 138], '#4a3210');
}

//what moves here: the light that goes out, the lift that passes, Silver behind his door, and a fly
function paintLife(context, time) {
	const dark = time % lightRound > lightRound - darkTime,
		lift = time % 17000,
		passing = lift < 2600;

	paintFly(context, time);
	if (dark) {
		//only the button glows, by which the light is found in the dark
		rect(context, 0, 0, 320, 200, fade('#06081a', 0.74));
		glow(context, 84.5, 97.5, 7, 7, '#ff9030', 0.6, 10);
		rect(context, 83, 96, 3, 3, '#ff9030');
	}

	//the light of the cabin rises through the window, and its shine falls on the floor
	if (passing) {
		const y = Math.round(116 - lift / 2600 * 100),
			top = Math.max(52, y),
			bottom = Math.min(110, y + 40);

		if (bottom > top) {
			if (dark)
				glow(context, 302, (top + bottom) / 2, 12, (bottom - top) / 2 + 8, '#f0e0a0', 0.45, 12);

			rect(context, 298, top, 8, bottom - top, '#f0e0a0');
			rect(context, 301, top, 1, bottom - top, '#a89868');
			glow(context, 302, 176, 20, 4, '#f0e0a0', dark ? 0.6 : 0.3, 10);
		}
	}

	rect(context, 265, 97, 4, 4, lift > 14000 || passing ? '#ff5030' : '#5a2420');

	//the gap under the door, with the shadow of two feet that come to it and go again; in the dark its light spills over the mat
	const step = time % 13000,
		feet = step < 7000 ? Math.min(150, 110 + step / 40) : Math.min(214, 150 + (step - 7000) / 40);

	if (dark)
		glow(context, 160, 175, 72, 10, '#e8c060', 0.55, 16);

	rect(context, 105, 167, 110, 2, '#e8c060');
	rect(context, 105, 169, 110, 1, '#a88038');
	if (step < 9400) {
		for (const foot of [0, 12]) {
			const left = Math.round(feet) + foot;
			if (left < 208)
				rect(context, left, 167, 7, 3, '#2a1c10');
		}
	}

	//while the feet stand there, an eye comes to the peephole
	if (step > 2400 && step < 6600) {
		paintLens(context, '#3a2a20');
		if (step % 1900 > 160) {
			const look = 158 + Math.floor(step / 900) % 3 * 2;
			ellipse(context, 160, 66, 7, 3, '#e8e4dc');
			ellipse(context, look, 66, 2, 3, '#4068a8');
			rect(context, look, 65, 1, 2, '#101014');
		}
	}
	else {
		//the light of the flat shines out through the lens
		if (dark)
			glow(context, 160, 66, 18, 12, '#e8c878', 0.45, 12);

		paintLens(context, '#e8c878');
	}
}

//the fly sits down at one place after another and buzzes in loops between them
function paintFly(context, time) {
	const places = [[142, 30], [252, 64], [178, 110], [72, 60], [116, 78]],
		stay = 4200,
		index = Math.floor(time / stay),
		from = places[index % places.length],
		to = places[(index + 1) % places.length],
		part = Math.min(1, time % stay / 1300),
		loop = Math.sin(part * Math.PI),
		x = from[0] + (to[0] - from[0]) * part + Math.sin(part * 14) * 9 * loop,
		y = from[1] + (to[1] - from[1]) * part + Math.cos(part * 11) * 9 * loop;

	rect(context, Math.round(x), Math.round(y), 2, 1, '#101014');
	if (part < 1 && Math.floor(time / 50) % 2)
		rect(context, Math.round(x), Math.round(y) - 1, 2, 1, '#c8c8d0');
}
