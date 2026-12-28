import { fishermanShoots } from '../rooms/river.js';

//the fisherman at the river, a terrorist on his day off: once he doubts there are any fish, a coin "for a beer" sends him away.
//he says himself that he is not to be asked about his work, and whoever does it anyway is dead
const doubts = g => g.flag('fishermanDoubts'),
	asked = (g, id) => g.state.dialogs.fisherman.chosen.includes(id);

export default {
	id: 'fisherman',
	nodes: {
		root: {
			options: [
				{
					id: 'catch',
					text: 'fisherman.catchingAnything', //Catching anything?
					once: true,
					run: g => g.say('fisherman', 'fisherman.notYetIHaveBeen') //Not yet. I have been here since dawn.
				},
				//he can be asked once more when he has given up on the river
				{
					id: 'catchAgain',
					text: 'fisherman.catchingAnything', //Catching anything?
					once: true,
					when: doubts,
					run: g => g.say('fisherman', 'fisherman.nothingYouWereRight') //Nothing. You were right.
				},
				{
					id: 'bait',
					text: 'fisherman.whatDoYouFishFor', //What do you fish for?
					once: true,
					run: g => g.say('fisherman', 'fisherman.piranhasTheyBiteAtAnything') //Piranhas. They bite at anything. Even at me, once.
				},
				{
					id: 'gun',
					text: 'fisherman.youFishWithSubmachineGun', //You fish with a submachine gun?
					once: true,
					run: g => g.say('fisherman', [
						'fisherman.itIsMyDayOff', //It is my day off. I never leave it at home.
						'fisherman.peopleAskMeAbout' //People ask me about my work. I do not like it when people ask.
					])
				},
				{
					id: 'terrorist',
					text: 'fisherman.youreOneOfTerroristsWhat', //You're one of the terrorists! What have you done with Dundy?
					when: g => asked(g, 'gun'),
					run: fishermanShoots
				},
				{
					id: 'noFish',
					text: 'fisherman.sinceDawnAndNotOne', //Since dawn, and not one bite? From fish that bite at anything?
					when: g => !doubts(g) && asked(g, 'catch') && asked(g, 'bait'),
					run: async g => {
						await g.say('fisherman', 'fisherman.ellipsis'); //...
						await g.say('fisherman', 'fisherman.hmYouAreRightThere'); //Hm. You are right. There is nothing in this river.
						await g.say('fisherman', 'fisherman.myDayOff'); //My day off, and I spend it at an empty river. Somewhere out there is a cold beer with my name on it.
						await g.say('fisherman', 'fisherman.notThatIBroughtAny'); //Not that I brought any money. Who brings money fishing?
						g.setFlag('fishermanDoubts');
					}
				},
				{
					id: 'bye',
					text: 'fisherman.goodLuck', //Good luck.
					end: true,
					run: g => g.say('fisherman', 'fisherman.luckYes') //Luck. Yes.
				}
			]
		}
	}
};
