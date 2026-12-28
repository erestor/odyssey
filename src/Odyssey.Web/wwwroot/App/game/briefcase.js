//Marinel carries his things in the Macrospore briefcase, which is the button of the inventory. While somebody else has it,
//what was in it is kept in a flag, and he puts what he finds into his pocket.
const stashes = ['dreamStash', 'gangStash', 'nyStash'];

export const briefcaseColor = '#6a4226';

export function hasBriefcase(g) {
	return !stashes.some(stash => g.flag(stash));
}

//the gang on Cejl takes the briefcase with everything in it; nothing in it is needed to win it back
export function loseBriefcase(g) {
	g.setFlag('gangStash', [...g.state.inventory]);
	g.state.inventory = [];
}

export function regainBriefcase(g) {
	g.state.inventory = [...g.flag('gangStash'), ...g.state.inventory];
	g.setFlag('gangStash', null);
}
