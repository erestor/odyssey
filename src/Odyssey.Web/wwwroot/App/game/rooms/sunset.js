import { ellipse, gradient, rect } from '../../engine/paint.js';

//prologue: the plane flies into the sunset and the title appears, then Marinel arrives at the safe house
export default {
	name: 'Sunset',
	music: 'title',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'plane',
			x: 0,
			y: 60,
			width: 320,
			height: 20,
			draw: (context, time) => {
				const x = 300 - Math.floor(time / 30) % 360;
				rect(context, x, 70, 24, 3, '#101018');
				rect(context, x + 10, 66, 4, 10, '#101018');
				rect(context, x + 21, 67, 3, 4, '#101018');
			}
		}
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.wait(1500);
			await g.narrate('Odyssey');
			await g.wait(1000);
		});
		await g.goTo('house', 'arrival');
	}
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 130, ['#1c0c3c', '#4a1650', '#a03a50', '#f08840']);
	ellipse(context, 160, 128, 30, 30, '#ffd070', '#fff0b0', 0.3);
	gradient(context, 0, 128, width, height - 128, ['#d07048', '#a04848', '#5a2a4a', '#2a1030']);
}
