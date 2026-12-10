//the keeper of the Score stand at Invex, open in both acts. He gives Irena's address, the seed of Act 2.
//the lines are drafts from docs/ACT1.md and docs/ACT2.md, to be rewritten in the dialog pass
export default {
	id: 'keeper',
	nodes: {
		root: {
			options: [
				{
					id: 'writers',
					text: 'Who writes for Score?',
					run: async g => {
						await g.say('keeper', 'Everybody who can hold a joystick. The youngest is Irena.');
						await g.say('keeper', 'She reviews adventure games and rates everything by its puzzles. Even the editor\'s jokes.');
					}
				},
				{
					id: 'irena',
					text: 'Where could I find Irena?',
					once: true,
					when: g => g.state.dialogs.keeper.chosen.includes('writers'),
					run: async g => {
						await g.say('keeper', 'In Prague, in a family house by Skalka. Tell her the stand sent you.');
						await g.say('Skalka, Prague. I\'ll remember that.');
						g.setFlag('knowsIrena');
					}
				},
				{
					id: 'issue',
					text: 'Can I have a copy?',
					run: g => g.say('keeper', 'Subscribers only, sorry.')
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
