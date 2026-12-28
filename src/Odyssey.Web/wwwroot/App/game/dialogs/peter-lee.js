//Peter Lee at the end of the shelf: he knows nothing about Olda, but names the two simmers, and signs a cheque for the bill
const named = g => g.flag('knowsSimmers');

export default {
	id: 'peterLee',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'peterLee.whereDoesMrOldaLive', //Where does Mr. Olda live?
					once: true,
					run: g => g.say('peterLee', 'peterLee.oldaNeverHeardOfHim') //Olda? Never heard of him. He's my boss. Never heard of him.
				},
				{
					id: 'who',
					text: 'peterLee.whoWouldKnow', //Who would know?
					when: g => !named(g),
					run: async g => {
						await g.say('peterLee', 'peterLee.simmersTwoSimulatorManiacsPenguin'); //Simmers. Two simulator maniacs, Penguin and Bob. They know every rivet of every plane.
						await g.say('peterLee', 'peterLee.penguinLivesAtNoveButovice'); //Penguin lives at Nové Butovice, in a house like a penguin. Bob has a shack by Radlická. Heats it with a fireplace.
						await g.say('peterLee', 'peterLee.theyWontTalkToYou'); //They won't talk to you, of course. Nobody will. Olda's orders. Except me. I'm a master.
						g.setFlag('knowsSimmers');
						await g.say('barman', 'peterLee.gentlemenBill'); //Gentlemen. The bill.
						g.setFlag('billDue');
						await g.say('peterLee.sixDrinksOnMyTab'); //Six drinks on my tab. And my wallet is for other things.
					}
				},
				{
					id: 'simmers',
					text: 'peterLee.whereDoPenguinAndBob', //Where do Penguin and Bob live again?
					when: named,
					run: g => g.say('peterLee', 'peterLee.penguinAtNoveButovicePenguin') //Penguin at Nové Butovice, the penguin house. Bob by Radlická, the shack with the smoke.
				},
				{
					id: 'cheque',
					text: 'peterLee.aboutBillMaster', //About the bill, master...
					when: g => g.flag('billDue') && !g.has('cheque'),
					goto: 'cheque',
					run: g => g.say('peterLee', 'peterLee.billMasterDoesNotSee') //The bill? A master does not see bills. They are beneath him.
				},
				{
					id: 'bye',
					text: 'peterLee.restMaster', //Rest, master.
					end: true,
					run: g => g.say('peterLee', 'peterLee.masterRestsNotSleepsRests') //Master... rests. Not sleeps. Rests.
				}
			]
		},
		cheque: {
			options: [
				{
					id: 'invited',
					text: 'peterLee.butYouWereDrinking', //But you were drinking.
					run: g => g.say('peterLee', 'peterLee.masterDoesNotDrinkMaster') //A master does not drink. A master is poured for.
				},
				{
					id: 'split',
					text: 'peterLee.weCouldSplitIt', //We could split it.
					run: g => g.say('peterLee', 'peterLee.masterDoesNotSplitExcept') //A master does not split. Except boards. With his hand. Hai!
				},
				{
					id: 'flourish',
					text: 'peterLee.theySayTrueMasterSigns', //They say a true master signs a cheque in one stroke.
					end: true,
					run: signCheque
				},
				{
					id: 'back',
					text: 'peterLee.neverMind', //Never mind.
					goto: 'root'
				}
			]
		}
	}
};

async function signCheque(g) {
	await g.say('peterLee', 'peterLee.oneStrokeOneStrokeWatch'); //One stroke? ONE stroke? Watch the master.
	await g.cutscene(async () => {
		const flourish = g.narrate('peterLee.peterLeeSignsCheque'); //Peter Lee signs a cheque with a kung fu flourish...
		g.pose('raisesPen', 'peterLee');
		await g.wait(700);
		g.sound('pencil');
		g.pose('signs', 'peterLee');
		await g.wait(500);
		g.pose('presents', 'peterLee');
		await g.wait(900);
		await flourish;
		g.give('cheque');
		g.pose('sways', 'peterLee');
		await g.wait(900);
		g.face('W', 'peterLee');
		g.pose('nods', 'peterLee');
		await g.wait(300);
		g.pose('sleeps', 'peterLee');
		g.sound('thud');
		await g.wait(400);
		g.sound('snore');
		await g.narrate('peterLee.andFallsAsleepOnBar'); //...and falls asleep on the bar.
	});
	g.setFlag('peterLeeAsleep');
}
