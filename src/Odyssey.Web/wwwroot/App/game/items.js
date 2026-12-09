import { ellipse, polygon, rect } from '../engine/paint.js';

//reading Napoleon's letter puts his house on the map of Brno
export async function readLetter(g) {
	await g.say([
		'"To Macrospore, New York. I have escaped. I know where your games go. Come to Brno. Napoleon, formerly of Excalibur."',
		'His address is on the back. Brno. Wherever that is.'
	]);
	g.setFlag('readLetter');
}

//icons are painted at 24x16 logical pixels; replace the painter with a path such as 'items/letter.png' once art exists
export default {
	letter: {
		name: 'Napoleon\'s letter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#e8e0c8', '#b8b098', 0.3);
			rect(context, 7, 6, 9, 1, '#5a5a8a');
			rect(context, 7, 8, 11, 1, '#5a5a8a');
			rect(context, 7, 10, 6, 1, '#5a5a8a');
		},
		look: readLetter
	},
	briefcase: {
		name: 'Briefcase',
		icon: context => {
			rect(context, 3, 5, 18, 10, '#3a2a1a');
			rect(context, 3, 5, 18, 2, '#5a4028');
			rect(context, 9, 2, 6, 3, '#2a1a10');
			rect(context, 11, 8, 2, 2, '#c8a848');
		},
		look: g => g.say('The Macrospore briefcase. The new price list, for Mr. Olda\'s eyes only, and a review copy. Both sealed.'),
		interact: g => g.say('Sealed. "For Mr. Olda\'s eyes only." My eyes will have to wait.')
	},
	wallet: {
		name: 'Wallet',
		icon: context => {
			rect(context, 5, 4, 14, 10, '#4a2a1a');
			rect(context, 5, 4, 14, 2, '#6a4028');
			rect(context, 15, 8, 4, 3, '#2a1a10');
		},
		look: g => g.say('Expenses. Bring receipts, he said.')
	},
	paper: {
		name: 'Sheet of paper',
		icon: context => polygon(context, [5, 2, 18, 2, 18, 15, 5, 15], '#f0e8d0', '#c8c0a8', 0.2),
		look: g => g.say('A sheet of the Emperor\'s writing paper. There is plenty more.')
	},
	wax: {
		name: 'Candle wax',
		icon: context => {
			ellipse(context, 12, 9, 6, 4, '#c02828');
			ellipse(context, 11, 8, 3, 2, '#e04848');
		},
		look: g => g.say('A blob of red sealing wax from the Emperor\'s candles.'),
		combine: {
			forgedLetter: async g => {
				g.take('wax');
				g.take('forgedLetter');
				g.give('sealedLetter');
				await g.say('I seal the letter and stamp the wax with a button of my coat. Very aristocratic.');
			}
		}
	},
	forgedLetter: {
		name: 'Forged letter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#f0e8d0', '#c8c0a8', 0.2);
			rect(context, 7, 6, 10, 1, '#4a3a6a');
			rect(context, 7, 9, 8, 1, '#4a3a6a');
		},
		look: g => g.say('A letter in the lady\'s hand. It is still open.')
	},
	sealedLetter: {
		name: 'Sealed letter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#f0e8d0', '#c8c0a8', 0.2);
			ellipse(context, 12, 9, 3, 3, '#c02828');
		},
		look: g => g.say('A sealed letter in the lady\'s hand, for the colonel.')
	}
};
