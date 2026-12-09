//the quarrel at Silver's: taking sides only makes it worse, until Silver lets Dolphine's name slip.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
async function worse(g) {
	const sides = (g.flag('quarrelSides') ?? 0) + 1;
	g.setFlag('quarrelSides', sides);
	if (sides < 2)
		return;

	await g.say('silver', 'Even Dolphine says Sierra is better!');
	await g.say('ted', 'Dolphine says that because Sierra...');
	await g.say('ted', '...');
	g.setFlag('heardDolphine');
}

export default {
	id: 'quarrel',
	nodes: {
		root: {
			options: [
				{
					id: 'ted',
					text: 'Ted is right. Dying every five minutes is no fun.',
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('silver', 'No fun? It\'s called a challenge! LucasArts games play themselves!');
						await g.say('ted', 'At least you can finish them without a box of save disks!');
						await worse(g);
					}
				},
				{
					id: 'silver',
					text: 'Silver has a point. Danger keeps you awake.',
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('ted', 'Awake? You walk three steps in Space Quest and a rock falls on you!');
						await g.say('silver', 'And in Monkey Island you can\'t even drown! Where\'s the tension?');
						await worse(g);
					}
				},
				{
					id: 'tetris',
					text: 'Can\'t we all just play Tetris?',
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('ted', 'Stay out of this!');
						await g.say('silver', 'Stay out of this!');
						await worse(g);
					}
				},
				{
					id: 'dolphine',
					text: 'Who is Dolphine?',
					when: g => g.flag('heardDolphine'),
					end: true,
					run: async g => {
						await g.say('ted', 'Dolphine? The big shot. Everybody knows that.');
						await g.say('silver', 'Big shot? He lives in a shack! Here, the address. Go and see for yourself.');
						await g.say('ted', 'I\'m going home. Sierra. Unbelievable.');
						g.setFlag('knowsDolphine');
						const ted = g.actor('ted');
						await g.walk(24, 176, 'ted');
						ted.room = 'ruska';
						ted.x = 140;
						ted.y = 176;
					}
				},
				{
					id: 'bye',
					text: 'I\'ll let you two talk.',
					end: true
				}
			]
		}
	}
};
