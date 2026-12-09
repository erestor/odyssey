//Colonel Campbell on the terrace of Elba: polite, bored, and fond of Marinel.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
export default {
	id: 'campbell',
	nodes: {
		root: {
			options: [
				{
					id: 'door',
					text: 'Why do you keep watching that door?',
					run: g => g.say('campbell', 'Orders, sir. The Emperor might leave without saying goodbye. Most impolite.')
				},
				{
					id: 'lady',
					text: 'You seem far away, Colonel.',
					run: async g => {
						await g.say('campbell', 'There is a lady in Italy, sir. I keep her letter in my diary.');
						await g.say('campbell', 'She never writes first.');
					}
				},
				{
					id: 'sea',
					text: 'Lovely view of the sea.',
					run: g => g.say('campbell', 'Isn\'t it? I look at it now and then. Through the spyglass. For ships, you understand.')
				},
				{
					id: 'bye',
					text: 'Good day, Colonel.',
					end: true,
					run: g => g.say('campbell', 'Good day, sir. Do come again. It is terribly dull here.')
				}
			]
		}
	}
};
