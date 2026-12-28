//the keeper of the Score stand at Invex, open in both acts. He gives Irena's address, the seed of Act 2.
export default {
	id: 'keeper',
	nodes: {
		root: {
			options: [
				{
					id: 'news',
					text: 'keeper.whatsInNewIssue', //What's in the new issue?
					once: true,
					run: async g => {
						await g.say('keeper', 'keeper.twelvePagesOfDoom'); //Twelve pages of Doom. Our reviewer hasn't slept since.
						await g.say('keeper', 'keeper.andFreePosterPosterSells'); //And a free poster. The poster sells better than the magazine.
					}
				},
				{
					id: 'play',
					text: 'keeper.doYouPlayGamesYourself', //Do you play games yourself?
					once: true,
					run: async g => {
						await g.say('keeper', 'keeper.princeOfPersiaLevelFour'); //Prince of Persia. Level four.
						await g.say('keeper', 'keeper.forTwoYearsNowDont'); //For two years now. Don't tell the editor.
					}
				},
				{
					id: 'fair',
					text: 'keeper.busyFair', //Busy fair?
					once: true,
					run: async g => {
						await g.say('keeper', 'keeper.busyEnoughHalfOfBrno'); //Busy enough. Half of Brno is at the ESCOM stand, hoping to win a computer.
						await g.say('keeper', 'keeper.otherHalfAsksMeWhere'); //The other half asks me where the toilets are.
					}
				},
				{
					id: 'rival',
					text: 'keeper.scoreOrExcaliburWhich', //Score or Excalibur, which is better?
					once: true,
					run: async g => {
						await g.say('keeper', 'keeper.excaliburTheyGiveNinetyPercent'); //Excalibur? They give ninety percent to anything that comes in a big box.
						await g.say('keeper', 'keeper.atScoreWePlayGame'); //At Score we play a game to the end before we review it. Mostly.
					}
				},
				{
					id: 'favourite',
					text: 'keeper.whoseReviewsDoYouLike', //Whose reviews do you like best?
					once: true,
					when: g => g.state.dialogs.keeper.chosen.includes('rival'),
					run: async g => {
						await g.say('keeper', 'keeper.irenasOurYoungestSheRates'); //Irena's. Our youngest. She rates adventures by their puzzles and nothing else.
						await g.say('keeper', 'keeper.sheOnceGaveEditorsJokes'); //She once gave the editor's jokes three out of ten. He still sulks.
					}
				},
				{
					id: 'irena',
					text: 'keeper.whereCouldIFindIrena', //Where could I find Irena?
					once: true,
					when: g => g.state.dialogs.keeper.chosen.includes('favourite'),
					run: async g => {
						await g.say('keeper', 'keeper.notHereSheHatesFairs'); //Not here. She hates fairs. Too many people who never finished Monkey Island.
						await g.say('keeper', 'keeper.sheStaysAtHome'); //She stays at home in Prague, by Skalka, and writes. Tell her the stand sent you.
						await g.say('keeper.skalkaPragueIllRememberThat'); //Skalka, Prague. I'll remember that.
						g.setFlag('knowsIrena');
					}
				},
				{
					id: 'issue',
					text: 'keeper.canIHaveCopy', //Can I have a copy?
					once: true,
					run: async g => {
						await g.say('keeper', 'keeper.subscribersOnlySorry'); //Subscribers only, sorry.
						await g.say('keeper', 'keeper.excaliburGivesTheirsAway'); //Excalibur gives theirs away. That tells you something.
					}
				},
				{
					id: 'bye',
					text: 'keeper.goodbye', //Goodbye.
					end: true,
					run: g => g.say('keeper', 'keeper.scoreMagazineForRealPlayers2') //Score, the magazine for real players!
				}
			]
		}
	}
};
