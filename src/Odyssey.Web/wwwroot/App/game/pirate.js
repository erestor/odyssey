//the Pirate, the last quest of Act 1: tear gas from the pawnshop for the gang, a pencilled badge, a leaf on his door, two phone calls,
//his own advert and a sting in front of his house
const meetingReady = g => g.flag('calledPirate') && g.flag('calledPolice') && g.flag('boughtPaper');

//the pawnshop window: the water pistol pledged for tear gas on credit, then the debt paid from the wallet and a badge bought.
//Marinel deals only once Ludwig has given the receipt, so the pistol is not pawned before the threat and the wallet not back before the receipt
export async function pawnshop(g) {
	if (g.flag('redeemed')) {
		await g.say('pirate.pawnbrokerTapsSignBuy'); //The pawnbroker taps the sign: "Buy or pawn. No browsing."
		return;
	}

	if (!g.flag('gotReceipt')) {
		await g.say(g.flag('mugged') ? 'pirate.tearGasNotToday' : 'pirate.tearGasAndPoliceBadge'); //Tear gas. Not today. I still need the pistol for Ludwig. | Tear gas and a police badge. Nothing I need. Yet.
		return;
	}

	if (!g.flag('pawned')) {
		await askForCredit(g);
		await g.say('pirate.pledgeWhatHaveIGot'); //A pledge. What have I got that anybody would want?
		return;
	}

	if (!g.has('wallet')) {
		await g.say('pawnbroker', 'pirate.payYourDebtThenWe'); //Pay your debt, then we talk.
		await g.say('pirate.withWhatGangHas'); //With what? The gang has my wallet.
		return;
	}

	await g.say('pirate.myDebtAndPoliceBadge'); //My debt. And the police badge, please.
	await g.say('pawnbroker', 'pirate.badgeCollectorsLoveIt'); //The badge. Collectors love it.
	g.sound('coins');
	g.give('badge');
	await g.say('pawnbroker', 'pirate.andYourPledgeSirVery'); //And your pledge, sir. Very realistic.
	g.give('waterPistol');
	await g.say('pirate.thatsWhatWorriesMe'); //That's what worries me.
	g.setFlag('redeemed');
}

//the water pistol handed in through the opening in the bars; until Ludwig has given the receipt, and once it is back, it is no pledge
export async function pawnPistol(g) {
	if (!g.flag('gotReceipt') || g.flag('redeemed')) {
		await pawnshop(g);
		return;
	}

	if (!g.flag('askedForCredit'))
		await askForCredit(g);

	await g.narrate('pirate.marinelPassesWaterPistolThrough'); //Marinel passes the water pistol through the opening in the bars.
	g.take('waterPistol');
	await g.say('pawnbroker', 'pirate.veryRealisticThatllDo'); //Very realistic. That'll do as a pledge.
	g.give('tearGas');
	g.setFlag('pawned');
}

async function askForCredit(g) {
	await g.say('pirate.tearGasPleaseOnCredit'); //The tear gas, please. On credit.
	await g.say('pawnbroker', 'pirate.creditNeedsPledge'); //Credit needs a pledge.
	g.setFlag('askedForCredit');
}

//the newsstand sells the daily, with the Pirate's own advert on the back; Marinel knows it for his once he has the Pirate's number
export async function buyPaper(g) {
	if (g.flag('boughtPaper')) {
		await g.say('pirate.iHaveTodaysPaperAlready'); //I have today's paper already.
		return;
	}

	if (!g.has('wallet')) {
		await g.say('pirate.noMoneyGangHas'); //No money. The gang has my wallet.
		return;
	}

	await g.say('pirate.dailyPlease'); //The daily, please.
	await g.say('newsagent', 'pirate.thereYouGoSmallAds'); //There you go. Small ads on the back.
	g.sound('coins');
	g.give('newspaper');
	g.setFlag('boughtPaper');
	await readAdvert(g);
}

//the small ads on the back of the daily, also read when the paper is looked at
export async function readAdvert(g) {
	await g.say('pirate.onBackGamesForSale'); //On the back: "Games for sale. Any title. Cash only." And a phone number.
	if (g.flag('knowsPirateNumber'))
		await g.say('pirate.piratesNumberPirateAdvertises'); //The Pirate's number. The Pirate advertises.
}

