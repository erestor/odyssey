import { ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { track } from '../maps.js';
import { lettering, smallLettering } from '../view.js';

const dontLook = g => g.say('receptionist', 'Please don\'t look at anything. Company policy.'),
	//the back wall, 20 to 156 high on the screen, starts at this x; the ceiling and the floor come from it towards the eye at 172, 100
	corner = 24,
	ceiling = (x, y) => [172 + (x - 172) * (100 - y) / 80, y],
	floor = (x, y) => [172 + (x - 172) * (y - 100) / 56, y],
	//the round front of the reception desk: where it stands on the floor at each x, and how high it is
	deskEnd = 76,
	deskFoot = x => 157 + 21 * Math.sqrt(1 - (x / deskEnd) ** 2),
	deskHeight = 34,
	//the programmers behind their monitors, whose tops are at the given height
	monitorTop = 113,
	programmers = [
		{ x: 124, hair: '#5c3820', skin: '#e0b090', glow: '#58d878' },
		{ x: 149, hair: '#1c1a20', skin: '#d8a888', glow: '#68a8f0', glasses: true },
		{ x: 174, hair: '#c07838', skin: '#f0c0a0', glow: '#f0a048' }
	],
	models = [
		{ x: 46, y: 46, size: 9, pace: 5200, color: '#8c98a4', nose: '#c83838' },
		{ x: 106, y: 38, size: 7, pace: 4100, color: '#586848', nose: '#d8c050' },
		{ x: 214, y: 34, size: 10, pace: 6300, color: '#b8c4d0', nose: '#3060c0' },
		{ x: 276, y: 48, size: 8, pace: 4700, color: '#3c4450', nose: '#e08030' }
	];

//inside Orion Systems: a woman at the door makes sure nobody sees anything, and gives away a display box just to be rid of Marinel
export default {
	name: 'Orion Systems',
	music: 'indoors',
	background: paintBackground,
	walkArea: [86, 166, 258, 166, 274, 178, 292, 181, 292, 199, 34, 199, 34, 186, 66, 181],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 192, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('receptionist', 'Welcome to Orion Systems! How can I help you? Please don\'t look at anything.');
	},
	onUpdate: standInTheWay,
	objects: [
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The glass door. Back to Náměstí Republiky.'),
			exit: { room: 'orionOutside', entry: 'orion' }
		},
		{
			id: 'shelves',
			name: 'Shelves',
			x: 194,
			y: 60,
			width: 88,
			height: 104,
			look: dontLook,
			interact: dontLook
		},
		{
			id: 'computers',
			name: 'Computers',
			x: 110,
			y: 96,
			width: 78,
			height: 66,
			baseline: 1,
			draw: paintProgrammers,
			look: dontLook,
			interact: dontLook
		},
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'plant',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 199,
			draw: paintPlant
		}
	]
};

//wherever Marinel stops, the woman comes and stands between him and whatever he could be looking at
function standInTheWay(g) {
	const woman = g.actor('receptionist'),
		{ player } = g;

	if (player.walking) {
		if (woman.walking)
			woman.stop();

		return;
	}

	if (woman.walking)
		return;

	const left = woman.x < player.x ? player.x > 120 : player.x > 232,
		x = player.x + (left ? -24 : 24),
		y = player.y > 184 ? 173 : Math.max(167, player.y);

	if (Math.abs(woman.x - x) > 8 || Math.abs(woman.y - y) > 8)
		g.walk(x, y, 'receptionist');
	else
		g.face(player.y > 184 ? 'S' : player, 'receptionist');
}

function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintDoor(context);
	paintWhiteboard(context);
	paintCooler(context);
	paintPoster(context);
	paintWorkstations(context);
	paintShelves(context);
	paintSheet(context);
	paintStack(context);
	paintReception(context);
	paintChair(context);
}

