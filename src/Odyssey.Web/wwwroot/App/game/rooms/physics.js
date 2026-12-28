import { ellipse, fade, polygon, rect, track } from '../../engine/paint.js';
import { lettering, paintShaded } from '../view.js';
import { classroom } from './classroom.js';

//the model of the planets over the cupboard: how far each is from the sun, its size, its colour and its year in milliseconds
const planets = [
	[7, 1, '#b8a088', 5000],
	[11, 1, '#e8c070', 8000],
	[16, 2, '#5890d0', 13000],
	[20, 1, '#d05838', 21000],
	[26, 3, '#d8a878', 34000]
];

//what goes on in the room over and over: the uproar, and the lesson once the class is calm
const uproar = [
		['houskova', 'physics.quietPleaseQuiet'], //Quiet, please! Quiet!
		[null, 'physics.studentNovakGiveMeBack'], //A student: "Novák, give me back my shoe!"
		['houskova', 'physics.todayWeWillPlease'], //Today we will... please put that chair down.
		[null, 'physics.anotherItFliesIToldYou'], //Another: "It flies! I told you it would fly!"
		['houskova', 'physics.doesAnybodyWantToHear'] //Does anybody want to hear about physics? Anybody?
	],
	pendulum = [
		['houskova', 'physics.pendulumSwingsSameTime'], //A pendulum swings the same time, however far it swings. Galileo saw it in a cathedral.
		['houskova', 'physics.galileoNovakNotYourNeighbours'] //Galileo, Novák! Not your neighbour's homework!
	],
	//she holds up a pencil and a picture of a diamond: the hint for the kiln
	carbon = [
		['houskova', 'physics.thisPencilAndThisDiamond'], //This pencil and this diamond: the same element. Carbon.
		['houskova', 'physics.differenceIsBadDay'], //The difference is a bad day in a very hot place.
		[null, 'physics.studentAndEnormousPressureProfessor'], //A student: "And enormous pressure, Professor."
		['houskova', 'physics.inThisSchoolTheresPlenty'] //In this school there's plenty of that.
	];

//physics: Professor Houšková. Her hint for Uvula's diamond comes in Act 2; until then she lectures about something else.
export default classroom({
	name: 'physics.physics',
	entry: 'physics',
	blackboard: 'physics.fMaUnderneathSomebodyHas', //F = ma. Underneath, somebody has drawn a pendulum. Or a very sad apple.
	students: g => isCalm(g) ?
		'physics.studentsSittingStraightAsRulers' : //Students, sitting straight as rulers. They are watching me, not the blackboard.
		'physics.studentsChatteringNobodyIsListening', //Students, chattering. Nobody is listening to Newton.
	paint: paintCabinet,
	chalk: paintChalk,
	desk: paintDesk,
	bench: paintBench,
	noisy: g => !isCalm(g),
	chatter: g => [!isCalm(g) ? uproar : g.flag('act2') ? carbon : pendulum],
	pupils: [
		{ coat: '#c85038', pants: '#3c4c70', hair: '#c8a048' },
		{ coat: '#3c8058', pants: '#505058', hair: '#3a2010', stripe: '#f0e8d0' },
		{ coat: '#7c5c9c', pants: '#3c4c70', hair: '#a04820', cut: 'long', build: 'woman' },
		{ coat: '#d8c050', pants: '#604830', hair: '#202020' },
		{ coat: '#5878a8', pants: '#3c4c70', hair: '#6a4a2a', copies: true },
		{ coat: '#e0d8c8', pants: '#505058', hair: '#4a2c18', cut: 'long', build: 'woman' },
		{ coat: '#48605c', pants: '#604830', hair: '#8a4a20', stripe: '#d88838' },
		{ coat: '#b85878', pants: '#3c4c70', hair: '#d8b868', cut: 'long', build: 'woman' },
		{ coat: '#38405c', pants: '#505058', hair: '#202020', stripe: '#a8b8d0' }
	]
});

//the class calms down once for each act, by taking Marinel for the school inspector
function isCalm(g) {
	return g.flag('physicsCalm') === act(g);
}

function act(g) {
	return g.flag('act2') ? 2 : 1;
}

export function lookAtHouskova(g) {
	return g.say(isCalm(g) ?
		'houskova.professorHouskovaSheIsEnjoying' : //Professor Houšková. She is enjoying the silence.
		'houskova.professorHouskovaSheIsLosing'); //Professor Houšková. She is losing the battle against the chatter.
}

