//the woman at the door of Orion Systems: she lets nobody look around, and hands over an empty display box to be rid of Marinel
export default {
	id: 'receptionist',
	nodes: {
		root: {
			options: [
				{
					id: 'make',
					text: 'What do you make here?',
					once: true,
					run: g => g.say('receptionist', 'Simulators. That is all I can say. Please don\'t look at anything.')
				},
				{
					id: 'around',
					text: 'Can I look around?',
					once: true,
					run: g => g.say('receptionist', 'No.')
				},
				{
					id: 'plans',
					text: 'Any plans after work?',
					once: true,
					run: async g => {
						await g.say('receptionist', 'Strike Captain. Expert level. Alone.');
						await g.say('receptionist', 'Please don\'t look at me like that. Or at anything else.');
					}
				},
				{
					id: 'sequel',
					text: 'Is there a Strike Captain II coming?',
					once: true,
					when: g => g.flag('knowsStrikeCaptain'),
					run: g => g.say('receptionist', 'I can neither confirm nor deny. Please don\'t look at anything while I don\'t.')
				},
				{
					id: 'box',
					text: 'Could I have an empty Strike Captain box?',
					when: g => g.flag('knowsStrikeCaptain') && !g.flag('gotStrikeBox'),
					run: async g => {
						await g.say('receptionist', [
							'An empty box? We keep a stack of display boxes for the shops.',
							'Here. Take one. The door is behind you.'
						]);
						g.give('strikeCaptainBox');
						g.setFlag('gotStrikeBox');
					}
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('receptionist', 'Goodbye! Mind the glass.')
				}
			]
		}
	}
};