//the ceiling of square panels with strip lights, the walls with a blue stripe, and the floor of carpet tiles
function paintShell(context, width, height) {
	const rows = [20, 14, 6, -5],
		tiles = [156, 161, 168, 177, 189, 204],
		panel = (from, to, far, near, color) =>
			polygon(context, [...ceiling(from, far), ...ceiling(to, far), ...ceiling(to, near), ...ceiling(from, near)], color);

	rect(context, 0, 0, width, 21, '#b8c0c8');
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = -2; column < 13; column++) {
			const x = corner + column * 25,
				light = column % 4 === 1 && row !== 1;

			panel(x, x + 24, rows[row], rows[row + 1] + 1, light ? '#ffffff' : (row + column) % 2 ? '#dce2e8' : '#e4e9ee');
			if (light)
				panel(x + 11, x + 13, rows[row], rows[row + 1] + 1, '#c8d4e0');
		}
	}

	gradient(context, corner, 20, width - corner, 136, ['#dce4ec', '#e4e8ec', '#d0d6dc']);
	rect(context, corner, 20, width - corner, 1, '#a8b0b8');
	rect(context, corner, 82, width - corner, 5, '#3060b0');
	rect(context, corner, 88, width - corner, 1, '#3060b0');
	rect(context, corner, 152, width - corner, 4, '#8c949c');
	polygon(context, [...ceiling(corner, 7), corner, 20, corner, 156, ...floor(corner, 166)], '#b4bcc4', '#a8b0b8', 0.3);
	polygon(context, [0, 80, corner, 82, corner, 87, 0, 85], '#28509a');

	rect(context, 0, 166, width, height - 166, '#7c848e');
	for (let row = 0; row < tiles.length - 1; row++) {
		for (let column = -8; column < 20; column++) {
			const x = corner + column * 18,
				odd = (row + column) % 2;

			polygon(context, [...floor(x, tiles[row]), ...floor(x + 18, tiles[row]), ...floor(x + 18, tiles[row + 1]), ...floor(x, tiles[row + 1])],
				odd ? '#828a94' : '#78808a', odd ? '#8a929c' : '#727a84', 0.3);
		}
	}
}

//nobody has asked what is behind it, as the sign answers that
function paintDoor(context) {
	rect(context, 28, 90, 26, 66, '#78828c');
	rect(context, 30, 92, 22, 64, '#a8b4c0');
	rect(context, 30, 92, 22, 1, '#c8d0d8');
	rect(context, 49, 122, 2, 4, '#505860');
	rect(context, 32, 96, 18, 21, '#f0f0e8');
	rect(context, 32, 96, 18, 1, '#c83030');
	for (const [line, text] of ['DO', 'NOT', 'LOOK'].entries())
		smallLettering(context, text, 41 - text.length * 2, 98 + line * 6, '#c83030');
}

//on wheels, with its written side to the wall; one corner of a drawing on paper hangs over the edge
function paintWhiteboard(context) {
	for (const x of [61, 85]) {
		rect(context, x, 92, 2, 63, '#70787f');
		rect(context, x - 2, 155, 6, 1, '#586068');
		rect(context, x - 2, 156, 2, 2, '#24262a');
		rect(context, x + 2, 156, 2, 2, '#24262a');
	}

	rect(context, 59, 94, 30, 40, '#c8ccd0');
	rect(context, 61, 96, 26, 36, '#a8845c');
	rect(context, 61, 108, 26, 1, '#947048');
	rect(context, 61, 120, 26, 1, '#947048');
	rect(context, 73, 96, 2, 36, '#b8b8b8');
	polygon(context, [78, 91, 88, 91, 88, 99, 82, 97], '#f4f4ec');
	rect(context, 83, 93, 4, 1, '#3060c0');
	rect(context, 85, 95, 2, 1, '#3060c0');
}

//the water cooler; its bubbles are in paintLife
function paintCooler(context) {
	rect(context, 94, 126, 13, 32, '#e8ecf0');
	rect(context, 104, 126, 3, 32, '#c0c8d0');
	rect(context, 96, 131, 8, 7, '#a0a8b0');
	rect(context, 97, 131, 2, 3, '#3070d0');
	rect(context, 101, 131, 2, 3, '#d04040');
	rect(context, 94, 157, 13, 1, '#8c949c');
	rect(context, 98, 123, 5, 3, '#70b0e0');
	rect(context, 95, 106, 11, 17, '#a8d4f0');
	rect(context, 95, 110, 11, 13, '#78b8e8');
	rect(context, 96, 107, 1, 14, '#e8f8ff');
	rect(context, 104, 107, 2, 15, '#5c9cd0');
}

