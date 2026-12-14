//Irena in her room: too much of a fan to obey Olda, she knows nothing, but trades Peter Lee for the story of the bust
const told = g => g.flag('toldStory');

//the bust, told straight or embellished; she catches every exaggeration, which changes only the jokes
const beats = [
	{
		straight: 'A gang on Cejl took my wallet and my briefcase. Tear gas got them back.',
		tall: 'Twenty Black Sheriffs jumped me. I fought them off with my bare hands.',
		reply: 'Tear gas. A nice inventory puzzle.',
		caught: 'There were two of them. It was in the papers.'
	},
	{
		straight: 'The Pirate locked himself in, so I called the Software Police.',
		tall: 'The Pirate had a steel door. I kicked it in.',
		reply: 'Calling in help. Classic.',
		caught: 'You rang his bell. The neighbours told the papers.'
	},
	{
		straight: 'The officers bought a game from him, and the hood came down.',
		tall: 'He pulled a laser pistol on me. I disarmed him with one move.',
		reply: 'And a reveal at the end. I love a reveal.',
		caught: 'He pulled a receipt book. Page three, with a photo.'
	}
];

async function tellStory(g) {
	await g.say('irena', 'From the beginning. And don\'t leave out the puzzles.');
	for (const beat of beats) {
		const tall = await g.choose([beat.straight, beat.tall], { shuffle: true }) === 1;
		await g.say(tall ? beat.tall : beat.straight);
		await g.say('irena', tall ? beat.caught : beat.reply);
	}

	await g.say('irena', 'Good puzzles. Weak ending.');
	await g.say('Weak? He went to prison.');
	await g.say('irena', 'Exactly. No twist.');
	await tellPeterLee(g);
	g.setFlag('toldStory');
	g.setFlag('knowsPeterLee');
}

function tellPeterLee(g) {
	return g.say('irena', [
		'Peter Lee. He covers beat-\'em-ups and claims to be a kung fu master. His bar is on Anděl.',
		'He drinks for the magazine. Professionally.'
	]);
}

export default {
	id: 'irena',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					when: g => !told(g),
					run: async g => {
						await g.say('irena', 'No idea. Nobody at Score knows. He moves more often than he meets a deadline.');
						await g.say('irena', 'But Peter Lee knows two simulator maniacs. Simmers know every rivet of everything.');
						await g.say('irena', 'I\'ll tell you where to find him. For the whole story of the bust.');
						await tellStory(g);
					}
				},
				{
					id: 'peterLee',
					text: 'Where do I find Peter Lee again?',
					when: told,
					run: tellPeterLee
				},
				{
					id: 'walkthrough',
					text: 'What are you writing?',
					once: true,
					run: async g => {
						await g.say('irena', 'A walkthrough. People get stuck on the easiest things.');
						await g.say('Imagine that.');
					}
				},
				{
					id: 'orders',
					text: 'Olda told you to tell me nothing.',
					once: true,
					run: g => g.say('irena', 'He did. But I can\'t tell you what I don\'t know. That\'s my favourite kind of puzzle.')
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('irena', 'Good luck. Try everything on everything.')
				}
			]
		}
	}
};