//the directory gives the Pirate's number once Marinel has read his bell, and the Software Police are on the first page
export async function lookUpPirate(g) {
	await g.say('pirate.nameFromPiratesBellThere'); //The name from the Pirate's bell... there. And on the first page, the Software Police, Brno office.
	await g.say('pirate.twoNumbersOneForEach'); //Two numbers. One for each side.
	if (g.flag('boughtPaper'))
		await g.say('pirate.andHisIsNumber'); //And his is the number from the small ads in my paper. The Pirate advertises.

	g.setFlag('knowsPirateNumber');
}

//The Pirate's door in the street: how far open it is on its way from one place to another, and the Pirate in it, how deep he stands
//behind the front of the house. Only the picture depends on it, and it is shut whenever Marinel comes, so it is not saved;
//the state tells which game it is open in, as another one may be loaded meanwhile.
const shut = { from: 0, to: 0, at: 0, time: 1, deep: null, steps: null, state: null },
	peeks = 0.42, //how far it opens for a crack
	hall = 13; //how deep he stands when he looks out

export const pirateDoor = { ...shut };

export function shutPirateDoor() {
	Object.assign(pirateDoor, shut);
}

export function pirateDoorOpen(g) {
	const { from, to, at, time, state } = pirateDoor;
	return state === g.state ? from + (to - from) * Math.min(1, Math.max(0, g.time - at) / time) : 0;
}

function swingDoor(g, to, time) {
	Object.assign(pirateDoor, { from: pirateDoorOpen(g), to, at: g.time, time, state: g.state });
	return g.wait(time);
}

//the Pirate steps through his door, in or out
async function stepThrough(g, from, to) {
	const time = 450,
		start = g.time;

	g.actor('hoodedPirate').visible = false;
	pirateDoor.steps = { from, to, at: start, time };
	pirateDoor.deep = to;
	await g.wait(time);
	pirateDoor.steps = null;
}

async function slamDoor(g) {
	await swingDoor(g, 0, 130);
	pirateDoor.deep = null;
	g.sound('doorBang');
}

//the booth on Minská calls the safe house, and the Pirate and the Software Police once Marinel has their numbers
export async function phone(g) {
	const calls = [
		{ text: 'pirate.callSafeHouse', run: callHome }, //Call the safe house.
		{ text: 'pirate.callPirate', when: () => g.flag('pirateLocked') && !g.flag('calledPirate'), run: callPirate }, //Call the Pirate.
		{ text: 'pirate.callSoftwarePolice', when: () => !g.flag('calledPolice'), run: callPolice }, //Call the Software Police.
		{ text: 'pirate.hangUp', run: () => g.sound('hangUp') } //Hang up.
	].filter(call => !call.when || g.flag('knowsPirateNumber') && call.when());

	if (calls.length === 2) {
		await callHome(g);
		return;
	}

	await calls[await g.choose(calls.map(call => call.text))].run(g);
}

async function callHome(g) {
	g.sound('dial');
	await g.say('pirate.helloHotlineHomePlease'); //Hello, hotline? Home, please.
	await g.goTo('house', 'booth');
}

async function callPirate(g) {
	if (!g.has('mask')) {
		await g.say('pirate.heKnowsMyVoiceNow'); //He knows my voice now. I need to sound like somebody else.
		return;
	}

	g.pose('phonesMasked');
	g.sound('dial');
	await g.narrate('pirate.marinelSpeaksThroughDolphinMask'); //Marinel speaks through the dolphin mask.
	await g.say('pirate.helloIWantGamesHundred'); //Hello. I want games. A hundred of them. Cash.
	await g.say('hoodedPirate', 'pirate.hundredWhoIsThis'); //A hundred? Who is this?
	await g.say('pirate.buyerWithLotOfFriends'); //A buyer. With a lot of friends.
	await g.say('hoodedPirate', 'pirate.tomorrowAtTwoInFront'); //Tomorrow at two. In front of my house. Bring cash.
	g.sound('hangUp');
	g.pose(null);
	g.setFlag('calledPirate');
	g.take('mask');
	await g.say('pirate.maskHasDoneItsJob'); //The mask has done its job. I leave it in the booth. Somebody will have a nice carnival.
}

async function callPolice(g) {
	g.sound('dial');
	await g.say('pirate.softwarePoliceIHavePirate'); //Software Police? I have a pirate for you. Tomorrow at two, in front of his house.
	await g.say('officer', 'pirate.pirateWellSendTwoOfficers'); //A pirate? We'll send two officers. Plain clothes.
	g.sound('hangUp');
	g.setFlag('calledPolice');
}