//nobody can hear the teacher before Marinel talks to her, then the lesson starts by itself
export async function talkToHouskova(g) {
	if (isCalm(g)) {
		await g.say('houskova', 'physics.notNowInspectorTheyHave'); //Not now, Inspector! They have been quiet for two whole minutes. It's a school record.
		return;
	}

	if (g.flag('physicsCalm')) {
		await g.say('houskova', 'physics.inspectorYouAreBackCould'); //Inspector! You are back! Could you please look at them again?
		await g.narrate('physics.studentPsstHeIsHere'); //A student: "Psst! He is here again!"
		g.setFlag('physicsCalm', act(g));
		await g.wait(1200);
		await g.say('houskova', 'physics.thankYouItWorksEvery'); //Thank you. It works every time.
		return;
	}

	await g.say('physics.excuseMeProfessorIsThis'); //Excuse me, Professor. Is this a bad time?
	await g.say('houskova', 'physics.whatYouMustSpeakUp'); //What? You must speak up!
	await g.say('physics.iSaidMayISit'); //I said, MAY I SIT IN ON YOUR LESSON?
	await g.narrate('physics.studentPsstItsSchoolInspector'); //A student: "Psst! It's the school inspector!"
	g.setFlag('physicsCalm', act(g));
	await g.wait(1500);
	await g.say('houskova', [
		'physics.theyAreQuietTheyHave', //They are quiet. They have never been quiet.
		'physics.stayWhereYouAreInspector' //Stay where you are, Inspector. And whatever you do, don't smile.
	]);
}

//Newton, Galileo and Einstein between the windows, and the cupboard with the apparatus
function paintCabinet(context) {
	//the cabinet stands out from the wall against the light, so it throws its shadow on the floor towards the camera
	polygon(context, [148, 100, 198, 100, 212, 108, 160, 108], fade('#1a1c16', 0.3));
	for (const [index, x] of [49, 69, 89].entries()) {
		rect(context, x - 1, 33, 18, 23, '#00000028');
		rect(context, x - 2, 31, 18, 23, '#4a2e16');
		rect(context, x - 1, 32, 16, 21, '#a07c3c');
		rect(context, x - 2, 31, 18, 1, '#e8c888');
		rect(context, x - 2, 31, 1, 23, '#c8a060');
		rect(context, x, 33, 14, 19, ['#3c3630', '#4a3e32', '#6c7478'][index]);
		polygon(context, [x + 1, 52, x + 3, 47, x + 11, 47, x + 13, 52], ['#703830', '#282420', '#6c6050'][index]);
		ellipse(context, x + 7, 42, 4, 6, '#e0b494');
		rect(context, x + 5, 41, 1, 1, '#202020');
		rect(context, x + 8, 41, 1, 1, '#202020');
	}

	//a wig of long curls, a beard, and hair that nobody has combed
	for (const x of [51, 59])
		rect(context, x, 37, 3, 12, '#c8c0b0');
	rect(context, 52, 35, 9, 3, '#d8d0c0');
	rect(context, 55, 45, 3, 1, '#a86858');
	rect(context, 73, 44, 7, 6, '#988878');
	rect(context, 74, 35, 5, 2, '#786858');
	rect(context, 74, 44, 5, 1, '#b8a898');
	for (const [x, y, wide, tall] of [[91, 36, 3, 6], [99, 36, 3, 6], [92, 34, 9, 3], [90, 38, 2, 2], [102, 37, 1, 3], [95, 33, 3, 1]])
		rect(context, x, y, wide, tall, '#f0f0ec');
	rect(context, 94, 44, 5, 2, '#d0ccc4');

	paintShaded(context, [148, 46, 198, 46, 198, 100, 148, 100], ['#86583a', '#664226', '#4a2e1a'], 10, true);
	rect(context, 148, 46, 50, 2, '#c08a54');
	rect(context, 148, 46, 1, 54, '#c08a54');
	for (const x of [150, 174]) {
		rect(context, x, 50, 22, 30, '#30403c');
		rect(context, x, 65, 22, 1, '#a07040');
		rect(context, x, 83, 22, 14, '#5c3820');
		rect(context, x + 2, 85, 18, 10, '#6c4428');
		rect(context, x + 2, 85, 18, 1, '#94643a');
	}

	rect(context, 170, 88, 1, 3, '#e8c860');
	rect(context, 175, 88, 1, 3, '#e8c860');

	//the generator and a coil above, weights and a globe below, then a prism with its rainbow and a lens
	rect(context, 154, 57, 3, 8, '#c88838');
	ellipse(context, 155, 55, 4, 4, '#b8c0c4');
	rect(context, 153, 53, 2, 1, '#ffffff');
	rect(context, 162, 58, 8, 6, '#b86830');
	for (let x = 163; x < 170; x += 2)
		rect(context, x, 58, 1, 6, '#e09858');
	for (const [x, size] of [[151, 6], [158, 5], [164, 4], [169, 3]]) {
		rect(context, x, 80 - size, size, size, '#d8b050');
		rect(context, x + Math.floor(size / 2), 79 - size, 1, 1, '#d8b050');
	}

	polygon(context, [176, 65, 181, 56, 186, 65], '#c8e4ec');
	for (const [index, color] of ['#e05050', '#f0c840', '#58b868', '#5878d0'].entries())
		track(context, [[184, 61], [194, 59 + index * 1.6]], color, 1);
	ellipse(context, 181, 73, 5, 5, '#5890c8');
	rect(context, 179, 69, 3, 4, '#78a850');
	rect(context, 183, 73, 2, 3, '#78a850');
	rect(context, 180, 78, 3, 2, '#8c5c34');
	rect(context, 190, 70, 1, 10, '#a0a4a0');
	ellipse(context, 190, 69, 3, 4, '#b8dce8');

	//the windows in the glass of the cabinet
	for (const x of [150, 174])
		polygon(context, [x, 57, x + 6, 50, x + 10, 50, x, 62], fade('#e8f0e0', 0.2));
}

