//Dolphine at the peephole: the big shot of Excalibur, bored by visitors. The talk hints at the two bribes that work.
export default {
	id: 'dolphine',
	nodes: {
		root: {
			options: [
				{
					id: 'who',
					text: 'dolphine.areYouDolphine', //Are you Dolphine?
					once: true,
					run: g => g.say('dolphine', ['dolphine.whoWantsToKnowEverybody', 'dolphine.yesIAmBigShot']) //Who wants to know? Everybody wants something from me. | Yes. I am the big shot.
				},
				{
					id: 'excalibur',
					text: 'dolphine.whatDoYouDo', //What do you do at Excalibur?
					run: async g => {
						await g.say('dolphine', 'dolphine.everythingReviewsCoversDiskCoffee'); //Everything. Reviews, covers, the disk, the coffee. Everything.
						await g.say('dolphine', 'dolphine.andMyNameIsNever'); //And my name is never anywhere. Not even in a readme.
					}
				},
				{
					id: 'women',
					text: 'dolphine.busySocialLife', //Busy social life?
					run: async g => {
						await g.say('dolphine', 'dolphine.ladiesOfBrnoKnowMe'); //The ladies of Brno know me. Most of them. Some of them.
						await g.say('dolphine', 'dolphine.butAllBrnoTalksAbout'); //But all Brno talks about one woman now. The one at the Silicon Graphics stand at Invex.
						await g.say('dolphine', 'dolphine.mostBeautifulWomanAtFair'); //The most beautiful woman at the fair.
					}
				},
				{
					id: 'boss',
					text: 'dolphine.whoIsAboveYou', //Who is above you?
					when: g => !g.flag('knowsLudwig'),
					run: async g => {
						await g.say('dolphine', 'dolphine.aboveMeIAmBig'); //Above me? I am the big shot. But say there was somebody.
						await g.say('dolphine', 'dolphine.iWouldNotNameHim'); //I would not name him without something that's worth it to me.
					}
				},
				{
					id: 'bye',
					text: 'dolphine.goodbye', //Goodbye.
					end: true,
					run: g => g.say('dolphine', 'dolphine.finally') //Finally.
				}
			]
		}
	}
};
