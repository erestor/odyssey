import { forgeLetter, watchingSea } from '../elba.js';
import { gradient, polygon, rect } from '../../engine/paint.js';

//the dream of Elba: the terrace where Colonel Campbell watches the door of the study, and now and then the sea
export default {
	name: 'Elba',
	music: 'elba',
	background: paintBackground,
	walkArea: [0, 152, 320, 152, 320, 199, 0, 199],
	scaling: { top: 152, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		study: { x: 20, y: 176, dir: 'E' }
	},
	objects: [
		{
			id: 'study',
			name: 'Study',
			polygon: [0, 90, 14, 90, 14, 199, 0, 199],
			walkTo: { x: 10, y: 176, dir: 'W' },
			exit: { room: 'elbaStudy', entry: 'terrace' }
		},
		{
			id: 'ship',
			name: 'Ship',
			x: 230,
			y: 70,
			width: 40,
			height: 30,
			visible: g => !g.flag('campbellGone'),
			picture: context => {
				rect(context, 0, 22, 40, 8, '#4a2a1a');
				rect(context, 18, 0, 2, 22, '#3a2a1a');
				rect(context, 8, 4, 22, 14, '#e8e0d0');
			},
			look: g => g.say('A ship at anchor, waiting for a reason to sail.')
		},
		{
			id: 'spyglass',
			x: 196,
			y: 130,
			width: 10,
			height: 4,
			draw: (context, time, g) => {
				if (!g.flag('campbellGone') && watchingSea(g))
					rect(context, 210, 132, 12, 3, '#c8a848');
			},
			baseline: 300
		},
		{
			id: 'diary',
			name: 'Diary',
			x: 140,
			y: 150,
			width: 20,
			height: 8,
			baseline: 158,
			picture: context => {
				rect(context, 0, 0, 20, 8, '#5a3a20');
				rect(context, 2, 1, 16, 6, '#e8e0c8');
			},
			walkTo: { x: 150, y: 172, dir: 'N' },
			look: readDiary,
			interact: readDiary,
			useItem: {
				paper: forgeLetter
			}
		}
	]
};

async function readDiary(g) {
	if (g.flag('campbellGone')) {
		await g.say('He took the lady\'s letter with him. Naturally.');
		return;
	}

	if (!watchingSea(g)) {
		await g.say('campbell', 'My diary, sir. Private, I\'m afraid.');
		return;
	}

	g.setFlag('readDiary');
	await g.say([
		'A letter from a lady in Italy, pressed between the pages. Lovely handwriting.',
		'The kind of hand a man would know anywhere.'
	]);
}

function paintBackground(context, width, height) {
	//out to sea over the balustrade; the wall of the study with its door runs towards us on the left
	gradient(context, 0, 0, width, 70, ['#5a8ad0', '#8ab0e0', '#c0d8f0']);
	gradient(context, 0, 70, width, 50, ['#2a5a9a', '#3a6aa8', '#4a7ab0']);
	for (let wave = 0; wave < 14; wave++)
		rect(context, wave * 47 % 300 + 8, 76 + wave * 3, 10 + wave % 3 * 4, 1, '#6a9ac8');

	rect(context, 0, 116, width, 5, '#e8e0d0');
	rect(context, 0, 121, width, 31, '#c8b898');
	for (let x = 16; x < width; x += 20)
		rect(context, x, 121, 6, 29, '#e8e0d0');

	gradient(context, 0, 152, width, height - 152, ['#d8c8a8', '#c8b898', '#b8a888']);
	for (let x = -120; x < width + 120; x += 48)
		polygon(context, [160 + (x - 160) * 0.6, 152, 161 + (x - 160) * 0.6, 152, 161 + (x - 160) * 1.5, height, 160 + (x - 160) * 1.5, height], '#b0a080');

	polygon(context, [0, 40, 14, 62, 14, 152, 0, 168], '#b8a078');
	polygon(context, [2, 96, 12, 98, 12, 152, 2, 162], '#5a3a20');
	rect(context, 130, 156, 40, 4, '#5a3a20');
}
