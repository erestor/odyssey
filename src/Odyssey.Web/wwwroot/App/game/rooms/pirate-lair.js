import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { placeOfficers } from '../pirate.js';
import { paintOn, paintShaded, shadeOn, smallLettering } from '../view.js';
import { corner, drives, leftWall, monitors, paintFan, paintLair, rightWall, screens } from './lair.js';

//the Pirate's lair from the prologue, from the same place and now lit, while the officers search it;
//the confession ends Act 1
export default {
	name: 'The Pirate\'s lair',
	music: 'lair',
	background: paintBackground,
	//round the desk, to whoever searches it, and up to the bed in the near corner
	walkArea: [4, 160, 150, 128, 200, 156, 274, 162, 290, 147, 314, 149, 314, 174, 266, 176, 250, 199, 4, 199],
	scaling: { top: 128, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 22, y: 166, dir: 'E', sound: 'door' }
	},
	onEnter: async g => {
		const pirate = g.actor('pirate');
		pirate.room = 'pirateLair';
		pirate.x = 150;
		pirate.y = 176;
		pirate.visible = true;
		pirate.sitting = true;
		g.pose('smug', 'pirate');
		placeOfficers(g, 'pirateLair', 196);
		for (const [id, x, y] of [['officer', 108, 160], ['officer2', 297, 153]]) {
			Object.assign(g.actor(id), { x, y });
			g.face('W', id);
		}

		if (!g.flag('searched'))
			await g.cutscene(search);
	},
	objects: [
		drives,
		screens,
		{
			id: 'life',
			baseline: 131,
			draw: paintLife
		},
		{
			id: 'chair',
			baseline: 175,
			draw: paintChair
		},
		{
			id: 'evidence',
			baseline: 167,
			draw: paintEvidence
		},
		{
			id: 'boxes',
			name: 'Disk boxes',
			x: 28,
			y: 86,
			width: 126,
			height: 64,
			walkTo: { x: 90, y: 160, dir: 'N' },
			look: g => g.say('Boxes and boxes of disks, all labelled "Dark Force". The same label as on the Emperor\'s desk on Elba.')
		},
		{
			id: 'records',
			name: 'Customer records',
			x: 246,
			y: 101,
			width: 32,
			height: 28,
			walkTo: { x: 244, y: 168, dir: 'N' },
			look: g => g.say('Customer records. Half of Brno, and a whole page for Score. The magazine from Invex. Interesting.')
		},
		{
			id: 'parcels',
			name: 'Parcels',
			x: 28,
			y: 110,
			width: 30,
			height: 18,
			walkTo: { x: 46, y: 164, dir: 'N' },
			look: g => g.say('Parcels with ribbons, all for the editors of Excalibur. And it isn\'t even Christmas.')
		}
	]
};

async function search(g) {
	await g.narrate('The officers search the lair.');
	await g.say('officer2', 'Disks. Hundreds of them.');
	await g.say('officer', 'And customer records. Take your time with him, agent. He isn\'t going anywhere.');
	g.setFlag('searched');
}

//two o'clock in the afternoon, but the window is blacked out: the room is lit by the bare bulb over its middle, so the walls and the
//floor are brightest round it and darken towards the door, the far end of the right wall and the camera, and the screens add their green
function paintBackground(context, width, height) {
	paintLair(context, width, height, paintShell);
	paintRecords(context);
	paintParcels(context);
	paintStudent(context);

	//the light of the bulb on the ceiling and the walls, and its pool on the floor and the rug below
	glow(context, 150, 16, 210, 150, '#ffe8b0', 0.3, 16);
	glow(context, 150, 170, 120, 28, '#f8d890', 0.3, 14);
	finish(context, width, height, { light: '#f8e0a8', shade: '#1c1410', tone: 0.2, vignette: 0.45, colors: 192 });
}

