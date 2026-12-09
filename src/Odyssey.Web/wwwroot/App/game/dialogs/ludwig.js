//Martin Ludwig at his door, in a bathrobe and short-sighted. The water pistol looks real to him.
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const threatened = g => g.flag('threatenedLudwig');

//what he says when threatened with the water pistol, from the dialog or when the pistol is used on him
export async function threatenLudwig(g) {
	await g.say('ludwig', 'Is that... a gun? Don\'t shoot! I can\'t see a thing without my glasses, but I know a gun!');
	await g.say('ludwig', 'I only publish Excalibur. I sign things. The secrets? Only Kleinert knows everyone\'s secrets.');
	await g.say('ludwig', 'And he talks to nobody who doesn\'t subscribe to Excalibur. He wants proof.');
	await g.say('ludwig', 'Everybody threatens me. The Pirate at least sends games.');
	g.setFlag('threatenedLudwig');
}

//the side quest for another ticket to Brazil: Ludwig pays for a review on the floppy disk by the page, grumbling
async function payReview(g) {
	await g.say('ludwig', 'Keep that pistol where I can see it. Which I can\'t. Give me the disk.');
	await g.say('ludwig', 'Two pages. I pay by the page. Here is your fee, and not a crown more.');
	await g.say('Just enough for a plane ticket. Economy. Very economy.');
	g.setFlag('reviewReady', false);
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
					id: 'excalibur',
					text: 'I\'d like to talk about Excalibur.',
					when: g => !threatened(g),
					run: g => g.say('ludwig', 'I talk to nobody about Excalibur. Not in my bathrobe.')
				},
				{
					id: 'threaten',
					text: 'Talk, or else.',
					when: g => !threatened(g) && g.has('waterPistol'),
					run: threatenLudwig
				},
				{
					id: 'receipt',
					text: 'I need an Excalibur subscription receipt.',
					when: g => threatened(g) && !g.flag('gotReceipt'),
					goto: 'receipt',
					run: g => g.say('ludwig', 'A receipt? Money first. Where is your money?')
				},
				{
					id: 'review',
					text: 'I wrote a game review for Excalibur.',
					when: g => threatened(g) && g.flag('reviewReady') && !g.has('fee'),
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
					text: 'It\'s for Kleinert.',
					goto: 'root',
					run: async g => {
						await g.say('ludwig', 'For Kleinert? Kleinert will have to ask ME for something?');
						await g.say('ludwig', 'Give me that pen. "Paid in full. Ten years in advance." Signed, Martin Ludwig.');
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
