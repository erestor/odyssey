//Napoleon of Excalibur, the first contact: no puzzle, every choice leads on.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
export default {
	id: 'napoleon',
	nodes: {
		root: {
			options: [
				{
					id: 'formerly',
					text: 'Napoleon, formerly of Excalibur?',
					once: true,
					run: async g => {
						await g.say('napoleon', 'Formerly. Excalibur was an empire, and I left it. I abdicated.');
						await g.say('You are taller than I expected.');
						await g.say('napoleon', 'Everybody says that.');
					}
				},
				{
					id: 'letter',
					text: 'You wrote to Macrospore.',
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('formerly'),
					run: async g => {
						await g.say('napoleon', 'I never wrote to anybody.');
						await g.say('It\'s signed Napoleon.');
						await g.say('napoleon', 'Plenty of people are Napoleon. Ask any doctor.');
					}
				},
				{
					id: 'games',
					text: 'Where does Excalibur get its games?',
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('letter'),
					run: async g => {
						await g.say('napoleon', 'Oh, all right. The staff get every game before it is released. For free.');
						await g.say('napoleon', 'Nobody asks where from. I asked once. The next day my modem was dead.');
					}
				},
				{
					id: 'others',
					text: 'Who else could tell me more?',
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('games'),
					run: async g => {
						await g.say('napoleon', 'Ted Johnson walks around Ruská all day. And Silver, in his block of flats.');
						await g.say('napoleon', 'They know nothing, but they know it loudly.');
						g.setFlag('metNapoleon');
					}
				},
				{
					id: 'tired',
					text: 'You look tired.',
					when: g => g.flag('metNapoleon'),
					end: true,
					run: async g => {
						await g.say('napoleon', 'I have slept badly since my exile.');
						await g.say('So have I. Since the plane, anyway.');
						g.setFlag('tired');
					}
				},
				{
					id: 'bye',
					text: 'I\'ll come back later.',
					end: true,
					run: g => g.say('napoleon', 'If I am still here.')
				}
			]
		}
	}
};
