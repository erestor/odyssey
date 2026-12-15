import { dither, ellipse, rect } from '../../engine/paint.js';

//Silver's door, a close-up: he opens only when Ted comes along
export default {
	name: 'Silver\'s block of flats',
	music: 'brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'back',
			name: 'Downstairs',
			polygon: [0, 170, 320, 170, 320, 200, 0, 200],
			exit: { room: 'silverBlock', entry: 'door' }
		},
		{
			id: 'peephole',
			name: 'Peephole',
			x: 152,
			y: 60,
			width: 16,
			height: 12,
			look: g => g.say('A peephole. Something moves behind it.')
		},
		{
			id: 'handle',
			name: 'Handle',
			x: 196,
			y: 104,
			width: 18,
			height: 10,
			interact: async g => {
				g.sound('locked');
				await g.say('Locked, of course.');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 232,
			y: 80,
			width: 12,
			height: 14,
			look: g => g.say('A bell, and a name plate: "Silver".'),
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('buzzer');
	await g.say('(ring)');
	if (!g.flag('tedComing') || g.flag('knowsDolphine')) {
		await g.say('silver', 'Who is it?');
		await g.say('A man from Macrospore. I\'d like to ask about Excalibur.');
		await g.say('silver', 'Never heard of it. Go away.');
		return;
	}

	await g.say('silver', 'Who is it?');
	await g.say('ted', 'It\'s me, Ted. Open up, I hear you have new games.');
	await g.say('silver', 'Ted? Come in. Who\'s the suit?');
	await g.goTo('silverFlat', 'door');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#8a8070', '#7a7060', 0.3);
	rect(context, 100, 20, 120, 150, '#6a4a2a');
	rect(context, 104, 24, 112, 142, '#7a5a3a');
	ellipse(context, 160, 66, 6, 5, '#1a1a1a');
	ellipse(context, 160, 66, 3, 2, '#3a3a5a');
	rect(context, 196, 104, 18, 6, '#c8b060');
	rect(context, 232, 80, 12, 14, '#c8c8c0');
	rect(context, 236, 84, 4, 4, '#3a3a3a');
	rect(context, 0, 170, width, 30, '#5a5248');
}
