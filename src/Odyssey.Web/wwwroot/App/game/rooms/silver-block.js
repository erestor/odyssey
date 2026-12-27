import { blend, fade, finish, glow, paintDots, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { area, outline, oval, paintDuskCloud, paintInFront, paintOn, paintShaded, shadeOn, smallLettering } from '../view.js';

//the block is seen from its entrance, up its face: a place on it is given by how far along it is (0-1) and by the floor, the ground floor
//from 0 to 1 and the twelve above it up to 13, each lower than the one under it, while the sides lean together
const floors = 12,
	front = (along, up = 0) => {
		const y = up < 1 ? 156 - 56 * up : 100 - 12.5 * (1 - 0.88 ** (up - 1)) / 0.12;
		return [160 + (along * 260 - 130) * (y + 220) / 376, y];
	},
	lean = (x, y) => 160 + (x - 160) * (y + 220) / 376, //where an upright that stands at x on the ground is at a height of the screen
	box = ([x, y, wide, tall]) => [x, y, x + wide, y, x + wide, y + tall, x, y + tall],
	loggias = [0.2, 0.7], //where the two columns of loggias start
	plain = 9, //the kind of a window with nothing in it
	glass = ['#a8b8d4', '#5e6e94', '#38425e'], //the sky mirrored in the windows, from their top down
	//the bench and the dustbins nearest to the camera: the planks of the bench, its iron legs, and where the bins stand
	planks = [[4, 165, 76, 7], [4, 175, 76, 7], [0, 188, 86, 5]],
	legs = [[13, 161, 3, 39], [68, 161, 3, 39]],
	bins = [264, 294],
	nearShapes = [...planks.map(box), ...legs.map(box), ...bins.flatMap(x => [box([x, 168, 27, 32]), oval(x + 13.5, 167, 15, 4)])];

//the block of flats where Silver lives
export default {
	name: 'rooms.silverBlock',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 174, 124, 174, 130, 162, 212, 162, 220, 174, 320, 174, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S' }
	},
	onEnter: async (g, { entry }) => {
		const ted = g.actor('ted');
		if (g.flag('tedComing') && !g.flag('knowsDolphine')) {
			ted.room = 'silverBlock';
			ted.x = g.player.x + 24;
			ted.y = g.player.y;
			ted.face(g.player);
			if (entry === 'map')
				await g.say('ted', 'silverBlock.silverWithLucasArtsGamesThis'); //Silver with LucasArts games. This I have to see.
		}
	},
	onUpdate: walkAlong,
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'map',
			name: 'silverBlock.map',
			side: 'left',
			polygon: [0, 172, 14, 172, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'entrance',
			name: 'silverBlock.entrance',
			...area(front, 0.43, 0.57, 0.08, 0.9),
			walkTo: { x: 160, y: 166, dir: 'N' },
			look: g => g.say('silverBlock.entranceOfPrefabBlockTwelve'), //The entrance of a prefab block. Twelve floors of identical windows.
			exit: { room: 'silverDoor' }
		},
		{
			id: 'doorbells',
			name: 'silverBlock.doorbells',
			x: 204,
			y: 114,
			width: 27,
			height: 30,
			walkTo: { x: 206, y: 168, dir: 'N' },
			look: g => g.say('silverBlock.fortyDoorbellsOneOfThem'), //Forty doorbells. One of them says "Silver".
			interact: g => g.say('silverBlock.doorDownstairsIsOpenAnyway') //The door downstairs is open anyway. Silver's flat is upstairs.
		},
		{
			//the bench and the dustbins stand in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes, paintBackground)
		}
	]
};

//Ted walks along with Marinel, a step behind, and makes room when Marinel stops where he stands
function walkAlong(g) {
	const ted = g.actor('ted'),
		{ player } = g,
		across = ted.x - player.x,
		apart = Math.hypot(across, (ted.y - player.y) * 2);

	if (ted.room !== 'silverBlock')
		return;

	if (apart > 38 || ted.walking && player.walking || !player.walking && !ted.walking && Math.abs(across) < 16) {
		//on the side he is on, unless there is no room for him at the edge of the screen
		const side = player.x < 40 ? 1 : player.x > 280 ? -1 : Math.sign(across) || 1;
		g.walk(player.x + side * 26, player.y, 'ted');
	}
	else if (!ted.walking && !player.walking)
		ted.face(player);
}

