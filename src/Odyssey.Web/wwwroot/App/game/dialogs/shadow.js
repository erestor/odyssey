//Shadow of the Beast in his hall, back for his umbrella, with "format c:" waiting for Enter on his computer
const stage = g => g.flag('format');

export default {
	id: 'shadow',
	nodes: {
		root: {
			options: [
				{
					id: 'pirate',
					text: 'shadow.whereIsPirate', //Where is the Pirate?
					when: g => !stage(g),
					run: g => g.say('shadow', 'shadow.pirateIDontKnowAny') //Pirate? I don't know any pirate. I know feathers.
				},
				{
					id: 'threaten',
					text: 'shadow.tellMeWherePirate', //Tell me where the Pirate is, or I press Enter.
					when: g => stage(g) === 'typed' && !g.flag('threatFormat'),
					run: async g => {
						await g.say('shadow', 'shadow.pressItThenDosWill'); //Press it, then. DOS will only ask you to confirm. Nobody confirms.
						g.setFlag('threatFormat');
					}
				},
				{
					id: 'again',
					text: 'shadow.itAskedITypedY', //It asked. I typed Y. One more key. Where is the Pirate?
					when: g => stage(g) === 'confirmed' && !g.flag('shadowLied'),
					run: async g => {
						await g.say('shadow', 'shadow.allRightAllRightCharvatska'); //All right! All right. Charvatská street. The house with the... geraniums.
						await g.say('shadow.illLeaveItJustLike'); //I'll leave it just like this. And I'll be back.
						g.setFlag('shadowLied');
						g.setFlag('knowsCharvatska');
					}
				},
				{
					id: 'liar',
					text: 'shadow.charvatskaWasGrandmotherWithTea', //Charvatská was a grandmother with tea.
					once: true,
					when: g => g.flag('shadowLied') && g.flag('visitedCharvatska') && stage(g) === 'confirmed',
					run: g => g.say('shadow', 'shadow.wasTeaGoodAtLeast') //Was the tea good, at least?
				},
				{
					id: 'bye',
					text: 'shadow.dontTouchThatComputer', //Don't touch that computer.
					end: true,
					run: g => g.say('shadow', 'shadow.iDontDareBreathe') //I don't dare breathe on it.
				}
			]
		}
	}
};
