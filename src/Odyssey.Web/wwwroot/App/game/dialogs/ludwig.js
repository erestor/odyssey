//Martin Ludwig at his door, in a bathrobe and short-sighted, once the water pistol has made him talk. It looks real to him.

//what he says when the water pistol is pointed at him
export async function threatenLudwig(g) {
	await g.say('ludwig', 'Is that... a gun? Don\'t shoot! I can\'t see a thing without my glasses, but I know a gun!');
	await g.say('ludwig', 'I only publish Excalibur. I sign things. Secrets? Kleinert collects those.');
	await g.say('ludwig', 'He won\'t say good morning to anyone who can\'t prove they subscribe. Not even to me, and I publish the thing!');
	await g.say('ludwig', 'Everybody threatens me. The Pirate at least sends games.');
	g.setFlag('threatenedLudwig');
}

//the side quest for another ticket to Brazil: Ludwig pays for a review on the floppy disk by the page, grumbling
async function payReview(g) {
	await g.say('ludwig', 'Keep that pistol where I can see it. Which I can\'t. Give me the disk.');
	await g.say('ludwig', 'Two pages. I pay by the page. Here is your fee, and not a crown more.');
	await g.say('Just enough for a plane ticket. Economy. Very economy.');
	g.setFlag('reviewReady', false);
	g.sound('coins');
	g.give('fee');
}

export default {
	id: 'ludwig',
	nodes: {
		root: {
			options: [
				{
					id: 'who',
					text: 'Are you Martin Ludwig?',
					once: true,
					run: g => g.say('ludwig', 'Who\'s asking? Come closer. No, not that close.')
				},
				{
					id: 'aboutKleinert',
					text: 'What is Kleinert like?',
					run: async g => {
						await g.say('ludwig', 'Kleinert! Ten years he has written for me, and he has never once asked me for anything.');
						await g.say('ludwig', 'Not a pen, not a raise, not the time of day. He would rather die.');
					}
				},
				{
					id: 'receipt',
					text: 'I need an Excalibur subscription receipt.',
					when: g => !g.flag('gotReceipt'),
					goto: 'receipt',
					run: g => g.say('ludwig', 'A receipt? Money first. Where is your money?')
				},
				{
					id: 'review',
					text: 'I wrote a game review for Excalibur.',
					when: g => g.flag('reviewReady') && !g.has('fee'),
					run: payReview
				},
				{
					id: 'bye',
					text: 'Goodnight.',
					end: true,
					run: async g => {
						await g.say('ludwig', 'Goodnight, whoever you are.');
						g.actor('ludwig').visible = false;
					}
				}
			]
		},
		receipt: {
			options: [
				{
					id: 'mugged',
					text: 'The gang on Cejl took my wallet.',
					run: g => g.say('ludwig', 'Then the gang on Cejl can have a receipt. I don\'t write receipts for nothing.')
				},
				{
					id: 'later',
					text: 'Macrospore will pay you later.',
					run: g => g.say('ludwig', 'Later! Everybody pays later. The tax office says the same about me.')
				},
				{
					id: 'pistol',
					text: 'Write it, or else.',
					run: g => g.say('ludwig', 'Shoot me, then. A receipt for nothing? Never. It is a matter of principle. And taxes.')
				},
				{
					id: 'kleinert',
					text: 'Kleinert wants to see it.',
					when: g => g.state.dialogs.ludwig.chosen.includes('aboutKleinert'),
					goto: 'root',
					run: async g => {
						await g.say('ludwig', 'Kleinert wants something? From ME?');
						await g.say('ludwig', 'Ten years I have waited for this. Give me that pen.');
						await g.say('ludwig', '"Paid in full. Ten years in advance." Signed, Martin Ludwig.');
						await g.say('ludwig', 'Tell him I said hello.');
						g.give('receipt');
						g.setFlag('gotReceipt');
					}
				},
				{
					id: 'back',
					text: 'Let me think about it.',
					goto: 'root'
				}
			]
		}
	}
};
