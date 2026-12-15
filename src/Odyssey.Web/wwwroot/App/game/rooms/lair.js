import { dither, rect, seeded } from '../../engine/paint.js';

//the blinking drives of the lair, also seen when the officers search it after the arrest
export const drives = {
	id: 'drives',
	x: 20,
	y: 40,
	width: 280,
	height: 40,
	draw: (context, time) => {
		const random = seeded(Math.floor(time / 200));
		for (let i = 0; i < 12; i++)
			rect(context, 30 + i * 22, 70, 3, 2, random() < 0.5 ? '#40ff40' : '#104010');
	}
};

//prologue cutaway: the Pirate's lair, where only his hands are seen labelling the disks
export default {
	name: 'A lair in Brno',
	music: 'lair',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		drives
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('Meanwhile, somewhere in Brno...');
			await g.wait(1800);
		});
		await g.goTo('boardroom', 'table');
	}
};

//the walls of drives and the boxes of disks with the Dark Force label
export function paintLair(context, width, height) {
	dither(context, 0, 0, width, height, '#101018', '#1a1a28', 0.5);
	for (let i = 0; i < 12; i++)
		rect(context, 26 + i * 22, 50, 18, 26, '#3a3a44');

	for (let i = 0; i < 6; i++) {
		rect(context, 30 + i * 44, 110, 36, 24, '#6a5a3a');
		rect(context, 36 + i * 44, 116, 24, 8, '#202020');
		rect(context, 38 + i * 44, 118, 20, 4, '#c02020');
	}
}

function paintBackground(context, width, height) {
	paintLair(context, width, height);

	//the desk and the Pirate's hands putting on a label
	rect(context, 0, 150, width, height - 150, '#3a2a1a');
	rect(context, 140, 160, 20, 14, '#202060');
	rect(context, 144, 162, 12, 5, '#c02020');
	rect(context, 118, 166, 20, 8, '#d0986c');
	rect(context, 162, 166, 20, 8, '#d0986c');
	rect(context, 100, 168, 20, 10, '#5a4a6a');
	rect(context, 180, 168, 20, 10, '#5a4a6a');
}
