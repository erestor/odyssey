import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintBox } from '../view.js';
import { computers, desk, lamp, monitor, paintDesk, paintDrives, paintLair, paintScreens, view } from './pirate-lair.js';

//The night shot shows the room of pirate-lair.js from the same place beside its door, before anybody has searched it: the same racks,
//cartons, bench, desk and bed, in the dark, and the Pirate in his swivel chair at the desk with his back to the camera.
const sitter = 189, //how far to the right he sits, before the desk
	[lampX, lampY] = view.spot(lamp.left + 1, desk.high, lamp.far).map(Math.round),
	[poolX, poolY] = view.spot(184, desk.high, 195).map(Math.round),
	[ashX, ashY] = view.spot(187, desk.high, 199).map(Math.round),
	//the glass of the computer that stands so far away on the bench
	glass = (away, low = 26.4) => view.along(monitor(away).left - 0.05, low, 36.2, away + 10.6, away + 1.4);

//the smoke from the ashtray, rising through the light of the lamp
const smoke = {
	id: 'smoke',
	draw: (context, time) => {
		for (let i = 0; i < 13; i++)
			rect(context, ashX + Math.round(Math.sin(time / 500 + i * 0.6) * i / 5), ashY - 2 - i * 2, 1, 2, fade('#9a9aa8', 0.6 - i * 0.04));
	}
};

//prologue cutaway: the Pirate's lair in the dark, where only his hands are seen labelling the disks in the light of the desk
export default {
	name: 'A lair in Brno',
	music: 'lair',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'drives',
			draw: paintDrives
		},
		{
			id: 'screens',
			draw: paintScreens
		},
		smoke
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('Meanwhile, somewhere in Brno...');
			await g.wait(1800);
		});
		await g.goTo('boardroom', 'table');
	}
};

//at night the lair is dark but for the desk lamp, which lights the desk and the Pirate's hands from beyond him, the green of
//the three screens on the bench, the drives blinking in their racks and a slit of street light at the window
function paintBackground(context, width, height) {
	const [slitX, slitY] = view.spot(249.8, 65, 173.5).map(Math.round),
		[racksX, racksY] = view.spot(195, 32, 276).map(Math.round);

	paintLair(context, width, height, false);

	//the dark, with the light of the street in the window and the glow of the screens and of the drives
	rect(context, 0, 0, width, height, '#000008cc');
	glow(context, slitX, slitY, 8, 28, '#f0c870', 0.35, 12);
	polygon(context, view.along(249.8, 46.5, 83.5, 174.5, 172.5), '#f0c870');
	glow(context, racksX, racksY, 64, 44, '#40e060', 0.14, 12);
	for (const away of computers) {
		glow(context, ...view.spot(monitor(away).left, 31, away + 6).map(Math.round), 30, 26, '#40e060', 0.3, 14);
		polygon(context, glass(away), '#0c2c16');
		polygon(context, glass(away, 35.2), fade('#80f0a0', 0.25));
	}

	//the desk in the light of its lamp, which leaves the front and the end of the desk in the dark
	paintDesk(context, false);
	polygon(context, view.facing(desk.left, desk.right, 0, desk.high, desk.near), fade('#000008', 0.62));
	polygon(context, view.along(desk.left, 0, desk.high, desk.far, desk.near), fade('#000008', 0.72));
	polygon(context, view.flat(desk.left, desk.right, desk.high, desk.far, desk.near), fade('#000008', 0.3));
	polygon(context, [lampX + 5, lampY - 17, lampX + 12, lampY - 15, poolX + 16, poolY + 1, poolX - 12, poolY + 1], fade('#f0d890', 0.1));
	glow(context, poolX, poolY, 34, 10, '#f8dc98', 0.65, 14);
	glow(context, lampX + 9, lampY - 15, 10, 7, '#fff0b0', 0.7, 12);
	rect(context, lampX + 7, lampY - 16, 4, 1, '#fff0b0');

	paintPirate(context);
	finish(context, width, height, { light: '#f0d8a0', shade: '#06060e', tone: 0.2, vignette: 0.5, colors: 192 });
}

