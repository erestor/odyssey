import { andrewReports } from '../rooms/andrew-flat.js';

//Andrew, bored in the dark: with no power and no games the interview is the only entertainment left
export default {
	id: 'andrew',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					end: true,
					run: andrewReports
				},
				{
					id: 'games',
					text: 'How many games do you finish?',
					once: true,
					run: g => g.say('andrew', ['All of them. Every single one. That\'s the job.', 'Sleep is for people who review cookery books.'])
				},
				{
					id: 'dark',
					text: 'Do you always sit in the dark?',
					once: true,
					run: g => g.say('andrew', 'The curtains are for the glare. The dark is a bonus. This much dark, though, is a bit much.')
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('andrew', 'Go, then. I\'ll sit here in the dark. Bored. Alone. Gameless.')
				}
			]
		}
	}
};
