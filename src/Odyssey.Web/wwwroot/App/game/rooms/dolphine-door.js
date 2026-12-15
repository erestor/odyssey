import { dither, ellipse, rect } from '../../engine/paint.js';

//Dolphine's door, a close-up: only his eye shows in the peephole. Bribes go under the door.
export default {
	name: 'Dolphine\'s house',
	music: 'brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'back',
			name: 'Step back',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			exit: { room: 'dolphineHouse', entry: 'door' }
		},
		{
			id: 'peephole',
			name: 'Dolphine',
			x: 146,
			y: 50,
			width: 28,
			height: 20,
			draw: context => {
				ellipse(context, 160, 60, 10, 7, '#f0f0e8');
				ellipse(context, 160, 60, 4, 4, '#3a6a3a');
				ellipse(context, 160, 60, 2, 2, '#101010');
			},
			look: g => g.say('An eye in the peephole. Behind it, a wall of pin-ups. Charming.'),
			interact: g => g.dialog('dolphine')
		},
		{
			id: 'gap',
			name: 'Gap under the door',
			x: 120,
			y: 160,
			width: 80,
			height: 6,
			look: g => g.say('A gap under the door. Just wide enough for something flat.'),
			interact: g => g.say('I could slip something under it. Something worth it to him.'),
			useItem: {
				renderDisk: giveDisk,
				deed: giveDeed,
				default: g => g.say('dolphine', 'What is that supposed to be? Keep it.')
			}
		}
	]
};

async function giveDisk(g) {
	g.take('renderDisk');
	await g.say('dolphine', 'The woman from the Silicon Graphics stand? Let me see...');
	await g.wait(1000);
	await g.say('dolphine', 'This is not a woman. This is... an SVGA dungeon game?');
	await g.say('dolphine', '"Written by Dolphine." "Graphics by Dolphine." "Music by Dolphine." My name is everywhere!');
	await g.say('dolphine', 'Women come and go. This is forever.');
	g.setFlag('dolphineHasGame');
	await talkIfBribed(g);
}

async function giveDeed(g) {
	g.take('deed');
	await g.say('dolphine', 'A deed of gift. For a computer. For me?');
	await g.say('Consider it a gift. Macrospore would call it a bribe.');
	g.setFlag('dolphineHasComputer');
	await talkIfBribed(g);
}

//with both the game and the computer, Dolphine names his two superiors
async function talkIfBribed(g) {
	if (!g.flag('dolphineHasGame') || !g.flag('dolphineHasComputer')) {
		await g.say('dolphine', 'Nice. But not quite enough.');
		return;
	}

	await g.say('dolphine', 'All right, all right. I am only the big shot. Above me there are two more.');
	await g.say('dolphine', 'Martin Ludwig. He lives past Cejl. And Jan Kleinert. He sits in the computer classroom at the grammar school, talking with Professor Urbánek.');
	await g.say('dolphine', 'And you did not hear it from me.');
	g.setFlag('knowsLudwig');
	g.setFlag('knowsKleinert');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#6a5a44', '#5a4a34', 0.3);
	rect(context, 90, 10, 140, 156, '#4a3a2a');
	rect(context, 96, 16, 128, 144, '#5a4a32');
	rect(context, 120, 160, 80, 6, '#101010');
	rect(context, 0, 176, width, 24, '#3a3028');
}
