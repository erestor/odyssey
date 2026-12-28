//Ted Johnson on Ruská, a faithful LucasArts fan. Both companies have to be named before he comes along to Silver's.
const both = g => g.flag('saidLucasArts') && g.flag('saidSierra');

export default {
	id: 'ted',
	nodes: {
		root: {
			options: [
				{
					id: 'excalibur',
					text: 'ted.idLikeToAskYou', //I'd like to ask you about Excalibur.
					once: true,
					run: g => g.say('ted', ['ted.excaliburNapoleonNeverHeard', 'ted.ofEitherOfThem']) //Excalibur? Napoleon? Never heard of him. | Of either of them.
				},
				{
					id: 'games',
					text: 'ted.silverHasGreatNewGames', //Silver has great new games.
					when: g => !g.flag('tedComing'),
					goto: 'company',
					run: g => g.say('ted', 'ted.silverThatSierraFanaticNew') //Silver? That Sierra fanatic? New games from whom?
				},
				{
					id: 'bye',
					text: 'ted.neverMind', //Never mind.
					end: true,
					run: g => g.say('ted', 'ted.iNeverDo') //I never do.
				}
			]
		},
		company: {
			options: [
				{
					id: 'lucasArts',
					text: 'ted.lucasArts', //LucasArts.
					when: g => !g.flag('saidLucasArts'),
					run: async g => {
						await g.say('ted', 'ted.lucasArtsSilverHeSworeHe'); //LucasArts? Silver? He swore he would never touch a LucasArts game.
						await g.say('ted', 'ted.hasHeFinallySeenLight'); //Has he finally seen the light?
						g.setFlag('saidLucasArts');
					}
				},
				{
					id: 'sierra',
					text: 'ted.sierra', //Sierra.
					when: g => !g.flag('saidSierra'),
					run: async g => {
						await g.say('ted', 'ted.sierraOfCourseMoreWays'); //Sierra. Of course. More ways to die every five minutes.
						g.setFlag('saidSierra');
					}
				},
				{
					id: 'origin',
					text: 'ted.origin', //Origin.
					when: g => !both(g),
					end: true,
					run: g => g.say('ted', 'ted.originThereAreOnlyTwo') //Origin? There are only two companies, pal. LucasArts and the wrong one.
				},
				{
					id: 'go',
					text: 'ted.comeAndSeeForYourself', //Come and see for yourself.
					when: both,
					end: true,
					run: async g => {
						await g.say('ted', 'ted.lucasArtsAndSierraOnOne'); //LucasArts and Sierra on one shelf? This I have to see.
						await g.say('ted', 'ted.somebodyHasToTellHim'); //Somebody has to tell him which one is better. Let's go.
						g.setFlag('tedComing');
						const ted = g.actor('ted');
						//both go back over the zebra crossing
						await Promise.all([g.walk(40, 186), g.walk(14, 186, 'ted')]);
						ted.walk([{ x: -20, y: 188 }]); //not g.walk, as he goes on past the side of the screen
						while (ted.walking)
							await g.wait(50);

						ted.room = null;
					}
				}
			]
		}
	}
};
