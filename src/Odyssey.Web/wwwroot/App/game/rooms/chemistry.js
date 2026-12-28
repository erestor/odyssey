import { blend, ellipse, fade, polygon, rect, track } from '../../engine/paint.js';
import { paintOn, paintShaded, smallLettering } from '../view.js';
import { classroom, frontWall } from './classroom.js';

const flames = [['LI', '#e83850', '#ff98a0'], ['CU', '#38c060', '#a8f8b0'], ['NA', '#f0c830', '#fff8a8'], ['K', '#a858d8', '#e0b8ff']],
	//the groups of the periodic table: how far down the column starts
	columns = [0, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1, 1, 1, 0],
	groups = ['#e07060', '#e8a850', '#78a8d0', '#88c078', '#c898d0'];

//the lessons go on over and over while Marinel is in the room
const flameTests = [
		['jarosova', 'chemistry.flameTestsEveryElementBurns'], //Flame tests! Every element burns in its own colour.
		['jarosova', 'chemistry.lithiumCarmineRed'], //Lithium: carmine red.
		['jarosova', 'chemistry.copperGreen'], //Copper: green.
		['jarosova', 'chemistry.tableSaltSodiumYellow'], //Table salt, sodium: yellow.
		['jarosova', 'chemistry.potassiumViolet'], //Potassium: violet.
		['jarosova', 'chemistry.writeThatDownItWill'] //Write that down. It will be in the test. And in life.
	],
	//the order of the battery in the lab
	dryCell = [
		['jarosova', 'chemistry.dryCellMonsieurLeclanche1866'], //The dry cell! Monsieur Leclanché, 1866.
		['jarosova', 'chemistry.firstCupOfZincMinus'], //First a cup of zinc: the minus pole. Clean it with a drop of sulphuric acid.
		['jarosova', 'chemistry.fillItWithPaste'], //Fill it with a paste of ammonium chloride.
		['jarosova', 'chemistry.standCarbonRodInMiddle'], //Stand a carbon rod in the middle: the plus pole. Pack manganese dioxide round it.
		['jarosova', 'chemistry.wirePolesLastAnyOther'] //Wire the poles last. Any other order, and you get a green cloud and a detention.
	];

//chemistry: Professor Jarošová teaches flame tests, the hint for the fire in Brazil, and in Act 2 the dry cell, the hint for the battery
export default classroom({
	name: 'chemistry.chemistry',
	entry: 'chemistry',
	chatter: g => [g.flag('act2') ? dryCell : flameTests],
	onEnter: g => {
		if (g.flag('act2'))
			g.setFlag('heardCell');
	},
	blackboard: g => g.flag('act2') ?
		'chemistry.drawingOfBatteryZincCup' : //A drawing of a battery: a zinc cup, minus. Paste. A carbon rod in the middle, plus, in black powder. "Leclanché, 1866."
		'chemistry.flameColoursLithiumCarmineRed', //Flame colours: lithium carmine red, copper green, sodium yellow, potassium violet.
	students: 'chemistry.studentsPretendingToTakeNotes', //Students, pretending to take notes. One is drawing flames in the margin.
	paint: paintLaboratory,
	chalk: paintChalk,
	desk: paintDesk,
	bench: paintBench
});

//Marinel comes to the teacher during the lesson
export async function sendAway(g) {
	await g.say('jarosova', ['chemistry.youngManLessonIsInProgress', 'chemistry.doorIsBehindYou']); //Young man! A lesson is in progress, and nobody disturbs my class. | The door is behind you.
	await g.walk(160, 194);
	await g.goTo('schoolCorridor', 'chemistry');
}

