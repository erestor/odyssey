//Dolphine at the peephole: the big shot of Excalibur, bored by visitors. The talk hints at the two bribes that work.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
export default {
	id: 'dolphine',
	nodes: {
		root: {
			options: [
				{
					id: 'who',
					text: 'Are you Dolphine?',
					once: true,
					run: g => g.say('dolphine', ['Who wants to know? Everybody wants something from me.', 'Yes. I am the big shot.'])
				},
				{
					id: 'excalibur',
					text: 'What do you do at Excalibur?',
					run: async g => {
						await g.say('dolphine', 'Everything. Reviews, covers, the disk, the coffee. Everything.');
						await g.say('dolphine', 'And my name is never anywhere. Not even in a readme.');
					}
				},
				{
					id: 'women',
					text: 'Busy social life?',
					run: async g => {
						await g.say('dolphine', 'The ladies of Brno know me. Most of them. Some of them.');
						await g.say('dolphine', 'But all Brno talks about one woman now. The one at the Silicon Graphics stand at Invex.');
						await g.say('dolphine', 'The most beautiful woman at the fair. And she\'s not even real.');
						await g.say('dolphine', 'I would give anything for a copy of her.');
					}
				},
				{
					id: 'boss',
					text: 'Who is above you?',
					when: g => !g.flag('knowsLudwig'),
					run: async g => {
						await g.say('dolphine', 'Above me? I am the big shot. But say there was somebody.');
						await g.say('dolphine', 'I would not name him without something that\'s worth it to me.');
					}
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('dolphine', 'Finally.')
				}
			]
		}
	}
};
