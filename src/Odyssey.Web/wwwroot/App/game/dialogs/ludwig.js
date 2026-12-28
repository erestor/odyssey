//Martin Ludwig at his door, in a bathrobe and short-sighted, once the water pistol has made him talk. It looks real to him.

//what he says when the water pistol is pointed at him
export async function threatenLudwig(g) {
	await g.say('ludwig', 'ludwig.isThatGunDontShoot'); //Is that... a gun? Don't shoot! I can't see a thing without my glasses, but I know a gun!
	await g.say('ludwig', 'ludwig.iOnlyPublishExcalibur'); //I only publish Excalibur. I sign things. Secrets? Kleinert collects those.
	await g.say('ludwig', 'ludwig.heWontSayGoodMorning'); //He won't say good morning to anyone who can't prove they subscribe. Not even to me, and I publish the thing!
	await g.say('ludwig', 'ludwig.everybodyThreatensMePirate'); //Everybody threatens me. The Pirate at least sends games.
	g.setFlag('threatenedLudwig');
}

//the side quest for another ticket to Brazil: Marinel tells Ludwig about a review, and Ludwig wants to see the floppy disk with it
async function offerReview(g) {
	await g.say('ludwig', 'ludwig.keepThatPistolWhere'); //Keep that pistol where I can see it. Which I can't. Show me the disk.
	g.setFlag('offeredReview');
}

//once the player shows him the disk, he pays for the review by the page, grumbling
export async function showDisk(g) {
	if (g.has('fee')) {
		await g.say('ludwig', 'ludwig.iHavePaidYouAlready'); //I have paid you already. One fee at a time.
		return;
	}

	if (!g.flag('reviewReady')) {
		await g.say('ludwig', 'ludwig.holidayReportsIPayFor'); //Holiday reports? I pay for reviews.
		return;
	}

	if (!g.flag('offeredReview')) {
		await g.say('ludwig.iWroteGameReview'); //I wrote a game review for Excalibur.
		await offerReview(g);
	}

	await g.say('ludwig.hereItsOnThisDisk'); //Here. It's on this disk.
	await g.say('ludwig', 'ludwig.twoPagesIPay'); //Two pages. I pay by the page. Here is your fee, and not a crown more.
	await g.say('ludwig.justEnoughForPlaneTicket'); //Just enough for a plane ticket. Economy. Very economy.
	g.setFlag('reviewReady', false);
	g.setFlag('offeredReview', false);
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
					text: 'ludwig.areYouMartinLudwig', //Are you Martin Ludwig?
					once: true,
					run: g => g.say('ludwig', 'ludwig.whosAskingComeCloserNo') //Who's asking? Come closer. No, not that close.
				},
				{
					id: 'aboutKleinert',
					text: 'ludwig.whatIsKleinertLike', //What is Kleinert like?
					run: async g => {
						await g.say('ludwig', 'ludwig.kleinertTenYearsHeHas'); //Kleinert! Ten years he has written for me, and he has never once asked me for anything.
						await g.say('ludwig', 'ludwig.notPenNotRaiseNot'); //Not a pen, not a raise, not the time of day. He would rather die.
					}
				},
				{
					id: 'receipt',
					text: 'ludwig.iNeedExcaliburSubscriptionReceipt', //I need an Excalibur subscription receipt.
					when: g => !g.flag('gotReceipt'),
					goto: 'receipt',
					run: g => g.say('ludwig', 'ludwig.receiptMoneyFirstWhere') //A receipt? Money first. Where is your money?
				},
				{
					id: 'review',
					text: 'ludwig.iWroteGameReview', //I wrote a game review for Excalibur.
					when: g => g.flag('reviewReady') && g.has('floppy') && !g.has('fee'),
					end: true,
					run: offerReview
				},
				{
					id: 'bye',
					text: 'ludwig.goodnight', //Goodnight.
					end: true,
					run: async g => {
						await g.say('ludwig', 'ludwig.goodnightWhoeverYouAre'); //Goodnight, whoever you are.
						g.actor('ludwig').visible = false;
					}
				}
			]
		},
		receipt: {
			options: [
				{
					id: 'mugged',
					text: 'ludwig.gangOnCejlTook', //The gang on Cejl took my wallet.
					run: g => g.say('ludwig', 'ludwig.thenGangOnCejlCan') //Then the gang on Cejl can have a receipt. I don't write receipts for nothing.
				},
				{
					id: 'later',
					text: 'ludwig.macrosporeWillPayYouLater', //Macrospore will pay you later.
					run: g => g.say('ludwig', 'ludwig.laterEverybodyPaysLaterTax') //Later! Everybody pays later. The tax office says the same about me.
				},
				{
					id: 'pistol',
					text: 'ludwig.writeItOrElse', //Write it, or else.
					run: g => g.say('ludwig', 'ludwig.shootMeThenReceipt') //Shoot me, then. A receipt for nothing? Never. It is a matter of principle. And taxes.
				},
				{
					id: 'kleinert',
					text: 'ludwig.kleinertWantsToSeeIt', //Kleinert wants to see it.
					when: g => g.state.dialogs.ludwig.chosen.includes('aboutKleinert'),
					goto: 'root',
					run: async g => {
						await g.say('ludwig', 'ludwig.kleinertWantsSomethingFromMe'); //Kleinert wants something? From ME?
						await g.say('ludwig', 'ludwig.tenYearsIHaveWaited'); //Ten years I have waited for this. Give me that pen.
						await g.say('ludwig', 'ludwig.paidInFullTenYears'); //"Paid in full. Ten years in advance." Signed, Martin Ludwig.
						await g.say('ludwig', 'ludwig.tellHimISaidHello'); //Tell him I said hello.
						g.give('receipt');
						g.setFlag('gotReceipt');
					}
				},
				{
					id: 'back',
					text: 'ludwig.letMeThinkAboutIt', //Let me think about it.
					goto: 'root'
				}
			]
		}
	}
};
