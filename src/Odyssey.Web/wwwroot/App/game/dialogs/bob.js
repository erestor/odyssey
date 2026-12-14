//Bob trusts only pilots: Marinel has to prove he has flown Zephyr 3.0 to the end, and only its maker can
const proof = [
	'Fly Zephyr 3.0 to the end. Only one in a thousand does.',
	'And don\'t just tell me how it ends. Anybody can read that in a magazine.'
];

export default {
	id: 'bob',
	nodes: {
		root: {
			options: [
				{
					id: 'pilot',
					text: 'I\'m a pilot.',
					when: g => !g.flag('bobWantsProof'),
					run: async g => {
						await g.say('bob', 'Everybody says that. Prove it.');
						await g.say('bob', proof);
						g.setFlag('bobWantsProof');
					}
				},
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					run: g => g.say('bob', g.flag('bobWantsProof') ? 'I talk to pilots. Proven ones.' : 'I talk to pilots. Are you one?')
				},
				{
					id: 'proof',
					text: 'What proof did you want again?',
					when: g => g.flag('bobWantsProof'),
					run: g => g.say('bob', proof)
				},
				{
					id: 'fire',
					text: 'Why the fireplace?',
					once: true,
					run: g => g.say('bob', 'Power is for the computer. Heat is for the fireplace. Nobody mixes them up.')
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('bob', 'Close the door. The heat is expensive. Well, the wood is.')
				}
			]
		}
	}
};
