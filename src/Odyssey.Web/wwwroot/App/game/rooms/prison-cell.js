import { ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintOn, plane, smallLettering } from '../view.js';

//a New York prison cell: bread with a file baked in, and bars that lead to the guard room
//the cell is seen from high over its cut away corner, so the floor with the bread and the rat's run along the wall show;
//the bars are its right side, and behind them the corridor runs to the guard room
const long = plane(0, 159, 176, 196, 126, 134),
	bars = plane(196, 126, 134, 320, 167, 176),
	end = plane(196, 126, 134, 239, 119, 128),
	far = plane(239, 119, 128, 320, 146, 152),
	wall = flatWall(long, 156, [0.5, 0.8]);

export default {
	name: 'Prison cell',
	music: 'tension',
	background: paintBackground,
	walkArea: [72, 153, 152, 139, 152, 147, 200, 139, 292, 164, 124, 196, 64, 176],
	scaling: { top: 131, topScale: 0.75, bottom: 199, bottomScale: 1.1 },
	entries: {
		arrest: { x: 200, y: 176, dir: 'W' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'arrest')
			return;

		await g.cutscene(async () => {
			g.sound('cellDoor');
			await g.narrate('The door slams. The key turns. The steps fade towards the guard room.');
			await g.narrate('A guard slides a loaf of bread through the bars. "Dinner."');
			await g.say('Bread. In New York. They could have made it a bagel, at least.');
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'bread',
			name: 'Bread',
			x: 219,
			y: 157,
			width: 14,
			height: 6,
			baseline: 140,
			visible: g => !g.flag('brokeBread'),
			draw: context => {
				ellipse(context, 226, 160, 7, 3, '#c89050');
				rect(context, 221, 158, 10, 1, '#e0b070');
				for (let x = 222; x < 231; x += 3)
					rect(context, x, 159, 1, 2, '#a87030');

			},
			walkTo: { x: 206, y: 162, dir: 'E' },
			look: g => g.say('Prison bread. Heavier than bread should be.'),
			interact: breakBread
		},
		{
			id: 'bars',
			name: 'Bars',
			polygon: [196, 0, 320, 0, 320, 167, 196, 126],
			walkTo: { x: 262, y: 163, dir: 'E' },
			look: g => g.say('Bars. Behind them, the guard room. From the guard room, snoring.'),
			interact: g => g.say('Solid New York steel. Bare hands won\'t do it.'),
			useItem: {
				file: fileBars
			}
		},
		{
			id: 'window',
			name: 'Window',
			...wall.area(100, 40, 30, 24),
			look: g => g.say('A window, barred and too high. Somewhere out there is Kennedy. And a taxi, I hope.'),
			interact: g => g.say('Too high. And barred. And in New York.')
		},
		{
			id: 'bunk',
			name: 'Bunk',
			...wall.forward(14).area(16, 126, 90, 30),
			look: g => g.say('A bunk. I\'m not staying long enough to need it.')
		},
		{
			id: 'rat',
			name: 'Rat',
			...wall.area(110, 148, 70, 8),
			baseline: 100,
			draw: paintRat,
			look: g => g.say('A New York rat. Bigger than the Prague ones, and it knows it.'),
			interact: g => g.say('It looks at me like I\'m the new one here. I am.')
		}
	]
};

async function breakBread(g) {
	g.sound('breakBread');
	g.setFlag('brokeBread');
	g.give('file');
	await g.narrate('Marinel breaks the bread. Something clinks inside.');
	await g.say('A file! Somebody in this prison has seen the old films too.');
}

async function fileBars(g) {
	await g.cutscene(async () => {
		g.take('file');
		g.sound('filing');
		await g.narrate('Marinel files through the bars. It takes most of the night. From the guard room, nothing but snoring.');
	});
	await g.goTo('guardRoom', 'cell');
}

//the rat runs along the wall between its hole and the bunk, and stops to sniff at the crumbs
function paintRat(context, time) {
	const step = Math.floor(time / 40) % 160,
		x = 112 + (step < 50 ? step : step < 80 ? 50 : step < 130 ? 130 - step : 0),
		right = step < 80,
		sniff = step % 80 >= 50 && Math.floor(time / 160) % 2 ? 1 : 0;

	wall.paint(context, x, 151, 12, 5, '#4a4a4a');
	wall.paint(context, x + 2, 150, 8, 1, '#5a5a5a');
	wall.paint(context, x + (right ? 11 : -3), 151 - sniff, 4, 3, '#5a5a5a');
	wall.paint(context, x + (right ? 15 : -4), 152 - sniff, 1, 1, '#d89090');
	wall.paint(context, x + (right ? 10 : 0), 149 - sniff, 2, 2, '#8a6a6a');
	wall.paint(context, x + (right ? 13 : -2), 151 - sniff, 1, 1, '#101010');
	wall.paint(context, x + (right ? -5 : 12), 154, 5, 1, '#b08080');
	wall.paint(context, x + (right ? -9 : 17), 153, 4, 1, '#b08080');
	wall.paint(context, x + (right ? -11 : 21), 152, 2, 1, '#b08080');
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, bars, { ceiling: '#3a3a40', wall: '#6a6a70', wallDither: '#5a5a60', side: '#5a5a60', sideDither: '#4a4a50', floor: '#4a4a4e', floorDither: '#3a3a3e' });
	paintWalls(context);
	paintWindow(context);
	paintScratches(context);
	paintFloor(context);
	paintBunk(context);
	paintFittings(context);
	paintCorridor(context);
	paintBars(context);
	paintCut(context);
	finish(context, width, height, { light: '#f8e0b0', shade: '#14141c', tone: 0.2, vignette: 0.5, colors: 192 });
}

