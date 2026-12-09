//Haquel P. Tickwa in the pile of leaves: "There's nobody here" until Marinel tells him that Kleinert named the dark force and died.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const talks = g => g.flag('haquelTalks');

async function postcard(g) {
	await g.say('haquel', 'His last postcard. Read it.');
	await g.say('"The people here only trust a man whose fire burns red. I wish I had paid attention in chemistry. Dundy."');
}

export default {
	id: 'haquel',
	nodes: {
		root: {
			options: [
				{
					id: 'hello',
					text: 'Hello?',
					when: g => !talks(g),
					run: g => g.say('haquel', 'There\'s nobody here.')
				},
				{
					id: 'leaves',
					text: 'Nice pile of leaves.',
					when: g => !talks(g),
					run: g => g.say('haquel', 'There\'s nobody here. Go away.')
				},
				{
					id: 'kleinert',
					text: 'Kleinert named the dark force. And died.',
					when: g => !talks(g) && g.flag('kleinertDead'),
					run: async g => {
						await g.say('haquel', 'Kleinert... dead? Then it is true. It got him too.');
						await g.say('haquel', 'My friend Dundy wanted to expose the Pirate. He fled to Brazil, to write in safety.');
						await g.say('haquel', 'The Pirate\'s hired terrorists found him anyway. They are holding him in the jungle.');
						g.setFlag('haquelTalks');
					}
				},
				{
					id: 'help',
					text: 'How can I help Dundy?',
					when: g => talks(g) && !g.flag('haquelPaid'),
					run: async g => {
						await postcard(g);
						await g.say('haquel', 'Bring him back. I\'ll pay. Here, a ticket to Brazil. Some cash for the way, and a coin for emergencies.');
						g.give('brazilTicket');
						g.give('cash');
						g.give('coin');
						await g.say('Do you keep a bank in there?');
						await g.say('haquel', 'The Pirate never looks in leaves.');
						g.setFlag('haquelPaid');
					}
				},
				{
					id: 'postcard',
					text: 'Can I see the postcard again?',
					when: g => g.flag('haquelPaid'),
					run: postcard
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('haquel', 'There\'s nobody here.')
				}
			]
		}
	}
};
