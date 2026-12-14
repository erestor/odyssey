//Colonel Campbell on the terrace of Elba: polite, bored, and fond of Marinel.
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
						await g.say('campbell', 'There is a lady in Livorno, sir. She wrote to me once.');
						await g.say('campbell', 'I have read it so often the ink is getting tired.');
						await g.say('campbell', 'She never writes first.');
					}
				},
				{
					id: 'sea',
					text: 'Lovely view of the sea.',
					run: async g => {
						await g.say('campbell', 'Isn\'t it? Italy is just over there, sir.');
						await g.say('campbell', 'Not that I look. Much.');
					}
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