//the leaf on his door brings the Pirate rushing home
export async function leaveNote(g) {
	if (!g.flag('knowsPirate')) {
		await g.say('pirate.iDontEvenKnowWho'); //I don't even know who lives here.
		return;
	}

	const pirate = g.actor('hoodedPirate');
	await g.cutscene(async () => {
		await g.narrate('pirate.marinelSticksLeafOnPirates'); //Marinel sticks the leaf on the Pirate's door.
		g.take('leafNote');
		g.setFlag('leftNote');
		await g.narrate('pirate.notTenMinutesLater'); //Not ten minutes later...
		pirate.room = 'houses';
		pirate.x = 330;
		pirate.y = 172;
		pirate.visible = true;
		await g.walk(250, 170, 'hoodedPirate');
		g.face('W', 'hoodedPirate');
		await g.say('hoodedPirate', 'pirate.hundredBlankDisksWhere'); //A hundred blank disks! Where are they?
	});
}

//the pencilled badge does not impress him: no evidence, and he locks himself in
export async function bluff(g, item) {
	if (item !== 'softwareBadge') {
		await g.say('pirate.police'); //Police!
		await g.say('hoodedPirate', 'pirate.policeOfWhatTraffic'); //Police of what? Traffic?
		await g.say('pirate.itNeedsWordSomethingOfficial'); //It needs a word. Something official.
		return;
	}

	await g.cutscene(async () => {
		await g.say('pirate.softwarePoliceYourePirate'); //Software Police. You're a pirate, and you're coming with me.
		await g.say('hoodedPirate', 'pirate.saysWhoYouHaveNo'); //Says who? You have no evidence. Not one disk.
		await g.say('hoodedPirate', 'pirate.goodDayOfficer'); //Good day, officer.
		await g.walk(236, 165, 'hoodedPirate');
		g.face('N', 'hoodedPirate');
		g.sound('door');
		await swingDoor(g, 1, 350);
		await stepThrough(g, -6, hall);
		await slamDoor(g);
		g.setFlag('pirateLocked');
		await g.narrate('pirate.heLocksHimselfIn'); //He locks himself in.
	});
}

//at two o'clock the next day, with both calls made and the paper bought, the officers come and the Pirate sees them first
export async function startMeeting(g) {
	if (!meetingReady(g) || g.flag('meeting'))
		return;

	const pirate = g.actor('hoodedPirate');
	await g.cutscene(async () => {
		await g.narrate('pirate.twoOclockNextDay'); //Two o'clock, the next day.
		placeOfficers(g, 'houses', 330, 157); //on the pavement behind the parked car
		await Promise.all([g.walk(150, 176, 'officer'), g.walk(176, 180, 'officer2')]);
		await g.say('officer', 'pirate.softwarePoliceSomebodyCalledAbout'); //Software Police. Somebody called about a pirate.
		if (g.has('softwareBadge')) {
			await g.say('officer2', 'pirate.andWhatIsThisBadge'); //And what is this badge? "Software"... in pencil?
			await g.say('officer', 'pirate.impersonatingOfficerHandsWhereWe'); //Impersonating an officer. Hands where we can see them.
			await g.say('pirate.waitImOneWhoCalled'); //Wait! I'm the one who called. He lives there.
		}
		pirate.x = 246;
		pirate.y = 170;
		g.sound('creak');
		pirateDoor.deep = hall;
		await swingDoor(g, peeks, 900);
		await g.say('hoodedPirate', 'pirate.customersPolice'); //Customers? ...Police!
		await slamDoor(g);
		await g.narrate('pirate.piratePeeksOutSeesOfficers'); //The Pirate peeks out, sees the officers and slams the door.
		await g.say('officer', 'pirate.heSawUsNowHe'); //He saw us. Now he won't open to anybody in a uniform. Or without one.
	});
	g.setFlag('meeting');
}

export function placeOfficers(g, room, x, y = 176) {
	for (const [id, offset] of [['officer', 0], ['officer2', 26]]) {
		const officer = g.actor(id);
		officer.room = room;
		officer.x = x + offset;
		officer.y = y + offset / 13;
		officer.visible = true;
	}
}

