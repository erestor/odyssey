import { blend, clipped, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { hallFloor, hallRoom, paintWaySign, sideExit, visitorLooks } from '../invex.js';
import { paintPerson, strolled, walked } from '../people.js';
import { lettering, paintOn, paintShaded, plane, shadeOn } from '../view.js';
import { paintSolid } from './invex-sgi.js';

//the hall is seen along the queue: the arches of pavilion A run away to the stand at the far end, where the man in the goggles gropes about.
//everything gets smaller towards this point; what is as near as the front of the hall has a size of 1
const far = { x: 160, y: 98 },
	arches = [1.5, 1.15, 0.88, 0.68, 0.53, 0.41, 0.32, 0.26],
	player = { x: 138, y: 121 }, //the man in the goggles
	monitor = { x: 173, y: 65, width: 36, height: 22 }, //of the monitor
	machine = plane(285, 141, 80, 329, 156, 105), //the front of the Silicon Graphics computer by the right wall
	//those who wait, from the stand to us: the place, the look and what they do
	queue = [
		[106, 125, 0], [95, 128, 3], [84, 131, 5, 'reads'], [72, 134, 2], [59, 137, 7], [45, 141, 4, 'sits'], [30, 145, 1], [14, 149, 6], [-3, 153, 3]
	];

//pavilion A: virtual reality, with a hopeless queue and a floppy disk seller
export default {
	name: 'rooms.invexVr',
	music: 'invex',
	...hallRoom,
	//those who stare at the teapot stand in the right corner
	walkArea: [0, hallFloor, 284, hallFloor, 288, 166, 320, 168, 320, 199, 0, 199],
	background: paintBackground,
	entries: {
		map: { x: 160, y: 194, dir: 'N' },
		sgi: { x: 290, y: 180, dir: 'W' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'front',
			baseline: 3,
			draw: paintFront
		},
		{
			id: 'map',
			name: 'invexVr.invex',
			side: 'bottom',
			polygon: [0, 189, 306, 189, 306, 199, 0, 199],
			walkTo: { x: 160, y: 198, dir: 'S' },
			exit: { room: 'invexMap' }
		},
		{
			//the edge of the stand and the sign over it
			...sideExit('sgi', 'invexVr.siliconGraphics', 'right', 'invexSgi', 'vr'),
			polygon: [250, 13, 319, 13, 319, 199, 306, 199, 306, 166, 286, 150, 286, 40, 250, 40]
		},
		{
			id: 'goggles',
			name: 'invexVr.goggles',
			x: 124,
			y: 84,
			width: 30,
			height: 40,
			walkTo: { x: 158, y: 152, dir: 'N' },
			look: g => g.say('invexVr.manInHugeGoggles'), //A man in huge goggles and a glove, fighting something nobody else can see.
			interact: g => g.say('invexVr.heIsBusySavingWorld') //He is busy saving a world that does not exist. I know the feeling.
		},
		{
			id: 'monitor',
			name: 'invexVr.monitor',
			x: monitor.x - 3,
			y: monitor.y - 3,
			width: monitor.width + 6,
			height: monitor.height + 6,
			look: g => g.say('invexVr.whatHeSeesGreyBlocks') //What he sees: grey blocks attacking grey blocks. The future.
		},
		{
			id: 'queue',
			name: 'invexVr.queue',
			polygon: [0, 102, 100, 100, 114, 100, 114, 126, 0, 153],
			walkTo: { x: 80, y: 160, dir: 'N' },
			look: g => g.say('invexVr.queueForVirtualReality'), //The queue for virtual reality. It ends somewhere in pavilion B.
			interact: g => g.say('invexVr.idBeBackInReal') //I'd be back in real reality by the time it's my turn. Hopeless.
		},
		{
			id: 'diskStand',
			name: 'invexVr.diskStand',
			x: 220,
			y: 98,
			width: 50,
			height: 51,
			walkTo: { x: 236, y: 166, dir: 'E' },
			look: g => g.say('invexVr.boxesOfFloppyDisksCheapest'), //Boxes of floppy disks. Cheapest at the fair, says the sign.
			interact: buyDisks
		}
	]
};

export async function buyDisks(g) {
	if (g.has('floppies') || g.flag('copiedRender')) {
		await g.say('invexVr.oneBoxIsPlenty'); //One box is plenty.
		return;
	}

	await g.say('invexVr.boxOfFloppyDisksPlease'); //A box of floppy disks, please.
	await g.say('diskSeller', 'invexVr.tenDisksFormattedCheapest'); //Ten disks, formatted. Cheapest at the fair.
	g.sound('coins');
	g.give('floppies');
	await g.say('invexVr.illPutItOnExpenses'); //I'll put it on expenses.
}

//a point of an arch that is so big: along runs from -1 at its left foot over 0 at the top to 1 at its right foot
function archPoint(size, along) {
	return [far.x + 160 * size * along, far.y + 52 * size - 230 * size * (1 - along * along)];
}

//the whole arch as a line of points
function archLine(size) {
	return Array.from({ length: 25 }, (_, index) => archPoint(size, index / 12 - 1));
}

//a line of points pushed inwards and down, for the shaded inner side of an arch
function inside(points, size) {
	return points.map(([x, y]) => [x + (x < far.x ? 2 : -2) * size, y + 2 * size]);
}

//Daylight falls in through the glass between the arches, cool and from above: the far end of the hall is pale with haze, the arches
//near us are darker and stand out against the glass. Down on the floor the stand is a dark box lit by its neon, its spotlights and
//the monitor, and its glow spills over the carpet in front.
function paintBackground(context, width, height) {
	paintArches(context);
	paintShaded(context, [far.x - 42, 112, far.x + 42, 112, width, 150, width, height, 0, height, 0, 150],
		['#b0aca2', '#928c80', '#6e685e', '#4c4842'], 16);

	paintCarpet(context, height);
	paintNeighbours(context);
	paintSiliconGraphics(context);
	paintStage(context);
	finish(context, width, height, { light: '#e8f0f8', shade: '#1c1830', tone: 0.18, vignette: 0.4, colors: 192 });
}

//what stands before the neon of the stage
function paintFront(context) {
	paintWaitingTime(context);
	paintDiskStand(context);
	paintBin(context);
}

//concrete arches with glass between them, each seen through the one before it: every bay further away is hazier, and the arches
//turn from darker concrete with a lit rim near us to the pale grey of the haze far away
function paintArches(context) {
	const bars = [-0.92, -0.8, -0.65, -0.45, -0.2, 0.2, 0.45, 0.65, 0.8, 0.92],
		faces = ramp(['#c8c0b0', '#dcdcd8', '#e4eaee'], arches.length),
		shades = ramp(['#6a665e', '#98a0a4', '#c0ccd4'], arches.length);

	blend(context, 0, 0, 320, 160, ['#5e82a6', '#82a6c4', '#b0cade', '#dce8f0'], 32);
	for (const [index, size] of arches.entries()) {
		const points = archLine(size),
			next = arches[index + 1];

		polygon(context, points.flat(), fade('#e4eef4', index % 2 ? 0.16 : 0.1));
		if (next) {
			for (const along of bars)
				track(context, [archPoint(size, along), archPoint(next, along)], fade('#2c4458', 0.5 - index * 0.05), 1);
		}

		track(context, inside(points, size), shades[index], Math.max(1, Math.round(7 * size)));
		track(context, points, faces[index], Math.max(1, Math.round(6 * size)));

		//the edge that faces the glass catches the daylight; a negative size pushes the line outwards
		track(context, inside(points, -1.3 * size), fade('#fffcf0', 0.8 - index * 0.08), 1);
	}
}

//a carpet down the middle, worn where everybody walks, with leaflets nobody wanted
function paintCarpet(context, height) {
	paintShaded(context, [118, 128, 202, 128, 276, height, 44, height], ['#48528a', '#343f6c', '#222a4a'], 12);
	paintShaded(context, [146, 128, 174, 128, 200, height, 120, height], ['#5c6898', '#46527c', '#2e385c'], 12);

	//the neon of the stand on the carpet before it
	glow(context, 160, 132, 76, 16, '#b060e0', 0.6, 14);
	glow(context, 160, 129, 84, 5, '#40e0f0', 0.35, 12);
	track(context, [[118, 128], [44, height]], '#c0a040', 1);
	track(context, [[202, 128], [276, height]], '#c0a040', 1);
	const random = seeded(21);
	for (let leaflet = 0; leaflet < 13; leaflet++) {
		const y = 138 + random() * 56,
			x = 110 + random() * 110,
			size = (y - far.y) / 52,
			lean = random() * 4 - 2;

		polygon(context, [x + lean, y, x + lean + 5 * size, y, x + 5 * size, y + 2 * size, x, y + 2 * size],
			['#f0f0e8', '#e8d870', '#e0a0b0'][Math.floor(random() * 3)]);
	}
}

//stands along the right wall, paler the further they are, their monitors glowing
function paintNeighbours(context) {
	const stands = [[0.6, 0.44, '#3a8a6a', '#60c0a0'], [0.84, 0.64, '#c06030', '#f0c060']];
	for (const [near, back, color, light] of stands) {
		const side = plane(far.x + 152 * back, far.y + 52 * back, 62 * back, far.x + 152 * near, far.y + 52 * near, 62 * near),
			haze = fade('#e0e8f0', 0.4 - near * 0.3);

		track(context, [side(0), side(1)].map(([x, y]) => [x - 2, y + 1]), fade('#141420', 0.35), Math.max(2, Math.round(3 * near)));
		shadeOn(context, side, 0, 1, 0.3, 0.8, ['#e4e4ec', '#c4c4d0', '#a0a0b0'], 12, true);
		paintOn(context, side, 0, 1, 0.8, 1, color);
		paintOn(context, side, 0, 1, 0.97, 1, fade('#ffffff', 0.3));
		shadeOn(context, side, 0, 1, 0, 0.3, ['#8e8e9c', '#6c6c7a', '#545462'], 8, true);
		for (const from of [0.12, 0.56]) {
			const [x, y] = side(from + 0.16, 0.55);
			glow(context, x, y, 16 * near, 9 * near, light, 0.4, 12);
			paintOn(context, side, from, from + 0.32, 0.4, 0.7, '#24242c');
			paintOn(context, side, from + 0.05, from + 0.27, 0.45, 0.65, light);
			paintOn(context, side, from + 0.05, from + 0.27, 0.6, 0.65, fade('#ffffff', 0.3));
		}

		paintOn(context, side, 0, 1, 0, 1, haze);
	}
}

//the edge of the Silicon Graphics stand: its purple carpet, and the computer taller than anybody, turned to the aisle, with the golden teapot
function paintSiliconGraphics(context) {
	paintShaded(context, [245, 145, 297, 145, 320, 153, 320, 186], ['#8a70ac', '#644a86', '#46305e'], 12);
	track(context, [[245, 145], [320, 186]], '#a68ccc', 1);
	polygon(context, [276, 145, 286, 141, 320, 153, 320, 162], fade('#140c20', 0.4));

	//the cabinet, lit by the glass behind it along its edge, with slots for cooling under the screen
	glow(context, 304, 100, 34, 54, '#b090f0', 0.35, 14);
	shadeOn(context, machine, 0, 1, 0, 1, ['#a470d4', '#7440a0', '#44206a'], 16);
	shadeOn(context, machine, 0, 0.07, 0, 1, ['#dcc0f8', '#a878d8', '#62388c'], 12);
	paintOn(context, machine, 0, 1, 0.985, 1, '#e8d8fc');
	paintOn(context, machine, 0.12, 1, 0.86, 0.95, '#1c1228');
	for (let slot = 0.06; slot < 0.3; slot += 0.05) {
		paintOn(context, machine, 0.12, 1, slot, slot + 0.022, '#34184e');
		paintOn(context, machine, 0.12, 1, slot + 0.022, slot + 0.034, '#8a54b8');
	}

	paintOn(context, machine, 0.1, 0.8, 0.38, 0.82, '#26262e');
	shadeOn(context, machine, 0.13, 0.77, 0.4, 0.8, ['#0c0c24', '#24245a'], 8);

	//the floor of every render of its time, and the teapot on it
	for (let row = 0; row < 3; row++) {
		for (let field = 0; field < 6; field++)
			paintOn(context, machine, 0.13 + field * 0.1067, 0.13 + (field + 1) * 0.1067, 0.51 - row * 0.037, 0.547 - row * 0.037,
				(field + row) % 2 ? '#c8c8d8' : '#3a3a68');
	}

	const [x, y] = machine(0.44, 0.59).map(Math.round),
		gold = ['#6a4818', '#a87828', '#d8b048', '#f8e090', '#ffffff'];

	glow(context, x, y, 17, 14, '#ffd870', 0.3, 12);
	track(context, [[x - 6, y - 3], [x - 10, y - 2], [x - 9, y + 2], [x - 6, y + 4]], '#c89038', 1);
	track(context, [[x + 6, y + 3], [x + 9, y], [x + 11, y - 4]], '#d8b048', 2);
	paintSolid(context, x, y + 1, 8, 6, gold);
	paintSolid(context, x, y - 5, 4, 2, gold);
	rect(context, x, y - 8, 1, 1, '#f8e090');
	paintWaySign(context, 250, 14, 68, ['SILICON', 'GRAPHICS'], ['#8a54b8', '#5a2c80'], '#d8b8f8');
}

//the dark stand with its stage, the ring for the player and the monitor
function paintStage(context) {
	//the neon tubes (drawn in paintLife) light the glass round the stand
	glow(context, 160, 40, 76, 10, '#ff50c0', 0.35, 14);
	glow(context, 102, 80, 8, 44, '#ff50c0', 0.35, 12);
	glow(context, 217, 80, 8, 44, '#ff50c0', 0.35, 12);
	blend(context, 102, 40, 116, 80, ['#241c38', '#18121f', '#0e0a14'], 16);
	rect(context, 107, 45, 106, 12, '#08060c');
	lettering(context, 'VIRTUAL REALITY', 118, 47, '#f0f0ff');

	//the monitor lights the back of the stand
	glow(context, monitor.x + monitor.width / 2, monitor.y + monitor.height / 2, 34, 24, '#8898b8', 0.4, 14);

	//the light of the spotlights
	polygon(context, [player.x - 3, 60, player.x + 3, 60, player.x + 20, 121, player.x - 20, 121], '#c0a0ff33');
	for (const x of [113, player.x, 163, 205]) {
		glow(context, x, 61, 7, 4, '#f0e8ff', 0.7, 10);
		rect(context, x - 2, 57, 5, 3, '#3a3a44');
		rect(context, x - 2, 57, 5, 1, '#5a5a66');
		rect(context, x - 1, 60, 3, 1, '#f0e8ff');
	}

	paintShaded(context, [100, 117, 220, 117, 230, 127, 90, 127], ['#2c2640', '#3c3456', '#544a74'], 8);
	glow(context, player.x, player.y + 1, 26, 6, '#d0b0ff', 0.5, 12);
	rect(context, 90, 127, 140, 6, '#1c1628');
	for (let x = 94; x < 228; x += 8)
		rect(context, x, 129, 4, 2, '#3c3454');

	rect(context, monitor.x - 3, monitor.y - 3, monitor.width + 6, monitor.height + 6, '#0c0c10');
	rect(context, monitor.x - 3, monitor.y - 3, monitor.width + 6, 1, '#4a4a54');
	rect(context, monitor.x + 14, monitor.y + monitor.height + 3, 8, 8, '#0c0c10');

	//the computers that do all this, lit from the spotlights above, and their cables
	rect(context, 172, 98, 38, 20, '#4a4a58');
	for (const x of [172, 185, 198]) {
		rect(context, x, 98, 12, 20, '#686878');
		rect(context, x, 98, 12, 1, '#9898a8');
		rect(context, x + 10, 99, 2, 19, fade('#101018', 0.35));
		rect(context, x + 2, 101, 8, 1, '#2a2a34');
		rect(context, x + 2, 104, 8, 1, '#2a2a34');
		rect(context, x + 2, 112, 8, 4, '#4a4a58');
	}

	track(context, [[player.x + 12, 121], [158, 124], [166, 119], [173, 117]], '#0c0c10', 1);
	ellipse(context, player.x, player.y, 15, 4, '#14101e');
	ellipse(context, player.x, player.y, 13, 3, '#4a4068');
	ellipse(context, player.x - 2, player.y - 1, 9, 1, '#6a5c90');
}

//how long it takes to get there
function paintWaitingTime(context) {
	rect(context, 132, 136, 2, 12, '#8a8e98');
	polygon(context, [126, 149, 133, 146, 140, 149], '#5a5e68');
	rect(context, 108, 123, 50, 14, '#8a2020');
	rect(context, 109, 124, 48, 12, '#f8f0d0');
	lettering(context, '4 HOURS', 113, 126, '#c02020');
}

//boxes of floppy disks in all colours, a tray of loose ones and a cash tin, under a sign that brags
function paintDiskStand(context) {
	const random = seeded(5),
		colors = ['#3060c0', '#c03030', '#e0b020', '#208050', '#8040a0', '#202028'];

	for (const x of [216, 276])
		rect(context, x, 72, 2, 76, '#8a8e98');

	rect(context, 210, 70, 74, 23, '#a08010');
	rect(context, 211, 71, 72, 21, '#f8e060');
	lettering(context, 'CHEAPEST', 223, 73, '#c01818');
	lettering(context, 'AT THE FAIR', 215, 82, '#c01818');

	polygon(context, [218, 146, 272, 146, 276, 151, 216, 151], fade('#141018', 0.35));
	polygon(context, [220, 126, 226, 119, 272, 119, 270, 126], '#b08a5c');
	rect(context, 220, 126, 50, 22, '#7a5432');
	rect(context, 220, 126, 50, 1, '#c8a070');
	for (let x = 230; x < 270; x += 10)
		rect(context, x, 128, 1, 20, '#64442a');

	//the front of the table is turned away from the light above
	rect(context, 220, 136, 50, 6, fade('#1a1010', 0.15));
	rect(context, 220, 142, 50, 6, fade('#1a1010', 0.3));

	//the taller piles stand at the back
	for (const [column, boxes] of [5, 6, 4, 5].entries()) {
		for (let box = 0; box < boxes; box++) {
			const x = 226 + column * 10 + Math.floor(random() * 2),
				y = 119 - box * 4;

			rect(context, x, y, 9, 4, colors[Math.floor(random() * colors.length)]);
			rect(context, x + 2, y + 1, 5, 1, '#f0f0f0');
			rect(context, x, y + 3, 9, 1, '#00000040');
		}
	}

	rect(context, 222, 121, 22, 5, '#4a4a54');
	for (let disk = 0; disk < 7; disk++) {
		rect(context, 223 + disk * 3, 118 + disk % 2, 3, 6, colors[disk % 6]);
		rect(context, 224 + disk * 3, 119 + disk % 2, 1, 2, '#e0e0e0');
	}

	rect(context, 250, 120, 12, 6, '#4a6a4a');
	rect(context, 250, 120, 12, 1, '#7a9a7a');
	rect(context, 255, 122, 2, 2, '#d0d0d0');
}

//a litter bin that has had enough
function paintBin(context) {
	ellipse(context, 205, 149, 8, 2, fade('#141018', 0.35));
	polygon(context, [198, 136, 211, 136, 209, 149, 200, 149], '#4a6050');
	polygon(context, [206, 137, 211, 137, 209, 149, 205, 149], fade('#101818', 0.3));
	rect(context, 197, 135, 15, 2, '#6a8070');
	const rubbish = [[198, 132, '#f0f0e8'], [202, 130, '#e8d870'], [206, 132, '#e0a0b0'], [204, 133, '#f0f0e8'], [194, 147, '#f0f0e8'], [212, 148, '#e8d870']];
	for (const [x, y, color] of rubbish)
		rect(context, x, y, 4, 3, color);

	rect(context, 208, 128, 2, 6, '#c03030');
}

//what moves here: the player and his blocks, the neon, the queue that never gets shorter, and people far away
function paintLife(context, time) {
	paintPassing(context, time);
	paintNeon(context, time);
	paintPlayer(context, time);
	paintBlocks(context, time);
	paintQueue(context, time);
	paintSpectators(context, time);
	for (const [index, x] of [176, 189, 202].entries())
		rect(context, x, 107, 2, 1, Math.floor(time / (170 + index * 60)) % 3 ? '#40e070' : '#205030');
}

//the lights of the Silicon Graphics computer, and two who cannot take their eyes off the teapot
function paintSpectators(context, time) {
	const random = seeded(Math.floor(time / 180));
	for (let light = 0; light < 14; light++) {
		const [x, y] = machine(0.17 + light % 7 * 0.09, light < 7 ? 0.92 : 0.88).map(Math.round);
		rect(context, x, y, 2, 2, random() > 0.45 ? ['#40f080', '#f0c040', '#50c0ff'][light % 3] : '#3a2a50');
	}

	paintPerson(context, 297, 158, 46, visitorLooks[5], { dir: 'N' });
	paintPerson(context, 314, 162, 50, visitorLooks[3], { dir: 'N' });
}

function paintPassing(context, time) {
	clipped(context, [[60, 90, 42, 27], [218, 94, 8, 23]], () => {
		for (let index = 0; index < 5; index++) {
			const dir = index % 2 ? 1 : -1,
				way = (time * (0.014 + index * 0.0015) + index * 45) % 190;

			paintPerson(context, dir > 0 ? 50 + way : 240 - way, 115 + index % 2, 17, visitorLooks[index + 2],
				{ dir: dir > 0 ? 'E' : 'W', walk: walked(way, 17) });
		}
	});
}

//tubes round the stand and its stage; one of them has a bad contact
function paintNeon(context, time) {
	const bad = time % 6100 > 5000 && Math.floor(time / 70) % 3 !== 0;
	track(context, [[102, 118], [102, 40], [217, 40], [217, 118]], bad ? '#5a2048' : '#ff50c0', 1);
	track(context, [[90, 127], [230, 127]], '#40e0f0', 1);
	rect(context, 107, 56, 106, 1, Math.floor(time / 900) % 2 ? '#40e0f0' : '#8060ff');
	track(context, [[103, 118], [103, 42], [216, 42], [216, 118]], fade('#ff50c0', bad ? 0.04 : 0.16), 3);
}

//the man in the goggles, with a black glove on one hand
const groper = {
	coat: '#d0a030',
	pants: '#2c3a5c',
	hair: '#5a3018',
	shoes: '#e8e8e8',
	cut: 'tousled',
	top: 'sweater',
	wear: context => {
		context.shape([[2.8, 4], [13.4, 4], [13.4, 9], [10, 9.6], [8, 8.6], [6, 9.6], [2.8, 9]], '#d8d8e0');
		rect(context, 4, 5.4, 8, 2.4, '#202028');
		rect(context, 11, 5.4, 1, 1, '#ff4040');
	},
	poses: {
		gropes: {
			frames: 40,
			fps: 9,
			hands: index => [groping(index, -1), groping(index, 1)],
			paint: ({ dot, limb }, index) => {
				const [x, y] = groping(index, 1);
				limb([x, y - 0.6], [x, y + 0.8], 1.7, 1.6, '#202028');
				dot(x - 0.6, y - 0.6, 1.2, 1.2, '#40e0f0');
			}
		}
	}
};

//where one of his hands is
function groping(index, side) {
	const angle = Math.sin(index / 40 * Math.PI * (side > 0 ? 6 : 4) + side) * 1.35;
	return [8 + side * (4.6 + Math.cos(angle) * 9), 17 - Math.sin(angle) * 11];
}

//he hits what nobody else can see
function paintPlayer(context, time) {
	const { x, y } = player,
		sway = Math.round(Math.sin(time / 520) * 2),
		body = x + sway;

	//the back half of the ring, and the cable from above
	track(context, [[x - 13, y - 12], [x - 8, y - 15], [x + 8, y - 15], [x + 13, y - 12]], '#8a8e98', 1);
	track(context, [[x, 60], [x + 6, 74], [body + 3, y - 30]], '#0c0c10', 1);

	paintPerson(context, body, y, 34, groper, { pose: 'gropes', time });

	track(context, [[x - 13, y - 12], [x - 8, y - 9], [x + 8, y - 9], [x + 13, y - 12]], '#c8ccd4', 2);
	for (const post of [-13, 13])
		rect(context, x + post, y - 11, 1, 11, '#c8ccd4');
}

//a grey box with a lit top and a dark side
function paintBlock(context, x, y, size) {
	rect(context, x, y, size, size, '#8a8a8a');
	rect(context, x, y, size, Math.max(1, size / 4), '#c0c0c0');
	rect(context, x + size - Math.max(1, size / 4), y, Math.max(1, size / 4), size, '#5a5a5a');
}

//what he sees: grey blocks attacking grey blocks
function paintBlocks(context, time) {
	const { x, y, width, height } = monitor,
		phase = time % 4200 / 4200;

	clipped(context, [[x, y, width, height]], () => {
		rect(context, x, y, width, 11, '#3a3e48');
		rect(context, x, y + 11, width, height - 11, '#585c58');
		for (let line = -3; line < 4; line++)
			track(context, [[x + 18 + line * 3, y + 11], [x + 18 + line * 12, y + height]], '#484c48', 1);

		//the enemy comes nearer, is hit and falls to pieces
		const size = 3 + phase * 11,
			hit = phase > 0.8;

		paintBlock(context, x + 5 + Math.round(Math.sin(time / 600) * 2), y + 7, 5);
		paintBlock(context, x + 28, y + 8 - Math.floor(time / 300) % 2, 4);
		if (hit) {
			const apart = (phase - 0.8) * 50;
			for (const [dx, dy] of [[-1, -1], [1, -0.7], [-0.8, 0.5], [0.9, 0.8]])
				paintBlock(context, Math.round(x + 18 + dx * apart), Math.round(y + 11 + dy * apart), 4);
		}
		else {
			const left = Math.round(x + 18 - size / 2),
				top = Math.round(y + 12 - size / 2);

			paintBlock(context, left, top, Math.round(size));
			paintBlock(context, Math.round(left + size / 4), Math.round(top - size / 2), Math.round(size / 2));
		}

		//his own hand is a block too
		const reach = phase > 0.7 && phase < 0.85 ? 5 : 0;
		paintBlock(context, x + 24 - reach, y + 15 - reach, 6);
	});
}

//those who wait, behind their ropes; now and then a step forward runs through the queue and back
function paintQueue(context, time) {
	for (const [index, [x, y, look, doing]] of queue.entries()) {
		const tall = (y - far.y) * 0.9,
			wave = (time / 420 - index + 100) % 24,
			step = wave > 0 && wave < 5 ? 1 : 0;

		if (doing === 'sits') {
			//he has given up and sits on his bag
			rect(context, x - 8, y - 9, 15, 9, '#3a5a3a');
			rect(context, x - 8, y - 9, 15, 2, '#5a7a5a');
			paintPerson(context, x, y, tall, visitorLooks[look], { dir: 'E', sitting: true, time });
			continue;
		}

		paintPerson(context, x + step * 2, y, tall, visitorLooks[look], {
			dir: 'E',
			pose: doing ?? null,
			walk: step && !doing ? strolled(time) : null,
			time: time + index * 700
		});
	}

	//the rope on our side of them
	const posts = [[116, 128], [86, 136], [50, 146], [8, 158]];
	for (const [index, [x, y]] of posts.entries()) {
		const size = (y - far.y) / 52,
			next = posts[index + 1] ?? [-34, 170],
			top = y - 18 * size,
			nextTop = next[1] - 18 * (next[1] - far.y) / 52;

		track(context, [[x, top + 2], [(x + next[0]) / 2, (top + nextTop) / 2 + 5 * size], [next[0], nextTop + 2]], '#a82038',
			Math.max(1, Math.round(1.6 * size)));
		rect(context, x - 1, top, Math.max(1, Math.round(2 * size)), 18 * size, '#d0a840');
		rect(context, x - 2, y - 1, Math.round(4 * size), 1, '#a07c28');
	}
}