//painted brick, green below and cream above, peeling and damp, with a pipe through the cell
function paintWalls(context) {
	wall.paint(context, 0, 0, 320, 92, '#8c8878', '#807c6c', 0.3);
	wall.paint(context, 0, 92, 320, 64, '#4e5e52', '#44544a', 0.3);
	wall.paint(context, 0, 92, 320, 2, '#3a4a40');
	for (let row = 0; row < 20; row++) {
		wall.paint(context, 0, row * 8, 320, 1, fade('#2a2a2a', 0.22));
		for (let x = row % 2 * 10; x < 320; x += 20)
			wall.paint(context, x, row * 8, 1, 8, fade('#2a2a2a', 0.16));
	}

	//where the paint has come off, and where the damp comes through
	for (const [x, y, wide, tall] of [[30, 30, 14, 10], [150, 70, 10, 14], [230, 20, 18, 8], [280, 100, 12, 16], [70, 110, 10, 8], [196, 120, 8, 12]]) {
		wall.paint(context, x, y, wide, tall, '#7a6a5c', '#6a5a50', 0.4);
		wall.paint(context, x + 2, y + tall, wide - 5, 2, '#7a6a5c');
		wall.paint(context, x, y, wide, 1, fade('#d8d0c0', 0.4));
	}

	for (const [x, tall] of [[200, 70], [204, 40], [60, 34], [296, 50]])
		wall.paint(context, x, 24, 3, tall, fade('#2a3a30', 0.3));

	wall.paint(context, 0, 18, 320, 5, '#5a4a3a');
	wall.paint(context, 0, 18, 320, 1, '#7a6a5a');
	for (let x = 40; x < 320; x += 80)
		wall.paint(context, x, 16, 5, 9, '#3a3a3a');
}

