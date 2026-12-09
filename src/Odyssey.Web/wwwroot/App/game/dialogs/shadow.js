//Shadow of the Beast in his hall, back for his umbrella, with "format c:" waiting for Enter on his computer
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const stage = g => g.flag('format');

export default {
	id: 'shadow',
	nodes: {
		root: {
			options: [
				{
					id: 'pirate',
					text: 'Where is the Pirate?',
					when: g => !stage(g),
					run: g => g.say('shadow', 'Pirate? I don\'t know any pirate. I know feathers.')
				},
				{
					id: 'threaten',
					text: 'Tell me where the Pirate is, or I press Enter.',
					when: g => stage(g) === 'typed' && !g.flag('threatFormat'),
					run: async g => {
						await g.say('shadow', 'Press it, then. DOS will only ask you to confirm. Nobody confirms.');
						g.setFlag('threatFormat');
					}
				},
				{
					id: 'again',
					text: 'It asked. I typed Y. One more key. Where is the Pirate?',
					when: g => stage(g) === 'confirmed' && !g.flag('shadowLied'),
					run: async g => {
						await g.say('shadow', 'All right! All right. Charvatská street. The house with the... geraniums.');
						await g.say('I\'ll leave it just like this. And I\'ll be back.');
						g.setFlag('shadowLied');
						g.setFlag('knowsCharvatska');
					}
				},
				{
					id: 'liar',
					text: 'Charvatská was a grandmother with tea.',
					when: g => g.flag('shadowLied') && g.flag('visitedCharvatska') && stage(g) === 'confirmed',
					run: g => g.say('shadow', 'Was the tea good, at least?')
				},
				{
					id: 'bye',
					text: 'Don\'t touch that computer.',
					end: true,
					run: g => g.say('shadow', 'I don\'t dare breathe on it.')
				}
			]
		}
	}
};