//The light: a clear autumn afternoon going to evening, with the sun low on the left behind the camera. It gilds the upper floors and
//the roof of the block, while a block out of the picture on the left throws its shadow over the lower left corner of the front and the
//lawn with the bench. The blocks behind stand in the haze, lit along their left sides, and the canopy shades the top of the door.
function paintBackground(context, width, height) {
	const random = seeded(6);

	//the sky, warm down by the sun on the left, with clouds whose bellies it lights
	blend(context, 0, 0, width, 156, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 0, 150, 140, 60, '#f8e0b8', 0.7, 12);
	for (const [x, y, length] of [[6, 26, 68], [246, 18, 80], [278, 34, 44]])
		paintDuskCloud(context, x, y, length, -60);

	//the same block again and again into the haze, the farther ones paler
	paintNeighbour(context, 50, 84, 44, ['#d4c0ac', '#c0b8b8', '#c8c0bc'], '#8a98b0', 4);
	paintNeighbour(context, -8, 58, 46, ['#d8b898', '#b0a6a4', '#aaa6ac'], '#6a7890', 5);
	paintNeighbour(context, 246, 78, 40, ['#d4c0ac', '#c0b8b8', '#c8c0bc'], '#8a98b0', 4);
	paintNeighbour(context, 278, 46, 50, ['#d4b498', '#aca2a2', '#a6a2aa'], '#66748c', 5);

	paintRoof(context);
	paintPanels(context, random);

	//only every other window, in a shuffled order, shows what its tenants have done with it; the rest is plain glass
	const windows = Array.from({ length: floors * 8 }, (_, index) => ({ stands: index % 2 === 0, order: random() }))
		.sort((a, b) => a.order - b.order);

	for (let floor = 1; floor <= floors; floor++) {
		for (const along of [0, 0.1, 0.3, 0.6, 0.8, 0.9])
			paintWindow(context, along + 0.02, along + 0.08, floor, windows.pop().stands ? Math.floor(random() * 9) : plain);

		//the narrow kitchens on both sides of the staircase, whose windows lie between the floors
		for (const along of [0.405, 0.555])
			paintWindow(context, along, along + 0.04, floor, windows.pop().stands ? Math.floor(random() * 6) : plain);

		shadeOn(context, front, 0.475, 0.525, floor - 0.1, floor + 0.35, glass, 4);
		paintOn(context, front, 0.475, 0.498, floor + 0.05, floor + 0.35, fade('#d8e0f0', 0.2));
		for (const along of loggias)
			paintLoggia(context, along, floor, Math.floor(random() * 6));
	}

	paintGroundFloor(context);
	paintGround(context, width, height);
	paintEntrance(context);
	paintDoorbells(context);
	paintYard(context);

	//the shadow of the block out of the picture, over the corner of the front and the lawn
	polygon(context, [...front(0, 4.5), ...front(0.35, 0), 40, height, 0, height, 0, 154, ...front(0, 0)], fade('#2a2448', 0.38));

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//paints only what falls on the front of the block
function onFront(context, paint) {
	context.save();
	context.beginPath();
	for (const [x, y] of [front(0, 0), front(1, 0), front(1, floors + 1), front(0, floors + 1)])
		context.lineTo(x, y);

	context.clip();
	paint();
	context.restore();
}

//another block in the distance, which leans with the one in front: rows of windows in a wall shaded through the colors from its top
//down, its roof and left edge in the sun, and now and then a pane that catches it
function paintNeighbour(context, left, top, wide, colors, glass, step) {
	let pane = 0;
	paintShaded(context, [lean(left, top), top, lean(left + wide, top), top, left + wide, 156, left, 156], colors, 12);
	polygon(context, [lean(left, top), top, lean(left + wide, top), top, lean(left + wide, top + 1), top + 1, lean(left, top + 1), top + 1],
		fade('#f8e0b8', 0.6));
	polygon(context, [lean(left, top), top, lean(left + 1, top), top, left + 1, 156, left, 156], fade('#f8e0b8', 0.35));
	for (let y = top + 4; y < 146; y += step + 2) {
		for (let x = left + 3; x < left + wide - 3; x += step + 2)
			rect(context, Math.round(lean(x, y)), y, Math.round(lean(x + step, y)) - Math.round(lean(x, y)), step - 2,
				pane++ % 11 === 4 ? fade('#f8e0b0', 0.7) : fade(glass, 0.6));
	}
}

//the edge of the roof with the housing of the lift and two TV aerials, all in the full sun
function paintRoof(context) {
	const top = Math.round(front(0, floors + 1)[1]);

	blend(context, 146, top - 10, 30, 11, ['#f0cc9c', '#c8a488'], 6);
	rect(context, 175, top - 10, 1, 11, fade('#3a2a48', 0.3));
	rect(context, 144, top - 11, 34, 2, '#8a6e64');
	rect(context, 144, top - 11, 34, 1, '#f8d8a8');
	rect(context, 150, top - 7, 6, 4, '#4a5068');
	rect(context, 150, top - 7, 6, 1, fade('#1a1830', 0.4));
	for (const [x, tall] of [[104, 13], [203, 10]]) {
		rect(context, x, top - tall, 1, tall, '#3a3444');
		rect(context, x - 3, top - tall + 1, 7, 1, '#3a3444');
		rect(context, x - 2, top - tall + 3, 5, 1, '#3a3444');
		rect(context, x - 3, top - tall + 1, 3, 1, '#c89c78');
	}
}

//the concrete panels, warm in the sun up high and greyer down by the ground, with the sealed joints between them, the stains of rain
//and rust, and one panel newer than the rest
function paintPanels(context, random) {
	shadeOn(context, front, 0, 1, 0, floors + 1, ['#f4d0a0', '#dcc0a0', '#bcb0a4', '#a29e9e'], 24);
	onFront(context, () => glow(context, 40, 10, 200, 90, '#f8d8a0', 0.4, 12));
	for (const [along, floor, amount] of [[0.8, 4, 0.18], [0.1, 7, -0.08], [0.3, 2, 0.12], [0.9, 9, 0.15], [0, 1, -0.06]])
		paintOn(context, front, along, along + 0.1, floor, floor + 1, amount > 0 ? fade('#fff4e0', amount) : fade('#4a4038', -amount));

	for (let stain = 0; stain < 46; stain++) {
		const along = 0.02 + random() * 0.95,
			floor = 1 + Math.floor(random() * floors);

		paintOn(context, front, along, along + 0.008 + random() * 0.012, floor - random() * 0.8, floor + 0.28, fade('#5a5040', 0.15));
	}

	for (const along of loggias) {
		for (const floor of [2, 5, 6])
			paintOn(context, front, along + 0.012, along + 0.022, floor - 0.75, floor, fade('#9a5a30', 0.35));
	}

	//the joints, dark in their grooves, with the lip of the panel under or right of them catching the light
	for (let floor = 1; floor <= floors; floor++) {
		const [[x1, y], [x2]] = [front(0, floor), front(1, floor)];
		track(context, [[x1, y], [x2, y]], fade('#4a4038', 0.4), 1);
		track(context, [[x1, y + 1], [x2, y + 1]], fade('#fff0d0', 0.2), 1);
	}

	for (let joint = 0; joint <= 10; joint++) {
		const [[x1, y1], [x2, y2]] = [front(joint / 10, 1), front(joint / 10, floors + 1)];
		track(context, [[x1, y1], [x2, y2]], fade('#4a4038', 0.3), 1);
		track(context, [[x1 + 1, y1], [x2 + 1, y2]], fade('#fff0d0', 0.15), 1);
	}

	//sealant smeared over the worst of the joints
	track(context, [front(0.8, 3), front(0.8, 5.6)], '#4e4a4c', 1);
	track(context, [front(0.1, 5), front(0.2, 5)], '#4e4a4c', 1);
	track(context, [front(0.6, 1), front(0.6, 2.4)], '#4e4a4c', 1);
	paintOn(context, front, 0, 1, floors + 0.75, floors + 0.9, fade('#3a2838', 0.2));
	shadeOn(context, front, -0.005, 1.005, floors + 0.9, floors + 1.15, ['#f8dcac', '#c09c84'], 4);
}

//a window and what its tenants have done with it; kind tells which of the ways. The glass mirrors the sky, and the frame throws
//its shadow into the recess on the left and at the top
function paintWindow(context, from, to, floor, kind) {
	const low = floor + 0.28,
		high = floor + 0.84,
		wide = to - from,
		paint = (a, b, c, d, color) =>
			paintOn(context, front, from + wide * a, from + wide * b, low + (high - low) * c, low + (high - low) * d, color);

	paint(-0.08, 1.08, -0.12, 1.08, '#f0e2c8');
	shadeOn(context, front, from, to, low, high, kind === 3 ? ['#f8e4a8', '#e8b868'] : glass, 6);
	if (kind < 4) {
		const curtain = ['#e8e4dc', '#c08060', '#8a9a6a', '#e8c070'][kind];
		paint(0, 0.25, 0, 1, curtain);
		paint(0.75, 1, 0, 1, curtain);
	}
	else if (kind === 4)
		paint(0, 1, 0.4, 1, '#d4d0c0');
	else if (kind === 5)
		paint(0, 1, 0.7, 1, '#e8e4da');
	else if (kind === 6) {
		//plants on the sill
		paint(0.1, 0.35, 0, 0.5, '#4a7a3a');
		paint(0.6, 0.8, 0, 0.35, '#5a8a40');
	}
	else if (kind === 7)
		paint(0.5, 1, 0, 1, '#dce0e4');	//foil against the sun
	else if (kind === 8) {
		//a child's room with stickers on the glass
		paint(0.12, 0.28, 0.5, 0.8, '#e05040');
		paint(0.62, 0.76, 0.25, 0.55, '#f0d040');
		paint(0.8, 0.94, 0.6, 0.85, '#50a0d0');
	}

	paint(0.46, 0.54, 0, 1, '#f0e2c8');
	paint(0, 0.12, 0, 1, fade('#1a1830', 0.3));
	paint(0.12, 1, 0.86, 1, fade('#1a1830', 0.3));
}

//a loggia with its coloured parapet and what is kept in it: skis, a bicycle or boxes, or glass its owners put in. Its left wall and
//its ceiling shade the back of it
function paintLoggia(context, along, floor, kind) {
	const paint = (from, to, low, high, color) => paintOn(context, front, along + from * 0.1, along + to * 0.1, floor + low, floor + high, color),
		[x, foot] = front(along + 0.05, floor + 0.38).map(Math.round);

	paint(0.06, 0.94, 0.06, 0.94, '#3a3440');
	paint(0.14, 0.86, 0.1, 0.88, '#94826e');
	paint(0.5, 0.78, 0.1, 0.8, '#3a465a');
	paint(0.14, 0.4, 0.1, 0.88, fade('#1a1830', 0.4));
	paint(0.4, 0.86, 0.74, 0.88, fade('#1a1830', 0.4));
	if (kind === 1) {
		track(context, [front(along + 0.024, floor + 0.4), front(along + 0.03, floor + 0.88)], '#d04030', 1);
		track(context, [front(along + 0.032, floor + 0.4), front(along + 0.036, floor + 0.88)], '#d04030', 1);
	}
	else if (kind === 2 && floor < 6) {
		rect(context, x - 5, foot - 2, 2, 2, '#1e1e1e');
		rect(context, x + 1, foot - 2, 2, 2, '#1e1e1e');
		rect(context, x - 4, foot - 3, 6, 1, '#3070b0');
	}
	else if (kind === 3) {
		paint(0.16, 0.4, 0.3, 0.6, '#a88850');
		paint(0.2, 0.36, 0.6, 0.76, '#b89860');
	}

	paintShaded(context, outline(front, along + 0.006, along + 0.094, floor + 0.04, floor + 0.42),
		[['#b88c6c', '#8a6a58'], ['#9ca6ac', '#6a7680'], ['#bcac7c', '#8a7e5c']][floor % 3], 4);

	paint(0.06, 0.94, 0.38, 0.44, '#f4e4c4');
	if (kind > 3) {
		shadeOn(context, front, along + 0.006, along + 0.094, floor + 0.44, floor + 0.92, ['#b8c8dc', '#6a7c98'], 4);
		for (const bar of [0.06, 0.34, 0.62, 0.9])
			paint(bar, bar + 0.05, 0.44, 0.92, '#f0e4cc');
	}
}

//the ground floor without flats: a washed plinth, the small windows of the cellars and the pram room behind their bars
function paintGroundFloor(context) {
	shadeOn(context, front, 0, 1, 0, 1, ['#c0ac94', '#9c9088'], 8);
	shadeOn(context, front, 0, 1, 0, 0.14, ['#7a7068', '#5e5858'], 4);
	for (let joint = 1; joint < 10; joint++)
		track(context, [front(joint / 10, 0), front(joint / 10, 1)], fade('#3a3440', 0.3), 1);

	for (const along of [0.03, 0.13, 0.23, 0.33, 0.83, 0.93]) {
		paintOn(context, front, along - 0.004, along + 0.054, 0.56, 0.84, '#dccab0');
		paintOn(context, front, along, along + 0.05, 0.6, 0.8, '#2e3648');
		for (let bar = 0.008; bar < 0.05; bar += 0.012)
			paintOn(context, front, along + bar, along + bar + 0.004, 0.6, 0.8, '#16181e');

		paintOn(context, front, along, along + 0.05, 0.76, 0.8, fade('#1a1830', 0.35));
	}

	//a pane knocked out and boarded up, and a notice nobody reads
	paintOn(context, front, 0.23, 0.28, 0.6, 0.8, '#9a7444');
	paintOn(context, front, 0.23, 0.28, 0.69, 0.71, fade('#3a2418', 0.5));
	paintOn(context, front, 0.383, 0.412, 0.3, 0.5, '#f4ecd4');
	for (const line of [0.34, 0.39, 0.44])
		paintOn(context, front, 0.387, 0.408, line, line + 0.02, '#8a8a80');
}

//the lawns trodden bare at the corners, and the concrete slabs with grass in the joints that lead to the steps, warm far off
//and greyer nearer the camera
function paintGround(context, width, height) {
	blend(context, 0, 154, width, height - 154, ['#8e8c4e', '#6a7a40', '#4a5a34'], 16);
	speckle(context, 0, 156, width, 18, '#a09a5a', 160, 3);
	speckle(context, 0, 156, width, 18, '#c08440', 90, 5);
	polygon(context, [84, 174, 104, 162, 132, 162, 128, 174], '#94825a');
	polygon(context, [216, 174, 214, 164, 226, 164, 250, 174], '#94825a');

	paintShaded(context, [122, 156, 210, 156, 222, 174, 320, 174, 320, height, 0, height, 0, 174, 110, 174],
		['#d8c4a2', '#aca08e', '#7e7a80'], 16);

	const joints = [162, 168, 174, 181, 189, 198];
	for (const [row, y] of joints.entries()) {
		const left = y < 174 ? 122 - (y - 156) * 0.67 : 0,
			right = y < 174 ? 210 + (y - 156) * 0.67 : width;

		rect(context, Math.round(left), y, Math.round(right - left), 1, fade('#3a3440', 0.4));
		const next = joints[row + 1] ?? height;
		for (let slab = -14; slab <= 14; slab++) {
			const near = 160 + (slab + row % 2 / 2) * (y - 130) * 0.6;
			if (near > left + 2 && near < right - 2)
				rect(context, Math.round(near), y + 1, 1, next - y - 1, fade('#3a3440', 0.35));
		}
	}

	const random = seeded(12);
	for (let tuft = 0; tuft < 60; tuft++) {
		const y = joints[2 + Math.floor(random() * 4)];
		rect(context, Math.floor(random() * width), y - 1, 2, 2, tuft % 3 ? '#5e7238' : '#8a9a4c');
	}
}

//the entrance: two steps with a railing, the glazed metal door with a cracked pane, and the concrete canopy with a lamp and the number
function paintEntrance(context) {
	const paint = (from, to, low, high, color) => paintOn(context, front, from, to, low, high, color);

	paint(0.415, 0.585, 0.08, 0.94, '#b0a08e');
	paint(0.43, 0.57, 0.08, 0.9, '#4e6256');
	paint(0.43, 0.436, 0.08, 0.9, '#8aa08e');
	for (const from of [0.437, 0.503]) {
		shadeOn(context, front, from, from + 0.06, 0.12, 0.72, ['#a0b0cc', '#56668a', '#3a4460'], 8);
		paint(from, from + 0.06, 0.12, 0.3, '#56685a');
		paint(from + 0.006, from + 0.02, 0.34, 0.7, fade('#e8f0f8', 0.3));
	}

	shadeOn(context, front, 0.437, 0.563, 0.76, 0.88, glass, 4);
	paint(0.498, 0.502, 0.08, 0.74, '#36423a');
	paint(0.488, 0.494, 0.38, 0.5, '#e8dcc0');
	paint(0.506, 0.512, 0.38, 0.5, '#e8dcc0');

	//the crack runs out from where a ball hit the right pane, held together with tape
	const [x, y] = front(0.54, 0.56).map(Math.round);
	for (const [dx, dy] of [[-7, -5], [5, -7], [4, 6], [-5, 8], [-8, 2]])
		track(context, [[x, y], [x + dx, y + dy]], '#c4d0dc', 1);

	track(context, [[x - 7, y + 4], [x + 5, y - 4]], '#b0945c', 2);

	//the canopy seen from below, in its own shadow, with its front in the sun and streaks under its edge; it shades the top of the door
	paintShaded(context, [108, 98, 212, 98, 202, 107, 118, 107], ['#4a4450', '#6a625e'], 6);
	polygon(context, [118, 107, 202, 107, 212, 113, 128, 113], fade('#1e1a34', 0.3));
	blend(context, 108, 92, 104, 6, ['#f4d4a8', '#c8a888'], 6);
	rect(context, 108, 92, 104, 1, '#f8e8c8');
	for (const streak of [114, 131, 170, 188, 205])
		rect(context, streak, 93, 2, 5, fade('#5a4a40', 0.35));

	glow(context, 160, 106, 18, 8, '#f8e0a0', 0.5);
	rect(context, 154, 102, 12, 3, '#fff4c8');
	rect(context, 154, 105, 12, 1, '#d8c8a0');
	rect(context, 152, 90, 15, 9, '#b02828');
	rect(context, 153, 91, 13, 7, '#f8f4e8');
	paintDots(context, ['##..##', '.#...#', '##...#', '#....#', '##...#'], 156, 92, '#b02828');

	rect(context, 130, 151, 62, 5, '#c8b8a0');
	rect(context, 130, 151, 62, 1, '#f0dcb8');
	rect(context, 130, 155, 62, 1, '#6a6060');
	rect(context, 124, 156, 74, 5, '#ccbca0');
	rect(context, 124, 156, 74, 1, '#ecd8b4');
	rect(context, 124, 160, 74, 2, '#5e5658');
	for (const post of [122, 199]) {
		rect(context, post, 134, 2, 28, '#2e4654');
		rect(context, post, 134, 1, 28, '#7a9aa4');
		rect(context, post === 122 ? 122 : 193, 134, 8, 2, '#4a6a7a');
		rect(context, post === 122 ? 122 : 193, 134, 8, 1, '#a8c0c4');
	}
}

//the forty doorbells with their name cards round the grille of the intercom, and a paper strip where somebody wrote SILVER by hand
function paintDoorbells(context) {
	rect(context, 231, 115, 2, 30, fade('#1e1a34', 0.3));
	rect(context, 205, 144, 26, 1, fade('#1e1a34', 0.3));
	rect(context, 204, 114, 27, 30, '#4e4a56');
	rect(context, 204, 114, 27, 1, '#c8b49c');
	rect(context, 204, 115, 1, 29, '#a8988c');
	blend(context, 205, 115, 25, 28, ['#e4dccc', '#b0aeb4'], 8);
	rect(context, 213, 116, 9, 3, '#4a4e54');
	for (let hole = 214; hole < 221; hole += 2)
		rect(context, hole, 117, 1, 1, '#a0a4a8');

	for (let bell = 0; bell < 40; bell++) {
		const x = 206 + bell % 8 * 3,
			y = 120 + Math.floor(bell / 8) * 3;

		rect(context, x, y, 1, 2, '#2e3036');
		rect(context, x + 1, y, 1, 2, bell % 7 === 3 ? '#8a9098' : '#f8f4e0');
	}

	rect(context, 205, 136, 25, 7, '#f8f0c4');
	smallLettering(context, 'SILVER', 206, 137, '#2a3a80');
}

//what stands in front of the house: the frame for beating carpets with a rug on it, whose shadow falls to the right, and nearest to
//the camera the back of a bench in the shadow of the next block and two dustbins with the number of the house
function paintYard(context) {
	polygon(context, [246, 171, 282, 171, 298, 164, 262, 164], fade('#2a2448', 0.3));
	for (const post of [246, 280]) {
		rect(context, post, 142, 2, 29, '#3a5a7a');
		rect(context, post, 142, 1, 29, '#8aa8c0');
	}

	rect(context, 246, 142, 36, 2, '#5a7a9a');
	rect(context, 246, 142, 36, 1, '#a8c0d0');
	rect(context, 246, 152, 36, 1, '#4a6a8a');
	rect(context, 254, 141, 18, 18, '#8a3038');
	rect(context, 256, 143, 14, 14, '#b85e40');
	rect(context, 259, 146, 8, 8, '#8a3038');
	rect(context, 262, 149, 2, 2, '#f0c888');
	rect(context, 254, 141, 18, 1, '#d87858');
	rect(context, 267, 142, 5, 17, fade('#1e1a34', 0.25));
	for (let fringe = 254; fringe < 272; fringe += 2)
		rect(context, fringe, 159, 1, 2, '#e8d8b0');

	for (const [x, y, wide, tall] of legs) {
		rect(context, x, y, wide, tall, '#4a4a50');
		rect(context, x, y, 1, tall, '#8a8a88');
	}

	for (const [x, y, wide, tall] of planks) {
		blend(context, x, y, wide, tall, ['#c08450', '#a06a3c', '#8a5830'], 6);
		rect(context, x, y, wide, 1, '#e0a468');
		rect(context, x, y + tall - 1, wide, 1, '#5a3a24');
		rect(context, x + wide - 2, y, 2, tall, '#6e4628');
		for (const [bolt] of legs)
			rect(context, bolt, y + Math.floor(tall / 2) - 1, 2, 2, '#3a3a40');
	}

	for (const [index, x] of bins.entries()) {
		paintShaded(context, box([x, 168, 27, 32]), ['#b4bcb4', '#8a9290', '#5e6664', '#464e4e'], 10, true);
		for (let rib = x + 4; rib < x + 26; rib += 5)
			rect(context, rib, 172, 1, 28, fade('#2a3030', 0.4));

		rect(context, x, 182, 27, 1, fade('#e0e4d8', 0.5));
		rect(context, x, 183, 27, 1, fade('#2a3030', 0.4));
		polygon(context, oval(x + 13.5, 167, 15, 4), '#d8dcd0');
		polygon(context, oval(x + 14.5, 167.5, 13.5, 3), '#8a9290');
		rect(context, x + 10, 164, 7, 1, '#3a4240');
		rect(context, x + 10, 165, 1, 2, '#3a4240');
		rect(context, x + 16, 165, 1, 2, '#3a4240');
		smallLettering(context, '21', x + 10, 187 + index, '#e8e0d0');
	}
}

//what moves here: a TV flickering behind one window, lights that go on and off, washing in the loggias,
//somebody who shakes a duster out of a window, and pigeons on the canopy
function paintLife(context, time) {
	const flicker = Math.floor(time / 180) * 7 % 5,
		panes = (along, floor, color) => {
			paintOn(context, front, along + 0.022, along + 0.047, floor + 0.3, floor + 0.82, color);
			paintOn(context, front, along + 0.053, along + 0.078, floor + 0.3, floor + 0.82, color);
		};

	//the light shines through what the tenants put behind the glass; unlit, the window shows the sky as the background does
	panes(0.3, 3, fade(['#6a90d0', '#8ab0e8', '#5070b0', '#a0c0f0', '#6080c0'][flicker], 0.75));
	for (const [along, floor, period, offset] of [[0.1, 2, 19000, 0], [0.6, 6, 27000, 9000], [0.9, 4, 23000, 5000], [0, 8, 31000, 14000]]) {
		const lit = (time + offset) % period < period * 0.55;
		if (lit)
			panes(along, floor, fade('#f8d890', 0.8));
	}

	for (const [along, floor, colors] of [[0.2, 1, ['#f0f0f0', '#d05050', '#5080c0', '#f0f0f0']], [0.7, 2, ['#e0c050', '#f0f0f0', '#70a060']], [0.2, 4, ['#5080c0', '#f0f0f0', '#d080a0']]]) {
		const line = front(along + 0.05, floor + 0.84)[1];
		for (const [index, color] of colors.entries()) {
			const [x] = front(along + 0.016 + index * 0.018, floor + 0.84),
				sway = Math.round(Math.sin(time / 500 + index * 1.3 + floor) * 0.8);

			rect(context, Math.round(x), Math.round(line), 3, 3, color);
			rect(context, Math.round(x) + sway, Math.round(line) + 3, 3, 2, color);
		}
	}

	paintDuster(context, time % 15000);
	for (const [x, pace, offset] of [[116, 1100, 0], [124, 800, 1], [196, 1300, 2]]) {
		const step = Math.floor(time / pace + offset) % 4,
			peck = step === 1 ? 2 : 0,
			left = x + (step > 1 ? 1 : 0);

		rect(context, left, 89, 5, 3, '#6a6a78');
		rect(context, left - 1, 89, 1, 1, '#4a4a56');
		rect(context, left + 4, 87 + peck, 2, 2, '#5a6a70');
	}
}

const housewife = {
	coat: '#5a80b0',
	build: 'woman',
	top: 'blouse',
	hair: '#c04040',
	cut: 'bun',
	poses: { shakes: { frames: 2, hands: index => [[-4, 17 + index * 2], [2, 19 + index * 2]] } }
};

//a woman opens the window, shakes the duster a few times and is gone again
function paintDuster(context, part) {
	if (part > 4000)
		return;

	const [x, y] = front(0.85, 2.3).map(Math.round),
		shake = Math.floor(part / 160) % 2;

	rect(context, x - 5, y - 6, 10, 7, '#2a3040');
	paintPerson(context, x + 1, y + 17, 25, housewife, { pose: 'shakes', index: shake, low: y + 1 });
	rect(context, x - 8 - shake, y - 1 + shake, 3, 4, '#e8c840');
	for (let mote = 0; mote < 5; mote++) {
		const fall = (part / 900 + mote / 5) % 1;
		rect(context, x - 8 - Math.round(fall * 6) + mote % 3, y + 3 + Math.round(fall * 14), 1, 1, fade('#e8e4d8', 0.7 * (1 - fall)));
	}
}