//the window, barred and too high, with a fire escape and the last of the daylight behind it
function paintWindow(context) {
	wall.paint(context, 96, 36, 38, 32, '#3a3a40');
	wall.paint(context, 100, 40, 30, 24, '#5a78a8');
	wall.paint(context, 100, 52, 30, 12, '#7a8cb0');
	wall.paint(context, 100, 40, 12, 24, '#3a3040');
	for (let y = 44; y < 64; y += 7)
		wall.paint(context, 108, y, 22, 1, '#1a1a20');

	track(context, [wall.at(112, 64), wall.at(126, 44)], '#1a1a20', 1);
	wall.paint(context, 128, 40, 1, 24, '#1a1a20');
	for (let x = 104; x < 130; x += 6) {
		wall.paint(context, x, 40, 2, 24, '#2a2a2a');
		wall.paint(context, x, 40, 1, 24, '#4a4a4a');
	}

	wall.paint(context, 96, 68, 38, 2, '#9c9888');
}

//what the guests before him left on the wall
function paintScratches(context) {
	const scratch = fade('#d8d4c4', 0.6);
	for (let mark = 0; mark < 23; mark++) {
		const x = 140 + mark * 3 + Math.floor(mark / 5) * 4;
		if (mark % 5 === 4)
			track(context, [wall.at(x - 14, 112), wall.at(x - 1, 102)], scratch, 1);
		else
			wall.paint(context, x, 102, 1, 10, scratch);
	}

	for (const [index, letter] of [...'KILROY WAS HERE'].entries())
		smallLettering(context, letter, ...wall.at(146 + index * 6.6, 76).map(Math.round), fade('#2a2a2a', 0.7));

	for (let day = 0; day < 20; day++) {
		const x = 38 + day % 5 * 6,
			y = 100 + Math.floor(day / 5) * 6;

		wall.paint(context, x, y, 5, 1, scratch);
		wall.paint(context, x, y, 1, 5, scratch);
		if (day < 13)
			track(context, [wall.at(x + 1, y + 4), wall.at(x + 4, y + 1)], scratch, 1);
	}
}

//cracked concrete with a drain, the tin plate of the bread, and crumbs all the way to the rat's hole
function paintFloor(context) {
	speckle(context, 0, 128, 320, 72, '#5a5a5e', 300, 51);
	speckle(context, 0, 128, 320, 72, '#343438', 300, 52);
	track(context, [[70, 176], [92, 168], [110, 172], [130, 160], [134, 148]], '#2c2c30', 1);
	track(context, [[150, 190], [164, 176], [186, 172], [196, 156], [224, 148]], '#2c2c30', 1);
	track(context, [[164, 176], [146, 168]], '#2c2c30', 1);
	ellipse(context, 150, 164, 7, 3, '#2c2c30');
	ellipse(context, 150, 164, 5, 2, '#141418');
	for (let x = 146; x < 155; x += 2)
		rect(context, x, 163, 1, 3, '#4a4a50');

	ellipse(context, 226, 162, 11, 3, '#70747c');
	ellipse(context, 226, 161, 10, 3, '#a8acb4');
	ellipse(context, 226, 161, 8, 2, '#8a8e96');
	for (let crumb = 0; crumb < 12; crumb++)
		rect(context, Math.round(214 - crumb * 8.6), Math.round(158 - crumb * 1.2 + crumb % 3), 1, 1, '#c89050');

	//the hole the rat has gnawed
	wall.paint(context, 170, 147, 12, 9, '#101010');
	wall.paint(context, 172, 145, 7, 2, '#101010');
	wall.paint(context, 169, 150, 1, 4, '#2a2a2a');
	wall.paint(context, 182, 149, 1, 3, '#2a2a2a');
	wall.paint(context, 174, 144, 2, 1, '#7a6a5c');
}

