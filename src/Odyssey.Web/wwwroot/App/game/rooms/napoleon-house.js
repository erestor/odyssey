import { blend, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { hotlineBooth, paintBooth } from '../brno.js';
import { area, outline, plane, paintChimneySmoke, paintDuskCloud, paintOn, paintShaded } from '../view.js';

//the house is seen at three quarters from the pavement: its front runs away to the right, where the street goes on past the booth
const front = plane(16, 156, 152, 250, 146, 98);

//Napoleon's house in Brno: he talks through the door, which is also where Marinel learns talking, the map and the hotline booth
export default {
	name: 'Napoleon\'s house',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		street: { x: 40, y: 182, dir: 'E' },
		booth: { x: 270, y: 176, dir: 'W' }
	},
	objects: [
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 156, 14, 156, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.66, 0.78, 0, 0.5),
			walkTo: { x: 184, y: 172, dir: 'N' },
			look: g => g.say('A door with the name plate "N. B." Napoleon Bonaparte, I presume.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There is a bell.');
			}
		},
		{
			id: 'bell',
			name: 'Doorbell',
			...area(front, 0.8, 0.83, 0.26, 0.34),
			walkTo: { x: 222, y: 176, dir: 'W' },
			look: g => g.say('A doorbell. It still works, judging by the wear.'),
			interact: ring
		},
		hotlineBooth(272),
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		}
	]
};

async function ring(g) {
	const napoleon = g.actor('napoleon');
	if (g.flag('tired')) {
		await g.say('Let him sleep. One of us should.');
		return;
	}

	if (!napoleon.visible) {
		g.sound('doorbell');
		await g.say('(ring)');
		napoleon.visible = true;
		napoleon.face(g.player);
		await g.say('napoleon', 'Yes? I am not buying anything.');
	}
	await talkToNapoleon(g);
}

//once Napoleon says he sleeps badly, he goes to bed and Marinel feels the jet lag
export async function talkToNapoleon(g) {
	await g.dialog('napoleon');
	if (!g.flag('tired'))
		return;

	await g.say('napoleon', 'Good night. Or good day. I lose track.');
	await g.say('napoleon', 'There is a phone booth by my house, if you need to get home. Your kind always has a hotline.');
	g.actor('napoleon').visible = false;
	await g.say('A Macrospore hotline. Home is one call away. And I could sleep for a week. Jet lag, they call it.');
}