//the jet over a sunset, in a frame, with the day the game came out
function paintPoster(context) {
	rect(context, 130, 25, 38, 53, '#2c3038');
	gradient(context, 132, 27, 34, 34, ['#283c78', '#c85848', '#f8b848']);
	ellipse(context, 149, 60, 9, 5, '#f8e8a0');
	rect(context, 132, 60, 34, 16, '#18244c');
	lettering(context, 'S', 134, 28, '#f8f0d0');
	smallLettering(context, 'TRIKE', 140, 30, '#f8f0d0');
	smallLettering(context, 'CAPTAIN', 136, 37, '#f8d048');

	//the jet, climbing to the right with its burner on
	polygon(context, [138, 56, 152, 48, 160, 44, 157, 49, 145, 57], '#20242c');
	polygon(context, [145, 52, 141, 46, 144, 46, 152, 49], '#343a44');
	polygon(context, [148, 54, 156, 59, 159, 58, 154, 50], '#343a44');
	polygon(context, [140, 55, 136, 50, 138, 49, 143, 53], '#20242c');
	rect(context, 135, 57, 4, 2, '#f8f0a0');
	rect(context, 154, 47, 2, 1, '#78c0f0');
	smallLettering(context, '11', 138, 63, '#f8f0d0');
	smallLettering(context, 'MAR', 149, 63, '#f8f0d0');
	smallLettering(context, '1994', 141, 69, '#f8d048');
	rect(context, 132, 27, 1, 49, '#ffffff30');
}

//the three desks in a row, the monitors with their backs to the door; who sits behind them is in paintProgrammers
function paintWorkstations(context) {
	rect(context, 112, 133, 75, 3, '#d8c8a8');
	rect(context, 112, 136, 75, 25, '#8c949e');
	rect(context, 112, 136, 75, 1, '#686e78');
	for (const { x } of programmers) {
		rect(context, x + 12, 136, 1, 25, '#70767f');
		rect(context, x - 7, 131, 14, 2, '#a8a08c');
		rect(context, x - 3, 129, 6, 2, '#8c8474');

		//a joystick, and headphones that hang from a hook on the desk
		rect(context, x + 8, 131, 4, 2, '#24262c');
		rect(context, x + 9, 126, 1, 5, '#24262c');
		rect(context, x + 9, 125, 2, 2, '#c83030');
		rect(context, x - 5, 139, 5, 1, '#24262c');
		rect(context, x - 6, 140, 2, 4, '#24262c');
		rect(context, x - 1, 140, 2, 4, '#24262c');
	}

	rect(context, 112, 160, 75, 2, '#5c626c');
}

//a monitor from behind, turned a little, so that one edge of its glass can be seen from the door, and nothing more
function paintMonitor(context, x, glow) {
	rect(context, x - 9, monitorTop, 18, 16, '#d0c8b4');
	rect(context, x - 9, monitorTop, 18, 1, '#e8e0cc');
	rect(context, x - 6, monitorTop + 3, 12, 11, '#b8b09c');
	for (let row = 5; row < 12; row += 2)
		rect(context, x - 4, monitorTop + row, 8, 1, '#807a6c');

	rect(context, x - 10, monitorTop + 1, 1, 14, glow);
}

//The programmers look over their monitors at whoever has come, and one by one go down behind them when he comes near.
function paintProgrammers(context, time, g) {
	for (const [index, { x, hair, skin, glow, glasses }] of programmers.entries()) {
		const away = Math.hypot(g.player.x - x, (g.player.y - 166) * 1.6),
			down = Math.min(1, Math.max(0, (50 - away) / 16)) * 15,
			peeps = (time + index * 2300) % 7000 < 2600,
			top = Math.round(monitorTop - (peeps ? 13 : 9) + down),
			lit = Math.floor(time / 240 + index * 3) % 5 ? glow : '#f0f4f8';

		context.save();
		context.beginPath();
		context.rect(x - 12, 80, 24, monitorTop - 80);
		context.clip();
		rect(context, x - 5, top, 10, 14, skin);
		rect(context, x - 5, top - 1, 10, 4, hair);
		rect(context, x - 6, top + 1, 2, 7, hair);
		rect(context, x + 4, top + 1, 2, 7, hair);
		rect(context, x - 7, top + 4, 2, 5, '#24262c');
		rect(context, x + 5, top + 4, 2, 5, '#24262c');
		rect(context, x - 6, top - 2, 12, 1, '#24262c');
		if (glasses)
			rect(context, x - 4, top + 5, 8, 3, '#b8e0f8');

		if (time % 3700 > 160 + index * 50) {
			rect(context, x - 3, top + 6, 1, 2, '#202028');
			rect(context, x + 2, top + 6, 1, 2, '#202028');
		}
		rect(context, x - 5, top + 9, 10, 5, `${glow}50`);
		context.restore();
		paintMonitor(context, x, lit);
	}
}