//an ordinary rented room, now that somebody has switched on the light: a ceiling gone yellow, faded wallpaper, floorboards and a worn rug
function paintShell(context, width, height) {
	const random = seeded(49),
		board = (across, along) => [corner + 130 * across - 190 * along, 90 + 35 * across + 40 * along];

	blend(context, 0, 0, width, 24, ['#a8986e', '#d0c090'], 8);
	shadeOn(context, leftWall, 0, 1, 0, 1.08, ['#5c5046', '#907c56', '#bca470', '#c4ac74'], 16, true);
	shadeOn(context, rightWall, 0, 1, 0, 1.08, ['#b49c68', '#927e58', '#605448'], 16, true);
	for (const wall of [leftWall, rightWall]) {
		for (let along = 0.02; along < 1; along += 0.05) {
			paintOn(context, wall, along, along + 0.012, 0, 1.08, fade('#4a3c24', 0.14));
			for (let up = 0.1 + random() * 0.05; up < 1.05; up += 0.13) {
				const [x, y] = wall(along + 0.03, up).map(Math.round);
				rect(context, x, y, 2, 1, fade('#a03c30', 0.45));
				rect(context, x, y + 1, 1, 1, fade('#3c5028', 0.45));
			}
		}

		paintOn(context, wall, 0, 1, 1.06, 1.08, fade('#f4e8c8', 0.6));
		paintOn(context, wall, 0, 1, 0, 0.05, '#5c4230');
	}
	rect(context, corner, 14, 1, 76, fade('#3c3020', 0.3));

	//the boards run along the racks; they are lightest under the bulb and darken towards the walls and the camera
	paintShaded(context, [0, 130, corner, 90, width, 125, width, height, 0, height], ['#7c5834', '#926a3e', '#aa7c46', '#62442a'], 16);
	for (let across = 0.1; across < 2.5; across += 0.1) {
		track(context, [board(across, 0), board(across, 2.8)], fade('#3a2410', 0.35), 1);
		const along = random() * 1.6;
		track(context, [board(across, along), board(across + 0.1, along)], fade('#2a1808', 0.45), 1);
	}

	const rug = half => [[1, 1], [1, -1], [-1, -1], [-1, 1]].flatMap(([a, b]) =>
		[150 - 42 * a * half + 39 * b * half, 177 + 9 * a * half + 10 * b * half]);
	paintShaded(context, rug(1), ['#9a4a3e', '#7a3430'], 8);
	paintShaded(context, rug(0.88), ['#d0b07a', '#a8865a'], 8);
	paintShaded(context, rug(0.8), ['#9a4a3e', '#7a3430'], 8);
	paintShaded(context, rug(0.4), ['#b48462', '#94503e'], 8);
}

//the card file on the desk, with one card that somebody has pulled up to read
function paintRecords(context) {
	rect(context, 249, 110, 26, 7, '#b8ac84');
	for (let card = 0; card < 12; card++)
		rect(context, 250 + card * 2, 109 + card % 3, 1, 7, card % 4 ? '#f0e8cc' : '#c87850');

	rect(context, 249, 102, 23, 12, '#f8f4e4');
	rect(context, 249, 102, 23, 1, '#c8c0a4');
	smallLettering(context, 'SCORE', 251, 104, '#c02020');
	rect(context, 251, 111, 17, 1, '#8c8c98');
	rect(context, 247, 115, 30, 12, '#a0743c');
	rect(context, 247, 115, 30, 1, '#c89850');
	rect(context, 258, 119, 8, 4, '#f0e8cc');
	rect(context, 260, 124, 4, 1, '#e0c060');
}

//presents on the nearest carton, wrapped and ready to go
function paintParcels(context) {
	for (const [x, y, wide, tall, paper, ribbon] of [
		[30, 117, 16, 11, '#3c6cb0', '#f0d860'], [46, 120, 11, 8, '#48884c', '#f0f0f0'], [33, 110, 11, 7, '#b84058', '#f0f0f0']
	]) {
		const middle = x + Math.floor(wide / 2);
		rect(context, x, y, wide, tall, paper);
		rect(context, x + wide - 1, y, 1, tall, '#00000040');
		rect(context, middle, y, 2, tall, ribbon);
		rect(context, x, y + Math.floor(tall / 2), wide, 1, ribbon);
		rect(context, middle - 2, y - 2, 2, 2, ribbon);
		rect(context, middle + 2, y - 2, 2, 2, ribbon);
	}
}