//an iron bunk on chains, with a thin striped mattress, a grey blanket and a flat pillow
function paintBunk(context) {
	const edge = wall.forward(14);
	wall.table(context, 16, 138, 90, 14, '#b0a890', '#2a2a2e');
	for (const depth of [3, 7, 11])
		track(context, [wall.forward(depth).at(18, 138), wall.forward(depth).at(104, 138)], '#6a7a9a', 1);

	polygon(context, [...wall.at(58, 138), ...wall.at(106, 138), ...edge.at(106, 138), ...edge.at(58, 138)], '#6a6a6e', '#5a5a5e', 0.4);
	polygon(context, [...edge.at(58, 138), ...edge.at(106, 138), ...edge.at(106, 146), ...edge.at(58, 146)], '#5a5a5e');
	wall.forward(4).paint(context, 18, 135, 24, 4, '#d8d0c0');
	wall.forward(4).paint(context, 18, 138, 24, 1, '#a8a090');
	track(context, [wall.at(18, 104), edge.at(18, 138)], '#2a2a2e', 1);
	track(context, [wall.at(104, 104), edge.at(104, 138)], '#2a2a2e', 1);
	wall.paint(context, 17, 102, 3, 3, '#4a4a50');
	wall.paint(context, 103, 102, 3, 3, '#4a4a50');
}

//a steel toilet and a basin with a tin cup in the corner by the bars, and the bulb on its cord
function paintFittings(context) {
	wall.box(context, 262, 138, 22, 18, 12, '#8a8e96', '#b0b4bc', '#5a5e66');
	wall.forward(6).paint(context, 266, 135, 14, 3, '#2a2a2e');
	wall.paint(context, 264, 118, 18, 20, '#8a8e96');
	wall.paint(context, 264, 118, 18, 1, '#b0b4bc');
	wall.paint(context, 270, 124, 4, 2, '#5a5e66');
	wall.box(context, 292, 106, 20, 6, 8, '#8a8e96', '#b0b4bc', '#5a5e66');
	wall.paint(context, 300, 98, 2, 8, '#5a5e66');
	wall.paint(context, 300, 98, 6, 2, '#5a5e66');
	wall.paint(context, 301, 112, 2, 44, '#5a5e66');
	wall.forward(4).paint(context, 294, 101, 4, 5, '#b0b4bc');
	wall.forward(4).paint(context, 298, 102, 2, 2, '#b0b4bc');
	rect(context, 124, 0, 1, 20, '#1a1a1a');
	rect(context, 122, 20, 5, 3, '#3a3a40');
}

//the corridor behind the bars: the same two paints in shadow, a caged lamp, and the lit doorway of the guard room
function paintCorridor(context) {
	polygon(context, [...bars(0, 0), ...bars(1, 0), ...far(1, 0), ...far(0, 0)], '#3c3c40', '#34343a', 0.3);
	for (const side of [end, far]) {
		paintOn(context, side, 0, 1, 0, 1, '#5e5a4e', '#545046', 0.3);
		paintOn(context, side, 0, 1, 0, 0.42, '#36443c', '#2e3c34', 0.3);
		paintOn(context, side, 0, 1, 0.42, 0.44, '#26342c');
	}

	paintOn(context, far, 0.46, 0.9, 0, 0.6, '#2a2a2e');
	paintOn(context, far, 0.5, 0.86, 0, 0.57, '#c89c50', '#b08840', 0.3);
	paintOn(context, far, 0.5, 0.86, 0, 0.2, '#8a6a34');
	paintOn(context, far, 0.56, 0.8, 0.62, 0.69, '#3a6a3a');
	polygon(context, [...far(0.5, 0), ...far(0.86, 0), ...bars(0.9, 0), ...bars(0.5, 0)], fade('#f8d890', 0.22));
	glow(context, ...far(0.68, 0.3), 34, 30, '#f8d890', 0.45);
	paintOn(context, far, 0.14, 0.22, 0.66, 0.74, '#2a2a2e');
	paintOn(context, far, 0.16, 0.2, 0.67, 0.73, '#f8e8a0');
	glow(context, ...far(0.18, 0.66), 22, 26, '#f8e8a0', 0.35);
	paintOn(context, end, 0.3, 0.7, 0.5, 0.62, '#b8b0a0');
	for (const up of [0.53, 0.56, 0.59])
		paintOn(context, end, 0.36, 0.64, up, up + 0.01, '#3a3a3a');
}