//four shelves of games, each with a cover of its own, though hardly anybody has seen one this close
function paintShelves(context) {
	const random = seeded(54),
		covers = [['#182850', '#f0c040'], ['#a83028', '#f8e0b0'], ['#287048', '#d8f0a0'], ['#68307c', '#f0a0d0'], ['#e0a030', '#402010'],
			['#3078b8', '#f8f8f8'], ['#282830', '#e05030']];

	rect(context, 194, 62, 70, 100, '#6c737c');
	rect(context, 196, 64, 66, 96, '#4c525a');
	for (let shelf = 0; shelf < 4; shelf++) {
		const foot = 85 + shelf * 24;
		for (let box = 0; box < 5; box++) {
			const x = 198 + box * 13,
				[color, sign] = covers[Math.floor(random() * covers.length)],
				kind = Math.floor(random() * 4);

			rect(context, x, foot - 17, 11, 17, color);
			rect(context, x + 10, foot - 17, 1, 17, '#00000040');
			rect(context, x + 1, foot - 15, 7 + kind % 2, 2, sign);
			if (kind === 0)
				ellipse(context, x + 5, foot - 6, 3, 3, sign);
			else if (kind === 1)
				polygon(context, [x + 1, foot - 3, x + 8, foot - 10, x + 6, foot - 3], sign);
			else if (kind === 2) {
				//a plane from above
				rect(context, x + 5, foot - 11, 1, 9, sign);
				polygon(context, [x + 1, foot - 5, x + 5, foot - 9, x + 6, foot - 9, x + 10, foot - 5], sign);
				rect(context, x + 4, foot - 3, 3, 1, sign);
			}
			else
				polygon(context, [x + 1, foot - 2, x + 4, foot - 8, x + 6, foot - 5, x + 9, foot - 2], sign);
		}
		rect(context, 196, foot, 66, 3, '#8c949e');
		rect(context, 196, foot + 2, 66, 1, '#343a42');
	}

	rect(context, 194, 62, 70, 2, '#98a0aa');
}

//the display boxes of Strike Captain for the shops, empty and a little crooked
function paintStack(context) {
	polygon(context, [256, 172, 282, 172, 290, 176, 262, 177], '#00000038');
	for (let box = 0; box < 5; box++) {
		const x = 259 + [0, 2, -1, 1, 3][box],
			y = 163 - box * 11;

		polygon(context, [x, y, x + 4, y - 3, x + 27, y - 3, x + 23, y], '#6890e0');
		polygon(context, [x + 23, y, x + 27, y - 3, x + 27, y + 8, x + 23, y + 11], '#1c3c80');
		rect(context, x, y, 23, 11, '#3060c0');
		rect(context, x, y + 10, 23, 1, '#1c3c80');
		rect(context, x + 2, y + 2, 11, 2, '#f8d048');
		rect(context, x + 2, y + 5, 8, 1, '#f0f0f0');
		polygon(context, [x + 12, y + 9, x + 20, y + 2, x + 18, y + 6, x + 21, y + 8, x + 16, y + 8], '#f0f0f0');
	}
}

//something big under a sheet, with a tail fin and a pilot's seat by the look of it
function paintSheet(context) {
	polygon(context, [276, 166, 320, 164, 320, 180, 284, 178], '#00000038');
	polygon(context, [278, 172, 280, 138, 285, 126, 291, 122, 297, 124, 300, 112, 305, 98, 312, 96, 320, 112, 320, 176, 306, 174, 292, 176],
		'#d8c496', '#ccb684', 0.3);
	polygon(context, [300, 112, 305, 98, 308, 97, 306, 130, 302, 168, 298, 174, 296, 150], '#b09a6c');
	polygon(context, [280, 138, 285, 126, 287, 130, 284, 172, 278, 172], '#b09a6c');
	polygon(context, [312, 100, 320, 114, 320, 176, 315, 175], '#a48e60');
	for (const [x, y, tall] of [[290, 130, 40], [310, 116, 52]])
		rect(context, x, y, 1, tall, '#f0e0b8');

	rect(context, 289, 175, 5, 4, '#1c1c20');
	rect(context, 290, 176, 2, 1, '#8c8c90');
}

