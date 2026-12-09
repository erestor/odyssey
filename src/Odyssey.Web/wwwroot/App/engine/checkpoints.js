//story checkpoints, a development tool for jumping ahead in the story. Each checkpoint of the game definition
//applies the state its part of the story leaves behind, so a jump starts a new game and applies every checkpoint up to the chosen one,
//as if the player had played it. done tells whether the story has already reached the checkpoint.

//the checkpoints to apply in order to reach the one with the id, or null when there is no such checkpoint
export function checkpointsUpTo(checkpoints, id) {
	const index = checkpoints.findIndex(checkpoint => checkpoint.id === id);
	return index < 0 ? null : checkpoints.slice(0, index + 1);
}

//the first checkpoint the story has not reached yet, or null when all are done
export function nextCheckpoint(checkpoints, api) {
	return checkpoints.find(checkpoint => !checkpoint.done(api)) ?? null;
}
