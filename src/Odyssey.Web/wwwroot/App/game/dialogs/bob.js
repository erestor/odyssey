//Bob trusts only pilots: Marinel has to prove he has flown Zephyr 3.0 to the end, and only its maker can
const proof = [
	'bob.flyZephyr30', //Fly Zephyr 3.0 to the end. Only one in a thousand does.
	'bob.andDontJustTellMe' //And don't just tell me how it ends. Anybody can read that in a magazine.
];

export default {
	id: 'bob',
	nodes: {
		root: {
			options: [
				{
					id: 'pilot',
					text: 'bob.imPilot', //I'm a pilot.
					when: g => !g.flag('bobWantsProof'),
					run: async g => {
						await g.say('bob', 'bob.everybodySaysThatProveIt'); //Everybody says that. Prove it.
						await g.say('bob', proof);
						g.setFlag('bobWantsProof');
					}
				},
				{
					id: 'olda',
					text: 'bob.whereDoesMrOldaLive', //Where does Mr. Olda live?
					run: g => g.say('bob', g.flag('bobWantsProof') ? 'bob.iTalkToPilotsProven' : 'bob.iTalkToPilots') //I talk to pilots. Proven ones. | I talk to pilots. Are you one?
				},
				{
					id: 'proof',
					text: 'bob.whatProofDidYouWant', //What proof did you want again?
					when: g => g.flag('bobWantsProof'),
					run: g => g.say('bob', proof)
				},
				{
					id: 'fire',
					text: 'bob.whyFireplace', //Why the fireplace?
					once: true,
					run: g => g.say('bob', 'bob.powerIsForComputerHeat') //Power is for the computer. Heat is for the fireplace. Nobody mixes them up.
				},
				{
					id: 'bye',
					text: 'bob.goodbye', //Goodbye.
					end: true,
					run: g => g.say('bob', 'bob.closeDoorHeatIsExpensive') //Close the door. The heat is expensive. Well, the wood is.
				}
			]
		}
	}
};