//The light: a clear autumn afternoon going to evening, with the sun low on the left behind the camera. It lights the front of the house
//warmly, more on the left, casts the shadows of the lamp, the tree and what stands out of the front to the right, and leaves the far end
//of the street hazy against the warm sky. The lamp has just come on and one window upstairs is lit.
function paintBackground(context, width, height) {
	const random = seeded(4);

	//the sky, warm down at the horizon, with clouds whose bellies the low sun lights
	blend(context, 0, 0, width, 141, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 300, 136, 110, 40, '#f8e0b8', 0.7);
	for (const [x, y, length] of [[196, 22, 100], [258, 44, 70], [176, 60, 56], [0, 12, 40]])
		paintDuskCloud(context, x, y, length, -60);

	//the neighbours down the street, smaller and hazier, one with a shop, and a car parked at the far kerb
	blend(context, 0, 140, width, 16, ['#a09ca4', '#8a8690'], 8);
	shadeOn(context, 1, 1.14, 0, 1.02, ['#dcc49c', '#c8b49a'], 8);
	shadeOn(context, 1, 1.14, 0.96, 1.08, ['#8a6052', '#7a5a54'], 6);
	shadeOn(context, 1.14, 1.32, 0, 0.92, ['#c4c8b8', '#b8b8b0'], 8);
	paintOn(context, front, 1.14, 1.32, 0.88, 0.98, '#7a7884');
	for (const along of [1.03, 1.09, 1.17, 1.24]) {
		for (const low of [0.56, 0.18]) {
			shadeOn(context, along, along + 0.035, low, low + 0.22, ['#a4acc4', '#6a7894'], 6, false);
			paintOn(context, front, along - 0.006, along, low, low + 0.22, fade('#3a3040', 0.25));
		}
	}

	paintOn(context, front, 1.15, 1.31, 0.44, 0.52, '#3a7a5a');
	paintOn(context, front, 1.17, 1.29, 0.46, 0.5, '#f0e4b0');
	paintOn(context, front, 1.15, 1.31, 0.42, 0.44, fade('#3a3040', 0.3));
	rect(context, 302, 137, 18, 6, '#b04a3c');
	rect(context, 305, 133, 15, 4, '#b04a3c');
	rect(context, 305, 133, 15, 1, '#e0906c');
	rect(context, 307, 134, 5, 3, '#c0d0e0');
	rect(context, 314, 134, 6, 3, '#a8bcd4');
	rect(context, 302, 137, 18, 1, '#e0906c');
	rect(context, 305, 142, 4, 3, '#2a2834');
	rect(context, 300, 145, 20, 1, fade('#2a2440', 0.35));

	//the house: plaster over a stone base, a band between the floors, the cornice under the shadow of the eaves,
	//and the tiled roof with a dormer and a chimney, which cast their shadows to the right
	shadeOn(context, 0, 1, 0, 1, ['#f4cc94', '#dcb284', '#b09078'], 16);
	glow(context, 40, 30, 150, 90, '#f8d8a0', 0.35);
	paintOn(context, front, 0, 1, 0.1, 0.3, fade('#2a2234', 0.06));
	shadeOn(context, 0, 1, 0, 0.1, ['#ac9e88', '#8e8478'], 8);
	for (let block = 0.04; block < 1; block += 0.06)
		paintOn(context, front, block, block + 0.004, 0, 0.1, fade('#3a3028', 0.45));

	paintOn(context, front, 0, 1, 0.1, 0.112, '#c8bca4');
	paintOn(context, front, 0, 1, 0.08, 0.1, fade('#2a2234', 0.15));
	paintOn(context, front, 0, 1, 0.47, 0.5, '#f4e0b8');
	paintOn(context, front, 0, 1, 0.465, 0.47, '#a08868');
	paintOn(context, front, 0, 1, 0.44, 0.465, fade('#4a3028', 0.14));
	shadeOn(context, 0, 1, 1, 1.12, ['#c0603e', '#9a4834', '#743a32'], 12);
	for (const row of [1.03, 1.06, 1.09]) {
		paintOn(context, front, 0, 1, row, row + 0.006, fade('#3a1410', 0.5));
		paintOn(context, front, 0, 1, row + 0.006, row + 0.012, fade('#f8b080', 0.2));
	}

	shadeOn(context, -0.01, 1.01, 0.9, 1, ['#f8e8c8', '#e8d4b0', '#ccb898'], 12);
	paintOn(context, front, -0.01, 1.01, 0.9, 0.915, '#a89070');
	paintOn(context, front, 0, 1, 0.85, 0.9, fade('#3a2838', 0.16));
	paintOn(context, front, -0.01, 1.01, 0.985, 1, fade('#5a3a30', 0.3));
	shadeOn(context, 0.6, 0.68, 1, 1.1, ['#f0d8b0', '#d0b490'], 6);
	paintOn(context, front, 0.68, 0.71, 1.0, 1.1, fade('#2a1018', 0.35));
	paintOn(context, front, 0.59, 0.69, 1.1, 1.13, '#6a3024');
	paintOn(context, front, 0.59, 0.69, 1.125, 1.13, '#c87050');
	shadeOn(context, 0.62, 0.66, 1.02, 1.08, ['#a4b4d0', '#4a5a7a'], 6, false);
	shadeOn(context, 0.84, 0.89, 1.08, 1.24, ['#b0745a', '#8a5a4a', '#5e443c'], 6);
	paintOn(context, front, 0.835, 0.895, 1.22, 1.25, '#5a4034');
	paintOn(context, front, 0.835, 0.895, 1.245, 1.25, '#a07058');
	paintOn(context, front, 0.89, 0.93, 1.06, 1.12, fade('#2a1018', 0.35));
	paintOn(context, front, 0.965, 0.978, 0, 0.9, '#4e5c56');
	paintOn(context, front, 0.965, 0.969, 0, 0.9, '#8a9c90');
	paintOn(context, front, 0.978, 0.988, 0, 0.9, fade('#2a2234', 0.2));

	//the windows in their surrounds, with lace curtains: one lit upstairs, which spills its light on the plaster, flower boxes under two,
	//and a bust in a cocked hat with a tricolour in one on the ground floor
	const [litX, litY] = front(0.335, 0.68);
	glow(context, litX, litY, 26, 22, '#f8d890', 0.45);
	for (const along of [0.08, 0.28, 0.48]) {
		paintWindow(context, along, 0.56, 0.8, along === 0.28);
		paintWindow(context, along, 0.16, 0.4, false);
	}

	paintFlowers(context, 0.08, 0.16);
	paintFlowers(context, 0.48, 0.56);
	shadeOn(context, 0.52, 0.555, 0.17, 0.25, ['#f8f4e8', '#b8b4b0'], 6);
	shadeOn(context, 0.527, 0.548, 0.25, 0.3, ['#f8f4e8', '#b8b4b0'], 6);
	paintOn(context, front, 0.515, 0.56, 0.3, 0.32, '#2a2a34');
	paintOn(context, front, 0.515, 0.56, 0.315, 0.32, '#5a5a6a');
	paintOn(context, front, 0.527, 0.548, 0.32, 0.335, '#2a2a34');
	paintOn(context, front, 0.565, 0.572, 0.2, 0.3, '#3a6ac8');
	paintOn(context, front, 0.572, 0.579, 0.2, 0.3, '#f8f4ec');
	paintOn(context, front, 0.579, 0.586, 0.2, 0.3, '#c83a38');

	//the double door under its fanlight with the letter box, the number of the house, the bell on its plate with a name card,
	//the two steps and the boot scraper
	shadeOn(context, 0.645, 0.795, 0, 0.56, ['#f8e8c8', '#e0caa8'], 8);
	shadeOn(context, 0.66, 0.78, 0, 0.5, ['#7a5232', '#5e3c22', '#422816'], 10);
	paintOn(context, front, 0.66, 0.78, 0.4, 0.5, '#3a2414');
	shadeOn(context, 0.67, 0.77, 0.41, 0.49, ['#a8b8d4', '#5a6a8c'], 6, false);
	paintOn(context, front, 0.718, 0.722, 0, 0.5, '#2e1c10');
	paintOn(context, front, 0.7, 0.704, 0.41, 0.49, '#3a2414');
	paintOn(context, front, 0.736, 0.74, 0.41, 0.49, '#3a2414');
	for (const along of [0.672, 0.732]) {
		for (const [low, high] of [[0.24, 0.37], [0.05, 0.2]]) {
			paintOn(context, front, along, along + 0.036, low, high, fade('#1e0e04', 0.25));
			paintOn(context, front, along + 0.032, along + 0.036, low, high, fade('#f8c890', 0.2));
			paintOn(context, front, along, along + 0.036, low, low + 0.012, fade('#f8c890', 0.2));
		}
	}

	paintOn(context, front, 0.66, 0.675, 0, 0.5, fade('#1a1020', 0.35));
	paintOn(context, front, 0.66, 0.78, 0.48, 0.5, fade('#1a1020', 0.3));
	paintOn(context, front, 0.795, 0.81, 0, 0.56, fade('#3a2838', 0.2));
	paintOn(context, front, 0.675, 0.705, 0.21, 0.228, '#d8b050');
	paintOn(context, front, 0.675, 0.705, 0.222, 0.228, '#f8e8a0');
	paintOn(context, front, 0.724, 0.73, 0.2, 0.24, '#d8b050');
	paintOn(context, front, 0.7, 0.74, 0.58, 0.64, '#2a4a9a');
	paintOn(context, front, 0.716, 0.724, 0.59, 0.63, '#f0f0f0');
	paintOn(context, front, 0.8, 0.83, 0.26, 0.34, '#d8b050');
	paintOn(context, front, 0.8, 0.806, 0.26, 0.34, '#f8e8a0');
	paintOn(context, front, 0.81, 0.82, 0.29, 0.315, '#3a2a1a');
	paintOn(context, front, 0.798, 0.832, 0.2, 0.245, '#f8f0e0');
	paintOn(context, front, 0.804, 0.826, 0.22, 0.228, '#6a6a6a');
	paintOn(context, front, 0.832, 0.842, 0.2, 0.34, fade('#3a2838', 0.2));
	rect(context, 168, 147, 34, 4, '#ccc4b0');
	rect(context, 168, 147, 34, 1, '#ece0c4');
	rect(context, 168, 150, 34, 1, '#8a8478');
	rect(context, 165, 151, 40, 5, '#aca492');
	rect(context, 165, 151, 40, 1, '#e0d4bc');
	polygon(context, [202, 147, 208, 145, 208, 151, 205, 156, 205, 151, 202, 151], fade('#2a2234', 0.25));
	rect(context, 208, 151, 1, 5, '#2a2a2a');
	rect(context, 214, 151, 1, 5, '#2a2a2a');
	rect(context, 208, 152, 7, 1, '#2a2a2a');

	//the pavement of small stones with its kerb, a drain and a manhole, and the cobbles with the tram rails, darker nearer the camera
	blend(context, 0, 156, width, 20, ['#c0b4a0', '#a49c8e'], 12);
	for (let y = 158; y < 176; y += 4)
		rect(context, 0, y, width, 1, fade('#4a4038', 0.18));

	for (let stone = 0; stone < 90; stone++)
		rect(context, Math.floor(random() * width), 157 + Math.floor(random() * 5) * 4, 1, 3, fade('#4a4038', 0.2));

	rect(context, 0, 176, width, 2, '#dcd0b8');
	rect(context, 0, 178, width, 1, '#4a4650');
	blend(context, 0, 179, width, height - 179, ['#7a7478', '#5a5664', '#46445a'], 12);
	for (let cobble = 0; cobble < 160; cobble++) {
		const x = Math.floor(random() * width),
			y = 180 + Math.floor(random() * 19);

		rect(context, x, y, 2, 1, fade('#d8c4a8', 0.28));
		rect(context, x, y + 1, 2, 1, fade('#1a1828', 0.3));
	}

	for (const y of [187, 195]) {
		rect(context, 0, y, width, 1, '#d8ccbc');
		rect(context, 0, y + 1, width, 1, '#2a2834');
	}

	rect(context, 226, 177, 9, 2, '#2a2834');
	ellipse(context, 92, 166, 8, 3, '#7a7266');
	ellipse(context, 92, 166, 6, 2, '#94897a');
	rect(context, 86, 164, 6, 1, fade('#f8e8c8', 0.4));

	//the shadows of the lamp, the tree and the booth, thrown to the right across the pavement
	const shadows = [[118, 158, 120, 158, 161, 150, 159, 150], [243, 158, 246, 158, 268, 145, 265, 145],
		[272, 156, 300, 156, 318, 149, 292, 149]];

	for (const shadow of shadows)
		polygon(context, shadow, fade('#2a2440', 0.35));

	//the street lamp, just lit, the bare tree with its last leaves, and the leaves fallen under it
	glow(context, 119, 93, 18, 16, '#f8e0a0', 0.8);
	glow(context, 119, 160, 20, 5, '#f8d890', 0.35);
	rect(context, 118, 98, 2, 60, '#2a3a30');
	rect(context, 118, 98, 1, 60, '#6a806c');
	rect(context, 116, 154, 6, 4, '#2a3a30');
	rect(context, 116, 154, 1, 4, '#6a806c');
	rect(context, 115, 88, 8, 9, '#2a3a30');
	rect(context, 116, 90, 6, 6, '#fff4c8');
	rect(context, 116, 90, 6, 1, '#f8d890');
	polygon(context, [114, 88, 124, 88, 119, 84], '#2a3a30');
	rect(context, 116, 87, 3, 1, '#6a806c');
	rect(context, 243, 112, 3, 46, '#4a3a2a');
	rect(context, 243, 112, 1, 46, '#9a7450');
	polygon(context, [244, 120, 232, 100, 233, 99, 245, 116], '#4a3a2a');
	polygon(context, [245, 114, 256, 94, 257, 95, 246, 118], '#4a3a2a');
	polygon(context, [244, 112, 242, 86, 243, 86, 246, 112], '#4a3a2a');
	polygon(context, [236, 106, 228, 104, 228, 103, 236, 105], '#4a3a2a');
	polygon(context, [252, 102, 262, 102, 262, 103, 252, 103], '#4a3a2a');
	for (const [x, y] of [[232, 98], [257, 93], [242, 84], [228, 102], [262, 101], [249, 106]]) {
		rect(context, x, y, 2, 2, '#c87a30');
		rect(context, x, y, 1, 1, '#f0b060');
	}

	rect(context, 238, 157, 13, 2, '#5a5a50');
	for (let leaf = 0; leaf < 40; leaf++) {
		const x = Math.floor(190 + random() * 110),
			y = Math.floor(158 + random() * 38);

		rect(context, x, y, 2, 1, leaf % 3 ? '#d88a38' : '#a05a28');
	}

	//the booth, lit from the left with the sky in its glass
	paintBooth(context, 272);

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.38, colors: 192 });
}

