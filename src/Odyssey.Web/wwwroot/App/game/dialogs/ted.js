//Ted Johnson on Ruská, a faithful LucasArts fan. Both companies have to be named before he comes along to Silver's.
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
					run: g => g.say('ted', 'Silver? That Sierra fanatic? New games from whom?')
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
						await g.say('ted', 'LucasArts? Silver? He swore he would never touch a LucasArts game.');
						await g.say('ted', 'Has he finally seen the light?');
						g.setFlag('saidLucasArts');
					}
				},
				{
					id: 'sierra',
					text: 'Sierra.',
					when: g => !g.flag('saidSierra'),
					run: async g => {
						await g.say('ted', 'Sierra. Of course. More ways to die every five minutes.');
						g.setFlag('saidSierra');
					}
				},
				{
					id: 'origin',
					text: 'Origin.',
					when: g => !both(g),
					end: true,
					run: g => g.say('ted', 'Origin? There are only two companies, pal. LucasArts and the wrong one.')
				},
				{
					id: 'go',
					text: 'Come and see for yourself.',
					when: both,
					end: true,
					run: async g => {
						await g.say('ted', 'LucasArts and Sierra on one shelf? This I have to see.');
						await g.say('ted', 'Somebody has to tell him which one is better. Let\'s go.');
						g.setFlag('tedComing');
						g.actor('ted').room = null;
					}
				}
			]
		}
	}
};
