import { Game } from './engine/game.js';
import definition from './game/index.js';

//the host marks the container with data-dev in Development, which enables the story checkpoints (F9, F10, ?checkpoint=id)
const container = document.getElementById('game'),
	dev = container.dataset.dev !== undefined,
	game = new Game(container, definition, { dev, checkpoint: dev ? new URLSearchParams(location.search).get('checkpoint') : null });

game.start().catch(error => {
	console.error(error);
	container.textContent = `The game failed to start: ${error.message}`;
});
