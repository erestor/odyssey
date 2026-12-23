//Penguin before the forged box: he talks about planes all day, but not about Olda; the planes give away Strike Captain
export default {
	id: 'penguin',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'penguin.whereDoesMrOldaLive', //Where does Mr. Olda live?
					run: g => g.say('penguin', 'penguin.oldasOrdersNoTalkingAbout') //Olda's orders: no talking about Olda. Planes, I talk about all day.
				},
				{
					id: 'planes',
					text: 'penguin.tellMeAboutPlanesThen', //Tell me about planes, then.
					run: async g => {
						await g.say('penguin', [
							'penguin.myFavouriteIsStrikeCaptain', //My favourite is Strike Captain, by Orion Systems. Released on the eleventh of March, 1994.
							'penguin.iKnowEveryReleaseDate' //I know every release date by heart. If they ever made a sequel, I'd know before they did.
						]);
						g.setFlag('knowsStrikeCaptain');
					}
				},
				{
					id: 'interview',
					text: 'penguin.wouldYouGiveScoreInterview', //Would you give Score an interview?
					run: g => g.say('penguin', 'penguin.noOldasOrdersUnless') //No. Olda's orders. Unless it's about planes. It isn't, is it?
				},
				{
					id: 'bye',
					text: 'penguin.goodbye', //Goodbye.
					end: true,
					run: g => g.say('penguin', 'penguin.mindPlanesOnYourWay') //Mind the planes on your way out.
				}
			]
		}
	}
};