//the periodic table between the windows, the fume hood and the cupboard with the chemicals
function paintLaboratory(context) {
	//the hood and the cupboard stand out from the wall against the light, so they throw their shadow on the floor towards the camera
	polygon(context, [145, 100, 199, 100, 213, 108, 157, 108], fade('#1a1c16', 0.3));
	rect(context, 47, 25, 60, 42, '#4e3420');
	rect(context, 47, 25, 60, 1, '#a07850');
	blend(context, 48, 27, 58, 38, ['#ece2cc', '#dcd0b6'], 8);
	for (const [column, start] of columns.entries()) {
		for (let row = start; row < 7; row++)
			rect(context, 50 + column * 3, 30 + row * 4, 2, 3, groups[column < 2 ? column : column < 12 ? 2 : column < 17 ? 3 : 4]);
	}

	for (let column = 0; column < 14; column++) {
		rect(context, 59 + column * 3, 59, 2, 2, '#e8c8a0');
		rect(context, 59 + column * 3, 62, 2, 2, '#e8c8a0');
	}

	//the hood with its pipe and the glass pulled half down
	rect(context, 153, 20, 6, 20, '#7c807c');
	rect(context, 153, 20, 2, 20, '#c8c8bc');
	paintShaded(context, [145, 38, 169, 38, 169, 100, 145, 100], ['#d0ccbc', '#b0ac9c', '#8c897c'], 8, true);
	rect(context, 145, 38, 24, 5, '#8a887c');
	rect(context, 145, 38, 24, 1, '#ece4cc');
	rect(context, 147, 45, 20, 32, '#26302e');
	blend(context, 147, 45, 20, 15, ['#8cacaa', '#5c7a78'], 6);
	polygon(context, [147, 45, 157, 45, 147, 57], fade('#e0ecdc', 0.4));
	rect(context, 147, 59, 20, 2, '#d0ccbc');
	rect(context, 150, 70, 4, 7, '#5ca064');
	rect(context, 157, 72, 6, 5, '#a0b8b4');
	rect(context, 145, 77, 24, 2, '#7c7a6e');
	rect(context, 147, 81, 9, 17, '#a8a598');
	rect(context, 158, 81, 9, 17, '#9a978a');
	rect(context, 145, 38, 1, 62, '#f4e8cc');

	//the cupboard: bottles behind glass, and what is locked away below
	paintShaded(context, [171, 34, 199, 34, 199, 100, 171, 100], ['#86583a', '#664226', '#4a2e1a'], 8, true);
	rect(context, 171, 34, 28, 2, '#c08a54');
	rect(context, 171, 34, 1, 66, '#c08a54');
	for (const x of [173, 186]) {
		rect(context, x, 38, 11, 35, '#30403c');
		rect(context, x, 76, 11, 21, '#5c3820');
		rect(context, x, 76, 1, 21, '#8a5c34');
	}

	const colors = ['#b87030', '#58a0c8', '#c8c8c0', '#58a060', '#c85050', '#d8b848'];
	for (let shelf = 0; shelf < 3; shelf++) {
		for (const [index, x] of [174, 178, 181, 187, 190, 194].entries()) {
			const tall = 5 + (index * 3 + shelf * 2) % 4,
				y = 48 + shelf * 12;

			rect(context, x, y - tall, 2, tall, colors[(index + shelf * 2) % 6]);
			rect(context, x, y - tall - 1, 2, 1, '#e8e8e0');
		}

		rect(context, 173, 48 + shelf * 12, 11, 1, '#a07040');
		rect(context, 186, 48 + shelf * 12, 11, 1, '#a07040');
	}

	//the windows in the glass of the cupboard
	for (const x of [173, 186])
		polygon(context, [x, 44, x + 4, 38, x + 7, 38, x, 49], fade('#e8f0e0', 0.25));

	rect(context, 187, 80, 9, 10, '#f0c830');
	rect(context, 189, 82, 5, 4, '#202020');
	rect(context, 190, 86, 3, 2, '#202020');
	rect(context, 190, 83, 1, 1, '#f0c830');
	rect(context, 192, 83, 1, 1, '#f0c830');
}

//the four flames with their elements, or the dry cell in Act 2
function paintChalk(context, time, g) {
	const at = (along, up) => frontWall(along, up).map(Math.round),
		chalk = '#e0e8e0';

	if (g.flag('act2')) {
		for (const [from, to, low, high] of [[0.3, 0.32, 0.43, 0.7], [0.58, 0.6, 0.43, 0.7], [0.3, 0.6, 0.42, 0.435]])
			paintOn(context, frontWall, from, to, low, high, chalk);
		paintOn(context, frontWall, 0.33, 0.57, 0.45, 0.66, '#8c948c', '#24483a', 0.5);
		paintOn(context, frontWall, 0.39, 0.51, 0.47, 0.67, '#303030', '#707870', 0.3);
		paintOn(context, frontWall, 0.43, 0.47, 0.46, 0.75, '#f0f0e8');
		const [plusX, plusY] = at(0.53, 0.74),
			[minusX, minusY] = at(0.66, 0.5);

		rect(context, plusX - 2, plusY, 5, 1, '#f09090');
		rect(context, plusX, plusY - 2, 1, 5, '#f09090');
		rect(context, minusX, minusY, 5, 1, '#90b8f0');
		track(context, [at(0.61, 0.5), at(0.65, 0.5)], chalk, 1);
		return;
	}

	for (const [index, [name, color, light]] of flames.entries()) {
		const along = 0.2 + index * 0.155,
			[x, y] = at(along + 0.01, 0.46);

		polygon(context, [...at(along - 0.035, 0.56), ...at(along - 0.02, 0.62), ...at(along + 0.01, 0.74), ...at(along + 0.04, 0.62),
			...at(along + 0.05, 0.56), ...at(along + 0.01, 0.5)], color);
		polygon(context, [...at(along - 0.012, 0.56), ...at(along + 0.01, 0.65), ...at(along + 0.03, 0.56), ...at(along + 0.01, 0.52)], light);
		smallLettering(context, name, x - name.length * 2, y - 2, chalk);
	}
}