//the law, what somebody has drawn under it, and the planets that hang from the ceiling
function paintChalk(context, time) {
	const chalk = '#e0e8e0';
	lettering(context, 'F = ma', 224, 61, chalk, -0.11, 2);
	track(context, [[246, 53], [272, 50]], chalk, 1);
	track(context, [[258, 52], [263, 63]], chalk, 1);
	ellipse(context, 264, 69, 7, 6, chalk);
	ellipse(context, 264, 69, 6, 5, '#24483a');
	rect(context, 265, 61, 3, 1, chalk);
	rect(context, 261, 67, 1, 1, chalk);
	rect(context, 266, 67, 1, 1, chalk);
	track(context, [[261, 72], [262, 71], [265, 71], [266, 72]], chalk, 1);

	const behind = [], before = [];
	for (const [far, size, color, year] of planets) {
		const angle = time / year * Math.PI * 2 + far,
			planet = [Math.round(172 + Math.cos(angle) * far), Math.round(32 + Math.sin(angle) * far * 0.22), size, color];

		(Math.sin(angle) < 0 ? behind : before).push(planet);
	}

	const paintPlanets = list => {
		for (const [x, y, size, color] of list) {
			track(context, [[172, 24], [x, y]], '#787870', 1);
			ellipse(context, x, y, size, size, color);
			if (size === 1)
				rect(context, x, y - 1, 1, 1, '#ffffff80');
		}
	};

	rect(context, 172, 8, 1, 18, '#58584c');
	paintPlanets(behind);
	ellipse(context, 172, 30, 4, 4, '#f0b830');
	rect(context, 170, 28, 2, 2, '#fff0a0');
	paintPlanets(before);
}

