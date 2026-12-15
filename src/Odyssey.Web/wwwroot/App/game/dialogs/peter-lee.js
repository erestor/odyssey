//Peter Lee at the end of the shelf: he knows nothing about Olda, but names the two simmers, and signs a cheque for the bill
const named = g => g.flag('knowsSimmers');

export default {
	id: 'peterLee',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					run: g => g.say('peterLee', 'Olda? Never heard of him. He\'s my boss. Never heard of him.')
				},
				{
					id: 'who',
					text: 'Who would know?',
					when: g => !named(g),
					run: async g => {
						await g.say('peterLee', 'Simmers. Two simulator maniacs, Penguin and Bob. They know every rivet of every plane.');
						await g.say('peterLee', 'Penguin lives at Nové Butovice, in a house like a penguin. Bob has a shack by Radlická. Heats it with a fireplace.');
						await g.say('peterLee', 'They won\'t talk to you, of course. Nobody will. Olda\'s orders. Except me. I\'m a master.');
						g.setFlag('knowsSimmers');
						await g.say('barman', 'Gentlemen. The bill.');
						g.setFlag('billDue');
						await g.say('Six drinks on my tab. And my wallet is for other things.');
					}
				},
				{
					id: 'simmers',
					text: 'Where do Penguin and Bob live again?',
					when: named,
					run: g => g.say('peterLee', 'Penguin at Nové Butovice, the penguin house. Bob by Radlická, the shack with the smoke.')
				},
				{
					id: 'cheque',
					text: 'About the bill, master...',
					when: g => g.flag('billDue') && !g.has('cheque'),
					goto: 'cheque',
					run: g => g.say('peterLee', 'The bill? A master does not see bills. They are beneath him.')
				},
				{
					id: 'bye',
					text: 'Rest, master.',
					end: true,
					run: g => g.say('peterLee', 'Master... rests. Not sleeps. Rests.')
				}
			]
		},
		cheque: {
			options: [
				{
					id: 'invited',
					text: 'But you were drinking.',
					run: g => g.say('peterLee', 'A master does not drink. A master is poured for.')
				},
				{
					id: 'split',
					text: 'We could split it.',
					run: g => g.say('peterLee', 'A master does not split. Except boards. With his hand. Hai!')
				},
				{
					id: 'flourish',
					text: 'They say a true master signs a cheque in one stroke.',
					end: true,
					run: signCheque
				},
				{
					id: 'back',
					text: 'Never mind.',
					goto: 'root'
				}
			]
		}
	}
};

async function signCheque(g) {
	await g.say('peterLee', 'One stroke? ONE stroke? Watch the master.');
	g.sound('pencil');
	await g.narrate('Peter Lee signs a cheque with a kung fu flourish...');
	g.give('cheque');
	g.sound('snore');
	await g.narrate('...and falls asleep on the bar.');
	g.setFlag('peterLeeAsleep');
}
