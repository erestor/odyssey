//the keeper of the Score stand at Invex, open in both acts. He gives Irena's address, the seed of Act 2.
export default {
	id: 'keeper',
	nodes: {
		root: {
			options: [
				{
					id: 'news',
					text: 'What\'s in the new issue?',
					run: async g => {
						await g.say('keeper', 'Twelve pages of Doom. Our reviewer hasn\'t slept since.');
						await g.say('keeper', 'And a free poster. The poster sells better than the magazine.');
					}
				},
				{
					id: 'play',
					text: 'Do you play games yourself?',
					run: async g => {
						await g.say('keeper', 'Prince of Persia. Level four.');
						await g.say('keeper', 'For two years now. Don\'t tell the editor.');
					}
				},
				{
					id: 'fair',
					text: 'Busy fair?',
					run: async g => {
						await g.say('keeper', 'Busy enough. Half of Brno is at the ESCOM stand, hoping to win a computer.');
						await g.say('keeper', 'The other half asks me where the toilets are.');
					}
				},
				{
					id: 'rival',
					text: 'Score or Excalibur, which is better?',
					run: async g => {
						await g.say('keeper', 'Excalibur? They give ninety percent to anything that comes in a big box.');
						await g.say('keeper', 'At Score we play a game to the end before we review it. Mostly.');
					}
				},
				{
					id: 'favourite',
					text: 'Whose reviews do you like best?',
					when: g => g.state.dialogs.keeper.chosen.includes('rival'),
					run: async g => {
						await g.say('keeper', 'Irena\'s. Our youngest. She rates adventures by their puzzles and nothing else.');
						await g.say('keeper', 'She once gave the editor\'s jokes three out of ten. He still sulks.');
					}
				},
				{
					id: 'irena',
					text: 'Where could I find Irena?',
					once: true,
					when: g => g.state.dialogs.keeper.chosen.includes('favourite'),
					run: async g => {
						await g.say('keeper', 'Not here. She hates fairs. Too many people who never finished Monkey Island.');
						await g.say('keeper', 'She stays at home in Prague, by Skalka, and writes. Tell her the stand sent you.');
						await g.say('Skalka, Prague. I\'ll remember that.');
						g.setFlag('knowsIrena');
					}
				},
				{
					id: 'issue',
					text: 'Can I have a copy?',
					run: async g => {
						await g.say('keeper', 'Subscribers only, sorry.');
						await g.say('keeper', 'Excalibur gives theirs away. That tells you something.');
					}
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('keeper', 'Score, the magazine for real players!')
				}
			]
		}
	}
};
