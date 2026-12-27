//Napoleon of Excalibur, the first contact: no puzzle. Who he is and the letter come first, in any order, then the games and the others,
//in any order too, and he gets tired once he has been asked about all of them.
const opening = ['formerly', 'letter'],
	topics = [...opening, 'games', 'others'],
	asked = (g, ids) => ids.every(id => g.state.dialogs.napoleon.chosen.includes(id));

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
					when: g => asked(g, opening),
					run: async g => {
						await g.say('napoleon', 'napoleon.iShouldNotTalkAbout'); //I should not talk about that.
						await g.say('napoleon', 'napoleon.ohAllRightStaffGet'); //Oh, all right. The staff get every game before it is released. For free.
						await g.say('napoleon', 'napoleon.nobodyAsksWhere'); //Nobody asks where from. I asked once. The next day my modem was dead.
					}
				},
				{
					id: 'others',
					text: 'napoleon.whoElseCouldTellMe', //Do you know anybody else from Excalibur?
					once: true,
					when: g => asked(g, opening),
					run: async g => {
						await g.say('napoleon', 'napoleon.tedJohnsonWalksAroundRuska'); //Ted Johnson walks around Ruská all day. And Silver, in his block of flats.
						await g.say('napoleon', 'napoleon.theyKnowNothingButThey'); //They know nothing, but they know it loudly.
					}
				},
				{
					id: 'tired',
					text: 'napoleon.youLookTired', //You look tired.
					when: g => asked(g, topics),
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
