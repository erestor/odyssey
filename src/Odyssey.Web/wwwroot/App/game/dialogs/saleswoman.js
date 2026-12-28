//the saleswoman at the Silicon Graphics stand, until the render is copied. She hints that who wants to copy it has to pose as a customer
export default {
	id: 'saleswoman',
	nodes: {
		root: {
			options: [
				{
					id: 'price',
					text: 'saleswoman.howMuchDoesItCost', //How much does this computer cost?
					once: true,
					run: async g => {
						await g.say('saleswoman', 'saleswoman.millionDollarsWithoutMonitor'); //A million dollars. Without the monitor.
						await g.say('saleswoman.andWithMonitor'); //And with the monitor?
						await g.say('saleswoman', 'saleswoman.nobodyHasEverAskedThat'); //Nobody has ever asked that.
					}
				},
				{
					id: 'sold',
					text: 'saleswoman.howManyHaveYouSold', //How many have you sold?
					once: true,
					run: async g => {
						await g.say('saleswoman', 'saleswoman.thisYear'); //This year?
						await g.say('saleswoman.altogether'); //Altogether.
						await g.say('saleswoman', 'saleswoman.weHaveLovelyBrochures'); //We have lovely brochures, sir.
					}
				},
				{
					id: 'woman',
					text: 'saleswoman.whoIsWomanOnScreen', //Who is the woman on the screen?
					once: true,
					when: g => g.flag('sawRender'),
					run: async g => {
						await g.say('saleswoman', 'saleswoman.nobodyComputerCalculatedHer'); //Nobody. A computer calculated her. It took three weeks.
						await g.say('saleswoman.someWomenTakeLonger'); //Some women are worth a longer wait.
					}
				},
				{
					id: 'copy',
					text: 'saleswoman.canICopyThatPicture', //Can I copy that picture?
					when: g => g.flag('sawRender'),
					run: g => g.say('saleswoman', 'saleswoman.customersOnlySir') //Customers only, sir. They get whatever they want. Well, they would.
				},
				{
					id: 'bye',
					text: 'saleswoman.imJustLooking', //I'm just looking.
					end: true,
					run: g => g.say('saleswoman', 'saleswoman.soIsEverybodySir') //So is everybody, sir.
				}
			]
		}
	}
};