//a flask over a burner on every desk, flames in the margin of one notebook, and something that should not smoke
function paintDesk(context, x, y, index, time) {
	const liquid = ['#58a8d8', '#78c860', '#e0a840', '#c868a8'][index % 4],
		bubble = Math.floor(time / 170 + index * 3) % 4;

	rect(context, x + 30, y - 19, 1, 3, '#606868');
	rect(context, x + 36, y - 19, 1, 3, '#606868');
	rect(context, x + 33, y - 18, 1, 2, '#f08030');
	rect(context, x + 33, y - 19, 1, 1, '#78b0ff');
	polygon(context, [x + 32, y - 29, x + 35, y - 29, x + 35, y - 25, x + 38, y - 20, x + 29, y - 20, x + 32, y - 25], '#d8e8e8');
	polygon(context, [x + 32, y - 24, x + 35, y - 24, x + 37, y - 20, x + 30, y - 20], liquid);
	rect(context, x + 31, y - 30, 5, 1, '#f4ffff');
	if (index % 2 === 0)
		rect(context, x + 32 + bubble % 2 * 2, y - 21 - bubble, 1, 1, '#ffffff');

	if (index === 7) {
		rect(context, x + 22, y - 18, 2, 1, '#e83838');
		rect(context, x + 21, y - 17, 2, 2, '#f09030');
	}

	if (index === 5) {
		for (let puff = 0; puff < 6; puff++) {
			const age = (time / 3600 + puff / 6) % 1;
			ellipse(context, Math.round(x + 33 + Math.sin(time / 700 + puff) * 2 + age * 5), Math.round(y - 31 - age * 34), 2 + Math.round(age * 4),
				2 + Math.round(age * 3), fade('#687068', (1 - age) * 0.59));
		}
	}
}

//the sink, the burner whose flame changes with the element, the test tubes and the bottle of acid
function paintBench(context, time, g) {
	polygon(context, [205, 109, 219, 109, 220, 115, 204, 115], '#8c9490');
	polygon(context, [206, 110, 218, 110, 219, 114, 205, 114], '#505c5c');
	track(context, [[212, 108], [212, 102], [217, 102], [217, 105]], '#d0d8d8', 1);

	//in Act 2 nobody needs the colours any more
	const [, color, light] = g.flag('act2') ? ['', '#4878d8', '#b8d8ff'] : flames[Math.floor(time / 2600) % 4],
		flicker = Math.round(Math.sin(time / 70) + Math.sin(time / 43));

	rect(context, 215, 127, 8, 2, '#383c40');
	rect(context, 218, 119, 2, 8, '#a8a090');
	polygon(context, [216, 118, 217, 112, 219, 105 + flicker, 221, 112, 222, 118, 219, 120], color);
	polygon(context, [218, 118, 219, 111 + flicker, 221, 118], light);
	ellipse(context, 219, 113, 10, 11, color + '28');

	rect(context, 202, 131, 15, 2, '#a87440');
	rect(context, 202, 125, 15, 1, '#a87440');
	for (const [index, [, tube]] of flames.entries()) {
		rect(context, 203 + index * 4, 121, 2, 10, '#dcecec');
		rect(context, 203 + index * 4, 126, 2, 5, tube);
	}

	rect(context, 222, 130, 5, 8, '#7c4418');
	rect(context, 223, 127, 3, 3, '#7c4418');
	rect(context, 223, 126, 3, 1, '#202020');
	rect(context, 222, 133, 5, 3, '#f8f8f0');
	rect(context, 224, 134, 1, 1, '#c83030');
}
