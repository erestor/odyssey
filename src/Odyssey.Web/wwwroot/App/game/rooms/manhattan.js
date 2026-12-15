import { gradient, rect, seeded, speckle } from '../../engine/paint.js';

//prologue: the skyline of Manhattan before 2001, then on to Macrospore
export default {
	name: 'Manhattan',
	music: 'newYork',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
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

	//a plane and a helicopter
	rect(context, 60, 40, 14, 2, '#e8e8f0');
	rect(context, 66, 37, 3, 8, '#e8e8f0');
	rect(context, 260, 60, 8, 4, '#3a3a40');
	rect(context, 256, 58, 16, 1, '#3a3a40');
}
