import { readLetter } from '../items.js';
import { dither, polygon, rect } from '../../engine/paint.js';

//the map of Prague: places appear as they become known, by the underground lines in docs/ACT2.md
export default {
	name: 'Prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'house',
			name: 'Safe house',
			x: 228,
			y: 110,
			width: 20,
			height: 16,
			picture: paintHouse,
			look: g => g.say('Macrospore\'s safe house, by the Strašnická station.'),
			exit: { room: 'house', entry: 'door' }
		},
		{
			id: 'station',
			name: 'Train to Brno',
			x: 150,
			y: 120,
			width: 24,
			height: 14,
			picture: paintStation,
			look: g => g.say('The main station. Trains to Brno leave all the time.'),
			interact: takeTrain
		},
		{
			id: 'airport',
			name: 'Airport',
			x: 20,
			y: 40,
			width: 24,
			height: 14,
			picture: paintAirport,
			visible: g => g.flag('haquelPaid'),
			look: g => g.say('The airport, a bus ride from the edge of the map.'),
			exit: { room: 'airport', entry: 'map' }
		}
	]
};

async function takeTrain(g) {
	await g.cutscene(async () => {
		await g.narrate('By train to Brno...');
		if (!g.flag('readLetter')) {
			await g.say('Plenty of time to read that letter at last.');
			await readLetter(g);
		}
	});
	await g.goTo('brnoMap');
}

function paintHouse(context) {
	polygon(context, [0, 7, 10, 0, 20, 7], '#a03020');
	rect(context, 3, 7, 14, 9, '#e8d8b0');
	rect(context, 8, 10, 4, 6, '#5a3a20');
}

function paintAirport(context) {
	rect(context, 0, 6, 24, 8, '#c8c8d0');
	rect(context, 2, 0, 4, 6, '#8a8a90');
	rect(context, 10, 2, 12, 2, '#f0f0f0');
	rect(context, 15, 0, 2, 6, '#f0f0f0');
}

function paintStation(context) {
	rect(context, 0, 2, 24, 12, '#d8c8a8');
	rect(context, 0, 0, 24, 3, '#6a4030');
	rect(context, 4, 6, 4, 8, '#3a3a5a');
	rect(context, 16, 6, 4, 8, '#3a3a5a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#c8b890', '#b8a880', 0.4);

	//the Vltava and the three underground lines
	polygon(context, [70, 0, 90, 0, 100, 60, 84, 110, 96, 200, 76, 200, 66, 110, 80, 60], '#6a8ab0', '#5a7aa0', 0.3);
	rect(context, 20, 100, 280, 2, '#2a9a3a');
	rect(context, 30, 60, 2, 120, '#d0b020');
	rect(context, 40, 150, 250, 2, '#c02020');
	rect(context, 0, 0, width, 2, '#5a4030');
	rect(context, 0, height - 2, width, 2, '#5a4030');
}
