import { gradient, rect, seeded, speckle } from '../../engine/paint.js';

//prologue: the skyline of Manhattan before 2001, then on to Macrospore
export default {
	name: 'Manhattan',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'air',
			x: 0,
			y: 0,
			width: 320,
			height: 150,
			draw: paintAir
		}
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('New York, October 1994.');
			await g.wait(1200);
		});
		await g.goTo('headquarters');
	}
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 150, ['#3a5a9a', '#6a8ac0', '#c0c8d8', '#e8d0b0']);
	speckle(context, 0, 10, width, 40, '#f0f0f8', 20, 7);
	const random = seeded(11);
	for (let x = 0; x < width; x += 12) {
		const top = 70 + Math.floor(random() * 60);
		rect(context, x, top, 11, 150 - top, random() < 0.5 ? '#4a4e60' : '#5a5e70');
		for (let y = top + 4; y < 146; y += 6)
			rect(context, x + 3, y, 5, 2, '#a0a8b8');
	}

	//the twin towers
	rect(context, 200, 30, 14, 120, '#6a7080');
	rect(context, 218, 34, 14, 116, '#626878');
	gradient(context, 0, 150, width, height - 150, ['#2a3a5a', '#1a2a4a', '#101a30']);
}

//a plane crossing the sky, a helicopter hovering over the towers and a few birds
function paintAir(context, time) {
	const plane = 40 + Math.floor(time / 50) % 320,
		hover = Math.round(Math.sin(time / 700) * 2),
		rotor = Math.floor(time / 80) % 2;

	rect(context, plane, 40, 14, 2, '#e8e8f0');
	rect(context, plane + 6, 37, 3, 8, '#e8e8f0');
	rect(context, 260, 60 + hover, 8, 4, '#3a3a40');
	rect(context, 260 - rotor * 4, 58 + hover, 8 + rotor * 8, 1, '#3a3a40');
	for (let i = 0; i < 4; i++) {
		const x = (110 + i * 9 + Math.floor(time / 90)) % 340 - 10,
			y = 52 + i * 4 % 7,
			wings = Math.floor(time / 200 + i) % 2;

		rect(context, x, y - wings, 2, 1, '#2a2a30');
		rect(context, x + 2, y, 1, 1, '#2a2a30');
		rect(context, x + 3, y - wings, 2, 1, '#2a2a30');
	}
}