//the bars are the cell's right side: round steel with rails, a door with its lock, and a slot for the food
function paintBars(context) {
	for (let x = 196; x < 320; x += 7) {
		const foot = Math.round(bars((x - 196) / 124, 0)[1]),
			post = x === 196 || x === 245 || x === 280 ? 3 : 2;

		rect(context, x, 0, post, foot, '#2a2a2e');
		rect(context, x, 0, 1, foot, '#5a5a60');
	}

	for (const up of [0.02, 0.5, 0.9]) {
		track(context, [bars(0, up), bars(1, up)], '#2a2a2e', 3);
		track(context, [bars(0, up + 0.01), bars(1, up + 0.01)], '#5a5a60', 1);
	}

	paintOn(context, bars, 0.6, 0.68, 0.3, 0.44, '#3a3a40');
	paintOn(context, bars, 0.6, 0.68, 0.43, 0.44, '#6a6a70');
	rect(context, ...bars(0.64, 0.38).map(Math.round), 2, 3, '#101010');
	rect(context, ...bars(0.64, 0.355).map(Math.round), 1, 3, '#101010');
	paintOn(context, bars, 0.42, 0.58, 0.08, 0.17, '#2a2a2e');
	paintOn(context, bars, 0.44, 0.56, 0.1, 0.15, '#3c3c40');
	paintOn(context, bars, 0.42, 0.58, 0.165, 0.17, '#5a5a60');
}

//where the two near walls are cut away to let us in
function paintCut(context) {
	const corner = [120, 199];
	polygon(context, [...long(0, 0), ...corner, 0, 200], '#0c0c10');
	polygon(context, [...corner, ...bars(1, 0), 320, 200, 120, 200], '#0c0c10');
	track(context, [long(0, 0), corner, bars(1, 0)], '#3a3a40', 5);
	track(context, [long(0, 0), corner, bars(1, 0)], '#7a7a80', 1);
}

//the bulb flickers, the light of the window lies on the floor and creeps, the pipe drips, and a snore drifts down the corridor
function paintLife(context, time) {
	const lit = time % 5300 < 120 || time % 7100 < 60 ? 0.2 : 0.55,
		creep = Math.round(Math.sin(time / 9000) * 3),
		drop = time % 3200,
		[x, top] = wall.at(202, 24),
		floor = wall.forward(4).at(202, 156)[1],
		snore = time % 4200;

	rect(context, 122, 23, 5, 6, lit > 0.3 ? '#f8e8a0' : '#8a7a50');
	rect(context, 121, 23, 1, 7, '#2a2a2e');
	rect(context, 127, 23, 1, 7, '#2a2a2e');
	rect(context, 121, 29, 7, 1, '#2a2a2e');
	glow(context, 124, 28, 60, 44, '#f8e8a0', lit);

	//the window on the floor, with its bars
	for (let bar = 0; bar < 5; bar++) {
		const x = 92 + creep + bar * 8;
		polygon(context, [x, 152 - bar, x + 5, 151 - bar, x + 12 + bar, 170 - bar, x + 6 + bar, 171 - bar], fade('#a8c0e8', 0.16));
	}

	if (drop < 900)
		rect(context, x, Math.round(top + 4 + (floor - top - 4) * (drop / 900) ** 2), 1, 2, '#a8c0d8');
	else if (drop < 1200)
		rect(context, x - 2, floor, 5, 1, fade('#a8c0d8', 0.7));

	ellipse(context, x, floor + 1, 4, 1, fade('#1a1a20', 0.5));
	smallLettering(context, 'Z', 300 + Math.round(snore / 300), 96 - Math.round(snore / 140), fade('#f0f0e8', Math.max(0, 0.8 - snore / 5000)));
	if (snore > 1400)
		smallLettering(context, 'Z', 296 + Math.round((snore - 1400) / 300), 100 - Math.round((snore - 1400) / 140), fade('#f0f0e8', 0.6));
}
