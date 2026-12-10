import { dither, polygon, rect } from '../../engine/paint.js';

const inAct1 = g => !g.flag('act2');

//the map of Brno, by docs/ACT1.md and docs/SCREENS.md: the station, the Street, Invex, the school and Video-Boss are open from the start,
//Napoleon's house once the letter is read, and the other places once the story names them.
//Act 2 keeps only the station, Invex, the school and Video-Boss.
export default {
	name: 'Brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'station',
			name: 'Train to Prague',
			x: 150,
			y: 160,
			width: 24,
			height: 14,
			picture: paintStation,
			look: g => g.say('Brno main station. Trains to Prague leave all the time.'),
			interact: async g => {
				await g.cutscene(() => g.narrate('By train to Prague...'));
				await g.goTo('pragueMap');
			}
		},
		place({
			id: 'napoleon',
			name: 'Napoleon\'s house',
			x: 96,
			y: 92,
			visible: g => inAct1(g) && g.flag('readLetter'),
			look: 'The address from the back of Napoleon\'s letter.',
			exit: { room: 'napoleonHouse', entry: 'street' }
		}),
		place({
			id: 'street',
			name: 'Street',
			x: 160,
			y: 112,
			picture: paintStreet,
			visible: inAct1,
			look: 'The shopping street, with a phone booth, a directory, a shop, a pawnshop and a newsstand.',
			exit: { room: 'street', entry: 'map' }
		}),
		place({
			id: 'invex',
			name: 'Invex',
			x: 30,
			y: 140,
			picture: paintPavilion,
			look: 'Invex, the computer fair at the Brno exhibition centre.',
			exit: { room: 'invexMap' }
		}),
		place({
			id: 'school',
			name: 'Slovanské náměstí',
			x: 150,
			y: 24,
			picture: paintSchool,
			look: 'Slovanské náměstí, with the grammar school and a park.',
			exit: { room: 'square', entry: 'map' }
		}),
		place({
			id: 'videoBoss',
			name: 'Video-Boss',
			x: 200,
			y: 108,
			picture: paintShop,
			look: 'The Video-Boss video rental, in the centre of Brno.',
			exit: { room: 'videoBossOutside', entry: 'map' }
		}),
		place({
			id: 'ruska',
			name: 'Ruská',
			x: 270,
			y: 100,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('dreamDone'),
			look: 'Ruská, where Ted Johnson walks around all day.',
			exit: { room: 'ruska', entry: 'map' }
		}),
		place({
			id: 'silver',
			name: 'Silver\'s block of flats',
			x: 50,
			y: 170,
			picture: paintBlock,
			visible: g => inAct1(g) && g.flag('tedComing'),
			look: 'The block of flats where Silver lives.',
			exit: { room: 'silverBlock', entry: 'map' }
		}),
		place({
			id: 'dolphine',
			name: 'Dolphine\'s house',
			x: 210,
			y: 176,
			picture: paintShack,
			visible: g => inAct1(g) && g.flag('knowsDolphine'),
			look: 'Dolphine\'s shack. The big shot lives modestly.',
			exit: { room: 'dolphineHouse', entry: 'map' }
		}),
		place({
			id: 'cejl',
			name: 'Cejl',
			x: 230,
			y: 70,
			picture: paintStreet,
			visible: g => inAct1(g) && g.flag('knowsLudwig'),
			look: 'Cejl, on the way to Martin Ludwig. Lovely neighbourhood, I hear.',
			exit: { room: 'cejl', entry: 'map' }
		}),
		place({
			id: 'haquel',
			name: 'Haquel\'s villa',
			x: 60,
			y: 56,
			picture: paintVilla,
			visible: g => inAct1(g) && g.flag('knowsHaquel'),
			look: 'The villa of Haquel P. Tickwa, from the phone directory.',
			exit: { room: 'haquelVilla', entry: 'map' }
		}),
		place({
			id: 'charvatska',
			name: 'Charvatská',
			x: 200,
			y: 20,
			visible: g => inAct1(g) && g.flag('knowsCharvatska'),
			look: 'The house on Charvatská that Shadow named.',
			exit: { room: 'charvatska', entry: 'map' }
		})
	]
};

