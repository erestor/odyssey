import { dither, rect } from '../../engine/paint.js';

//prologue: the flight to Prague. Marinel rants at the gate, the safety demonstration cuts him off, and the smokers take over the cabin.
export default {
	name: 'Jumbo jet',
	music: 'flight',
	background: paintBackground,
	walkArea: [0, 160, 320, 160, 320, 199, 0, 199],
	entries: {
		start: { x: 90, y: 186, dir: 'E' }
	},
	objects: [
		{
			id: 'traffic',
			x: 0,
			y: 40,
			width: 320,
			height: 30,
			draw: (context, time, g) => {
				if (g.flag('takenOff'))
					return;

				const x = Math.floor(time / 40) % 400 - 40;
				rect(context, x, 58, 30, 4, '#e8e8f0');
				rect(context, x + 12, 54, 4, 12, '#e8e8f0');
			}
		},
		{
			id: 'smoke',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 300,
			draw: (context, time, g) => {
				const smoke = g.flag('smoke') ?? 0;
				if (smoke > 0) {
					context.globalAlpha = 0.75 * smoke;
					rect(context, 0, 0, 320, 200, '#a8a8a8');
					context.globalAlpha = 1;
				}
			}
		}
	],
	onEnter: async g => {
		await g.cutscene(flight);
		await g.goTo('sunset');
	}
};

async function flight(g) {
	await g.say([
		'Prague. He sends me to Prague. In October.',
		'Chechnya, he told accounting. Chechnya! I only noticed because of the travel insurance.',
		'Twelve years with the company, and what do I get? A briefcase and a letter from a madman.',
		'And the food there. I hear they eat dumplings with everything. With dumplings, even...'
	]);
	await g.say('stewardess', 'Ladies and gentlemen, welcome on board. Please fasten your seat belts.');
	await g.say('stewardess', 'Oxygen masks will drop from the panel above you. Life vests are under your seats.');
	await g.say('stewardess', 'Smoking is permitted in rows 20 to 40.');
	await g.say('Row 19. Of course.');
	g.sound('takeOff');
	g.setFlag('takenOff');
	g.actor('stewardess').visible = false;
	for (let step = 1; step <= 4; step++) {
		g.setFlag('smoke', step / 4);
		await g.wait(500);
	}
	await g.say('(cough) Let\'s see what this Napoleon has to say...');
	await g.say('I can\'t read a thing through this smoke.');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#c8c0b0', '#b8b0a0', 0.3);

	//windows with the airport outside
	for (let x = 20; x < width; x += 60) {
		rect(context, x, 40, 30, 30, '#8a98a8');
		rect(context, x, 62, 30, 8, '#5a5a5a');
	}

	//rows of seats
	for (let x = 0; x < width; x += 40) {
		rect(context, x + 4, 120, 26, 40, '#3a4a8a');
		rect(context, x + 4, 150, 26, 10, '#2a3a6a');
	}
	rect(context, 0, 160, width, height - 160, '#5a5a6a');
	rect(context, 100, 100, 16, 8, '#ffffff');
	rect(context, 104, 102, 8, 4, '#202020');
}
