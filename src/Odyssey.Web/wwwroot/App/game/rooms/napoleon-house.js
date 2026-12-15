import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { hotlineBooth, paintBooth } from '../brno.js';
import { area, plane, paintOn } from '../view.js';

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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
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

function paintBackground(context, width, height) {
	const random = seeded(4);

	//an overcast autumn sky
	gradient(context, 0, 0, width, 156, ['#8a94a4', '#a4acb8', '#c0c4c8']);
	for (const [x, y, half] of [[250, 20, 50], [300, 44, 40], [210, 58, 30]])
		ellipse(context, x, y, half, 5, '#b4bac4', '#a4acb8', 0.5);

	//the neighbours down the street, smaller and smaller, one with a shop, and a car parked at the far kerb
	paintOn(context, front, 1, 1.14, 0, 1.02, '#b0a078', '#a09068', 0.35);
	paintOn(context, front, 1, 1.14, 0.96, 1.08, '#6a4a3a');
	paintOn(context, front, 1.14, 1.32, 0, 0.92, '#a8b0a0', '#98a090', 0.35);
	paintOn(context, front, 1.14, 1.32, 0.88, 0.98, '#5a5a60');
	for (const along of [1.03, 1.09, 1.17, 1.24]) {
		paintOn(context, front, along, along + 0.035, 0.56, 0.78, '#4a5a7a');
		paintOn(context, front, along, along + 0.035, 0.18, 0.4, '#4a5a7a');
	}

	paintOn(context, front, 1.15, 1.31, 0.44, 0.52, '#2a6a4a');
	paintOn(context, front, 1.17, 1.29, 0.46, 0.5, '#e0d8a0');
	rect(context, 0, 140, width, 16, '#848484');
	rect(context, 302, 137, 18, 6, '#a03030');
	rect(context, 305, 133, 15, 4, '#a03030');
	rect(context, 307, 134, 5, 3, '#8ab0d0');
	rect(context, 314, 134, 6, 3, '#8ab0d0');
	rect(context, 305, 142, 4, 3, '#1a1a1a');

	//the house: plaster over a stone base, a band between the floors, the cornice and the tiled roof with a dormer and a chimney
	paintOn(context, front, 0, 1, 0, 1, '#c8b490', '#b8a480', 0.35);
	paintOn(context, front, 0, 1, 0, 0.1, '#8a8478', '#7a7468', 0.3);
	for (let block = 0.04; block < 1; block += 0.06)
		paintOn(context, front, block, block + 0.004, 0, 0.1, '#6a6458');

	paintOn(context, front, 0, 1, 0.1, 0.112, '#a8a498');
	paintOn(context, front, 0, 1, 0.47, 0.5, '#d8c8a8');
	paintOn(context, front, 0, 1, 0.465, 0.47, '#9a8a6a');
	paintOn(context, front, 0, 1, 1, 1.12, '#8a4a3a', '#7a3a2e', 0.4);
	for (const row of [1.03, 1.06, 1.09])
		paintOn(context, front, 0, 1, row, row + 0.006, '#6a3024');

	paintOn(context, front, -0.01, 1.01, 0.9, 1, '#e0d4b8');
	paintOn(context, front, -0.01, 1.01, 0.9, 0.915, '#9a8a6a');
	paintOn(context, front, 0.6, 0.68, 1, 1.1, '#c8b490');
	paintOn(context, front, 0.59, 0.69, 1.1, 1.13, '#6a3024');
	paintOn(context, front, 0.62, 0.66, 1.02, 1.08, '#4a5a7a');
	paintOn(context, front, 0.84, 0.89, 1.08, 1.24, '#7a5a4a');
	paintOn(context, front, 0.835, 0.895, 1.22, 1.25, '#5a4034');
	paintOn(context, front, 0.965, 0.978, 0, 0.9, '#5a6a60');

	//the windows in their surrounds, with lace curtains: one lit upstairs, flower boxes under two,
	//and a bust in a cocked hat with a tricolour in one on the ground floor
	for (const along of [0.08, 0.28, 0.48]) {
		paintWindow(context, along, 0.56, 0.8, along === 0.28 ? '#f0d890' : '#4a5a7a');
		paintWindow(context, along, 0.16, 0.4, '#4a5a7a');
	}

	paintFlowers(context, 0.08, 0.16);
	paintFlowers(context, 0.48, 0.56);
	paintOn(context, front, 0.52, 0.555, 0.17, 0.25, '#e8e8e0');
	paintOn(context, front, 0.527, 0.548, 0.25, 0.3, '#e8e8e0');
	paintOn(context, front, 0.515, 0.56, 0.3, 0.32, '#2a2a34');
	paintOn(context, front, 0.527, 0.548, 0.32, 0.335, '#2a2a34');
	paintOn(context, front, 0.565, 0.572, 0.2, 0.3, '#3060c0');
	paintOn(context, front, 0.572, 0.579, 0.2, 0.3, '#f0f0f0');
	paintOn(context, front, 0.579, 0.586, 0.2, 0.3, '#d03030');

	//the double door under its fanlight with the letter box, the number of the house, the bell on its plate with a name card,
	//the two steps and the boot scraper
	paintOn(context, front, 0.645, 0.795, 0, 0.56, '#e0d4b8');
	paintOn(context, front, 0.66, 0.78, 0, 0.5, '#5a3a20');
	paintOn(context, front, 0.66, 0.78, 0.4, 0.5, '#3a2414');
	paintOn(context, front, 0.67, 0.77, 0.41, 0.49, '#6a7a9a');
	paintOn(context, front, 0.718, 0.722, 0, 0.5, '#3a2414');
	paintOn(context, front, 0.7, 0.704, 0.41, 0.49, '#3a2414');
	paintOn(context, front, 0.736, 0.74, 0.41, 0.49, '#3a2414');
	for (const along of [0.672, 0.732]) {
		paintOn(context, front, along, along + 0.036, 0.24, 0.37, '#6a4628');
		paintOn(context, front, along, along + 0.036, 0.05, 0.2, '#6a4628');
	}

	paintOn(context, front, 0.675, 0.705, 0.21, 0.228, '#c8a848');
	paintOn(context, front, 0.724, 0.73, 0.2, 0.24, '#c8a848');
	paintOn(context, front, 0.7, 0.74, 0.58, 0.64, '#2a4a9a');
	paintOn(context, front, 0.716, 0.724, 0.59, 0.63, '#f0f0f0');
	paintOn(context, front, 0.8, 0.83, 0.26, 0.34, '#c8a848');
	paintOn(context, front, 0.81, 0.82, 0.29, 0.315, '#3a2a1a');
	paintOn(context, front, 0.798, 0.832, 0.2, 0.245, '#f0e8d8');
	paintOn(context, front, 0.804, 0.826, 0.22, 0.228, '#6a6a6a');
	rect(context, 168, 147, 34, 4, '#b0aca0');
	rect(context, 168, 150, 34, 1, '#8a8678');
	rect(context, 165, 151, 40, 5, '#a09c90');
	rect(context, 208, 151, 1, 5, '#2a2a2a');
	rect(context, 214, 151, 1, 5, '#2a2a2a');
	rect(context, 208, 152, 7, 1, '#2a2a2a');

	//the pavement of small stones with its kerb, a drain and a manhole, and the cobbles with the tram rails
	rect(context, 0, 156, width, 20, '#9a968c');
	for (let y = 158; y < 176; y += 4)
		rect(context, 0, y, width, 1, '#8a867c');

	for (let stone = 0; stone < 90; stone++)
		rect(context, Math.floor(random() * width), 157 + Math.floor(random() * 5) * 4, 1, 3, '#8a867c');

	rect(context, 0, 176, width, 2, '#c0bcb0');
	rect(context, 0, 178, width, 1, '#5a5a5a');
	dither(context, 0, 179, width, height - 179, '#6a6a6a', '#5a5a5a', 0.5);
	for (let cobble = 0; cobble < 160; cobble++)
		rect(context, Math.floor(random() * width), 180 + Math.floor(random() * 19), 2, 1, '#7a7a7a');

	rect(context, 0, 187, width, 1, '#a8a8b0');
	rect(context, 0, 188, width, 1, '#3a3a3a');
	rect(context, 0, 195, width, 1, '#a8a8b0');
	rect(context, 0, 196, width, 1, '#3a3a3a');
	rect(context, 226, 177, 9, 2, '#2a2a2a');
	ellipse(context, 92, 166, 8, 3, '#6a665c');
	ellipse(context, 92, 166, 6, 2, '#7a766c', '#6a665c', 0.5);

	//the street lamp, the bare tree with its last leaves, and the leaves fallen under it
	rect(context, 118, 98, 2, 60, '#2a3a30');
	rect(context, 116, 154, 6, 4, '#2a3a30');
	rect(context, 115, 88, 8, 9, '#2a3a30');
	rect(context, 116, 90, 6, 6, '#f0e8c0');
	polygon(context, [114, 88, 124, 88, 119, 84], '#2a3a30');
	rect(context, 243, 112, 3, 46, '#4a3a2a');
	polygon(context, [244, 120, 232, 100, 233, 99, 245, 116], '#4a3a2a');
	polygon(context, [245, 114, 256, 94, 257, 95, 246, 118], '#4a3a2a');
	polygon(context, [244, 112, 242, 86, 243, 86, 246, 112], '#4a3a2a');
	polygon(context, [236, 106, 228, 104, 228, 103, 236, 105], '#4a3a2a');
	polygon(context, [252, 102, 262, 102, 262, 103, 252, 103], '#4a3a2a');
	for (const [x, y] of [[232, 98], [257, 93], [242, 84], [228, 102], [262, 101], [249, 106]])
		rect(context, x, y, 2, 2, '#c87a30');

	rect(context, 238, 157, 13, 2, '#5a5a50');
	for (let leaf = 0; leaf < 40; leaf++) {
		const x = Math.floor(190 + random() * 110),
			y = Math.floor(158 + random() * 38);

		rect(context, x, y, 2, 1, leaf % 3 ? '#c87a30' : '#a05a28');
	}

	paintBooth(context, 272);
}