//a destination with a picture, a look line and the screen it leads to; places whose screens are not built yet say so
function place({ id, name, x, y, picture = paintHouse, visible, look, exit }) {
	return {
		id,
		name,
		x,
		y,
		width: 20,
		height: 16,
		picture,
		visible,
		look: g => g.say(look),
		...exit ? { exit } : { interact: g => g.say('This part of Brno is not in the game yet.') }
	};
}

function paintHouse(context) {
	polygon(context, [0, 7, 10, 0, 20, 7], '#5a5a6a');
	rect(context, 3, 7, 14, 9, '#d8d0c0');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
}

function paintVilla(context) {
	polygon(context, [0, 6, 10, 0, 20, 6], '#8a3a2a');
	rect(context, 2, 6, 16, 10, '#f0e8d8');
	rect(context, 5, 9, 3, 3, '#4a6a8a');
	rect(context, 12, 9, 3, 3, '#4a6a8a');
}

function paintShack(context) {
	rect(context, 2, 6, 16, 10, '#8a7a60');
	rect(context, 0, 4, 20, 3, '#5a4a3a');
	rect(context, 8, 10, 4, 6, '#3a2a1a');
}

function paintBlock(context) {
	rect(context, 2, 0, 16, 16, '#a8a8a0');
	for (let y = 2; y < 14; y += 4) {
		rect(context, 4, y, 4, 2, '#4a5a7a');
		rect(context, 12, y, 4, 2, '#4a5a7a');
	}
}

function paintStreet(context) {
	rect(context, 0, 6, 20, 4, '#6a6a6a');
	rect(context, 2, 0, 6, 6, '#c8b890');
	rect(context, 12, 0, 6, 6, '#d0a080');
	rect(context, 4, 10, 6, 6, '#b8a080');
	rect(context, 12, 10, 6, 6, '#c8c0a0');
}

function paintShop(context) {
	rect(context, 2, 4, 16, 12, '#d8c8a8');
	rect(context, 3, 5, 14, 3, '#c03030');
	rect(context, 7, 10, 6, 6, '#3a3a4a');
}

function paintPavilion(context) {
	rect(context, 0, 6, 20, 10, '#d8d8e0');
	polygon(context, [0, 6, 10, 0, 20, 6], '#5a7ab0');
	rect(context, 8, 10, 4, 6, '#3a3a5a');
}

function paintSchool(context) {
	rect(context, 0, 4, 20, 12, '#d8c8a0');
	rect(context, 0, 2, 20, 3, '#8a4a3a');
	for (let x = 2; x < 18; x += 4)
		rect(context, x, 7, 2, 3, '#4a5a7a');

	rect(context, 8, 12, 4, 4, '#5a3a20');
}

function paintStation(context) {
	rect(context, 0, 2, 24, 12, '#d8c8a8');
	rect(context, 0, 0, 24, 3, '#6a4030');
	rect(context, 4, 6, 4, 8, '#3a3a5a');
	rect(context, 16, 6, 4, 8, '#3a3a5a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#b8c098', '#a8b088', 0.4);

	//the Svratka, the Špilberk hill, the cathedral and the inner ring of streets
	polygon(context, [0, 120, 40, 128, 90, 150, 120, 196, 108, 200, 80, 158, 36, 136, 0, 130], '#6a8ab0', '#5a7aa0', 0.3);
	polygon(context, [110, 90, 130, 76, 150, 90], '#7a9a5a');
	rect(context, 180, 80, 3, 14, '#5a5a6a');
	rect(context, 186, 80, 3, 14, '#5a5a6a');
	rect(context, 90, 70, 140, 2, '#8a7a5a');
	rect(context, 90, 136, 140, 2, '#8a7a5a');
	rect(context, 90, 70, 2, 68, '#8a7a5a');
	rect(context, 228, 70, 2, 68, '#8a7a5a');
	rect(context, 0, 0, width, 2, '#5a4030');
	rect(context, 0, height - 2, width, 2, '#5a4030');
}