//the officers: the advert, then the money for one game, and the Pirate takes the officer for a customer
export async function briefOfficer(g, item) {
	if (g.flag('arrested')) {
		await g.say('officer', 'pirate.notNowIfILose'); //Not now. If I lose count, I have to start again.
		return;
	}

	if (item === 'newspaper') {
		await g.say('pirate.hisOwnAdvertHeSells'); //His own advert. He sells to anybody with cash. Go and buy a game.
		await g.say('officer', 'pirate.buyWithWhatOurBudget'); //Buy? With what? Our budget is for pencils.
		g.setFlag('showedAdvert');
		return;
	}

	if (item === 'wallet' && g.flag('showedAdvert')) {
		await g.cutscene(sting);
		await g.goTo('pirateLair', 'door');
		return;
	}

	await g.say('officer', g.flag('showedAdvert') ? 'pirate.moneyFirstThenIAm' : 'pirate.weCantGoInWithout'); //Money first. Then I am a customer. | We can't go in without evidence.
}

async function sting(g) {
	const pirate = g.actor('hoodedPirate');
	await g.say('pirate.hereBuyOneGame'); //Here. Buy one game.
	g.take('newspaper');
	await g.walk(226, 168, 'officer');
	g.face('N', 'officer');
	g.sound('doorbell');
	const caption = g.narrate('pirate.officerRingsDoorOpensCrack'); //The officer rings. The door opens a crack.
	pirate.x = 246;
	pirate.y = 170;
	await g.wait(1200);
	g.sound('creak');
	pirateDoor.deep = hall;
	await swingDoor(g, peeks, 900);
	await caption;
	await g.say('hoodedPirate', 'pirate.cashWhichOneDoYou'); //Cash? Which one do you want?
	await g.say('officer', 'pirate.whateverIsNewest'); //Whatever is newest.
	await g.say('hoodedPirate', 'pirate.darkForceNotEven'); //Dark Force. Not even in the shops yet.
	await g.say('officer', 'pirate.softwarePoliceYouAreUnder'); //Software Police. You are under arrest.
	await swingDoor(g, 1, 350);
	await stepThrough(g, hall, -6);
	Object.assign(pirate, { x: 236, y: 165, visible: true });
	pirateDoor.deep = null;
	await g.walk(200, 178, 'hoodedPirate');
	g.setFlag('arrested');
	await g.say('officer', 'pirate.illKeepChangeAndGame'); //I'll keep the change. And the game. Evidence.
	await g.say('officer', 'pirate.andHoodComesDown'); //And the hood comes down.
	unmask(g, pirate);
	await g.narrate('pirate.forFirstTimeMarinelSees'); //For the first time Marinel sees the Pirate's face. An ordinary young man in a cardigan.
	await g.say('pirate.iExpectedMore'); //I expected... more.
}

//the hood comes down: the hooded Pirate gives way to the Pirate with his face showing, who is questioned in the lair
function unmask(g, hooded) {
	const pirate = g.actor('pirate');
	pirate.room = hooded.room;
	pirate.x = hooded.x;
	pirate.y = hooded.y;
	pirate.face(hooded.dir);
	pirate.visible = true;
	hooded.visible = false;
}

//after the confession the officers drive the Pirate away; Marinel goes back to the original job, Mr. Olda, and Act 1 ends in Prague
export async function endAct(g) {
	await g.cutscene(async () => {
		await leadAway(g);
		g.sound('car');
		await g.narrate('pirate.officersDrivePirateAway'); //The officers drive the Pirate away.
		await g.say('pirate.nowMrOlda'); //Now, Mr. Olda.
		await g.narrate('pirate.endOfAct1'); //End of Act 1.
	});
	g.setFlag('act2');
	await g.goTo('house', 'morning');
}

//he gets up from his chair and holds out his hands, and goes out of the door of the lair between the two officers
async function leadAway(g) {
	const pirate = g.actor('pirate'),
		leaves = async (id, delay, x = 92, y = 143) => {
			await g.wait(delay);
			await g.walk(x, y, id);
			g.actor(id).visible = false;
		};

	Object.assign(pirate, { x: 147, y: 172, sitting: false });
	pirate.face('S');
	g.pose('surrenders', 'pirate');
	await Promise.all([g.walk(122, 172, 'officer'), g.walk(174, 172, 'officer2')]);
	g.face('E', 'officer');
	g.face('W', 'officer2');
	await g.wait(700);
	g.sound('door');
	await Promise.all([leaves('officer', 0), leaves('pirate', 450), leaves('officer2', 1100)]);
}