//the Pirate from behind, a shape in his swivel chair with its back before him: the lamp catches only his hand putting a label on
//a disk, his arm and the edge of his face, and the screen beyond him leaves a green rim on his head, his shoulder and the chair
function paintPirate(context) {
	const on = (from, to, low, high, away, color) => polygon(context, view.facing(sitter + from, sitter + to, low, high, away), color),
		spot = (right, up, away) => view.spot(sitter + right, up, away).map(Math.round),
		[headX, headY] = spot(0, 38.5, 179),
		shoulder = spot(-8.5, 35, 179),
		elbow = spot(-11.5, 25.5, 185),
		hand = spot(-7.5, 28, 191);

	//the foot of the chair with its wheels, its post and its seat
	on(-10, 10, 1, 2.6, 176, '#0c0c12');
	polygon(context, view.along(sitter, 1, 2.6, 187, 165), '#0c0c12');
	for (const [right, away] of [[-10, 176], [9, 176], [0, 166]])
		on(right - 1.2, right + 1.2, 0, 1.6, away, '#050508');

	on(-1.5, 1.5, 2.6, 12.5, 176, '#101018');
	paintBox(context, view, { left: sitter - 10, right: sitter + 10, low: 12.5, high: 15.5, far: 187, near: 168 },
		{ top: '#14141c', side: '#0c0c12', front: '#181820' });

	//the disk he is labelling, at the edge of the light
	polygon(context, view.flat(sitter - 12, sitter - 6, desk.high + 3.8, 195.5, 190), '#3a3a98');
	polygon(context, view.flat(sitter - 11, sitter - 7, desk.high + 3.9, 195.5, 193), '#e03828');

	//his side and his back, his neck and his head
	polygon(context, view.along(sitter - 8, 15.5, 35, 184, 177), '#0b0b12');
	on(-8, 8, 15.5, 36, 177, '#07070c');
	on(-2.5, 2.5, 34, 39, 178, '#07070c');
	ellipse(context, headX, headY, 6, 7, '#07070c');

	//his arm on the desk, in the light, and his hand on the disk
	polygon(context, [shoulder[0] + 3, shoulder[1], shoulder[0] - 2, shoulder[1] + 1, elbow[0] - 2, elbow[1] - 1, elbow[0], elbow[1] + 2,
		elbow[0] + 4, elbow[1] + 1, shoulder[0] + 5, shoulder[1] + 5], '#1c1612');

	track(context, [[shoulder[0] - 1, shoulder[1] + 1], [elbow[0] - 2, elbow[1] - 1]], fade('#d09868', 0.5), 1);
	polygon(context, [elbow[0] - 2, elbow[1] - 2, hand[0], hand[1] - 2, hand[0], hand[1] + 1, elbow[0], elbow[1] + 2], '#6a5238');
	rect(context, hand[0] - 2, hand[1] - 2, 4, 3, '#d0986c');
	rect(context, hand[0] - 2, hand[1] - 2, 4, 1, '#f0c898');

	//the light of the lamp on the edge of his face and his shoulder
	rect(context, headX - 6, headY - 3, 1, 6, '#b08058');
	rect(context, headX - 5, headY - 5, 1, 2, fade('#b08058', 0.7));
	rect(context, headX - 5, headY + 3, 1, 2, fade('#b08058', 0.7));
	track(context, [spot(-8, 35, 184), spot(-8, 36, 177)], fade('#d09868', 0.4), 1);

	//the back of the chair on its two bars, before him
	for (const right of [-4, 4])
		on(right - 0.8, right + 0.8, 13.5, 17, 171, '#101018');

	polygon(context, view.along(sitter - 9.5, 16, 32, 173.5, 171), '#16161e');
	on(-9.5, 9.5, 16, 32, 171, '#22222c');
	on(-9.5, 9.5, 30.8, 32, 171, '#3a3a46');
	on(-8, 8, 18, 19, 171, fade('#000008', 0.4));

	//the green of the screen at the near end of the bench
	rect(context, headX + 5, headY - 3, 1, 6, fade('#60d080', 0.5));
	rect(context, headX + 1, headY - 7, 4, 1, fade('#60d080', 0.4));
	track(context, [spot(8, 36, 177), spot(8, 32.5, 177)], fade('#60d080', 0.45), 1);
	track(context, [spot(9.5, 32, 171), spot(9.5, 16, 171)], fade('#60d080', 0.35), 1);
}