//a rectangle on the front shaded through the colors from its left to its right, or from its top down when not across
function shadeOn(context, from, to, low, high, colors, count = 12, across = true) {
	paintShaded(context, outline(front, from, to, low, high), colors, count, across);
}

//a window of the front: its surround and sill, the glass with the sky in it (or lit from inside) behind a cross bar and lace curtains,
//and the shadows the surround throws into the recess and onto the plaster to its right
function paintWindow(context, along, low, high, lit) {
	paintOn(context, front, along - 0.012, along + 0.122, low - 0.02, high + 0.03, '#f4e2c0');
	paintOn(context, front, along + 0.122, along + 0.134, low - 0.035, high + 0.02, fade('#4a3028', 0.2));
	paintOn(context, front, along - 0.018, along + 0.128, low - 0.035, low - 0.02, '#bcb4a4');
	paintOn(context, front, along - 0.018, along + 0.128, low - 0.06, low - 0.035, fade('#4a3028', 0.18));
	shadeOn(context, along, along + 0.11, low, high, lit ? ['#fff4c0', '#f8d080', '#e8a850'] : ['#aab8d4', '#5e6e94', '#38425e'], 10, false);
	paintOn(context, front, along, along + 0.028, low, high, fade(lit ? '#fff8e0' : '#f8f8f0', 0.55));
	paintOn(context, front, along + 0.082, along + 0.11, low, high, fade(lit ? '#fff8e0' : '#f8f8f0', 0.55));
	paintOn(context, front, along, along + 0.11, high - 0.05, high, fade(lit ? '#fff8e0' : '#f8f8f0', 0.55));
	paintOn(context, front, along + 0.052, along + 0.058, low, high, '#f4e2c0');
	paintOn(context, front, along, along + 0.11, low + (high - low) * 0.6, low + (high - low) * 0.6 + 0.012, '#f4e2c0');
	paintOn(context, front, along, along + 0.012, low, high, fade('#1a1428', lit ? 0.15 : 0.3));
	paintOn(context, front, along, along + 0.11, high - 0.02, high, fade('#1a1428', lit ? 0.15 : 0.3));
}

