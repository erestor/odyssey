//the woman at the door of Orion Systems: she lets nobody look around, and hands over an empty display box to be rid of Marinel
export default {
	id: 'receptionist',
	nodes: {
		root: {
			options: [
				{
					id: 'make',
					text: 'receptionist.whatDoYouMakeHere', //What do you make here?
					once: true,
					run: g => g.say('receptionist', 'receptionist.simulatorsThatIsAll') //Simulators. That is all I can say. Please don't look at anything.
				},
				{
					id: 'around',
					text: 'receptionist.canILookAround', //Can I look around?
					once: true,
					run: g => g.say('receptionist', 'receptionist.no') //No.
				},
				{
					id: 'plans',
					text: 'receptionist.anyPlansAfterWork', //Any plans after work?
					once: true,
					run: async g => {
						await g.say('receptionist', 'receptionist.strikeCaptainExpertLevelAlone'); //Strike Captain. Expert level. Alone.
						await g.say('receptionist', 'receptionist.pleaseDontLookAtMe'); //Please don't look at me like that. Or at anything else.
					}
				},
				{
					id: 'sequel',
					text: 'receptionist.isThereStrikeCaptainIi', //Is there a Strike Captain II coming?
					once: true,
					when: g => g.flag('knowsStrikeCaptain'),
					run: g => g.say('receptionist', 'receptionist.iCanNeitherConfirmNor') //I can neither confirm nor deny. Please don't look at anything while I don't.
				},
				{
					id: 'box',
					text: 'receptionist.couldIHaveEmptyStrike', //Could I have an empty Strike Captain box?
					when: g => g.flag('knowsStrikeCaptain') && !g.flag('gotStrikeBox'),
					run: async g => {
						await g.say('receptionist', [
							'receptionist.emptyBoxWeKeepStack', //An empty box? We keep a stack of display boxes for the shops.
							'receptionist.hereTakeOneDoor' //Here. Take one. The door is behind you.
						]);
						g.give('strikeCaptainBox');
						g.setFlag('gotStrikeBox');
					}
				},
				{
					id: 'bye',
					text: 'receptionist.goodbye', //Goodbye.
					end: true,
					run: g => g.say('receptionist', 'receptionist.goodbyeMindGlass') //Goodbye! Mind the glass.
				}
			]
		}
	}
};