//a window of the front: its surround and sill, the glass with a cross bar and lace curtains
function paintWindow(context, along, low, high, glass) {
	paintOn(context, front, along - 0.012, along + 0.122, low - 0.02, high + 0.03, '#e0d4b8');
	paintOn(context, front, along - 0.018, along + 0.128, low - 0.035, low - 0.02, '#a8a498');
	paintOn(context, front, along, along + 0.11, low, high, glass);
	context.globalAlpha = 0.55;
	paintOn(context, front, along, along + 0.028, low, high, '#f8f8f0');
	paintOn(context, front, along + 0.082, along + 0.11, low, high, '#f8f8f0');
	paintOn(context, front, along, along + 0.11, high - 0.05, high, '#f8f8f0');
	context.globalAlpha = 1;
	paintOn(context, front, along + 0.052, along + 0.058, low, high, '#e0d4b8');
	paintOn(context, front, along, along + 0.11, low + (high - low) * 0.6, low + (high - low) * 0.6 + 0.012, '#e0d4b8');
}

//a flower box under a window
function paintFlowers(context, along, low) {
	paintOn(context, front, along - 0.005, along + 0.115, low - 0.06, low - 0.02, '#6a4a2a');
	paintOn(context, front, along, along + 0.11, low - 0.02, low + 0.01, '#3a7a3a');
	for (const flower of [0.015, 0.045, 0.075, 0.098])
		paintOn(context, front, along + flower, along + flower + 0.012, low, low + 0.025, flower === 0.045 ? '#f0d040' : '#d03040');
}

//what moves by the house: smoke from the chimney, somebody passing behind the curtain of the lit window, a pigeon on the cornice
//that shuffles and now and then flies off, and the leaves coming down
function paintLife(context, time) {
	const [chimneyX, chimneyY] = front(0.865, 1.25),
		[pigeonX, pigeonY] = front(0.4, 1),
		passing = time % 11000 / 11000,
		pigeon = time % 16000,
		random = seeded(21);

	for (let puff = 0; puff < 4; puff++) {
		const age = (time / 3000 + puff / 4) % 1;
		context.globalAlpha = 0.5 * (1 - age);
		ellipse(context, Math.round(chimneyX + age * 14), Math.round(chimneyY - age * 16), Math.round(2 + age * 3), Math.round(2 + age * 2), '#d8d8d8');
	}

	context.globalAlpha = 0.45;
	if (passing < 0.3)
		paintOn(context, front, 0.285 + passing / 0.3 * 0.075, 0.31 + passing / 0.3 * 0.075, 0.57, 0.75, '#5a4020');

	context.globalAlpha = 1;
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
