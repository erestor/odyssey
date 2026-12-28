import { ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { paintPuddles } from '../brno.js';
import { moment } from '../moments.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn, smallLettering } from '../view.js';

//The hall is narrow and seen along its length from beside the dressing table, from a little above a man's head: the door is on the wall
//to the left, the calendar and the umbrella on the wall facing it, and the desk with the computer stands under the window at the far
//end. Both walls, the boards and the runner run away to one point over the desk. A place is given as for camera in view.js, and the
//furniture as boxes: the walls are 90 high, the door 64 and the desk 23, against a man of 54.
const view = camera([176, 52], 66, 200),
	leftX = -70,
	rightX = 46,
	endZ = 210,
	nearZ = 62, //the walls are painted as far as this, behind the edges of the screen
	ceiling = 90,
	dado = 30,
	end = (right, up = 0) => view.spot(right, up, endZ),
	leftWall = (away, up = 0) => view.spot(leftX, up, away),
	rightWall = (away, up = 0) => view.spot(rightX, up, away),
	place = (right, away, up = 0) => view.spot(right, up, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	door = [112, 144, 64], //from where to where along the left wall the door is, and how tall
	poster = [82, 106, 30, 74],
	calendar = [102, 134, 33, 63],
	mirror = [70, 100, 34, 76],
	runner = [-36, 10, 180, 96],
	lamp = { right: -12, away: 128, low: 78, high: 87 },
	desk = { left: -60, right: 12, high: 23, far: endZ, near: 184 },
	tower = { left: -38, right: -4, low: 23, high: 29, far: 207, near: 191 },
	monitor = { left: -35.5, right: -6.5, low: 30, high: 52, far: 207, near: 193 },
	tube = (right, up = 0) => view.spot(right, up, monitor.near),
	tubeGlass = { x: place(-33.5, monitor.near, 49.5)[0], y: place(-33.5, monitor.near, 49.5)[1], width: 26, height: 15 },
	pad = { left: -57, right: -42, far: 204, near: 186 },
	pane = area(end, -33.5, 5.5, 50.5, 77.5),
	chair = { left: 18, right: 33, far: 183, near: 168 },
	stand = { left: 37, right: 45, high: 20, far: 150, near: 142 },
	shelf = { left: 39, right: rightX, low: 30, high: 31.5, far: 138, near: 99 },
	//nearest to the camera: the dressing table under the mirror, and the little table with the telephone under the poster
	table = { left: 24, right: rightX, high: 26, far: 104, near: 56 },
	phoneTable = { left: leftX, right: -57, high: 22, far: 98, near: 70 },
	phone = { left: -68, right: -59, low: 22, high: 26, far: 93, near: 84 },
	handset = { left: -70, right: -57, low: 28, high: 30.5, far: 93, near: 90 },
	shadowPlace = at(24, 142, 'S'),
	reader = at(-1, 135, 'E'), //where Marinel picks up a feather
	lostTime = 2400,
	lost = moment(),
	nearShapes = () => [table, phoneTable, phone, handset].flatMap(faces);

//Shadow's hall: the calendar, the umbrella he forgets, and the computer with the notepad. The pencil rubbing gives the password,
//"format c:" brings Shadow back from the rain, and the last Enter makes him moult feathers with the Pirate's address in every one.
const password = 'PLUMAGE',
	prompt = 'C:\\>',
	confirm = 'Proceed with Format (Y/N)?',
	warning = ['WARNING, ALL DATA ON NON-REMOVABLE DISK', 'DRIVE C: WILL BE LOST!'],
	back = g => g.flag('shadowBack'),
	stage = g => g.flag('format');

export default {
	name: 'rooms.shadowHall',
	music: 'lair',
	background: paintBackground,
	walkArea: floor([-62, 181], [2, 181], [12, 164], [27, 164], [27, 127], [-62, 127]),
	scaling: view.scaling(125, 156),
	entries: {
		door: { ...at(-58, 132, 'E'), sound: 'door' }
	},
	onEnter: g => {
		const shadow = g.actor('shadow');
		if (!back(g))
			return;

		shadow.room = 'shadowHall';
		shadow.x = shadowPlace.x;
		shadow.y = shadowPlace.y;
		shadow.visible = true;
		g.pose(stage(g) === 'done' ? 'plucked' : 'wringing', 'shadow');
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'puddle',
			baseline: 2,
			visible: back,
			draw: (context, time) => paintPuddles(context, time, [[shadowPlace.x, shadowPlace.y + 1, 14], [168, 149, 7], [124, 151, 6]])
		},
		{
			id: 'door',
			name: 'shadowHall.door',
			...area(leftWall, door[0], door[1], 0, door[2]),
			walkTo: at(-60, 131, 'W'),
			look: g => g.say('shadowHall.wayOut'), //The way out.
			exit: { room: 'houses', entry: 'shadow' }
		},
		{
			id: 'calendar',
			name: 'shadowHall.calendar',
			...area(rightWall, calendar[0], calendar[1], calendar[2], calendar[3]),
			walkTo: at(24, 129, 'E'),
			look: g => g.say('shadowHall.1600AppointmentDolphineMinds') //"16:00. Appointment. Dolphine minds the house." Dolphine is doing a lovely job.
		},
		{
			id: 'umbrella',
			name: 'shadowHall.umbrella',
			...area((right, up) => view.spot(right, up, stand.near), stand.left - 1, stand.right + 1, 0, 42),
			baseline: 2,
			visible: g => !back(g),
			draw: paintUmbrella,
			walkTo: at(22, 147, 'E'),
			look: g => g.say('shadowHall.umbrellaShadowForgot'), //An umbrella. Shadow forgot it. And it is raining.
			interact: g => g.say('shadowHall.illLeaveItSomethingTells') //I'll leave it. Something tells me he'll be back for it.
		},
		{
			id: 'notepad',
			name: 'shadowHall.notepad',
			...area((right, up) => view.spot(right, up, pad.near), pad.left - 1, pad.right + 6, desk.high - 1, desk.high + 6),
			baseline: 2,
			draw: paintNotepad,
			walkTo: at(-62, 181, 'E'),
			look: g => g.say(g.flag('rubbedNotepad') ? 'shadowHall.notepadShadedWithPencilPlumage' : 'shadowHall.notepadTopSheetIsBlank'), //The notepad, shaded with pencil. "PLUMAGE" stands out in white. | A notepad. The top sheet is blank, but something was pressed into it.
			interact: g => g.say('shadowHall.blankButPenLeftDent'), //Blank. But the pen left a dent in it.
			useItem: {
				pencils: async g => {
					g.sound('pencil');
					await g.say('shadowHall.oldTrickPencilOverDents'); //An old trick. A pencil over the dents...
					await g.say('shadowHall.plumageOfCourse'); //"PLUMAGE". Of course.
					g.setFlag('rubbedNotepad');
				}
			}
		},
		{
			id: 'computer',
			name: 'shadowHall.computer',
			...area(tube, tower.left, tower.right, desk.high, monitor.high),
			baseline: 2,
			draw: paintScreen,
			walkTo: at(2, 181, 'W'),
			look: g => g.say(stage(g) === 'done' ? 'shadowHall.emptyDiskInGrievingComputer' : 'shadowHall.shadowsComputer'), //An empty disk in a grieving computer. | Shadow's computer.
			interact: useComputer
		},
		{
			id: 'lostFeather',
			baseline: 300,
			visible: g => lost.since(g) >= 0 && lost.since(g) < lostTime,
			draw: (context, time, g) => paintLostFeather(context, lost.since(g))
		},
		{
			id: 'feathers',
			name: 'shadowHall.feathers',
			x: 152,
			y: 137,
			width: 72,
			height: 24,
			baseline: 3,
			visible: g => stage(g) === 'done',
			draw: context => {
				const random = seeded(9);
				for (let feather = 0; feather < 26; feather++)
					paintFeather(context, 156 + Math.round(random() * 62), 140 + Math.round(random() * 18), feather % 3 - 1, feather % 4 ? '#c8e4f0' : '#88b8c8');
			},
			walkTo: reader,
			look: g => g.say('shadowHall.shadowsFeathersAllOverFloor'), //Shadow's feathers, all over the floor.
			interact: readFeather
		},
		{
			//the two tables stand in front of whoever walks behind them
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//every feather carries the Pirate's address; Marinel reads one and lets it float away
async function readFeather(g) {
	if (g.flag('knowsPirate')) {
		await g.say('shadowHall.theyAllSaySame'); //They all say the same. "In case I forget."
		return;
	}

	g.pose('stoops');
	await g.wait(500);
	g.pose('readsFeather');
	await g.say('shadowHall.thereIsWritingInsideFeather'); //There is writing inside the feather. An address, "in case I forget"...
	await g.say('shadowHall.itsHouseNextDoorPirate'); //It's the house next door! The Pirate lives next door to Shadow. I've been standing in front of it all the time.
	g.pose('letsGo');
	lost.start(g);
	await g.wait(lostTime);
	g.pose(null);
	await g.say('shadowHall.neverMindIHaveAddress'); //Never mind. I have the address anyway.
	g.setFlag('knowsPirate');
	g.setFlag('raining', false);
}

async function useComputer(g) {
	if (stage(g) === 'done') {
		await g.say('shadowHall.theresNothingLeft'); //There's nothing left on it. Not even a feather.
		return;
	}

	if (!g.flag('unlocked') && !await logIn(g))
		return;

	if (stage(g) === 'typed')
		await confirmFormat(g, ['MS-DOS Version 6.22', ''], 'format c:');
	else if (stage(g) === 'confirmed')
		await finishFormat(g);
	else
		await dosPrompt(g);
}

async function logIn(g) {
	const lines = ['SHADOW OF THE BEAST', 'Personal computer of S. of the B.', ''];
	for (;;) {
		const result = await g.type({ lines, prompt: 'Password: ' });
		if (!result)
			return false;

		if (result.text.toUpperCase() === password) {
			g.setFlag('unlocked');
			return true;
		}

		lines.push('Password: ' + '*'.repeat(result.text.length), 'Access denied.', '');
	}
}

//the DOS prompt; typing "format c:" is interrupted by Shadow coming back for his umbrella
async function dosPrompt(g) {
	const lines = ['MS-DOS Version 6.22', ''];
	for (;;) {
		const result = await g.type({ lines, prompt, stopAt: ['format c:'] });
		if (!result)
			return;

		const command = result.text.trim().toLowerCase();
		if (!result.entered) {
			g.setFlag('format', 'typed');
			if (!back(g))
				await shadowReturns(g);

			return;
		}

		lines.push(prompt + result.text);
		if (command === 'exit')
			return;

		if (command === 'cls')
			lines.length = 0;
		else if (command === 'ver')
			lines.push('', 'MS-DOS Version 6.22', '');
		else if (command === 'dir')
			lines.push(' Volume in drive C is FEATHERS', ' Directory of C:\\', '', 'DOS          <DIR>', 'WINDOWS      <DIR>',
				'BEAST    EXE    912,384', 'PLUMAGE  TXT      1,024', '        3 file(s)', '');
		else if (command)
			lines.push('Bad command or file name', '');
	}
}

//"format c:" is typed and waits for Enter; Enter asks to confirm, and a typed Y is interrupted for the second threat
async function confirmFormat(g, lines, typed) {
	const result = await g.type({ lines, prompt, text: typed });
	if (!result?.entered)
		return;

	if (result.text.trim().toLowerCase() !== typed) {
		g.setFlag('format', false);
		return;
	}

	if (!g.flag('threatFormat')) {
		await g.say('shadowHall.notYetThreatIsNo'); //Not yet. A threat is no fun if you carry it out first.
		return;
	}

	lines.push(prompt + result.text, '', ...warning);
	for (;;) {
		const answer = await g.type({ lines, prompt: confirm, stopAt: ['y'] });
		if (!answer)
			return;

		if (!answer.entered) {
			g.setFlag('format', 'confirmed');
			await g.say('shadowHall.oneMoreKey'); //One more key.
			return;
		}

		if (answer.text.trim().toLowerCase() === 'n') {
			g.setFlag('format', false);
			return;
		}

		lines.push(confirm + answer.text);
	}
}

//the last Enter, once Charvatská has proved Shadow a liar
async function finishFormat(g) {
	const lines = ['MS-DOS Version 6.22', '', prompt + 'format c:', '', ...warning],
		result = await g.type({ lines, prompt: confirm, text: 'Y' });

	if (!result?.entered)
		return;

	if (result.text.trim().toLowerCase() !== 'y') {
		g.setFlag('format', false);
		return;
	}

	if (!g.flag('shadowLied')) {
		await g.say('shadowHall.firstIGiveHimOne'); //First I give him one more chance to talk.
		return;
	}

	if (!g.flag('visitedCharvatska')) {
		await g.say('shadowHall.notYetFirstICheck'); //Not yet. First I check his address. I'll leave it waiting.
		return;
	}

	g.sound('hardDisk');
	await g.type({ lines: [...lines, confirm + 'Y', '', 'Formatting 503M', '100 percent completed.', '', 'Format complete.'], prompt });
	g.setFlag('format', 'done');
	await g.cutscene(async () => {
		await g.say('shadow', 'shadowHall.myDiskMyBeautifulDisk'); //My disk! My beautiful disk!
		g.pose('plucked', 'shadow');
		await g.narrate('shadowHall.shadowMoultsWithGrief'); //Shadow moults with grief. His feathers float to the floor.
	});
}

//at four the rain brings Shadow back, dripping, for his umbrella, just as Marinel has typed the command
async function shadowReturns(g) {
	const shadow = g.actor('shadow');
	shadow.room = 'shadowHall';
	shadow.x = place(-58, 132)[0];
	shadow.y = place(-58, 132)[1];
	shadow.visible = true;
	await g.cutscene(async () => {
		g.sound('doorBang');
		await g.narrate('shadowHall.doorBangsShadowIsBack'); //The door bangs. Shadow is back, dripping, for his umbrella.
		await g.walk(shadowPlace.x, shadowPlace.y, 'shadow');
		g.pose('wringing', 'shadow');
		await g.say('shadow', 'shadowHall.dolphineThatIsNotDolphine'); //Dolphine? That is not Dolphine. Get away from my computer!
		await g.say('shadowHall.oneMoreKeyAndYourDisk'); //One more key and your disk is history.
	});
	g.setFlag('shadowBack');
}

//The light: it rains outside, so the window at the end gives only a cool grey light that rims the computer and the desk. The key
//light is the lamp with its shade of feathers, which hangs halfway down the hall: it lights the walls beside it, the ceiling over it
//and the floor and the runner under it warmly, and the tops of the two tables by the camera, while the end wall under the window
//and the corners fall into a cool dusk.
function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintFloor(context);
	paintCastShadows(context, width, height);
	paintEnd(context);
	paintDoorWall(context);
	paintCalendarWall(context);
	paintLamp(context);
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#141a28', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the ceiling, and striped wallpaper above dark panels on all three walls
function paintShell(context, width, height) {
	const [lampX, lampY] = place(lamp.right, lamp.away, 70);
	rect(context, 0, 0, width, height, '#1a222e');
	paintShaded(context, [...leftWall(nearZ, ceiling), ...rightWall(nearZ, ceiling), ...end(rightX, ceiling), ...end(leftX, ceiling)],
		['#3c4454', '#4c5464', '#727c8a', '#86909a'], 12);

	glow(context, lampX, 4, 110, 30, '#f8d098', 0.55, 14);
	for (const [wall, from, to, paper, panel, rail] of [
		[leftWall, nearZ, endZ, ['#222c3c', '#2a3446', '#3e4e62', '#8a8c8c', '#4c5e70'], ['#121a26', '#1a222e', '#263446', '#465260', '#2c3a4c'],
			['#3c4858', '#4c5868', '#8494a4', '#a8acac', '#8494a4']],
		[rightWall, endZ, nearZ, ['#566a7e', '#8c8e90', '#4c5e70', '#2e3a4c', '#262f40'], ['#2c3a4c', '#465260', '#2a3848', '#1a222e', '#141c28'],
			['#8090a0', '#a8acac', '#6c7a8a', '#4c5868', '#3c4858']]
	]) {
		shadeOn(context, wall, from, to, dado, ceiling, paper, 16, true);
		for (let away = endZ - 5; away > nearZ; away -= 8)
			paintOn(context, wall, away, away + 2.6, dado + 2, 84, fade('#16203a', 0.16));

		shadeOn(context, wall, from, to, 0, dado, panel, 12, true);
		for (let away = endZ - 8; away > nearZ; away -= 20) {
			paintOn(context, wall, away, away + 1, 7, dado - 3, fade('#0a101a', 0.4));
			paintOn(context, wall, away - 1, away, 7, dado - 3, fade('#f8d8a8', 0.1));
		}

		shadeOn(context, wall, from, to, dado, dado + 2, rail, 10, true);
		paintOn(context, wall, from, to, dado - 1, dado, fade('#0a101a', 0.3));
		paintOn(context, wall, from, to, 0, 4, '#141c28');
		shadeOn(context, wall, from, to, 84, 86, rail, 10, true);
		paintOn(context, wall, from, to, 82.5, 84, fade('#0a101a', 0.18));
	}

	//the end wall, away from the lamp, and the cool light of the window on it
	paintShaded(context, view.facing(leftX, rightX, dado, ceiling, endZ), ['#3e4e60', '#4e6074', '#4a5c70'], 10);
	glow(context, ...place(-14, endZ, 62), 46, 32, '#b8c8d8', 0.3, 12);
	for (let right = leftX + 3; right < rightX; right += 8)
		paintOn(context, end, right, right + 2.6, dado + 2, 84, fade('#16203a', 0.16));

	paintShaded(context, view.facing(leftX, rightX, 0, dado, endZ), ['#2c3a4a', '#1e2834'], 8);
	paintOn(context, end, leftX, rightX, dado, dado + 2, '#748494');
	paintOn(context, end, leftX, rightX, dado + 1, dado + 2, '#98a4ac');
	paintOn(context, end, leftX, rightX, 84, 86, '#8494a0');
	paintOn(context, end, leftX, rightX, 82.5, 84, fade('#0a101a', 0.18));
	paintOn(context, end, leftX, rightX, 0, 4, '#141c28');

	//the light of the lamp on the walls beside it
	glow(context, place(leftX, lamp.away)[0] - 4, lampY + 6, 42, 64, '#f8c888', 0.42, 14);
	glow(context, place(rightX, lamp.away)[0] + 4, lampY + 6, 38, 64, '#f8c888', 0.42, 14);
}

//floorboards under a worn runner: everything on the floor runs away towards the same point over the desk
function paintFloor(context) {
	const [left, right, far, near] = runner,
		middle = (left + right) / 2,
		lay = (from, to, back, front, color) => polygon(context, view.flat(from, to, 0, back, front), color),
		boards = [fade('#f8d0a0', 0.05), fade('#1a0e0a', 0.1), fade('#f8d0a0', 0.1)],
		random = seeded(47);

	paintShaded(context, [...end(leftX), ...end(rightX), ...rightWall(86), ...leftWall(86)],
		['#2c1e1a', '#4c3426', '#7c563c', '#80583c', '#6a4834'], 16);

	for (let board = 0; leftX + board * 7 < rightX; board++) {
		const from = leftX + board * 7,
			seam = 100 + random() * 90;

		lay(from, from + 7, endZ, 86, boards[board % 3]);
		lay(from, from + 7, seam + 1, seam, fade('#1a0e0a', 0.45));
		track(context, [view.spot(from, 0, endZ), view.spot(from, 0, 86)], fade('#1a0e0a', 0.5), 1);
	}

	lay(left - 2, right + 2, far + 1.5, near - 1.5, '#2a2040');
	paintShaded(context, view.flat(left - 1, right + 1, 0, far + 0.6, near - 0.6), ['#6c5c8c', '#9c88bc', '#8c78ac'], 8);
	paintShaded(context, view.flat(left + 2, right - 2, 0, far - 3, near + 3), ['#30284c', '#4c3c74', '#5a4884', '#4c3c70'], 12);
	for (const away of [162, 140, 118]) {
		polygon(context, [...view.spot(middle, 0, away + 8), ...view.spot(middle + 9, 0, away), ...view.spot(middle, 0, away - 7),
			...view.spot(middle - 9, 0, away)], fade('#b8a0d8', 0.3));
	}

	for (let tuft = left - 1; tuft <= right; tuft += 3) {
		lay(tuft, tuft + 1.2, far + 4, far + 1.5, '#d8ccdc');
		lay(tuft, tuft + 1.2, near - 1.5, near - 3.5, '#d8ccdc');
	}

	//where everybody turns to the computer, and the mat at the door
	ellipse(context, ...place(-14, 176), 13, 3, fade('#a898c0', 0.2));
	lay(leftX + 1, -56, door[1] - 2, door[0] + 2, '#4c3c28');
	lay(leftX + 2, -57.5, door[1] - 4, door[0] + 4, '#7a6440');
	for (let bristle = door[0] + 6; bristle < door[1] - 4; bristle += 4)
		lay(leftX + 2, -57.5, bristle + 1, bristle, fade('#2a1e10', 0.4));

	//the lamp's pool of light on the floor
	glow(context, ...place(lamp.right, lamp.away), 84, 22, '#f8d098', 0.7, 14);
	glow(context, ...place(lamp.right, 170), 46, 9, '#f8d8a0', 0.2, 12);
}

//the shadows the lamp casts: under the desk, of the chair and the umbrella stand away from it, and of the two tables towards the camera
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		view.flat(desk.left - 2, desk.right + 3, 0, endZ, desk.near - 2),
		view.facing(desk.left, desk.right, 0, desk.high - 2, endZ),
		view.flat(chair.left - 1, chair.right + 6, 0, chair.far + 10, chair.near + 2),
		view.flat(stand.left - 1, rightX, 0, stand.far + 4, stand.near),
		view.along(rightX, 0, 15, stand.far + 6, stand.near + 2),
		view.along(rightX, shelf.low - 5, shelf.low, shelf.far + 2, shelf.near),
		view.flat(leftX, phoneTable.right + 3, 0, phoneTable.far + 1, phoneTable.near),
		view.flat(table.left - 4, rightX, 0, table.far + 1, table.near)
	], '#0a0810', 0.4);
}

//the window with its blinds, the desk under it with everything a computer of 1994 needs, and the chair he pushed back when he left
function paintEnd(context) {
	const cream = { top: '#f0ece0', side: '#a09884', front: '#d0c8b4' },
		steel = { top: '#5c5c68', side: '#1c1c22', front: '#2c2c34' },
		[caseX, caseY] = place(tower.left, tower.near, tower.high),
		[keysX, keysY] = place(-34, 187, desk.high + 1);

	paintOn(context, end, -36.5, 8.5, 48, 80.5, '#9ca8b0');
	paintOn(context, end, -36.5, 8.5, 79.5, 80.5, '#c4ccd0');
	paintWindow(context, '#aebcc8', '#7c8898');
	paintBox(context, view, { left: -39, right: 11, low: 46, high: 48, far: endZ, near: endZ - 3 }, { top: '#dce4e8', front: '#b8c4cc' });
	paintOn(context, end, -39, 11, 44, 46, fade('#0a101a', 0.3));

	//the desk: a board on a side panel and on a box of drawers
	paintBox(context, view, { left: desk.left, right: desk.left + 3, high: desk.high - 2, far: endZ - 2, near: desk.near + 2 },
		{ side: '#4c3226', front: '#8c6448' });

	paintShaded(context, view.facing(-10, desk.right, 0, desk.high - 2, desk.near + 2), ['#7c5640', '#4c3226'], 6);
	for (const up of [7, 14]) {
		polygon(context, view.facing(-10, desk.right, up - 0.9, up, desk.near + 2), '#3c2418');
		polygon(context, view.facing(-10, desk.right, up - 1.8, up - 0.9, desk.near + 2), fade('#f8d0a0', 0.15));
	}
	for (const up of [3, 10, 17])
		polygon(context, view.facing(-1, 3, up, up + 1, desk.near + 2), '#c8a848');

	paintShaded(context, view.flat(desk.left, desk.right, desk.high, desk.far, desk.near), ['#8c7462', '#9c6c4a', '#b47c52'], 6);
	polygon(context, view.facing(desk.left, desk.right, desk.high - 2.4, desk.high, desk.near), '#5c3c2c');
	polygon(context, view.facing(desk.left, desk.right, desk.high - 1, desk.high, desk.near), '#9c6c48');

	//the case lies on its side, the monitor stands on it, and the window rims both with its grey light
	paintBox(context, view, tower, cream);
	paintShaded(context, view.facing(tower.left, tower.right, tower.low, tower.high, tower.near), ['#dcd4c0', '#bcb4a0'], 6);
	rect(context, caseX + 20, caseY + 2, 12, 2, '#3c382e');
	rect(context, caseX + 28, caseY + 5, 4, 1, '#8c8474');
	for (let vent = 2; vent < 14; vent += 2)
		rect(context, caseX + vent, caseY + 2, 1, 4, fade('#4c4438', 0.4));

	paintBox(context, view, { left: -27, right: -15, low: tower.high, high: monitor.low, far: 203, near: 195 }, { top: '#8c8474', front: '#7c7464' });
	paintBox(context, view, monitor, cream);
	paintShaded(context, view.facing(monitor.left, monitor.right, monitor.low, monitor.high, monitor.near), ['#e4dcc8', '#d0c8b4', '#b8b09c'], 8);
	polygon(context, view.facing(monitor.left, monitor.right, monitor.high - 1, monitor.high, monitor.near), '#f0f4f4');
	rect(context, tubeGlass.x - 1, tubeGlass.y - 1, tubeGlass.width + 2, tubeGlass.height + 2, '#7c7464');
	rect(context, tubeGlass.x - 1, tubeGlass.y + tubeGlass.height, tubeGlass.width + 2, 1, '#e8e0cc');
	rect(context, tubeGlass.x, tubeGlass.y, tubeGlass.width, tubeGlass.height, '#08140c');
	rect(context, tubeGlass.x + tubeGlass.width - 3, tubeGlass.y + tubeGlass.height + 2, 3, 1, '#58c060');

	//the keyboard and the mouse
	paintBox(context, view, { left: -34, right: -10, low: desk.high, high: desk.high + 1, far: 190.5, near: 185.5 },
		{ top: '#e0d8c4', front: '#b8b09c' });

	for (let key = 2; key < 24; key += 2)
		rect(context, keysX + key, keysY - 1, 1, 1, '#8c8474');

	ellipse(context, ...place(-4, 187, desk.high + 1), 2, 1, '#e0d8c4');
	track(context, [place(-3, 188, desk.high + 1), place(-1, 194, desk.high)], '#8c8474', 1);

	//his disks, and a tin of cola that is not from here
	for (const [low, color] of [[0, '#3c64a8'], [1, '#c84038'], [2, '#34343c']]) {
		paintBox(context, view, { left: 0, right: 8, low: desk.high + low, high: desk.high + low + 1, far: 204, near: 196 },
			{ top: '#c8ccd0', front: color });
	}

	paintBox(context, view, { left: -46, right: -43, low: desk.high, high: desk.high + 5.5, far: 206, near: 203 },
		{ top: '#d8dce0', front: '#c83028' });

	polygon(context, view.facing(-46, -43, desk.high + 2, desk.high + 3.4, 203), '#f4f0e4');

	//the chair on its five castors, seen from behind
	paintBox(context, view, { left: chair.left, right: chair.right, high: 2, far: 176.5, near: 174.5 }, steel);
	paintBox(context, view, { left: 24.5, right: 26.5, high: 2, far: chair.far, near: chair.near }, steel);
	for (const [right, away] of [[chair.left, 175], [chair.right - 2, 175], [24.5, chair.near], [24.5, chair.far - 1]])
		paintBox(context, view, { left: right, right: right + 2, high: 1.6, far: away + 1.5, near: away - 0.5 }, { front: '#14141a', side: '#14141a' });

	paintBox(context, view, { left: 24.5, right: 26.5, low: 2, high: 11, far: 176.5, near: 174.5 }, steel);
	paintBox(context, view, { ...chair, low: 11, high: 14.5 }, { top: '#6c5c9c', side: '#34295a', front: '#4c3c7c' });
	paintBox(context, view, { left: 24, right: 27, low: 12, high: 18, far: chair.near, near: chair.near - 1.5 }, steel);
	paintBox(context, view, { left: chair.left + 1, right: chair.right - 1, low: 17, high: 35, far: chair.near + 1.5, near: chair.near - 1.5 },
		{ top: '#9c8cc8', side: '#30264e', front: '#5c4c8c' });

	paintShaded(context, view.facing(chair.left + 1, chair.right - 1, 17, 35, chair.near - 1.5), ['#7c6cac', '#5c4c8c', '#44366e'], 8);
	polygon(context, view.facing(chair.left + 1, chair.right - 1, 34, 35, chair.near - 1.5), '#9c8cc8');
}

//the front door from the inside, boas on their hooks beyond it, a poster of the game he lives in and the telephone under it
function paintDoorWall(context) {
	const dark = fade('#0a1220', 0.4),
		light = fade('#f8e0b8', 0.18),
		[near, far, tall] = door,
		middle = (near + far) / 2;

	shadeOn(context, leftWall, near - 3, far + 3, 0, tall + 3, ['#5c6874', '#b4b8b4', '#8c98a4'], 10, true);
	paintOn(context, leftWall, far + 3, far + 4, 0, tall + 3, fade('#0a101a', 0.3));
	shadeOn(context, leftWall, near, far, 0, tall, ['#1e3046', '#40607e', '#2e4862'], 12, true);
	for (const [from, to] of [[near + 3.5, middle - 1.5], [middle + 1.5, far - 3.5]]) {
		for (const [low, high] of [[6, 26], [36, 59]]) {
			paintOn(context, leftWall, from, to, high - 1.5, high, dark);
			paintOn(context, leftWall, from, from + 1, low, high - 1.5, dark);
			paintOn(context, leftWall, to - 0.8, to, low, high - 1.5, light);
			paintOn(context, leftWall, from + 1, to - 0.8, low, low + 1.2, light);
		}
	}
	paintOn(context, leftWall, near, far, 0, 3, fade('#0a101a', 0.3));
	paintOn(context, leftWall, middle - 7, middle + 7, 29, 33, '#b08c38');
	paintOn(context, leftWall, middle - 7, middle + 7, 31.4, 33, '#e8c868');
	paintOn(context, leftWall, far - 4.5, far - 2.5, 28, 34, '#e0c060');
	paintOn(context, leftWall, far - 4.5, far - 2.5, 28, 29.5, '#8c6c28');

	paintOn(context, leftWall, 152, 180, 61, 63.5, '#4c3024');
	paintOn(context, leftWall, 152, 180, 62.6, 63.5, '#8c6448');
	for (const [away, color, shine] of [[157, '#8c4c84', '#c080b4'], [166, '#d8e4ec', '#ffffff'], [175, '#4c8c8c', '#80c0b8']]) {
		const [x, y] = place(leftX, away, 62);
		for (let down = 0; down < 33; down += 3) {
			const sway = Math.round(Math.sin(down / 5));
			ellipse(context, x + 2 + sway, y + down, 2, 2, color);
			rect(context, x + 2 + sway, y + down - 1, 1, 1, shine);
			rect(context, x + sway, y + down, 1, 2, fade('#0a101a', 0.35));
		}
	}

	//a lone beast under a moon that is too big, on a plain where nothing grows
	const onPoster = (across, up) => leftWall(poster[0] + across * (poster[1] - poster[0]), poster[2] + up * (poster[3] - poster[2])),
		shape = (points, color) => polygon(context, points.flatMap(([across, up]) => onPoster(across, up)), color),
		bands = ramp(['#e89850', '#d06c54', '#a04c64', '#683c6c', '#3c2c58'], 10);

	shape([[-0.02, -0.06], [1.08, -0.06], [1.08, 1], [-0.02, 1]], fade('#0a101a', 0.3));
	shape([[-0.05, -0.04], [1.05, -0.04], [1.05, 1.04], [-0.05, 1.04]], '#1c1c24');
	for (const [band, color] of bands.entries())
		shape([[0, 0.2 + band * 0.08], [1, 0.2 + band * 0.08], [1, 0.28 + band * 0.08], [0, 0.28 + band * 0.08]], color);

	const ring = size => Array.from({ length: 16 }, (_, step) => {
		const angle = step * Math.PI / 8;
		return [0.68 + Math.cos(angle) * size, 0.7 + Math.sin(angle) * size * 0.7];
	});
	shape(ring(0.3), '#e8b88c');
	shape(ring(0.25), '#f0dcb0');
	shape(ring(0.06).map(([across, up]) => [across - 0.08, up + 0.04]), '#d0b48c');
	shape([[0, 0.2], [0.2, 0.36], [0.34, 0.22], [0.8, 0.3], [1, 0.2], [1, 0], [0, 0]], '#4c2c48');
	shape([[0, 0], [1, 0], [1, 0.14], [0, 0.18]], '#1c1424');
	shape([[0.22, 0.14], [0.3, 0.36], [0.26, 0.5], [0.34, 0.64], [0.42, 0.67], [0.36, 0.8], [0.47, 0.71], [0.53, 0.83], [0.55, 0.69], [0.66, 0.62], [0.65, 0.57],
		[0.54, 0.52], [0.64, 0.38], [0.6, 0.32], [0.5, 0.4], [0.5, 0.28], [0.58, 0.14], [0.48, 0.14], [0.4, 0.26], [0.32, 0.14]], '#140c1c');
	shape([[0.52, 0.6], [0.56, 0.6], [0.56, 0.63], [0.52, 0.63]], '#ff5040');

	//the lamp in the glass
	shape([[0.4, 0.95], [0.47, 0.95], [0.95, 0.05], [0.88, 0.05]], fade('#f8e8d0', 0.07));
}

//what one sees from the street when the door is open: the shelf with the calendar and the stand for the umbrella. Nearer hangs
//the mirror where he does his feathers
function paintCalendarWall(context) {
	const [far, near, low, high] = [calendar[1], calendar[0], calendar[2], calendar[3]],
		wide = 4,
		[glassX, glassY] = place(rightX, 86, 66);

	for (const away of [shelf.near + 6, shelf.far - 6])
		polygon(context, [...rightWall(away, shelf.low), ...view.spot(shelf.left + 1, shelf.low, away), ...rightWall(away, shelf.low - 7)], '#4c3024');

	paintBox(context, view, shelf, { top: '#c09468', side: '#5c3c2c', front: '#8c6448' });

	//a sheet for every day, with today's ringed in red
	paintOn(context, rightWall, far + 0.8, near, low - 0.8, high, fade('#0a101a', 0.35));
	paintOn(context, rightWall, far, near, low, high, '#f4ecdc');
	paintOn(context, rightWall, far, near, low, low + 4, fade('#2a2030', 0.12));
	paintOn(context, rightWall, far, near, high - 7, high, '#c02020');
	paintOn(context, rightWall, far, near, high - 1.6, high, '#e05040');
	for (const [row, dots] of ['#.###', '#.#..', '#.###', '#.#.#', '#.###'].entries()) {
		for (const [column, dot] of [...dots].entries()) {
			if (dot === '#')
				paintOn(context, rightWall, far - 6 - column * wide, far - 6 - (column + 1) * wide, 50 - row * 3.4, 53.4 - row * 3.4, '#202028');
		}
	}
	track(context, Array.from({ length: 17 }, (_, step) => rightWall((far + near) / 2 + Math.cos(step * Math.PI / 8) * 15,
		44.9 + Math.sin(step * Math.PI / 8) * 11)), '#e03030', 1);

	//the stand
	paintBox(context, view, stand, { top: '#2c1c14', side: '#a88458', front: '#8c6c48' });
	for (const up of [5, 15]) {
		polygon(context, view.facing(stand.left, stand.right, up, up + 1.2, stand.near), '#c8a878');
		polygon(context, view.along(stand.left, up, up + 1.2, stand.far, stand.near), '#e0c090');
	}
	polygon(context, view.facing(stand.right - 2.5, stand.right, 0, stand.high, stand.near), fade('#0a0810', 0.3));

	//the mirror, with the lamp in it
	shadeOn(context, rightWall, mirror[1] + 1.5, mirror[0] - 1.5, mirror[2] - 1.5, mirror[3] + 1.5, ['#e8c868', '#b08c38', '#6c5020'], 10, true);
	shadeOn(context, rightWall, mirror[1], mirror[0], mirror[2], mirror[3], ['#8494a8', '#5c7084', '#3a4a5c'], 12);
	glow(context, glassX, glassY, 9, 8, '#f8e0b0', 0.7, 12);
	ellipse(context, glassX, glassY, 2, 2, '#fff4d8');
	polygon(context, [...rightWall(96, 40), ...rightWall(86, 72), ...rightWall(83, 72), ...rightWall(93, 40)], fade('#d8e4ec', 0.35));
	paintOn(context, rightWall, mirror[1], mirror[1] - 2, mirror[2], mirror[3], fade('#0a101a', 0.3));
	for (const away of [98, 94, 89]) {
		const [x, y] = place(rightX, away, mirror[3] + 1.5);
		track(context, [[x - 1, y + 3], [x - 4, y - 9]], '#e0f0f8', 2);
		track(context, [[x - 1, y + 3], [x - 3, y - 6]], '#6c98ac', 1);
	}
}

//a lamp with a shade of feathers, lit from inside
function paintLamp(context) {
	const [x, top] = place(lamp.right, lamp.away, lamp.high),
		bottom = place(lamp.right, lamp.away, lamp.low)[1],
		cord = place(lamp.right, lamp.away, ceiling)[1];

	glow(context, x, bottom - 2, 34, 18, '#fff0c0', 0.7, 14);
	rect(context, x, cord, 1, top - cord, '#20242c');
	paintShaded(context, [x - 7, top, x + 8, top, x + 16, bottom, x - 15, bottom], ['#b09c70', '#e8d4a4', '#fff0c8'], 8);
	for (let across = -15; across < 16; across += 3) {
		track(context, [[x + across * 0.47, top], [x + across, bottom - 1 + Math.abs(across) % 2 * 2]], fade('#7c6440', 0.45), 1);
		rect(context, x + across + 1, bottom, 2, 1 + Math.abs(across) % 2, '#fff4d8');
	}
	ellipse(context, x, bottom + 1, 6, 2, '#fffcec');
}

//nearest the camera and under the lamp: the dressing table with what he does his feathers with, and the telephone on its little table
function paintNear(context) {
	const wood = ['#b88c5e', '#a07850', '#7c5a3c'],
		[tinX, tinY] = place(34, 92, table.high),
		[combX, combY] = place(31, 80, table.high),
		[brushX, brushY] = place(38, 72, table.high),
		[bodyX, bodyY] = place(phone.left, phone.near, phone.high);

	paintShaded(context, view.along(table.left, 0, table.high, table.far, table.near), ['#6a4632', '#5a3c2c', '#4a3024'], 8);
	polygon(context, view.along(table.left, 13, 23, 98, 70), '#4a3024');
	polygon(context, view.along(table.left, 21.6, 23, 98, 70), fade('#0a0810', 0.4));
	polygon(context, view.along(table.left, 13, 14, 98, 70), fade('#f8d0a0', 0.2));
	polygon(context, view.along(table.left, 16.5, 19, 86, 82), '#c8a848');
	paintShaded(context, view.flat(table.left, table.right, table.high, table.far, table.near), wood, 10);
	polygon(context, view.along(table.left, table.high - 1.4, table.high, table.far, table.near), '#d0a878');
	polygon(context, view.facing(table.left, table.right, 0, table.high, table.near), '#5a3c2c');

	//a tin of metal polish, a comb, a brush, and a feather that has been done
	ellipse(context, tinX + 3, tinY + 1, 8, 3, fade('#0a0810', 0.4));
	rect(context, tinX - 6, tinY - 11, 13, 11, '#3c64a8');
	ellipse(context, tinX, tinY, 6, 2, '#3c64a8');
	rect(context, tinX - 6, tinY - 11, 2, 11, '#5c84c4');
	rect(context, tinX + 3, tinY - 11, 4, 11, fade('#0a1020', 0.3));
	rect(context, tinX - 6, tinY - 8, 13, 4, '#f4f0e4');
	ellipse(context, tinX, tinY - 11, 6, 2, '#d8dce0');
	track(context, [[combX + 1, combY + 2], [combX + 17, combY + 9]], fade('#0a0810', 0.35), 2);
	track(context, [[combX, combY], [combX + 16, combY + 7]], '#e8dcc0', 2);
	for (let tooth = 0; tooth < 8; tooth++)
		rect(context, combX + tooth * 2, combY + 2 + tooth, 1, 4, '#e8dcc0');

	track(context, [[brushX + 1, brushY + 2], [brushX + 17, brushY + 10]], fade('#0a0810', 0.35), 4);
	track(context, [[brushX, brushY], [brushX + 16, brushY + 8]], '#8c3430', 4);
	track(context, [[brushX - 1, brushY - 3], [brushX + 7, brushY + 1]], '#e8e4d8', 3);
	paintFeather(context, tinX + 22, tinY + 6, 1, '#d8f0f8');
	paintFeather(context, tinX + 15, tinY + 12, -1, '#88b8c8');

	//the telephone
	paintShaded(context, view.along(phoneTable.right, 0, phoneTable.high, phoneTable.far, phoneTable.near), ['#6a4632', '#4a3024'], 8);
	polygon(context, view.along(phoneTable.right, 12, 19, 94, 74), '#4a3024');
	polygon(context, view.along(phoneTable.right, 14.5, 16.5, 85, 82), '#c8a848');
	paintShaded(context, view.flat(phoneTable.left, phoneTable.right, phoneTable.high, phoneTable.far, phoneTable.near), wood, 10);
	polygon(context, view.along(phoneTable.right, phoneTable.high - 1.4, phoneTable.high, phoneTable.far, phoneTable.near), '#d0a878');
	polygon(context, view.facing(phoneTable.left, phoneTable.right, 0, phoneTable.high, phoneTable.near), '#5a3c2c');
	polygon(context, view.flat(phone.left - 1, phone.right + 2, phoneTable.high, phone.far + 1, phone.near - 2), fade('#0a0810', 0.35));
	paintBox(context, view, phone, { top: '#e05040', side: '#8c2420', front: '#c03030' });
	ellipse(context, bodyX + 10, bodyY - 4, 6, 3, '#f4ecdc');
	ellipse(context, bodyX + 10, bodyY - 4, 3, 1, '#c03030');
	for (const [across, down] of [[-4, 0], [-2, -2], [2, -2], [4, 0], [2, 1], [-2, 1]])
		rect(context, bodyX + 10 + across, bodyY - 4 + down, 1, 1, '#2c2c34');

	for (const left of [handset.left, handset.right - 3.5])
		paintBox(context, view, { ...handset, left, right: left + 3.5, low: phone.high }, { side: '#8c2420', front: '#a02828' });

	paintBox(context, view, handset, { top: '#f06858', side: '#8c2420', front: '#c03030' });
	track(context, [place(phone.right, 86, 24), place(phone.right + 1, 82, 21), place(phoneTable.right, 80, 20), place(phoneTable.right, 79, 10)],
		'#2c2c34', 1);
}

//a folded umbrella with a crook, standing in its stand
function paintUmbrella(context) {
	const [x, y] = place((stand.left + stand.right) / 2, stand.near + 4, stand.high);
	polygon(context, [x - 3, y - 22, x + 3, y - 22, x + 4, y + 1, x - 4, y + 1], '#54409c');
	polygon(context, [x + 1, y - 22, x + 3, y - 22, x + 4, y + 1, x + 1, y + 1], '#3a2a6a');
	rect(context, x - 2, y - 20, 1, 20, '#8c74d0');
	rect(context, x - 4, y - 6, 8, 1, '#2a1c50');
	track(context, [[x, y - 22], [x, y - 29], [x + 3, y - 30], [x + 4, y - 27]], '#c8a848', 1);
}

//a pad with a pen: dents in the top sheet, or the word in white once it is shaded
function paintNotepad(context, time, g) {
	const rubbed = g.flag('rubbedNotepad'),
		[x, y] = place(pad.left, pad.far, desk.high);

	polygon(context, view.flat(pad.left, pad.right, desk.high, pad.far, pad.near).map((value, index) => value + index % 2), '#b8b0a0');
	polygon(context, view.flat(pad.left, pad.right, desk.high, pad.far, pad.near), rubbed ? '#70747c' : '#f8f8f0');
	for (let letter = 0; letter < 7; letter++)
		rect(context, x + letter * 2, y + 2 - letter % 2, 1, 2, rubbed ? '#ffffff' : '#dcdcd4');

	rect(context, x, y, 15, 1, '#c03030');
	track(context, [place(pad.right + 2, pad.near - 1, desk.high), place(pad.right + 8, pad.far - 8, desk.high)], '#2c4c9c', 1);
}

//the computer is where Marinel has left it: the password, the command that waits for Enter, the question, and nothing at all
function paintScreen(context, time, g) {
	const blink = Math.floor(time / 450) % 2,
		green = '#7cf08c',
		{ x, y, width, height } = tubeGlass,
		[lightX, lightY] = place(tower.right - 5, tower.near, tower.high - 3),
		cursor = (left, top, wide = 3) => {
			if (blink)
				rect(context, left, top, wide, 1, green);
		};

	rect(context, x, y, width, height, '#08140c');
	if (stage(g) === 'typed') {
		smallLettering(context, 'FORMAT', x + 1, y + 5, green);
		cursor(x + 24, y + 9, 2);
	}
	else if (stage(g) === 'confirmed') {
		for (const [top, wide] of [[1, 22], [3, 17]])
			rect(context, x + 2, y + top, wide, 1, '#f08c50');

		smallLettering(context, 'Y', x + 2, y + 7, green);
		cursor(x + 7, y + 11);
	}
	else if (stage(g) === 'done' || g.flag('unlocked')) {
		track(context, [[x + 2, y + 2], [x + 4, y + 4], [x + 2, y + 6]], green, 1);
		cursor(x + 7, y + 6);
	}
	else {
		smallLettering(context, 'PASS', x + 2, y + 1, green);
		rect(context, x + 1, y + 8, 24, 6, '#2c6038');
		rect(context, x + 2, y + 9, 22, 4, '#08140c');
		cursor(x + 3, y + 11);
	}

	rect(context, x, y, width, 1, '#ffffff20');
	if (stage(g) !== 'done' && time % 2300 < 180)
		rect(context, lightX, lightY, 2, 1, '#f0a040');
}

//the feather that floats out of Marinel's fingers, up a little and then down to the others
function paintLostFeather(context, since) {
	const gone = since / lostTime,
		size = view.scale(135, -1),
		swing = gone * 13,
		x = reader.x + 11 * size + gone * 26 + Math.sin(swing) * 8 * Math.min(1, gone * 4),
		y = reader.y - 45 * size - Math.sin(Math.min(1, gone * 3) * Math.PI) * 7 + 45 * size * Math.max(0, (gone - 0.15) / 0.85);

	paintFeather(context, Math.round(x), Math.round(y), Math.cos(swing) > 0 ? 1 : -1, '#d8f0f8');
}

//a vane on a quill, 5 pixels long and leaning as given (-1 to 1)
function paintFeather(context, x, y, lean, color) {
	track(context, [[x - 2, y + lean], [x + 2, y - lean]], color, 2);
	track(context, [[x - 4, y + lean * 2], [x - 2, y + lean]], '#f8ffff', 1);
}

//the sky over the roofs behind the blinds, and with a time also the rain
function paintWindow(context, sky, roofs, time = null) {
	const { x, y, width, height } = pane,
		roofsAt = Math.round(height * 0.6);

	rect(context, x, y, width, height, sky);
	rect(context, x, y + roofsAt, width, height - roofsAt, roofs);
	if (time !== null) {
		for (let drop = 0; drop < 14; drop++)
			rect(context, x + 1 + drop * 17 % (width - 2), y + (time / 16 + drop * 11) % (height - 3), 1, 3, '#b0c4dc');
	}

	//the slats, lit from the room by the lamp
	for (let slat = 0; slat * 4 < height - 2; slat++) {
		rect(context, x, y + slat * 4, width, 1, fade('#ece0c8', 0.6));
		rect(context, x, y + 1 + slat * 4, width, 1, fade('#a0a8b0', 0.6));
		rect(context, x, y + 2 + slat * 4, width, 1, fade('#1c2834', 0.45));
	}
	for (const cord of [6, width - 8])
		rect(context, x + cord, y, 1, height, fade('#e8e4d8', 0.5));

	rect(context, x + Math.round(width / 2) - 1, y, 2, height, '#9ca8b0');
}

//the weather behind the blinds, lightning that lights up the hall, and feathers that still come down after the format
function paintLife(context, time, g) {
	const raining = g.flag('raining'),
		bolt = time % 11000,
		flash = raining && (bolt < 90 || bolt > 180 && bolt < 300);

	if (raining)
		paintWindow(context, flash ? '#f0f4ff' : '#5c6c84', flash ? '#a8b0c8' : '#46546a', time);

	if (flash)
		rect(context, 0, 0, 320, 200, '#d0e0ff38');

	if (stage(g) !== 'done')
		return;

	for (let feather = 0; feather < 4; feather++) {
		const fall = (time / 5200 + feather * 0.27) % 1,
			swing = fall * 14 + feather * 2,
			x = [196, 226, 212, 184][feather] + Math.sin(swing) * 7;

		paintFeather(context, Math.round(x), Math.round(84 + fall * 66), Math.cos(swing) > 0 ? 1 : -1, '#d8f0f8');
	}
}
