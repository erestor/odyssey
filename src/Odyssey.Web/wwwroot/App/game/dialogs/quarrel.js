import { leaveFlat } from '../rooms/silver-flat.js';

//the quarrel at Silver's: taking sides only makes it worse, until Silver lets Dolphine's name slip.
async function worse(g) {
	const sides = (g.flag('quarrelSides') ?? 0) + 1;
	g.setFlag('quarrelSides', sides);
	if (sides < 2)
		return;

	await g.say('silver', 'quarrel.evenDolphineSaysSierra'); //Even Dolphine says Sierra is better!
	await g.say('ted', 'quarrel.dolphineSaysThatBecauseSierra'); //Dolphine says that because Sierra...
	await g.say('ted', 'quarrel.ellipsis'); //...
	g.setFlag('heardDolphine');
}

export default {
	id: 'quarrel',
	nodes: {
		root: {
			options: [
				{
					id: 'ted',
					text: 'quarrel.tedIsRightDyingEvery', //Ted is right. Dying every five minutes is no fun.
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('silver', 'quarrel.noFunItsCalledChallenge'); //No fun? It's called a challenge! LucasArts games play themselves!
						await g.say('ted', 'quarrel.atLeastYouCanFinish'); //At least you can finish them without a box of save disks!
						await worse(g);
					}
				},
				{
					id: 'silver',
					text: 'quarrel.silverHasPointDangerKeeps', //Silver has a point. Danger keeps you awake.
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('ted', 'quarrel.awakeYouWalkThreeSteps'); //Awake? You walk three steps in Space Quest and a rock falls on you!
						await g.say('silver', 'quarrel.andInMonkeyIslandYou'); //And in Monkey Island you can't even drown! Where's the tension?
						await worse(g);
					}
				},
				{
					id: 'tetris',
					text: 'quarrel.cantWeAllJustPlay', //Can't we all just play Tetris?
					when: g => !g.flag('heardDolphine'),
					run: async g => {
						await g.say('ted', 'quarrel.stayOutOfThis'); //Stay out of this!
						await g.say('silver', 'quarrel.stayOutOfThis'); //Stay out of this!
						await worse(g);
					}
				},
				{
					id: 'dolphine',
					text: 'quarrel.whoIsDolphine', //Who is Dolphine?
					when: g => g.flag('heardDolphine'),
					end: true,
					run: async g => {
						await g.say('ted', 'quarrel.dolphineBigShotEverybodyKnows'); //Dolphine? The big shot. Everybody knows that.
						await g.say('silver', 'quarrel.bigShotHeLives'); //Big shot? He lives in a shack! Here, the address. Go and see for yourself.
						await g.say('ted', 'quarrel.imGoingHomeSierraUnbelievable'); //I'm going home. Sierra. Unbelievable.
						g.setFlag('knowsDolphine');
						const ted = g.actor('ted');
						await leaveFlat(g, ted);
						ted.room = 'ruska';
						ted.x = 108;
						ted.y = 176;
						ted.dir = 'W';
					}
				},
				{
					id: 'bye',
					text: 'quarrel.illLetYouTwoTalk', //I'll let you two talk.
					end: true
				}
			]
		}
	}
};
