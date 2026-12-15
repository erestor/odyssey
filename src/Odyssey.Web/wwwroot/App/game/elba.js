//the dream of Elba: Marinel gets rid of Colonel Campbell with a forged letter, so that the Emperor can talk

//every now and then the colonel looks at the sea through his spyglass for a few seconds, and only then can his diary be read
export function watchingSea(g) {
	return Math.floor(g.time / 5000) % 3 === 2;
}

//the three messages in the lady's hand, in the order offered when forging the letter
export const messages = ['I am terribly ill, come quickly.', 'I have found your other letters.', 'My husband is away.'];

//paper used on the diary while the colonel is not looking: a letter in the lady's hand, with one of three messages
export async function forgeLetter(g) {
	if (!watchingSea(g)) {
		await g.say('Not while he is watching me.');
		return;
	}

	if (!g.flag('readDiary')) {
		await g.say('I would need to know her hand first.');
		return;
	}

	const choice = await g.choose([...messages, 'Never mind.'], { shuffle: messages.length });
	if (choice === messages.length)
		return;

	g.sound('pencil');
	g.take('forgedLetter');
	g.take('sealedLetter');
	g.give('forgedLetter');
	g.setFlag('letterMessage', choice);
	await g.say([messages[choice], 'In her very own hand. Nearly.']);
}

export async function deliverLetter(g) {
	const message = g.flag('letterMessage');
	g.take('sealedLetter');
	await g.say('campbell', 'A letter! From her! She wrote first!');
	if (message === 0) {
		await g.say('campbell', 'Ill? Poor thing. I shall send a doctor at once.');
		await g.say('Not quite what I hoped for.');
		return;
	}

	if (message === 1) {
		await g.cutscene(async () => {
			await g.say('campbell', 'My other letters? Excuse me, sir.');
			await g.walk(310, 168, 'campbell');
			g.actor('campbell').visible = false;
			await g.say('He has locked himself in his room. On the wrong side of the door.');
			await g.wait(1500);
			g.actor('campbell').visible = true;
			await g.walk(210, 168, 'campbell');
			g.actor('campbell').face('W');
			await g.say('campbell', 'I have thought it over. She cannot have found them. I burned them.');
		});
		return;
	}

	await g.cutscene(async () => {
		await g.say('campbell', 'Her husband is away! I must sail for Italy at once!');
		await g.walk(310, 168, 'campbell');
		g.actor('campbell').visible = false;
		g.setFlag('campbellGone');
		await g.wait(800);
		await g.say('Bon voyage, Colonel.');
	});
}

//the Emperor packs for his return, and the handshake wakes Marinel at home
export async function endDream(g) {
	await g.say('emperor', 'At last! Now, to France.');
	await g.say('emperor', 'Let me tell you how to rule from far away, young man. Give your marshals gifts they cannot refuse...');
	await g.say('emperor', '...and they can never speak against you.');
	await g.say('emperor', 'Thank you, sir. France will not forget you.');
	await g.say('He shakes my hand. And shakes it. And shakes it...');
	g.setFlag('dreamDone');
	g.state.inventory = g.flag('dreamStash') ?? [];
	g.setFlag('dreamStash', null);
	await g.goTo('house', 'bed');
	await g.say('...and I am shaking the bedpost. What a dream.');
}
