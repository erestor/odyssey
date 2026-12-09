//Ted Johnson on Ruská, a faithful LucasArts fan. Both companies have to be named before he comes along to Silver's.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const both = g => g.flag('saidLucasArts') && g.flag('saidSierra');

export default {
	id: 'ted',
	nodes: {
		root: {
			options: [
				{
					id: 'excalibur',
					text: 'I\'d like to ask you about Excalibur.',
					run: g => g.say('ted', ['Excalibur? Napoleon? Never heard of him.', 'Of either of them.'])
				},
				{
					id: 'games',
					text: 'Silver has great new games.',
					when: g => !g.flag('tedComing'),
					goto: 'company',
					run: g => g.say('ted', 'Silver? New games? From whom?')
				},
				{
					id: 'bye',
					text: 'Never mind.',
					end: true,
					run: g => g.say('ted', 'I never do.')
				}
			]
		},
		company: {
			options: [
				{
					id: 'lucasArts',
					text: 'LucasArts.',
					when: g => !g.flag('saidLucasArts'),
					run: async g => {
						await g.say('ted', 'Silver? LucasArts? Since when? He has no taste.');
						g.setFlag('saidLucasArts');
					}
				},
				{
					id: 'sierra',
					text: 'Sierra.',
					when: g => !g.flag('saidSierra'),
					run: async g => {
						await g.say('ted', 'Sierra! That\'s more like it, the traitor.');
						g.setFlag('saidSierra');
					}
				},
				{
					id: 'origin',
					text: 'Origin.',
					when: g => !both(g),
					end: true,
					run: g => g.say('ted', 'Never heard of them.')
				},
				{
					id: 'go',
					text: 'Come and see for yourself.',
					when: both,
					end: true,
					run: async g => {
						await g.say('ted', 'LucasArts AND Sierra? Silver? This I have to see. Let\'s go.');
						g.setFlag('tedComing');
						g.actor('ted').room = null;
					}
				}
			]
		}
	}
};
