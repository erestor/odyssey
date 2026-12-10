import { rideToKennedy } from '../rooms/ny-street.js';

//the taxi driver outside the prison takes anybody anywhere, as long as somebody pays
export default {
	id: 'taxi',
	nodes: {
		root: {
			options: [
				{
					id: 'kennedy',
					text: 'Take me to Mr. Kennedy.',
					end: true,
					run: rideToKennedy
				},
				{
					id: 'wait',
					text: 'Do you always wait outside the prison?',
					once: true,
					run: g => g.say('taxiDriver', 'Best stand in town. Everybody who comes out of there wants to be somewhere else, fast.')
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('taxiDriver', 'Meter\'s off. Your loss.')
				}
			]
		}
	}
};