//what is left of a student: a cardigan on the door, an unmade bed with lecture notes, and soups out of a packet
function paintStudent(context) {
	rect(context, 7, 72, 2, 2, '#c8c0a0');
	polygon(context, [4, 75, 11, 74, 14, 80, 14, 101, 11, 102, 10, 108, 2, 109, 1, 81], '#6c7c58');
	rect(context, 7, 76, 1, 32, '#4c5c3c');
	rect(context, 12, 81, 1, 20, '#4c5c3c');
	for (const y of [83, 90, 97])
		rect(context, 5, y, 1, 1, '#e0d8b0');

	polygon(context, [276, 180, 320, 183, 320, 200, 262, 200], '#e0dcd0');
	paintShaded(context, [276, 180, 300, 181.6, 296, 200, 262, 200], ['#6a8ab4', '#405e8a'], 8);
	for (const part of [0.2, 0.5, 0.8])
		track(context, [[276 + 24 * part, 180 + 1.6 * part], [262 + 34 * part, 200]], '#d8d8d0', 1);

	polygon(context, [305, 184, 319, 185, 319, 195, 303, 194], '#f8f8f4');
	track(context, [[304, 194], [319, 195]], '#b8b8b4', 1);
	track(context, [[275, 179], [319, 182]], '#6c4828', 2);
	rect(context, 274, 176, 2, 6, '#6c4828');
	for (const [x, y] of [[278, 185], [286, 189], [274, 193]]) {
		polygon(context, [x, y, x + 9, y + 1, x + 8, y + 6, x - 1, y + 5], '#f8f4e8');
		for (const line of [2, 4])
			rect(context, x + 1, y + line, 6, 1, '#7888b0');
	}

	for (const [x, y, color] of [[252, 178, '#d84830'], [244, 182, '#e0a030'], [212, 114, '#d84830']]) {
		rect(context, x, y, 6, 7, '#f4f0e4');
		rect(context, x, y + 2, 6, 3, color);
		rect(context, x, y, 6, 1, '#a89060');
		rect(context, x + 4, y - 4, 1, 4, '#c0c4c8');
	}
}

//the chair from the desk, on which he now sits in the middle of his room
function paintChair(context) {
	ellipse(context, 150, 178, 14, 3, fade('#2a140c', 0.4));
	rect(context, 141, 146, 18, 3, '#5a5a68');
	rect(context, 141, 149, 18, 12, '#3e3e4a');
	rect(context, 148, 161, 4, 5, '#24242c');
	rect(context, 140, 165, 20, 4, '#4a4a58');
	rect(context, 149, 169, 3, 6, '#24242c');
	rect(context, 141, 175, 19, 2, '#24242c');
	for (const x of [140, 149, 158])
		rect(context, x, 177, 3, 2, '#101014');
}

//the box for the evidence beside the officer who counts, half full of disks
function paintEvidence(context) {
	ellipse(context, 124, 168, 12, 2, fade('#2a140c', 0.4));
	rect(context, 115, 157, 18, 4, '#3c3428');
	for (let disk = 0; disk < 7; disk++)
		rect(context, 116 + disk * 2 + disk % 2, 156 + disk % 3, 2, 5, ['#2a2a70', '#202020', '#8a2020'][disk % 3]);

	rect(context, 114, 160, 20, 8, '#d8d4c4');
	rect(context, 114, 160, 20, 1, '#f4f0e4');
	rect(context, 114, 163, 20, 2, '#3058a0');
}

//the bulb that sways since somebody knocked against it, the fan on the rack, the lights of the modem, the printer that goes on with its list,
//and a copy that is finished and waits for the next disk, which nobody will put in
function paintLife(context, time) {
	const sway = Math.sin(time / 800) * 2;
	track(context, [[150, 0], [150 + sway, 11]], '#3c3830', 1);
	ellipse(context, Math.round(150 + sway), 16, 18, 16, '#fff0a014');
	ellipse(context, Math.round(150 + sway), 16, 12, 11, '#fff0a028');
	ellipse(context, Math.round(150 + sway), 16, 7, 7, '#fff0a050');
	rect(context, Math.round(149 + sway), 10, 3, 3, '#5c5444');
	ellipse(context, Math.round(150 + sway), 16, 3, 3, '#fffce0');
	paintFan(context, time / 110);

	const [modemX, modemY] = rightWall(0.4, 0.32).map(Math.round);
	for (let light = 0; light < 3; light++)
		rect(context, modemX + light * 2, modemY, 1, 1, Math.floor(time / (230 + light * 170)) % 3 ? '#ff4030' : '#601818');

	//a line of the list about every second, then a pause, and the paper moves up with it
	const printed = Math.min(6, Math.floor(time % 9000 / 900)),
		printing = time % 9000 < 5400;

	rect(context, 308, 96, 10, 34, '#f4f4ec');
	rect(context, 306, 129, 13, 3, '#f4f4ec');
	rect(context, 306, 131, 13, 1, '#b8b8ac');
	for (let line = 0; line < 11; line++)
		rect(context, 310, 97 + line * 3, 3 + (line * 5 + 66 - printed * 5) % 5, 1, '#8890a0');

	if (printing)
		rect(context, 308 + Math.floor(time / 90) % 9, 93, 2, 1, '#f0e0a0');

	const last = monitors[monitors.length - 1];
	paintOn(context, rightWall, last + 0.02, last + 0.16, 0.32, 0.58, '#0a2010');
	paintOn(context, rightWall, last + 0.03, last + 0.15, 0.47, 0.54, '#40e060');
	if (time % 1000 < 600)
		paintOn(context, rightWall, last + 0.04, last + 0.14, 0.36, 0.42, '#f0b040');
}
