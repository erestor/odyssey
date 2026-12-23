//Napoleon of Excalibur, the first contact: no puzzle, every choice leads on.
export default {
	id: 'napoleon',
	nodes: {
		root: {
			options: [
				{
					id: 'formerly',
					text: 'napoleon.napoleonFormerlyOfExcalibur', //Napoleon, formerly of Excalibur?
					once: true,
					run: async g => {
						await g.say('napoleon', 'napoleon.formerlyExcaliburWasEmpire'); //Formerly. Excalibur was an empire, and I left it. I abdicated.
						await g.say('napoleon.youAreTaller'); //You are taller than I expected.
						await g.say('napoleon', 'napoleon.everybodySaysThat'); //Everybody says that.
					}
				},
				{
					id: 'letter',
					text: 'napoleon.youWroteToMacrospore', //You wrote to Macrospore.
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('formerly'),
					run: async g => {
						await g.say('napoleon', 'napoleon.iNeverWroteToAnybody'); //I never wrote to anybody.
						await g.say('napoleon.itsSignedNapoleon'); //It's signed Napoleon.
						await g.say('napoleon', 'napoleon.plentyOfPeopleAreNapoleon'); //Plenty of people are Napoleon. Ask any doctor.
					}
				},
				{
					id: 'games',
					text: 'napoleon.whereDoesExcaliburGet', //Where does Excalibur get its games?
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('letter'),
					run: async g => {
						await g.say('napoleon', 'napoleon.ohAllRightStaffGet'); //Oh, all right. The staff get every game before it is released. For free.
						await g.say('napoleon', 'napoleon.nobodyAsksWhere'); //Nobody asks where from. I asked once. The next day my modem was dead.
					}
				},
				{
					id: 'others',
					text: 'napoleon.whoElseCouldTellMe', //Who else could tell me more?
					once: true,
					when: g => g.state.dialogs.napoleon.chosen.includes('games'),
					run: async g => {
						await g.say('napoleon', 'napoleon.tedJohnsonWalksAroundRuska'); //Ted Johnson walks around Ruská all day. And Silver, in his block of flats.
						await g.say('napoleon', 'napoleon.theyKnowNothingButThey'); //They know nothing, but they know it loudly.
						g.setFlag('metNapoleon');
					}
				},
				{
					id: 'tired',
					text: 'napoleon.youLookTired', //You look tired.
					when: g => g.flag('metNapoleon'),
					end: true,
					run: async g => {
						await g.say('napoleon', 'napoleon.iHaveSleptBadlySince'); //I have slept badly since my exile.
						await g.say('napoleon.soHaveISincePlane'); //So have I. Since the plane, anyway.
						g.setFlag('tired');
					}
				},
				{
					id: 'bye',
					text: 'napoleon.illComeBackLater', //I'll come back later.
					end: true,
					run: g => g.say('napoleon', 'napoleon.ifIAmStillHere') //If I am still here.
				}
			]
		}
	}
};