//one thing to play with on every desk: a cradle of steel balls, a magnet, a weight on a spring, or a battery with a bulb
function paintDesk(context, x, y, index, time) {
	const left = x + 27;
	if (index % 4 === 0) {
		const swing = Math.sin(time / 260 + index);
		rect(context, left, y - 28, 13, 1, '#404448');
		rect(context, left, y - 28, 1, 10, '#404448');
		rect(context, left + 12, y - 28, 1, 10, '#404448');
		rect(context, left, y - 18, 13, 1, '#5c3c20');
		for (let ball = 0; ball < 4; ball++) {
			const out = ball === 0 ? Math.min(0, swing) * 4 : ball === 3 ? Math.max(0, swing) * 4 : 0,
				at = Math.round(left + 3 + ball * 2 + out);

			track(context, [[left + 3 + ball * 2, y - 27], [at, y - 22 - Math.abs(out) / 3]], '#a0a4a8', 1);
			rect(context, at, Math.round(y - 22 - Math.abs(out) / 3), 2, 2, '#d8dce0');
		}
	} else if (index % 4 === 1) {
		rect(context, left + 2, y - 23, 8, 2, '#c83030');
		rect(context, left + 2, y - 23, 2, 6, '#c83030');
		rect(context, left + 8, y - 23, 2, 6, '#c83030');
		rect(context, left + 2, y - 18, 2, 1, '#e0e0e0');
		rect(context, left + 8, y - 18, 2, 1, '#e0e0e0');
		for (const [dx, dy] of [[0, -17], [5, -17], [6, -18], [11, -17]])
			rect(context, left + dx, y + dy, 1, 1, '#404040');
	} else if (index % 4 === 2) {
		const down = Math.sin(time / 300) * 2;
		rect(context, left + 1, y - 33, 1, 15, '#505458');
		rect(context, left + 1, y - 33, 8, 1, '#505458');
		rect(context, left - 1, y - 18, 7, 1, '#505458');
		for (let turn = 0; turn < 4; turn++)
			rect(context, left + 6 + turn % 2, Math.round(y - 32 + turn * (1.6 + down * 0.3)), 2, 1, '#b8bcc0');
		rect(context, left + 6, Math.round(y - 25 + down), 4, 4, '#d8b050');
	} else {
		const lit = Math.sin(time / 110 + index) + Math.sin(time / 470) > -0.6;
		rect(context, left, y - 20, 6, 3, '#3868a8');
		rect(context, left + 4, y - 20, 2, 3, '#d8b050');
		track(context, [[left + 6, y - 19], [left + 8, y - 22], [left + 10, y - 19]], '#c83030', 1);
		rect(context, left + 10, y - 20, 2, 3, '#606060');
		if (lit)
			ellipse(context, left + 11, y - 22, 5, 5, '#fff08040');
		ellipse(context, left + 11, y - 22, 2, 2, lit ? '#fff8b0' : '#909888');
	}
}

//the pendulum of Galileo's cathedral, in Act 2 the pencil and the picture of the diamond beside it, and a paper plane on its way
function paintBench(context, time, g) {
	const angle = Math.sin(time / 520) * 0.3,
		x = 217 + Math.sin(angle) * 40,
		y = 82 + Math.cos(angle) * 40;

	rect(context, 203, 130, 22, 3, '#6c4420');
	rect(context, 203, 130, 22, 1, '#94683c');
	rect(context, 205, 80, 2, 50, '#8c9094');
	rect(context, 205, 80, 1, 50, '#c0c4c8');
	rect(context, 203, 80, 17, 2, '#8c9094');
	track(context, [[217, 82], [x, y]], '#484848', 1);
	ellipse(context, Math.round(x), Math.round(y), 4, 4, '#c89030');
	rect(context, Math.round(x) - 2, Math.round(y) - 2, 2, 2, '#fff0a0');

	if (g.flag('act2')) {
		rect(context, 200, 128, 15, 16, '#f8f8f0');
		rect(context, 200, 128, 15, 1, '#b0b0a4');
		rect(context, 214, 128, 1, 16, '#b0b0a4');
		polygon(context, [204, 131, 210, 131, 212, 134, 207, 141, 202, 134], '#58b0e0');
		polygon(context, [205, 132, 208, 132, 207, 139], '#e0f8ff');
		track(context, [[217, 138], [226, 135]], '#e8b830', 2);
		rect(context, 226, 134, 2, 2, '#202020');
	}

	//it comes from the second row and ends on the floor before the bench, where it stays when the class is calm
	const flight = isCalm(g) ? 1 : Math.min(1, time % 7000 / 3600),
		planeX = Math.round(44 + flight * 142),
		planeY = Math.round(112 - Math.sin(flight * Math.PI * 0.9) * 46 + flight * flight * 54),
		tilt = flight < 0.5 ? -2 : flight < 1 ? 2 : 0;

	polygon(context, [planeX - 6, planeY - tilt - 3, planeX + 6, planeY + tilt, planeX - 6, planeY - tilt + 1], '#ffffff');
	polygon(context, [planeX - 6, planeY - tilt + 1, planeX + 6, planeY + tilt, planeX - 4, planeY - tilt + 3], '#b8bcc4');
}
