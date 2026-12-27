//the dream of Elba: Marinel gets rid of Colonel Campbell with a forged letter, so that the Emperor can talk

const seaTime = 8000; //long enough to walk to the diary

//when Marinel last talked the colonel into looking at the sea; it passes in a few seconds, so it is not kept in the saved game
let seaShown = -Infinity;

//every now and then, and when Marinel praises the view, the colonel looks at the sea through his spyglass for a few seconds,
//and only then can his diary be read
export function watchingSea(g) {
	const since = g.time - seaShown;
	return since >= 0 && since < seaTime || Math.floor(g.time / 5000) % 3 === 2;
}

export function showSea(g) {
	seaShown = g.time;
}

//the parts of the colonel's departure, by the time each of them ends: the boat rows to the shore and waits there, brings him to the ship,
//the sails are set, the ship turns round, and it sails away for Italy
export const departure = { ashore: 1600, waiting: 2400, aboard: 4800, sails: 6600, turned: 8800, gone: 19000 };

//when the ship last left; only the picture depends on it, so it is not kept in the saved game
let shipLeft = -Infinity;

//how long the ship has been leaving, or null when it is not
export function leavingFor(g) {
	const since = g.time - shipLeft;
	return g.flag('campbellGone') && since >= 0 && since < departure.gone ? since : null;
}

//the three messages in the lady's hand, in the order offered when forging the letter
export const messages = ['elba.iAmTerriblyIllCome', 'elba.iHaveFoundYourOther', 'elba.myHusbandIsAway']; //I am terribly ill, come quickly. | I have found your other letters. | My husband is away.

//paper used on the diary while the colonel is not looking: a letter in the lady's hand, with one of three messages
export async function forgeLetter(g) {
	if (!watchingSea(g)) {
		await g.say('elba.notWhileHeIsWatching'); //Not while he is watching me.
		return;
	}

	if (!g.flag('readDiary')) {
		await g.say('elba.iWouldNeedToKnow'); //I would need to know her hand first.
		return;
	}

	const choice = await g.choose([...messages, 'elba.neverMind'], { shuffle: messages.length }); //Never mind.
	if (choice === messages.length)
		return;

	g.sound('pencil');
	g.take('forgedLetter');
	g.take('sealedLetter');
	g.give('forgedLetter');
	g.setFlag('letterMessage', choice);
	await g.say([messages[choice], 'elba.inHerVeryOwnHand']); //In her very own hand. Nearly.
}

export async function deliverLetter(g) {
	const message = g.flag('letterMessage');
	g.take('sealedLetter');
	await g.say('campbell', 'elba.letterFromHerSheWrote'); //A letter! From her! She wrote first!
	if (message === 0) {
		await g.say('campbell', 'elba.illPoorThingIShall'); //Ill? Poor thing. I shall send a doctor at once.
		await g.say('elba.notQuiteWhatIHoped'); //Not quite what I hoped for.
		return;
	}

	if (message === 1) {
		await g.cutscene(async () => {
			await g.say('campbell', 'elba.myOtherLettersExcuseMe'); //My other letters? Excuse me, sir.
			await g.walk(310, 168, 'campbell');
			g.actor('campbell').visible = false;
			await g.say('elba.heHasLockedHimself'); //He has locked himself in his room. On the wrong side of the door.
			await g.wait(1500);
			g.actor('campbell').visible = true;
			await g.walk(210, 168, 'campbell');
			g.actor('campbell').face('W');
			await g.say('campbell', 'elba.iHaveThoughtItOver'); //I have thought it over. She cannot have found them. I burned them.
		});
		return;
	}

	await g.cutscene(async () => {
		await g.say('campbell', 'elba.herHusbandIsAway'); //Her husband is away! I must sail for Italy at once!
		const start = g.time,
			until = moment => g.wait(Math.max(0, start + moment - g.time));

		shipLeft = start;
		g.setFlag('campbellGone');
		await g.walk(310, 168, 'campbell');
		g.actor('campbell').visible = false;
		g.face({ x: 252, y: g.player.y });
		await until(departure.aboard);
		g.sound('creak');
		await until(departure.turned + 1000);
		await g.say('elba.bonVoyageColonel'); //Bon voyage, Colonel.
	});
}

//the Emperor packs for his return, and the handshake wakes Marinel at home
export async function endDream(g) {
	await g.say('emperor', 'elba.atLastNowToFrance'); //At last! Now, to France.
	await g.say('emperor', 'elba.letMeTellYouHow'); //Let me tell you how to rule from far away, young man. Give your marshals gifts they cannot refuse...
	await g.say('emperor', 'elba.andTheyCanNeverSpeak'); //...and they can never speak against you.
	await g.say('emperor', 'elba.thankYouSirFranceWill'); //Thank you, sir. France will not forget you.
	await g.say('elba.heShakesMyHand'); //He shakes my hand. And shakes it. And shakes it...
	g.setFlag('dreamDone');
	g.state.inventory = g.flag('dreamStash') ?? [];
	g.setFlag('dreamStash', null);
	await g.goTo('house', 'bed');
	await g.say('elba.andIAmShakingBedpost'); //...and I am shaking the bedpost. What a dream.
}
