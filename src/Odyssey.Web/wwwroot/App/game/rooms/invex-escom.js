import { getGlyph } from '../../engine/font.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit, visitorLooks } from '../invex.js';
import { paintPerson, strolled, walked } from '../people.js';
import { area, camera, lettering, outline, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';

//The stand is seen from the back of the crowd by a camera turned to the right: the front of the stage runs away to the right and its
//end with the steps to the left. Places are measured from the near corner of the stage: to the right along its front, up from the floor
//and away from the crowd.
const view = camera([160, 88], 80, 260, 0.55),
	corner = [123, 208],
	spot = (right, up, away) => view.spot(corner[0] + right, up, corner[1] + away),
	place = (right, up, away) => spot(right, up, away).map(Math.round),
	size = (right, away) => view.scale(corner[1] + away, corner[0] + right),
	box = (left, right, far, near, high, low = 0) =>
		({ left: corner[0] + left, right: corner[0] + right, far: corner[1] + far, near: corner[1] + near, high, low }),
	facing = away => (right, up = 0) => spot(right, up, away), //a surface that faces the crowd
	along = right => (away, up = 0) => spot(right, up, away), //a surface that runs away from the crowd
	level = (left, right, up, far, near) => [...spot(left, up, far), ...spot(right, up, far), ...spot(right, up, near), ...spot(left, up, near)],
	stage = [300, 90, 20], //how long, how deep and how high the stage is
	wall = 500, //how far the far wall of the hall is
	roof = 200,
	wide = 1700, //as far to the right as anything is painted
	lamps = [[40, '#ffe060'], [95, '#ff60a0'], [150, '#60c0ff'], [205, '#80ff80'], [260, '#ffe060']],
	//those at the very back, nearest to the camera: where the head is, how high its top is, what they wear, how long they stay after the
	//draw, and what they look like when they walk away
	onlookers = [
		{ x: 204, top: 157, coat: ['#c8584a', '#a03c30', '#74281e'], collar: '#e8d8c0', hair: ['#7a5230', '#5a3a1e'],
			stays: 900, look: { coat: '#a03c30', hair: '#5a3a1e', top: 'sweater' } },
		{ x: 254, top: 162, coat: ['#6a8ac0', '#4a6aa0', '#34507e'], collar: '#8aa8d8', hair: ['#e8c870', '#c09a48'], tail: '#e04060',
			leaflet: true, stays: 1500, look: { coat: '#4a6aa0', hair: '#c09a48', cut: 'long', build: 'woman', top: 'sweater' } },
		{ x: 302, top: 155, coat: ['#6a9a5a', '#4a7a40', '#345a2c'], collar: '#3a3a44', hair: ['#a8a8a8', '#7a7a7a'], cap: ['#4a5cb0', '#28347a'],
			stays: 300, look: { coat: '#4a7a40', hair: '#7a7a7a', cap: '#4a5cb0', top: 'sweater' } }
	],
	onlookerTall = 136,
	aside = 340, //where those who walk away are out of the picture
	crowd = gatherCrowd(),
	shouldered = { build: 'child', top: 'sweater', coat: '#e0c040', hair: '#8a5a30', cut: 'tousled' };

//when the impatient left during the draw and everybody else after it; only the picture depends on it, so it is not kept in the saved game
let impatientLeft = -Infinity,
	everybodyLeft = -Infinity;

//pavilion B: the ESCOM stand, where the prize draw waits for the thousandth survey ticket

export default {
	name: 'rooms.invexEscom',
	music: 'invex',
	walkArea: [0, 181, 58, 173, 62, 166, 104, 163, 110, 172, 134, 170, 152, 179, 196, 171, 186, 199, 0, 199],
	scaling: view.scaling(163, 199),
	background: paintBackground,
	entries: {
		map: { x: 24, y: 192, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			...sideExit('map', 'invexEscom.invex', 'left', 'invexMap'),
			polygon: [0, 150, 4, 150, 4, 178, 20, 176, 20, 199, 0, 199],
			walkTo: { x: 10, y: 192, dir: 'W' }
		},
		{
			id: 'tickets',
			name: 'invexEscom.tickets',
			...area(facing(68), -120, -76, 0, 34),
			walkTo: { x: 34, y: 184, dir: 'N' },
			look: g => g.say('invexEscom.surveyTicketsForPrizeDraw'), //Survey tickets for the prize draw. "What is your favourite computer company?"
			interact: async g => {
				if (g.has('ticket') || g.flag('drawStarted')) {
					await g.say('invexEscom.oneTicketIsEnough'); //One ticket is enough.
					return;
				}

				g.give('ticket');
				await g.say('invexEscom.favouriteComputerCompanyMacrosporeObviously'); //Favourite computer company: Macrospore. Obviously.
			}
		},
		{
			id: 'aquarium',
			name: 'invexEscom.aquarium',
			...area(facing(100), -66, -26, 0, 60),
			walkTo: { x: 84, y: 168, dir: 'N' },
			look: g => g.say(g.flag('drawStarted') ? 'invexEscom.aquariumFullOfTicketsOne' : 'invexEscom.aquariumFullOfSurveyTickets'), //An aquarium full of tickets, one of them mine. | An aquarium full of survey tickets. No fish.
			useItem: {
				ticket: startDraw
			}
		},
		{
			id: 'stage',
			name: 'invexEscom.stage',
			polygon: [119, 46, 152, 17, 320, 44, 320, 140, 156, 174, 119, 153],
			look: g => g.say('invexEscom.stageForPrizeDrawFirst') //The stage for the prize draw. First prize: a computer.
		},
		{
			id: 'crowd',
			name: 'invexEscom.crowd',
			polygon: [216, 114, 320, 96, 320, 199, 184, 199, 184, 160, 216, 150],
			visible: g => !g.flag('wonComputer'),
			look: g => g.say('invexEscom.everybodyIsWaitingForDraw') //Everybody is waiting for the draw.
		},
		{
			id: 'counter',
			name: 'invexEscom.counter',
			...area(facing(137), -110, -50, 96, 124),
			look: g => g.say(g.flag('drawStarted') ? 'invexEscom.oneThousandLastOne' : 'invexEscom.nineHundredAndNinetyNine') //One thousand. The last one was mine. | Nine hundred and ninety-nine tickets.
		},
		{
			id: 'lostWallet',
			name: 'invexEscom.lostWallet',
			x: 158,
			y: 189,
			width: 14,
			height: 8,
			draw: paintWallet,
			visible: g => g.flag('drawStarted') && !g.flag('foundIdCard'),
			look: g => g.say('invexEscom.somebodyLeftWalletBehind'), //Somebody left a wallet behind.
			interact: async g => {
				g.setFlag('foundIdCard');
				g.give('idCard');
				await g.say('invexEscom.emptyApartFromIdCard'); //Empty, apart from an ID card. Jiří Bezoš. The winner of the first prize.
			}
		},
		//those at the very back of the crowd stand in front of everybody
		...onlookers.map((onlooker, index) => ({
			id: `near${index}`,
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			visible: g => !g.flag('wonComputer') || g.time - everybodyLeft < onlooker.stays,
			picture: (context, width, height) => paintInFront(context, width, height, outlines(onlooker),
				(...picture) => paintBackground(...picture, onlooker))
		})),
		{
			id: 'nearLeaving',
			baseline: 1001,
			visible: g => g.flag('wonComputer'),
			draw: paintNearLeaving
		}
	]
};

async function startDraw(g) {
	g.take('ticket');
	g.setFlag('drawStarted');
	g.setFlag('crowdWaits');
	await g.cutscene(async () => {
		await g.say('invexEscom.ticketNumberOneThousandNot'); //Ticket number one thousand. Not that I can win. Macrospore staff.
		g.sound('applause');
		await g.say('host', 'invexEscom.oneThousandLadiesAndGentlemen'); //One thousand! Ladies and gentlemen, the draw begins!
		await g.say('host', 'invexEscom.thisMayTakeWhile'); //This may take a while.
		g.setFlag('crowdWaits', false);
		impatientLeft = g.time;
		await g.narrate('invexEscom.somePeopleInCrowdLose', 3500); //Some people in the crowd lose patience and leave.
		await g.say('host', ['invexEscom.tShirtForMrsDvorakova', 'invexEscom.floppyDisksForMrNovak', 'invexEscom.soundCardForPetr', //A T-shirt for Mrs. Dvořáková! | Floppy disks for Mr. Novák! | A sound card for Petr!
			'invexEscom.andGameOdysseyForMr']); //And the game Odyssey for Mr. Svoboda!
		await g.say('host', 'invexEscom.andFirstPrizeComputerGoes'); //And the first prize, a computer, goes to... Jiří Bezoš! Mr. Bezoš?
		await g.wait(1000);
		await g.say('host', 'invexEscom.mrBezosAnybody'); //Mr. Bezoš? Anybody?
	});
}

//the host claims the first prize with the found ID card
export async function claimPrize(g) {
	g.take('idCard');
	await g.say('invexEscom.iAmJiriBezos'); //I am Jiří Bezoš.
	await g.say('host', 'invexEscom.letMeSeeCard'); //Let me see the card...
	await g.wait(1500);
	await g.say('host', 'invexEscom.youveLostWeight'); //You've lost weight.
	g.sound('applause');
	await g.say('host', 'invexEscom.computerIsTooBig'); //The computer is too big to carry, so we'll deliver it. Here is the deed of gift.
	g.give('deed');
	g.setFlag('wonComputer');
	everybodyLeft = g.time;
	await g.say('invexEscom.iCantKeepItAnyway'); //I can't keep it anyway. Macrospore would call it a bribe. Now who would want a bribe...
}

//Daylight comes in through the slanted windows of the roof from the upper left, and lamps hang under the girders; the far wall with
//the stands of others is pale with haze. The stage is the brightest place, its backdrop lit by the lamps on the rig and its light
//spilling over the carpet in front. What stands on the floor casts its shadow to the right and towards the camera. An onlooker is
//painted in only for his own picture.
function paintBackground(context, width, height, onlooker = null) {
	paintHall(context, width);
	paintFloor(context, width, height);
	paintStands(context);
	paintShadows(context, width, height, [cast(-120, -76, 92, 68, 24), cast(-62, -26, 126, 100, 40), cast(-24, 0, 62, 34, 12),
		cast(-82, -78, 142, 138, 60)], '#1a1622', 0.35);

	paintCounter(context);
	paintStage(context);
	paintPrizes(context);
	paintRig(context);
	paintAquarium(context);
	paintTable(context);
	if (onlooker)
		paintOnlooker(context, onlooker);

	finish(context, width, height, { light: '#f4f0e0', shade: '#1a1a30', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the shadow on the floor of something that stands between two places across and two away and is so high
function cast(left, right, far, near, high) {
	const across = high * 0.5,
		closer = high * 0.25;

	return [[left, far], [right, far], [right + across, far - closer], [right + across, near - closer], [left + across, near - closer],
		[left, near]].flatMap(([from, away]) => spot(from, 0, away));
}

//letters of the game's font painted on a surface from the top left corner of the first one, each of their dots so many units big
function paintLetters(context, surface, text, right, up, dot, color) {
	for (const letter of text) {
		const glyph = getGlyph(letter);
		for (const [column, row] of glyph.pixels)
			polygon(context, outline(surface, right + column * dot, right + (column + 1) * dot, up - (row + 1) * dot, up - row * dot), color);

		right += (glyph.width + 1) * dot;
	}
}

//the far wall of the hall under the saw-tooth roof, whose teeth run across the hall with a slanted window in each
function paintHall(context, width) {
	blend(context, 0, 26, width, 104, ['#c8d0cc', '#b0bab4', '#98a29e', '#8a9290'], 16);
	polygon(context, [0, 0, width, 0, ...spot(wide, roof, wall), ...spot(-250, roof, wall)], '#3a3f48');
	for (let away = wall; away > 0; away -= 70) {
		//each tooth is lit by its own window and darker the further it is from it
		for (const [part, color] of ['#848a92', '#6e747e', '#5a606a', '#484d56'].entries())
			polygon(context, level(-250, wide, roof, away - 22 - part * 12, away - 34 - part * 12), color);

		polygon(context, level(-250, wide, roof, away, away - 11), '#f4fafc');
		polygon(context, level(-250, wide, roof, away - 11, away - 22), '#c4dce8');
		for (let right = -240; right < wide; right += 60)
			track(context, [spot(right, roof, away), spot(right, roof, away - 22)], '#7a8a94', 1);

		glow(context, ...place(-40, roof, away - 30), 60, 5, '#e8f0f4', 0.3, 10);
	}

	for (let away = wall; away > 0; away -= 70) {
		//the steel girders under it, and the lamps with their light below
		track(context, [spot(-250, roof, away), spot(900, roof, away)], '#30343c', 1);
		track(context, [spot(-250, roof - 9, away), spot(900, roof - 9, away)], '#30343c', 1);
		for (let right = -240; right < 900; right += 30)
			track(context, [spot(right, roof, away), spot(right + 15, roof - 9, away), spot(right + 30, roof, away)], '#30343c', 1);

		for (let right = -170; right < 900; right += 150)
			paintLamp(context, right, away);
	}
}

//a lamp that hangs from a girder
function paintLamp(context, right, away) {
	const [x, y] = place(right, 164, away),
		top = place(right, roof - 9, away)[1],
		half = Math.max(2, Math.round(7 * size(right, away)));

	if (x < -20 || x > 340 || y < 0)
		return;

	rect(context, x, top, 1, y - top, '#30343c');
	glow(context, x, y + half * 3, half * 5, half * 3, '#ffe8b0', 0.45, 12);
	glow(context, x, y + half, half * 3, half, '#fff0c0', 0.9, 12);
	polygon(context, [x - half / 2, y - half, x + half / 2 + 1, y - half, x + half + 1, y, x - half, y], '#3a4048');
	rect(context, x - half + 1, y, half * 2 - 1, 1, '#fff8d0');
}

//the stands of others along the far wall, hazy, their monitors glowing, and those who stroll between them
function paintStands(context) {
	const random = seeded(11);
	for (const [left, color] of [[-118, '#c06030'], [-22, '#3a8a6a'], [74, '#7040a0'], [170, '#c0a030'], [640, '#3a8a6a'], [760, '#c06030']]) {
		const front = facing(wall - 46);
		paintBox(context, view, box(left, left + 78, wall - 2, wall - 46, 62), { top: '#e4e4e8', side: '#a8a8b4', front: '#d4d4da' });
		paintOn(context, front, left, left + 78, 50, 62, color);
		for (const screen of [10, 46]) {
			glow(context, ...place(left + screen + 11, 32, wall - 46), 6, 5, '#80d0e0', 0.5, 10);
			paintOn(context, front, left + screen, left + screen + 22, 23, 41, '#24242c');
			paintOn(context, front, left + screen + 3, left + screen + 19, 26, 38, '#60b0c0');
			paintOn(context, front, left + screen + 3, left + screen + 19, 35, 38, '#a0e0e8');
		}

		paintOn(context, front, left + 3, left + 75, 0, 18, '#8a8a94');
		paintOn(context, front, left + 3, left + 75, 16, 18, '#b4b4bc');
		polygon(context, outline(front, left, left + 78, 0, 62), fade('#d0d8d4', 0.22));
	}

	for (const [right, away, dir] of [[-96, 372, 1], [-75, 350, -1], [10, 171, -1]]) {
		const look = visitorLooks[Math.floor(random() * visitorLooks.length)];
		ellipse(context, ...place(right, 0, away), Math.round(8 * size(right, away)), 1, fade('#1a1622', 0.35));
		paintPerson(context, ...place(right, 0, away), 54 * size(right, away), look, { dir: dir > 0 ? 'E' : 'W' });
	}
}

//a floor of big tiles with the carpet of the stand on it, tickets that missed the aquarium, and cables
function paintFloor(context, width, height) {
	const random = seeded(31),
		[left, top] = spot(-250, 0, wall),
		[right, end] = spot(wide, 0, wall);

	paintShaded(context, [left, top, right, end, right, height, left, height], ['#aaa49a', '#8e887c', '#726c62', '#58534c'], 24);
	for (let away = wall - 60; away > -190; away -= 60)
		track(context, [spot(-130, 0, away), spot(900, 0, away)], fade('#3a342c', 0.18), 1);

	for (let across = -120; across < 900; across += 60)
		track(context, [spot(across, 0, wall), spot(across, 0, -190)], fade('#3a342c', 0.18), 1);

	//the lamps under the roof light the floor below them
	for (const across of [-100, 20, 600])
		glow(context, ...place(across, 0, 330), 30, 5, '#ffe8b0', 0.4, 12);

	//the carpet, lit most where the stage shines on it
	paintShaded(context, [...spot(-130, 0, 150), ...spot(wide, 0, 150), 600, height, -10, height], ['#4c5690', '#3a4476', '#2c3460'], 12);
	polygon(context, [0, 180, 110, 170, 200, 170, width, 178, width, 190, 0, 192], fade('#8a94d0', 0.16));
	glow(context, 236, 162, 100, 16, '#f8e0b0', 0.4, 14);
	track(context, [spot(-130, 0, 150), spot(900, 0, 150)], '#d8b840', 1);
	for (let ticket = 0; ticket < 34; ticket++) {
		const x = Math.round(random() * 316),
			y = Math.round(164 + random() * 34),
			long = Math.round((y - 88) / 16);

		polygon(context, [x + 2, y, x + 2 + long, y, x + long, y + 2, x, y + 2], random() > 0.4 ? '#f0f0e0' : '#c8c8b8');
	}

	track(context, [place(-4, 0, 76), place(-30, 0, 84), place(-76, 0, 132), place(-130, 0, 138)], '#1a1a1e', 2);
	track(context, [place(-4, 0, 84), place(-40, 0, 96), place(-130, 0, 150)], '#2a2a30', 1);
}

//the board over the aquarium on its pole, its number is left to paintLife
function paintCounter(context) {
	const front = facing(137);
	paintBox(context, view, box(-82, -78, 142, 138, 96), { side: '#5a5e68', front: '#8a8e98' });
	glow(context, ...place(-80, 110, 137), 38, 20, '#ff4030', 0.3, 12);
	polygon(context, level(-110, -50, 96, 143, 137), '#060608');
	paintBox(context, view, box(-110, -50, 143, 137, 124, 96), { side: '#2c2c34', front: '#101014' });
	paintOn(context, front, -110, -50, 122.5, 124, '#f0d020');
	paintOn(context, front, -110, -50, 96, 97.5, '#f0d020');
}

function paintStage(context) {
	const [long, deep, high] = stage,
		back = facing(deep),
		curtain = facing(deep - 4),
		front = facing(0),
		end = along(0);

	paintShaded(context, level(0, long, high, deep, 0), ['#7a5436', '#9a6c46', '#b4845a'], 10);
	for (let away = 10; away < deep; away += 10)
		track(context, [spot(0, high, away), spot(long, high, away)], fade('#4a2c18', 0.35), 1);

	//the backdrop in the colours of the company, between two curtains, brightest under the lamps of the rig
	shadeOn(context, back, 0, long, high, 132, ['#2c2ca8', '#1e1e88', '#16166a', '#10104e'], 16);
	glow(context, ...place(120, 104, deep), 64, 24, '#5050e0', 0.5, 14);
	polygon(context, [...back(0, 50), ...back(long, 76), ...back(long, 66), ...back(0, 38)], '#f0d020');
	polygon(context, [...back(0, 34), ...back(long, 62), ...back(long, 59), ...back(0, 30)], '#f0d020');
	polygon(context, [...back(0, 41), ...back(long, 69), ...back(long, 66), ...back(0, 38)], fade('#7a5a10', 0.4));
	paintLetters(context, back, 'ESCOM', 55, 124, 7, '#08083c');
	paintLetters(context, back, 'ESCOM', 52, 127, 7, '#f8e040');
	for (const from of [0, long - 26]) {
		shadeOn(context, curtain, from, from + 26, high, 132, ['#9a2030', '#7a1624', '#4e0e18'], 10);
		for (let fold = from; fold < from + 26; fold += 5)
			paintOn(context, curtain, fold, fold + 2, high + 2, 132, fade('#e04858', 0.4));

		paintOn(context, curtain, from, from + 26, high, high + 2, '#e0b040');
	}

	//its end is turned to the windows, its front is in the shade of the crowd
	paintShaded(context, outline(end, deep, 0, 0, high), ['#3434b8', '#2626a0'], 6);
	for (let away = 6; away < deep; away += 8)
		track(context, [end(away, high - 2), end(away, 0)], '#1c1c88', 1);

	paintOn(context, end, deep, 0, high - 2, high, '#f8e040');
	shadeOn(context, front, 0, long, 0, high, ['#1a1a78', '#12125c'], 6);
	for (let right = 6; right < long; right += 8)
		track(context, [front(right, high - 2), front(right, 0)], '#101058', 1);

	paintOn(context, front, 0, long, high - 2, high, '#f0d020');
	for (let step = 2; step >= 0; step--)
		paintBox(context, view, box(-24 + step * 8, -16 + step * 8, 62, 34, 5 * (step + 1)), { top: '#b08458', side: '#8a6440', front: '#6a4830' });
}

//the computer that nobody will claim on its plinth, and the smaller prizes on a counter: a T-shirt, floppy disks, a sound card
//and the game Odyssey
function paintPrizes(context) {
	const high = stage[2],
		top = high + 40,
		shirt = facing(52),
		screen = facing(48),
		plinth = facing(42);

	paintBox(context, view, box(165, 228, 62, 40, top, high), { top: '#f4f4f4', side: '#a8a8b4', front: '#c8c8d0' });
	polygon(context, [[170, 24], [176, 26], [182, 26], [188, 24], [192, 19], [189, 16], [186, 18], [186, 2], [172, 2], [172, 18], [169, 16],
		[166, 19]].flatMap(([right, up]) => shirt(right, top + up)), '#f8f8f8');

	paintOn(context, shirt, 176, 182, top + 12, top + 17, '#2020a0');
	for (let disks = 0; disks < 3; disks++) {
		paintBox(context, view, box(194, 203, 56, 47, top + 3 * (disks + 1), top + 3 * disks),
			{ top: '#e8e8e8', side: '#1a1a1a', front: ['#3060c0', '#c03030', '#208050'][disks] });
	}

	paintBox(context, view, box(207, 214, 54, 51, top + 14, top), { top: '#4a4a52', side: '#1a1a20', front: '#303038' });
	paintOn(context, facing(51), 208, 213, top + 5, top + 11, '#40a060');
	paintOn(context, facing(51), 208, 213, top + 2, top + 3.5, '#e0c040');
	paintBox(context, view, box(217, 227, 55, 49, top + 16, top), { top: '#3a5aa0', side: '#142448', front: '#203a70' });
	paintOn(context, facing(49), 218, 226, top + 12, top + 15, '#f0d060');
	paintOn(context, facing(49), 218, 226, top + 2, top + 9, '#3080b0');
	polygon(context, [...facing(49)(219, top + 2), ...facing(49)(225, top + 2), ...facing(49)(222, top + 8)], '#f0f0f0');

	paintBox(context, view, box(95, 125, 66, 42, high + 30, high), { top: '#fff080', side: '#c8a818', front: '#f0d020' });
	polygon(context, [...plinth(95, high + 30), ...plinth(100, high + 30), ...plinth(125, high + 4), ...plinth(125, high)], '#d03040');
	paintBox(context, view, box(98, 122, 62, 46, high + 36, high + 30), { top: '#e8e0c8', side: '#a8a088', front: '#d8d0b8' });
	paintOn(context, facing(46), 112, 120, high + 32.5, high + 34, '#3a3a3a');
	paintBox(context, view, box(101, 119, 60, 48, high + 54, high + 37), { top: '#e8e0c8', side: '#a8a088', front: '#d8d0b8' });
	paintOn(context, screen, 103, 117, high + 40, high + 52, '#102040');
	paintOn(context, screen, 105, 111, high + 48, high + 49.5, '#f8e040');
	paintOn(context, screen, 105, 115, high + 44, high + 45.5, '#60a0ff');
	paintBox(context, view, box(99, 120, 45, 42.5, high + 31.5, high + 30), { top: '#e0d8c0', front: '#a8a088' });
}

//the rig over the front of the stage with its lamps, and the loudspeakers that hang from its ends
function paintRig(context) {
	const [long, , high] = stage,
		truss = facing(8),
		cones = facing(2);

	for (const right of [long - 4, 0])
		paintBox(context, view, box(right, right + 4, 10, 6, 148, high), { side: '#8a9098', front: '#b8bcc4' });

	paintOn(context, truss, -20, long + 20, 146, 148, '#d0d4d8');
	paintOn(context, truss, -20, long + 20, 139, 141, '#9aa0a8');
	for (let right = -20; right < long + 20; right += 10)
		track(context, [truss(right, 140), truss(right + 5, 147), truss(right + 10, 140)], '#50565e', 1);

	for (const [right, color] of lamps) {
		glow(context, ...place(right, 128, 8), 8, 4, color, 0.8, 10);
		polygon(context, level(right - 4, right + 4, 131, 12, 4), color);
		paintBox(context, view, box(right - 4, right + 4, 12, 4, 139, 131), { side: '#4a4a52', front: '#202026' });
	}

	for (const right of [long + 2, -18]) {
		const reach = size(right, 2);
		polygon(context, level(right, right + 16, 100, 20, 2), '#08080a');
		paintBox(context, view, box(right, right + 16, 20, 2, 138, 100), { side: '#34343c', front: '#18181c' });
		ellipse(context, ...place(right + 8, 129, 2), Math.round(3 * reach), Math.round(3 * reach), '#3a3a42');
		ellipse(context, ...place(right + 8, 113, 2), Math.round(6 * reach), Math.round(6 * reach), '#3a3a42');
		ellipse(context, ...place(right + 8, 113, 2), Math.round(2 * reach), Math.round(2 * reach), '#6a6a74');
		paintOn(context, cones, right, right + 16, 137, 138, '#4a4a52');
	}
}

//survey tickets with two pens on strings
function paintTable(context) {
	const front = facing(68),
		[x, y] = place(-117, 19, 68),
		[toX, toY] = front(-78, 19),
		slope = (toY - y) / (toX - x);

	paintBox(context, view, box(-120, -76, 92, 68, 24), { top: '#f0e8d0', side: '#3838b8', front: '#2828a0' });
	paintOn(context, front, -120, -76, 0, 7, fade('#080830', 0.3));
	for (let right = -119; right < -78; right += 6)
		paintOn(context, front, right, right + 3, 0, 3, '#1c1c80');

	paintOn(context, front, -120, -76, 22.5, 24, '#f0d020');
	lettering(context, 'SURVEY', x, Math.round(y - x * slope), '#f8e040', slope);
	for (let sheet = 0; sheet < 6; sheet++)
		polygon(context, level(-113 + sheet % 2, -99 + sheet % 2, 24 + sheet * 0.7, 87, 76), sheet % 2 ? '#d0ccb8' : '#ffffff');

	track(context, [spot(-111, 28, 83), spot(-102, 28, 83)], '#6a6aa0', 1);
	polygon(context, level(-94, -84, 24.4, 86, 75), '#ffffff');
	for (const [right, away, color] of [[-93, 73, '#c03030'], [-84, 80, '#2040a0']]) {
		track(context, [spot(right + 5, 25, away - 2), spot(-78, 24.5, 70), spot(-77, 12, 68)], '#8a8a8a', 1);
		track(context, [spot(right, 25, away), spot(right + 5, 25, away - 2)], color, 1);
	}
}

//an aquarium full of folded tickets on its stand, the castle of the fish still in it
function paintAquarium(context) {
	const random = seeded(7),
		front = facing(100),
		side = along(-62);

	paintBox(context, view, box(-62, -26, 126, 100, 30), { top: '#6a5040', side: '#54423a', front: '#3a2c24' });
	paintOn(context, front, -62, -26, 28, 30, '#6a5040');
	paintBox(context, view, box(-62, -26, 126, 100, 58, 30), { top: '#7aa8b8', side: '#9cc8d6', front: '#88b8c8' });
	polygon(context, level(-59, -29, 58, 123, 103), '#4a7888');
	for (let ticket = 0; ticket < 150; ticket++) {
		const tone = random(),
			[x, y] = ticket % 6 === 0 ? spot(-58 + random() * 26, 54, 104 + random() * 18) :
				ticket % 6 === 1 ? side(101 + random() * 23, 31 + random() * 21) : front(-61 + random() * 31, 31 + random() * 22);

		polygon(context, [x, y + 1, x + 2, y, x + 4, y + 1, x + 3, y + 2, x + 1, y + 2], tone > 0.6 ? '#ffffff' : tone > 0.3 ? '#e0dcc8' : '#b0ac98');
	}

	//the castle has sunk to its towers
	paintOn(context, front, -41, -32, 34, 45, '#b06878');
	for (const right of [-43, -33]) {
		paintOn(context, front, right, right + 3, 34, 49, '#c88090');
		polygon(context, [...front(right - 1, 49), ...front(right + 1.5, 54), ...front(right + 4, 49)], '#5070a0');
	}

	paintOn(context, front, -38, -35, 36, 41, '#402830');
	for (const [right, up] of [[-44, 36], [-39, 34], [-34, 36]])
		paintOn(context, front, right, right + 4, up - 2, up, '#ffffff');

	track(context, [front(-62, 30), front(-62, 58), front(-26, 58)], '#d8f0f8', 1);
	track(context, [front(-26, 57), front(-26, 30), front(-62, 30)], '#588898', 1);
	track(context, [side(126, 30), side(126, 58), side(100, 58)], '#d8f0f8', 1);
	track(context, [spot(-62, 58, 126), spot(-26, 58, 126), spot(-26, 58, 100)], '#d8f0f8', 1);
	polygon(context, [...front(-58, 57), ...front(-53, 57), ...front(-60, 40), ...front(-61, 40), ...front(-61, 50)], '#ffffff4d');
}

//the outlines of somebody at the very back, of long hair and of the arm with the leaflet, for the picture in front of everybody
export function outlines({ x, top, long, leaflet }) {
	const body = [x - 21, 200, x - 21, top + 37, x - 18, top + 32, x - 8, top + 28, x - 7, top + 22, x - 12, top + 16, x - 12, top + 10,
		x - 10, top + 3, x - 5, top - 1, x + 5, top - 1, x + 10, top + 3, x + 12, top + 10, x + 12, top + 16, x + 7, top + 22, x + 8, top + 28,
		x + 18, top + 32, x + 21, top + 37, x + 21, 200];

	return leaflet ? [body, [x + 14, top + 34, x + 16, top - 5, x + 25, top - 5, x + 26, top + 40],
		[x + 11, top - 33, x + 31, top - 33, x + 31, top - 5, x + 11, top - 5]] :
		long ? [body, [x - 13, top + 10, x + 13, top + 10, x + 13, top + 41, x - 13, top + 41]] : [body];
}

//somebody at the very back seen from behind, head and shoulders, the shoulders catching the light of what they look at
export function paintOnlooker(context, { x, top, coat, collar, hair, tail, long, cap, leaflet, rim = '#fff0d0' }) {
	if (leaflet)
		paintLeaflet(context, x, top, coat);

	paintShaded(context, [x - 21, 200, x - 21, top + 37, x - 18, top + 32, x - 8, top + 28, x + 8, top + 28, x + 18, top + 32, x + 21, top + 37,
		x + 21, 200], coat, 8);

	track(context, [[x - 18, top + 32], [x - 8, top + 28], [x + 8, top + 28], [x + 18, top + 32]], fade(rim, 0.45), 1);
	rect(context, x - 15, top + 40, 1, 160 - top, fade('#000000', 0.2));
	rect(context, x + 14, top + 40, 1, 160 - top, fade('#000000', 0.2));
	rect(context, x, top + 32, 1, 168 - top, fade('#000000', 0.2));
	polygon(context, [x - 9, top + 29, x - 7, top + 24, x + 7, top + 24, x + 9, top + 29, x, top + 32], collar);
	rect(context, x - 5, top + 19, 10, 6, '#d0a080');
	rect(context, x - 5, top + 23, 10, 2, '#a87858');
	ellipse(context, x - 10, top + 13, 2, 3, '#e0b090');
	ellipse(context, x + 10, top + 13, 2, 3, '#c89878');
	ellipse(context, x, top + 12, 10, 12, hair[1]);
	ellipse(context, x - 1, top + 9, 8, 8, hair[0]);
	for (const [across, down, long] of [[-5, 7, 11], [-1, 5, 15], [4, 8, 11]])
		rect(context, x + across, top + down, 1, long, fade('#000000', 0.18));

	rect(context, x - 5, top + 2, 8, 1, fade('#ffffff', 0.35));
	if (cap) {
		//a cap from behind: its seams, the button on top and the strap over the gap at the back
		ellipse(context, x, top + 8, 11, 8, cap[0]);
		for (const across of [-6, 0, 5])
			rect(context, x + across, top + 2, 1, 12, fade('#000000', 0.18));

		ellipse(context, x, top + 15, 4, 3, hair[1]);
		rect(context, x - 4, top + 15, 8, 1, cap[1]);
		rect(context, x - 6, top + 2, 5, 1, fade('#ffffff', 0.3));
		rect(context, x - 1, top, 2, 1, cap[1]);
	}

	if (tail) {
		polygon(context, [x - 3, top + 17, x + 3, top + 17, x + 4, top + 34, x, top + 39, x - 3, top + 33], hair[0]);
		rect(context, x, top + 18, 1, 16, hair[1]);
		rect(context, x - 2, top + 14, 5, 3, tail);
	}

	if (long) {
		polygon(context, [x - 11, top + 10, x + 11, top + 10, x + 13, top + 34, x + 7, top + 41, x - 7, top + 41, x - 13, top + 34], hair[1]);
		polygon(context, [x - 8, top + 8, x + 6, top + 8, x + 7, top + 37, x - 7, top + 37], hair[0]);
		for (const across of [-9, -4, 1, 5, 10])
			rect(context, x + across, top + 12, 1, 26, fade('#000000', 0.16));
	}
}

//an arm held up with the leaflet of the draw
function paintLeaflet(context, x, top, coat) {
	const left = x + 11,
		up = top - 33;

	paintShaded(context, [x + 14, top + 34, x + 16, top + 1, x + 25, top + 1, x + 26, top + 40], coat, 8);
	rect(context, x + 16, top + 1, 9, 3, coat[2]);
	rect(context, left, up, 20, 28, '#f4f0e0');
	rect(context, left + 19, up, 1, 28, '#c8c4b0');
	rect(context, left + 1, up + 1, 18, 6, '#2424a0');
	for (let letter = 0; letter < 5; letter++)
		rect(context, left + 3 + letter * 3, up + 3, 2, 3, '#f8e040');

	rect(context, left + 3, up + 10, 10, 7, '#d8d0b8');
	rect(context, left + 4, up + 11, 8, 5, '#102040');
	rect(context, left + 5, up + 12, 4, 1, '#60a0ff');
	rect(context, left + 2, up + 17, 12, 2, '#b8b098');
	ellipse(context, left + 16, up + 12, 3, 3, '#e03030');
	for (const [line, long] of [[21, 14], [23, 11], [25, 13]])
		rect(context, left + 3, up + line, long, 1, '#8a8a8a');

	rect(context, x + 17, top - 5, 7, 7, '#e0b090');
	rect(context, x + 22, top - 5, 2, 7, '#c89878');
	rect(context, x + 18, top - 9, 3, 5, '#e0b090');
}

//everybody before the stage, row after row; those who are impatient leave during the draw
function gatherCrowd() {
	const random = seeded(19),
		people = [];

	for (let row = 0; row < 8; row++) {
		for (let right = -60 + row % 2 * 8; right < 330; right += 16) {
			const from = right + random() * 5,
				away = -14 - row * 15 - random() * 4,
				[x, y] = place(from, 0, away),
				person = {
					x,
					y,
					tall: Math.round(54 * size(from, away) * (0.92 + random() * 0.12)),
					look: visitorLooks[Math.floor(random() * visitorLooks.length)],
					impatient: random() > 0.6,
					child: random() > 0.94,
					hand: random() > 0.88,
					beat: random() * 6
				};

			if (x > 224 && x < 336 && y < 187)
				people.push(person);
		}
	}

	return people.sort((one, other) => one.y - other.y);
}

//the light of a lamp on the boards of the stage
function pool(aim) {
	return Array.from({ length: 12 }, (_, at) => spot(aim + Math.cos(at * Math.PI / 6) * 24, stage[2], 42 + Math.sin(at * Math.PI / 6) * 16)).flat();
}

//how far somebody so tall has walked in the time since he left, in pixels; nobody turns to go before his stay is over
function gone(since, stays, tall, pace) {
	return strolled(Math.max(0, since - stays), pace) * tall / 54;
}

//those from the very back turn and walk away past the side of the picture
function paintNearLeaving(context, time) {
	for (const { x, top, stays, look } of onlookers) {
		const way = gone(time - everybodyLeft, stays, onlookerTall, 0.6);
		if (way > 0 && x + way < aside + 20)
			paintPerson(context, x + way, top + onlookerTall, onlookerTall, look, { dir: 'E', walk: walked(way, onlookerTall) });
	}
}

//what moves here: the lights over the stage, the number of tickets, the crowd with its cameras, which walks away in the end, and
//confetti while the draw is on
function paintLife(context, time, g) {
	const started = g.flag('drawStarted'),
		sinceImpatient = started && !g.flag('crowdWaits') ? time - impatientLeft : 0,
		sinceEnd = g.flag('wonComputer') ? time - everybodyLeft : 0,
		standing = [],
		[x, y] = place(started ? -103 : -98, 119, 137);

	for (const [index, [right, color]] of lamps.entries()) {
		const aim = Math.max(26, Math.min(274, right + Math.sin(time / 1300 + index * 1.4) * 60));
		polygon(context, [...spot(right - 3, 131, 8), ...spot(right + 3, 131, 8), ...spot(aim + 24, stage[2], 42), ...spot(aim - 24, stage[2], 42)],
			fade(color, started ? 0.2 : 0.12));

		polygon(context, pool(aim), fade(color, started ? 0.35 : 0.2));
	}

	//the number blinks while one ticket is missing
	if (started || time % 1400 < 1000)
		lettering(context, started ? '1000' : '999', x, y, '#ff3828', 0, 2);

	for (const person of crowd) {
		const { x, y, tall, look, impatient, child, hand, beat } = person,
			way = gone(impatient ? sinceImpatient : sinceEnd, beat * 200, tall, 0.8 + beat / 20),
			walks = way > 0;

		if (x + way > aside)
			continue;

		if (!walks)
			standing.push(person);

		const left = x + Math.round(walks ? way : Math.sin(time / 800 + beat) * 0.7),
			dir = walks ? 'E' : 'N',
			raises = !walks && hand && !child && (time / 2600 + beat) % 3 < 1.4;

		ellipse(context, left, y, Math.round(tall / 6), 2, '#1a162250');
		paintPerson(context, left, y, tall, look, { dir, walk: walks ? walked(way, tall) : null, pose: raises ? 'raises' : null });
		if (child) {
			//on his shoulders
			const seat = y - tall * 0.71;
			paintPerson(context, left, seat + tall * 0.24, tall * 0.62, shouldered, { dir, low: seat + 2 });
		}
	}

	const flash = time % (started ? 1700 : 4700);
	if (flash < 130 && standing.length) {
		const { x, y, tall } = standing[Math.floor(time / (started ? 1700 : 4700)) * 7 % standing.length];
		ellipse(context, x, y - tall - 2, 8, 8, '#ffffff80');
		ellipse(context, x, y - tall - 2, 3, 3, '#ffffff');
	}

	if (started)
		paintConfetti(context, time, sinceEnd);
}

//no more of it falls once the draw is over
function paintConfetti(context, time, sinceEnd) {
	const random = seeded(3);
	for (let piece = 0; piece < 46; piece++) {
		const x = 150 + random() * 168,
			speed = 0.012 + random() * 0.012,
			fall = (time * speed + random() * 120) % 120,
			color = ['#f8e040', '#ff5080', '#50c0ff', '#70e070', '#ffffff'][piece % 5];

		if (sinceEnd * speed > fall)
			continue;

		rect(context, Math.round(x + Math.sin(time / 400 + piece) * 3), 24 + Math.round(fall), 1 + Math.floor(time / 200 + piece) % 2, 1, color);
	}
}

//it lies open, with a card in it and no money
function paintWallet(context) {
	polygon(context, [158, 190, 165, 189, 172, 190, 172, 196, 165, 195, 158, 196], '#4a2c18');
	polygon(context, [159, 191, 164, 190, 164, 194, 159, 195], '#7a4c2c');
	polygon(context, [166, 190, 171, 191, 171, 195, 166, 194], '#7a4c2c');
	rect(context, 167, 192, 4, 2, '#d8e8d0');
	rect(context, 165, 189, 1, 6, '#2a180c');
}
