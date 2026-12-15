//what Marinel does on his own when the player does nothing for a while, see Idle actions in docs/AUTHORING.md.
//it happens anywhere in the story, so nothing may count on a place, an item or anything that has happened
const faceCamera = g => {
	if (!g.player.sitting)
		g.face('S');
};

//sideways, for the poses seen from the side; the way he faces already if it is one
const faceSide = g => {
	if (!['E', 'W'].includes(g.player.dir))
		g.face('E');
};

const monologue = lines => async g => {
	faceCamera(g);
	await g.say(lines);
};

//what the phone shows, and what he thinks of it
const phoneMessages = [
	['No signal.', 'Give it a few years.'],
	['Four percent.', 'And nobody has invented the charger yet.'],
	['It says the date is wrong.', 'Well, one of us is wrong.'],
	['No new messages.', 'Of course not. Who else has one of these?'],
	['Hm.', 'What? It\'s a calculator.']
];

//once he has straightened up
const postureRemarks = [
	'Ow. My neck. If these ever catch on, the whole world will stand like this.',
	'Stand up straight, my mother always said. She never had one of these.',
	'It took us millions of years to stand up straight. And one gadget to undo it.',
	'A back like a question mark. And the answer is always "no signal".'
];

//every monologue and every action here has the same chance
export default {
	//first what he thinks aloud about, as a nerd of October 1994; nothing in the monologues may be news of a later year

	//a star that dies
	supernova: monologue([
		'You know what\'s underrated? Supernovae.',
		'A big star burns hydrogen for ten million years. Then helium, for one million. Then carbon, for a few hundred years.',
		'Oxygen lasts half a year. Silicon lasts one day. It\'s exactly how I write reports.',
		'And then there\'s iron, and iron is the end. Fusing iron costs more than it pays. Every big star goes bankrupt on iron.',
		'The core is heavier than the Sun and as big as the Earth. In less than a second it falls in, and it\'s as big as Manhattan.',
		'Parking would be about the same.',
		'The rest of the star falls after it, bounces, and flies off in every direction, at thousands of kilometres a second.',
		'For a few weeks, one star can outshine a whole galaxy.',
		'In 1987 one went off next door. Next door means a hundred and seventy thousand light years.',
		'The neutrinos came first, hours before the light. Detectors deep in the mines caught them. All two dozen of them.',
		'And trillions went through every single person on Earth. Through me, too. I was asleep. I\'ve never forgiven myself.',
		'The calcium in your teeth, the iron in your blood, all of it was made in a star. We\'re what is left after the explosion.',
		'On Mondays you can tell.',
		'Betelgeuse goes next. The shoulder of Orion. It could be tonight. It could be in a hundred thousand years.',
		'I\'ll wait.'
	]),

	//transistors
	mooresLaw: monologue([
		'I\'ve been thinking about Moore\'s law again.',
		'In 1965 Gordon Moore drew a graph for a magazine. It had a handful of points on it.',
		'He put a ruler through them and said: the number of parts on a chip doubles every year.',
		'Ten years later he had another look and said: fine, every two years. And so it has, ever since.',
		'It isn\'t a law, of course. Nobody goes to jail for a slow chip. It\'s a promise the industry made, and now it\'s too scared to break it.',
		'The first microprocessor had 2,300 transistors. A Pentium has over three million.',
		'If cars did that, a Cadillac would go around the world on a thimble of petrol, and cost less than its parking ticket.',
		'It would also stop twice a day for no reason.',
		'Now move the ruler along. Twenty years from now: three billion transistors. On one chip.',
		'Everybody will carry a supercomputer in a pocket, with all of human knowledge in it.',
		'And what will they do with it? They\'ll play Solitaire.',
		'It has to end one day. You can\'t make a transistor smaller than an atom.',
		'Every ten years somebody proves that it ends in ten years. That number also refuses to change.',
		'So never buy a computer today. Next year you get twice as much for the same money.',
		'I\'ve been about to buy one since 1983.'
	]),

	//breaking the sound barrier
	sonicBoom: monologue([
		'People think an aeroplane goes boom when it breaks the sound barrier. One bang, and it\'s through.',
		'It booms all the way. You only hear it once because it only passes you once.',
		'Think of a boat that\'s faster than its own waves. They can\'t get out of its way, so they pile up into a wake.',
		'The plane does it with air. It makes a cone, and drags it over the ground behind it, like a carpet fifty miles wide.',
		'When the edge of the carpet runs over you, bang. Two bangs, in fact. One from the nose and one from the tail.',
		'And the pilot hears nothing. He\'s ahead of his own noise. I\'ve had bosses like that.',
		'Chuck Yeager was the first. October 1947. He had two broken ribs from a fall off a horse, and didn\'t tell the Air Force.',
		'He couldn\'t reach over to close the hatch. So a friend sawed him a piece of broom handle.',
		'The sound barrier was broken with the help of a broom. They don\'t put that on the stamps.',
		'And the whip did it thousands of years before him. That crack is a small sonic boom. Every lion tamer is supersonic.',
		'The speed of sound isn\'t even one number. It depends on the temperature. The colder the air, the slower the sound.',
		'So in theory you only need to go somewhere cold enough, and run.',
		'Concorde does it from Paris to New York in three and a half hours. By local time, it lands before it takes off.',
		'Macrospore flies me economy. The only thing that goes boom there is the seat in front.'
	]),

	//clocks that fly
	relativity: monologue([
		'Here\'s something they don\'t tell you at the airport. Flying changes your age.',
		'1971. Two physicists, Hafele and Keating, buy tickets around the world. Two for themselves, and two for a Mr. Clock.',
		'Mr. Clock is four atomic clocks, strapped to the seats of an ordinary airliner. I hope somebody offered them peanuts.',
		'They go around to the east, then around to the west, and compare them with the clocks that stayed at home.',
		'After the trip east, they were 59 nanoseconds behind. After the trip west, 273 ahead. Just as Einstein ordered.',
		'Because a moving clock runs slow. That\'s 1905. And a clock higher up runs fast. That\'s 1915.',
		'So people on the top floor age faster than people in the basement. The rent ought to reflect that.',
		'It isn\'t only for professors. The Air Force has just filled the sky with 24 satellites that tell you where you are.',
		'They do it with clocks. And up there a clock gains 38 millionths of a second every day.',
		'That sounds like nothing. But in that time light travels eleven kilometres.',
		'Forget Einstein on Monday, and on Tuesday you\'re in the wrong town.',
		'So the factory sets the clocks wrong on purpose, to make them right. I\'d love to see the form for that.',
		'And a pilot, after a whole career up there, is some fifty millionths of a second older than he should be.',
		'Nobody has measured what waiting for the luggage does. I believe time stops altogether.'
	]),

	//three doors and two goats
	montyHall: monologue([
		'Three doors. Behind one of them is a car. Behind the other two, goats.',
		'You pick a door. The host knows where the car is, and he opens another one. A goat. Now, do you stay or do you switch?',
		'It makes no difference, everybody says. Two doors, fifty-fifty. And everybody is wrong.',
		'You switch. You always switch. It doubles your chances.',
		'Four years ago Marilyn vos Savant wrote that in her column in a Sunday magazine. She got ten thousand letters.',
		'Nearly a thousand came from people with a PhD, explaining that she was an idiot. On university paper.',
		'She was right, of course.',
		'Look. Your first pick is right one time in three. So two times in three, the car is behind the other two doors.',
		'And the host has just thrown the goat out for you. For free. The whole two thirds are now behind one door.',
		'Still no? Take a hundred doors. You pick one. He opens ninety-eight. Ninety-eight goats. And you want to keep yours?',
		'Schools all over America tried it with paper cups. Two out of three. Every time.',
		'I showed it to my boss, with three cups and a doughnut. He ate the doughnut.',
		'What nobody ever asks is what happens to the goats.',
		'Or what if you came for a goat. It starts in winter, and it mows the lawn.'
	]),

	//what no program can do
	haltingProblem: monologue([
		'There\'s one program Macrospore would pay anything for. You put a game in, and it tells you whether the game can ever get stuck.',
		'It can\'t be done. I don\'t mean it\'s hard. I mean it can\'t be done, ever, and there\'s a proof.',
		'Alan Turing, 1936. There were no computers yet. He proved what they can\'t do before anybody had built one.',
		'It goes like this. Say you\'ve got the program. It reads any other program, and says "this one stops" or "this one runs forever".',
		'Now I write a nasty little program of my own. It asks yours what it\'s going to do. And then it does the opposite.',
		'Yours says it stops? It runs forever. Yours says it runs forever? It stops. On the spot. Out of spite.',
		'Whatever yours says, it\'s wrong. So it can\'t exist.',
		'The greatest proof in computer science, and it\'s a teenager.',
		'And you can\'t just wait and see. If it\'s still running after a year, maybe it only needs a year and a day.',
		'I put it in a report once. "Reason for the delay: Turing, 1936." They asked for his phone number.',
		'It\'s the same with meetings. From the inside, there\'s no known method of telling whether one will end.',
		'And with people who talk to themselves.',
		'I could tell you whether I\'m about to stop. But then I\'d have to do the opposite.'
	]),

	//fifty-two factorial
	cardShuffle: monologue([
		'Take a pack of cards and shuffle it well. Now look at it. Nobody in history has ever seen that order before.',
		'No, really. Fifty-two cards have fifty-two factorial orders. That\'s an eight with sixty-seven zeros.',
		'The Earth doesn\'t have that many atoms. I checked. Well, I checked the arithmetic.',
		'Say everybody on Earth had been shuffling since the Big Bang, a thousand times a second each.',
		'By now they\'d have done less than a billionth of a billionth of a billionth of a billionth of it. And their wrists would hurt.',
		'But how do you shuffle well? A mathematician called Diaconis worked it out. At fourteen he ran away from home with a magician.',
		'Seven times. The ordinary riffle, seven times. Six isn\'t enough, and eight is showing off.',
		'Most people do it three times. After three you can still read the last game in the cards, like dinner on an unwashed plate.',
		'When computers started dealing for bridge clubs, the players complained. The hands were too wild.',
		'They weren\'t wild. For the first time in their lives, they were random.',
		'And if you riffle perfectly, card by card, eight times in a row, the pack is back exactly as it was.',
		'Eight perfect shuffles, and you\'ve done nothing at all. I know whole departments that work like that.',
		'My own pack has fifty-one cards. One went under the sofa.',
		'Fifty-one factorial. Much more manageable.'
	]),

	//the weather
	butterflyEffect: monologue([
		'Winter, 1961. Edward Lorenz has a computer the size of a desk, and it makes weather. Not good weather. Twelve numbers.',
		'He wants to see a part of it again. So he types the numbers in from the printout, and goes for a coffee.',
		'When he comes back, it\'s different weather. First it agrees, then it wobbles, then it\'s another planet.',
		'A blown tube, he thinks. But no. The computer had .506127 in its memory. The printout said .506.',
		'One part in four thousand. A sneeze. And two months later, it\'s the difference between sunshine and a storm.',
		'"Does the flap of a butterfly\'s wings in Brazil set off a tornado in Texas?" That was the title of his lecture.',
		'He didn\'t even write it. He was late with the title, so a colleague made one up.',
		'Everybody remembers the butterfly. But it means you\'d have to know about every butterfly. And every sneeze. To the last decimal.',
		'So the forecast is good for a few days. For two weeks ahead, you may as well ask the butterfly.',
		'And there are no dice in it. Every step follows exactly from the one before. You still can\'t tell where it\'s going.',
		'When you plot it, it draws two loops, round and round, and never the same way twice. They look like the wings of a butterfly.',
		'I\'m not making this up.',
		'It makes you careful. I\'ve been standing here for a while without moving a finger. And maybe that\'s why there\'s no tornado in Texas.',
		'You\'re welcome, Texas.'
	]),

	//the crash of July 1994
	cometJupiter: monologue([
		'In July a comet crashed into Jupiter, and what did people talk about? The World Cup.',
		'Shoemaker-Levy 9. Jupiter had caught it and torn it apart. Twenty-one pieces, one behind another, like a train.',
		'They found it by accident. It was cloudy, and the good film was too expensive to waste on clouds.',
		'So they loaded a spoiled one that somebody had let the light into. The picture of their lives, on film from the bin.',
		'Then somebody worked out the orbit. It wouldn\'t go round again. It would hit, in July 1994. No train in the world is so punctual.',
		'The Hubble telescope was ready, with its new glasses. The old ones didn\'t fit, you know. One and a half billion dollars, and it was short-sighted.',
		'And the experts said: don\'t expect much. A comet is a dirty snowball. Jupiter will swallow it like an aspirin.',
		'Then the first piece went in, at sixty kilometres a second. The fireball rose three thousand kilometres above the clouds.',
		'Piece G left a black eye as big as the Earth. You could see it with a telescope from a department store.',
		'Six million megatons. That\'s every bomb in the world, six hundred times over.',
		'Better him than us. Jupiter is the goalkeeper of the solar system. He doesn\'t catch everything, though.',
		'The dinosaurs\' one was ten kilometres across. They had a hundred and sixty million years, and not one telescope.',
		'Let that be a lesson.',
		'I took the whole week off to watch it. It was cloudy. Every single night.'
	]),

	//Q, W, E, R, T, Y
	keyboard: monologue([
		'Q, W, E, R, T, Y. Doesn\'t anybody ever ask why?',
		'Milwaukee, around 1870. Christopher Sholes builds a typewriter. With the letters in alphabetical order, like a sane person.',
		'But every letter sits on a little hammer, and when two neighbours go up together, they jam.',
		'So he moves the letters around until they stop. Years of it. That\'s the story, anyway.',
		'They also say he did it to slow the typists down. That\'s slander. It\'s the jams that were slow.',
		'Now look at the top row. You can write the word "typewriter" on it. Handy, if you sell typewriters and can\'t type.',
		'Remington put it into production. The gun people. The pen is mightier than the sword, so they covered both.',
		'In the thirties a professor named Dvorak made a better one. All the vowels in the middle row. The fingers hardly travel.',
		'His typists won the contests. And nobody switched.',
		'Everybody had learned QWERTY, because every machine had QWERTY, because everybody had learned QWERTY.',
		'There are no hammers in a computer. But we still tiptoe around a problem from Milwaukee.',
		'The Germans and the Czechs swapped Y and Z. The French moved the A. The Czechs keep the digits under Shift. The digits!',
		'So everybody got a different wrong one. And when it\'s wrong the same way for long enough, they call it a standard.'
	]),

	//and then what he does. The one thing he owns that is newer than 1994; nobody else in the game ever mentions it
	phone: async g => {
		const [message, opinion] = g.random(phoneMessages);
		faceSide(g);
		g.pose('pocket');
		await g.wait(500);
		g.pose('phone');
		await g.wait(3000);
		await g.say(message);
		await g.wait(1500);
		await g.say(opinion);
		await g.wait(1500);
		faceCamera(g);
		g.pose('neck');
		await g.say(g.random(postureRemarks));
		g.pose(null);
	},

	//Monkey Island: Guybrush Threepwood and his one talent
	holdBreath: async g => {
		faceCamera(g);
		await g.say('Watch this.');
		g.sound('breathIn');
		for (const [pose, time] of [['breathIn', 2500], ['breathRed', 2000], ['breathPurple', 2000], ['breathBlue', 1500]]) {
			g.pose(pose);
			await g.wait(time);
		}
		g.pose(null);
		g.sound('gasp');
		await g.wait(1200);
		await g.say([
			'Eight seconds.',
			'Guybrush Threepwood can do ten minutes.'
		]);
	},

	//Monkey Island again: the oldest trick in the book
	threeHeadedMonkey: async g => {
		faceCamera(g);
		g.pose('point');
		await g.say('Look behind you! A three-headed monkey!');
		await g.wait(2500);
		g.pose(null);
		await g.say('You looked.');
	},

	//and the least useful thing in it
	rubberChicken: async g => {
		faceCamera(g);
		g.pose('pocket');
		await g.wait(700);
		g.pose('chicken');
		g.sound('squeak');
		await g.wait(1500);
		await g.say([
			'A rubber chicken with a pulley in the middle.',
			'Wrong game.'
		]);
		g.pose('pocket');
		await g.wait(700);
		g.pose(null);
	},

	//the verbs under the picture in the older games
	verbs: async g => {
		faceCamera(g);
		g.pose('think');
		await g.say([
			'Open. Close. Push. Pull.',
			'Give. Pick up. Look at. Talk to.'
		]);
		await g.wait(800);
		await g.say('There used to be buttons for all that.');
		g.pose(null);
		await g.say('Now it\'s one click, and I\'m supposed to guess.');
	},

	//the telephone number in the box for players who got stuck
	hintLine: async g => {
		faceCamera(g);
		g.pose('call');
		g.sound('dial');
		await g.wait(2300);
		await g.say([
			'Hello, hint line? I\'m stuck.',
			'I\'ve been standing in one place for ages.'
		]);
		await g.wait(1200);
		await g.say('No, I know what to do. It\'s whoever is holding the mouse.');
		await g.wait(1200);
		await g.say('How much a minute?');
		g.sound('hangUp');
		g.pose(null);
		await g.say('I\'ll wait.');
	},

	//Indiana Jones, without the whip
	whip: async g => {
		faceSide(g);
		await g.say('I\'ve always wanted to try this.');
		g.pose('whipBack');
		await g.wait(700);
		g.pose('whipCrack');
		g.sound('whip');
		await g.wait(900);
		faceCamera(g);
		g.pose('wrist');
		await g.say([
			'Ow.',
			'Dr. Jones must have wrists of steel. And a whip.'
		]);
		g.pose(null);
	},

	gameBoy: async g => {
		faceCamera(g);
		g.pose('gameBoy');
		g.sound('gameBoy');
		await g.wait(2600);
		await g.say('Come on... Come on...');
		g.sound('gameBoy');
		await g.wait(1800);
		await g.say('No, no, no, the long one! I needed the long one!');
		g.sound('gameOver');
		await g.wait(1800);
		g.pose(null);
		if (!g.player.sitting) {
			for (const dir of ['E', 'W', 'S']) {
				g.face(dir);
				await g.wait(500);
			}
		}
		await g.say('Nobody saw that.');
	}
};