//the round reception desk with the stars of Orion's belt, and on it a telephone, a visitors' book nobody has signed, and a bell
function paintReception(context) {
	for (let x = 0; x < deskEnd; x++) {
		const foot = Math.round(deskFoot(x)),
			top = foot - deskHeight,
			shade = x < 26 ? '#3c70b8' : x < 50 ? '#3060a8' : x < 66 ? '#285090' : '#1e3e74';

		rect(context, x, top, 1, deskHeight, shade);
		rect(context, x, 157 - deskHeight, 1, top - 157 + deskHeight, '#e4d8bc');
		rect(context, x, top, 1, 2, '#b89c6c');
		rect(context, x, foot - 4, 1, 4, '#1c2c4c');
		rect(context, x, foot, 1, 2, '#00000030');
	}

	for (const [x, y] of [[34, 160], [46, 156], [58, 151]]) {
		rect(context, x - 2, y, 5, 1, '#f8f0c0');
		rect(context, x, y - 2, 1, 5, '#f8f0c0');
		rect(context, x - 1, y - 1, 3, 3, '#ffffff');
	}

	rect(context, 5, 130, 15, 5, '#c8c8c0');
	rect(context, 5, 135, 15, 1, '#888880');
	rect(context, 12, 131, 5, 3, '#70706c');
	rect(context, 4, 127, 4, 3, '#b0b0a8');
	rect(context, 4, 127, 17, 2, '#d8d8d0');
	rect(context, 17, 127, 4, 3, '#b0b0a8');
	polygon(context, [28, 134, 30, 127, 39, 128, 39, 135], '#f8f8f0');
	polygon(context, [39, 135, 39, 128, 48, 127, 50, 134], '#ecece4');
	for (const y of [129, 131, 133]) {
		rect(context, 31, y, 6, 1, '#c0c8d8');
		rect(context, 41, y, 6, 1, '#c0c8d8');
	}

	rect(context, 51, 128, 1, 5, '#2048a0');
	rect(context, 57, 131, 8, 1, '#4c3c20');
	ellipse(context, 60.5, 129, 3, 2, '#e0b840');
	rect(context, 60, 126, 1, 1, '#806020');
	rect(context, 59, 128, 1, 1, '#fff4c0');
}

//for visitors, with its back to the room: it faces the wall
function paintChair(context) {
	rect(context, 3, 195, 24, 2, '#00000030');
	for (const x of [5, 22]) {
		rect(context, x, 186, 2, 10, '#50565e');
		rect(context, x, 186, 1, 10, '#8c949e');
	}

	polygon(context, [2, 181, 22, 181, 26, 186, 4, 186], '#c84838');
	rect(context, 4, 186, 22, 2, '#8c2c24');
	polygon(context, [21, 160, 25, 159, 27, 185, 23, 185], '#c84838');
	polygon(context, [25, 159, 27, 160, 29, 185, 27, 185], '#8c2c24');
}

//the models turn on their threads, and the cooler bubbles
function paintLife(context, time) {
	for (const { x, y, size, pace, color, nose } of models) {
		const turn = Math.sin(time / pace) * 2.4,
			long = Math.cos(turn) * size,
			wide = Math.sin(turn) * size,
			sway = Math.round(Math.sin(time / 1900 + x));

		track(context, [[x, 14], [x + sway, y - 2]], '#8c98a4', 1);
		context.save();
		context.translate(sway, 0);
		track(context, [[x - wide, y + 2], [x + wide, y - 1]], color, 2);
		track(context, [[x - long, y], [x + long, y + 1]], color, 3);
		track(context, [[x - long, y - 4], [x - long * 0.8, y]], color, 2);
		rect(context, Math.round(x + long) - 1, y, 2, 2, nose);
		rect(context, Math.round(x + long * 0.4), y - 2, 2, 1, '#a8e0f8');
		context.restore();
	}

	const round = time % 6400;
	for (let bubble = 0; bubble < 4; bubble++) {
		const rise = (round - bubble * 260) / 900;
		if (rise > 0 && rise < 1)
			rect(context, 98 + bubble * 5 % 7 + Math.round(Math.sin(rise * 9)), Math.round(121 - rise * 11), bubble % 2 + 1, 1, '#f0fcff');
	}
}

//the rubber plant by the glass door, in front of everybody; a leaf nods now and then
function paintPlant(context, time) {
	const nod = time % 5300 < 500 ? 1 : 0;
	track(context, [[309, 184], [308, 170], [311, 160]], '#5c4428', 2);
	for (const [x, y, side, color] of [[309, 181, -1, '#1e5430'], [310, 177, 1, '#28683c'], [309, 172, -1, '#2c7444'], [309, 167, 1, '#1e5430'],
		[310, 163, -1, '#348450']]) {
		const drop = side < 0 ? nod : 0;
		polygon(context, [x, y, x + side * 5, y - 6 + drop, x + side * 13, y - 5 + drop, x + side * 16, y + drop, x + side * 9, y + 1 + drop], color);
		track(context, [[x, y], [x + side * 13, y - 2 + drop]], '#58a868', 1);
	}
	polygon(context, [311, 162, 308, 152, 311, 146, 314, 153], '#58a868');
	polygon(context, [299, 184, 320, 184, 318, 199, 302, 199], '#e0dcd0');
	rect(context, 298, 182, 22, 4, '#f0ece4');
	rect(context, 301, 182, 17, 1, '#4c3420');
}