//a flower box under a window, its plants lit from above
function paintFlowers(context, along, low) {
	paintOn(context, front, along - 0.005, along + 0.115, low - 0.06, low - 0.02, '#7a5432');
	paintOn(context, front, along - 0.005, along + 0.115, low - 0.06, low - 0.045, fade('#1a1020', 0.3));
	paintOn(context, front, along + 0.115, along + 0.13, low - 0.07, low - 0.02, fade('#4a3028', 0.2));
	paintOn(context, front, along, along + 0.11, low - 0.02, low + 0.01, '#3a7a3a');
	paintOn(context, front, along, along + 0.11, low - 0.005, low + 0.01, '#5a9a48');
	for (const flower of [0.015, 0.045, 0.075, 0.098])
		paintOn(context, front, along + flower, along + flower + 0.012, low, low + 0.025, flower === 0.045 ? '#f8d848' : '#e04048');
}

//what moves by the house: smoke from the chimney, somebody passing behind the curtain of the lit window, a pigeon on the cornice
//that shuffles and now and then flies off, and the leaves coming down
function paintLife(context, time) {
	const [chimneyX, chimneyY] = front(0.865, 1.25),
		[pigeonX, pigeonY] = front(0.4, 1),
		passing = time % 11000 / 11000,
		pigeon = time % 16000,
		random = seeded(21);

	paintChimneySmoke(context, time, chimneyX, chimneyY, '#d8d8d8', { period: 3000, size: [2, 2] });

	if (passing < 0.3)
		paintOn(context, front, 0.285 + passing / 0.3 * 0.075, 0.31 + passing / 0.3 * 0.075, 0.57, 0.75, '#5a402073');

	if (pigeon < 11000) {
		const x = Math.round(pigeonX) + Math.floor(time / 900) % 2;
		rect(context, x, Math.round(pigeonY) - 3, 4, 3, '#6a6a78');
		rect(context, x + 3, Math.round(pigeonY) - 5, 2, 2, '#6a6a78');
	}
	else if (pigeon < 13000) {
		const flown = (pigeon - 11000) / 2000,
			x = Math.round(pigeonX + flown * 120),
			y = Math.round(pigeonY - 3 - flown * 60);

		rect(context, x, y, 4, 2, '#6a6a78');
		rect(context, x - 1, y + (Math.floor(time / 120) % 2 ? -2 : 1), 6, 1, '#8a8a98');
	}

	for (let leaf = 0; leaf < 7; leaf++) {
		const fall = (random() * 150 + time / 45) % 150,
			x = 170 + random() * 130 + Math.sin(time / 600 + leaf) * 4 - fall * 0.2;

		rect(context, Math.round(x), Math.round(44 + fall), 2, 1, leaf % 2 ? '#c87a30' : '#a05a28');
	}
}
