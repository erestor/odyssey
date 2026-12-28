//paints the people of the game in code. Every measure is in units of a standing figure: it is 54 of them tall, its middle is at x = 8,
//its head fills the rows 0-12 and its feet stand on the row 54. The figure is painted at the size it is shown in, so nothing is lost to scaling.
export const ground = 54;

//the column the figure stands in
export const middle = 8;

const neckRow = 12,
	headWide = 1.06, //the head is painted on a grid of 16x12 units and then made a little smaller, so that the figure is a grown-up
	headHigh = 0.86,
	hipRow = 31,
	shoulderRow = 16,
	ankleRow = 51.2,
	thigh = 10.4,
	shin = 10.4,
	upperArm = 7.2,
	forearm = 6.3,
	depth = 0.15, //how far down the screen a unit towards the camera goes
	seat = 10; //how much lower the body of a sitting figure is

//how wide a figure is, as half widths of its parts; arm and leg are factors
const builds = {
	man: { shoulder: 6.5, chest: 5.8, waist: 5.1, hip: 5.4, front: 4.6, back: 4.4, belly: 3.7, arm: 1, leg: 1 },
	woman: { shoulder: 5.3, chest: 4.7, waist: 3.8, hip: 5.1, front: 4.5, back: 3.5, belly: 2.9, arm: 0.76, leg: 0.88 },
	large: { shoulder: 7.1, chest: 6.8, waist: 7, hip: 6.8, front: 5.6, back: 5, belly: 6.6, arm: 1.12, leg: 1.12 },
	child: { shoulder: 5.6, chest: 5, waist: 4.8, hip: 5, front: 4.3, back: 3.9, belly: 3.9, arm: 0.92, leg: 0.95, head: 1.26 }
};

//how long the walk goes on before it repeats, in units of ground covered: two steps
export const strideLength = 42;

const stance = 0.58, //the part of the walk a foot spends on the ground
	ball = 3.8, //the ball of the foot, in front of the ankle
	sole = ground - ankleRow,
	//the ankle through the air, from toe-off to the next touch of the heel: [phase, forward, row, pitch of the foot in degrees]
	swing = [[0.68, -8.2, 45.6, -58], [0.79, -0.2, 46.4, -26], [0.9, 7.4, 48.6, 8]];

//paints a figure; state is { facing: 'S' | 'N' | 'E', phase: of the walk from 0 to 1 or null, sitting, talking, gesture: 0-1, blink,
//step: the quarter of the walk for the hat, pose, poseIndex }. parts are the pieces somebody has of his own instead of the usual ones:
//{ behind, torso, head }, each (brush, facing, state) => {}, the head on a grid of 16x12 units and what is behind it on the same one
export function paintFigure(context, { colors, style = {}, hat, parts = {} }, state) {
	const figure = new Figure(context, colors, style, state, parts);
	figure.paint(hat);
}

class Figure {
	constructor(context, colors, style, state, parts) {
		this.context = context;
		this.brush = brushes(context);
		this.parts = parts;
		this.colors = colors;
		this.style = style;
		this.state = state;
		this.build = typeof style.build === 'object' ? { ...builds.man, ...style.build } : builds[style.build] ?? builds.man;
		this.head = this.build.head ?? 1;
		this.top = style.top ?? 'shirt';
		this.side = state.facing === 'E';
		this.away = state.facing === 'N';
		this.walking = state.phase !== null;
		this.shirt = shades(colors.shirt, colors.shirtShade);
		this.pants = shades(colors.pants);
		this.skin = shades(colors.skin, colors.skinShade);
		this.shoes = shades(colors.shoes);
		this.hair = shades(colors.hair);
		this.legs = style.skirt ? shades(colors.legs ?? tone(colors.skin, -0.12)) : this.pants;
	}

	paint(hat) {
		const { context, state, style } = this,
			phase = state.phase ?? 0,
			turn = Math.cos(phase * Math.PI * 2),
			//lowest just after the heel touches the ground, highest over the standing leg
			bob = this.walking ? 0.2 + 0.9 * Math.cos((phase - 0.05) * Math.PI * 4) : 0,
			sway = this.walking && !this.side ? Math.sin(phase * Math.PI * 2) * -0.7 * (this.away ? -1 : 1) : 0,
			lean = this.walking && this.side ? 0.7 : 0,
			legs = state.sitting ? this._sittingLegs() : [-1, 1].map(which => this._leg(which, bob, sway)),
			down = state.sitting ? seat : bob,
			//somebody round rocks from side to side as he walks
			rock = this.walking && style.rock ? Math.sin(phase * Math.PI * 2) * style.rock * (this.side ? 0.4 : this.away ? 1 : -1) : 0,
			pose = state.pose,
			bow = typeof pose?.lean === 'function' ? pose.lean(state.poseIndex) : pose?.lean ?? 0;

		this.turn = this.walking ? turn : 0;
		const hands = typeof pose?.hands === 'function' ? pose.hands(state.poseIndex) : pose?.hands,
			arms = pose && !hands || style.arms === false ? [] :
				[-1, 1].map((which, index) => hands?.[index] ? this._reach(which, hands[index]) : this._arm(which));

		if (this.side) {
			this._moved(lean, down, () => arms[1] && this._paintArm(arms[1], true), rock + bow);
			this._paintLeg(legs[1], true);
			this._paintLeg(legs[0], false);
		}
		else {
			for (const leg of legs.sort((a, b) => (a.ankle.f - b.ankle.f) * (this.away ? -1 : 1)))
				this._paintLeg(leg, false);
		}

		this._moved(sway + lean * 0.6, down, () => {
			const pixels = new Pixels(context, this.colors, this.build, this.side);
			if (state.pose?.body) {
				state.pose.paint(pixels.soft(), state.poseIndex, this.colors, state.talking);
				return;
			}

			if (this.parts.behind)
				this._onHead(() => this.parts.behind(this.brush, state.facing, state));
			else if (!this.away)
				this._paintHairBehind();

			this._paintNeck();
			if (this.parts.torso)
				this.parts.torso(this.brush, state.facing, state);
			else
				this._paintTorso(legs);

			if (this.side)
				this._moved(0.3, 0, () => {
					//the head of somebody who looks back over his shoulder
					if (pose?.turned) {
						context.translate(middle * 2, 0);
						context.scale(-1, 1);
					}
					this._paintHead();
				});
			else {
				pose?.under?.(this.brush, state.poseIndex);
				for (const arm of arms)
					this._paintArm(arm, false);

				this._paintHead();
			}
			const worn = state.pose?.hat === undefined ? hat : state.pose.hat;
			worn?.(pixels, state.facing, state.talking, state.step);
			if (this.side) {
				pose?.under?.(this.brush, state.poseIndex);
				if (arms[0])
					this._paintArm(arms[0], false);
			}

			pose?.paint?.(hands ? this.brush : pixels.soft(), state.poseIndex, this.colors, state.talking);
		}, rock + bow);
	}

	//----- the skeleton: points with f forward, s to the left of the figure and y down

	_leg(which, bob, sway) {
		const phase = this.walking ? ((this.state.phase + (which > 0 ? 0.5 : 0)) % 1) : null,
			foot = phase === null ? { f: this.side ? which * 0.6 - 0.3 : 0, y: ankleRow, pitch: 0 } : footAt(phase),
			hip = { f: 0, s: which * 2.7 + sway * (this.away ? -1 : 1), y: hipRow + bob },
			ankle = { f: foot.f, s: which * (this.walking ? 2.3 : 3.1), y: foot.y },
			reach = Math.min(Math.hypot(ankle.f - hip.f, ankle.y - hip.y), thigh + shin - 0.05),
			along = Math.atan2(ankle.f - hip.f, ankle.y - hip.y),
			//somebody who stands has his knees almost straight
			bend = Math.acos((thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach)) * (this.walking ? 1 : 0.3),
			knee = { f: hip.f + Math.sin(along + bend) * thigh, s: (hip.s + ankle.s) / 2, y: hip.y + Math.cos(along + bend) * thigh };

		return { which, hip, knee, ankle, pitch: foot.pitch };
	}

	//the thighs and shins of somebody who sits are as long as when he stands; from the front the thighs point at the camera
	_sittingLegs() {
		return [-1, 1].map(which => {
			const spread = this.style.skirt ? 1.9 : 2.9;
			if (this.side && this.state.pose?.feetUp)
				return { which, hip: { f: -1, s: 0, y: 40.8 }, knee: { f: 7.6, s: 0, y: 35.4 }, ankle: { f: 17.2 + which, s: 0, y: 34.6 }, pitch: 64 };

			return this.side ? {
				which,
				hip: { f: -1, s: 0, y: 40.8 },
				knee: { f: 9 + which * 0.5, s: 0, y: 40.8 },
				ankle: { f: 8.4 + which * 0.9, s: 0, y: ankleRow },
				pitch: 0
			} : {
				which,
				hip: { f: 0, s: which * 2.8, y: 39.6 },
				knee: { f: 0, s: which * (spread + 0.3), y: 42 },
				ankle: { f: 0, s: which * spread, y: ankleRow },
				pitch: 0
			};
		});
	}

	_arm(which) {
		const { build, state } = this,
			//an arm goes against the leg of its side
			swinging = which * this.turn,
			gesture = which < 0 === this.side ? state.gesture ?? 0 : 0;

		let angle = 0.04 + swinging * 0.5,
			bend = 0.2 + (this.walking ? 0.22 + swinging * 0.24 : 0);

		if (state.sitting) {
			angle = 0.22;
			bend = 1.05;
		}
		angle += gesture * 0.22;
		bend += gesture * (state.sitting ? 0.7 : 1.7);

		const out = this.side ? 0 : which * (state.sitting ? 0.8 : build.out ?? 1.1),
			shoulder = { f: -0.3 - which * this.turn * 0.6, s: which * (build.shoulder - 0.7), y: shoulderRow },
			elbow = { f: shoulder.f + Math.sin(angle) * upperArm, s: shoulder.s + out, y: shoulder.y + Math.cos(angle) * upperArm },
			wrist = {
				f: elbow.f + Math.sin(angle + bend) * forearm,
				s: elbow.s - which * (state.sitting ? 2.6 : 0.2) + which * gesture * 0.6,
				y: elbow.y + Math.cos(angle + bend) * forearm
			};

		return { which, shoulder, elbow, wrist };
	}

	//an arm whose hand is at the given place of the picture; the elbow goes down, and out to the side when seen from the front
	_reach(which, [x, y]) {
		const { side, away, build } = this,
			start = side ? -0.3 : which * (build.shoulder - 0.7),
			across = away ? middle - x : x - middle,
			point = (along, row) => side ? { f: along, s: 0, y: row } : { f: 0, s: along, y: row },
			length = Math.max(0.1, Math.hypot(across - start, y - shoulderRow)),
			reach = Math.min(length, upperArm + forearm - 0.05),
			toElbow = (upperArm * upperArm - forearm * forearm + reach * reach) / (2 * reach),
			out = Math.sqrt(Math.max(0, upperArm * upperArm - toElbow * toElbow)) * (side ? 1 : 0.6),
			[dx, dy] = [(across - start) / length, (y - shoulderRow) / length],
			elbows = [-1, 1].map(turn => [start + dx * toElbow - dy * out * turn, shoulderRow + dy * toElbow + dx * out * turn]),
			outward = ([along, row]) => row + (side ? -along * 0.4 : along * which),
			elbow = outward(elbows[0]) > outward(elbows[1]) ? elbows[0] : elbows[1];

		return { which, shoulder: point(start, shoulderRow), elbow: point(...elbow), wrist: point(across, y) };
	}

	_at(point) {
		if (this.side)
			return [middle + point.f, point.y];

		return this.away ? [middle - point.s, point.y - point.f * depth] : [middle + point.s, point.y + point.f * depth];
	}

	//----- the parts of the body

	_paintLeg({ hip, knee, ankle, pitch }, far) {
		const { context, build } = this,
			paint = far ? darker(this.legs) : this.legs,
			bare = this.style.skirt ? 0.72 : 1,
			lower = this.style.shorts ? this.skin : paint,
			wide = build.leg * bare,
			near = point => this.side ? 1 : 1 + point.f * (this.away ? -0.012 : 0.012),
			[hipAt, kneeAt, ankleAt] = [hip, knee, ankle].map(point => this._at(point));

		//seen from the front the foot is nearer than the shin, unless its heel is up behind
		const inFront = this.state.facing === 'S' && pitch > -12;
		if (!inFront)
			this._paintFoot(ankle, pitch, far);

		limb(context, kneeAt, ankleAt, 2.35 * wide * near(knee), 1.95 * wide * near(ankle) * (bare < 1 ? 0.8 : 1), lower);
		//the lap of a skirt
		limb(context, hipAt, kneeAt, 3 * wide, 2.45 * wide * near(knee), this.style.skirt && this.state.sitting ? this.pants : paint);
		if (inFront)
			this._paintFoot(ankle, pitch, far);

		if (bare < 1 || this.style.shorts)
			return;

		//the crease of the knee and the hem of the trousers over the shoe
		line(context, [[kneeAt[0] - 1.4, kneeAt[1] + 0.6], [kneeAt[0] + 1, kneeAt[1] + 1.1]], fade(paint[3], 0.6), 0.5);
		line(context, [[ankleAt[0] - 1.6, ankleAt[1] - 0.4], [ankleAt[0] + 1.6, ankleAt[1] - 0.4]], fade(paint[3], 0.5), 0.5);
	}

	_paintFoot(ankle, pitch, far) {
		const { context } = this,
			paint = far ? darker(this.shoes) : this.shoes,
			angle = pitch * Math.PI / 180,
			turned = (f, y, by) => [f * Math.cos(by) + y * Math.sin(by), y * Math.cos(by) - f * Math.sin(by)],
			[x, y] = this._at(ankle);

		if (this.side) {
			const [ballX, ballY] = turned(ball, sole, angle),
				toes = pitch < 0 ? angle * 0.25 : angle,
				toe = points => points.map(([f, down]) => {
					const [dx, dy] = turned(f - ball, down - sole, toes);
					return [x + ballX + dx, y + ballY + dy];
				}),
				rear = points => points.map(([f, down]) => {
					const [dx, dy] = turned(f, down, angle);
					return [x + dx, y + dy];
				});

			fill(context, toe([[2.6, 0], [4.8, 0.5], [6.1, 1.3], [6.4, sole], [2.4, sole]]), paint[1]);
			fill(context, rear([[-1.9, -1.2], [1.8, -1.2], [2.6, -0.1], [ball + 0.4, 0.4], [ball + 0.2, sole], [-2.3, sole],
				[-2.4, 0.6]]), paint[1]);
			line(context, [...rear([[-2.3, sole - 0.3], [ball, sole - 0.3]]), ...toe([[6.4, sole - 0.3]])], paint[3], 0.7);
			line(context, rear([[-0.5, -0.4], [2.4, 0.3]]), paint[0], 0.5);
			return;
		}

		//towards the camera or away from it: the foot is seen from its end, longer the more it is tilted
		const [dx, dy] = turned(5.6, sole - 1.4, angle),
			short = pitch < 0 && !this.away ? 0.6 : 1,
			tip = this._at({ f: ankle.f + dx, s: ankle.s * 1.12, y: ankle.y + dy * short });

		if (this.away) {
			//the heel is what is seen, and the sole while it is lifted
			limb(context, tip, [x, y + 0.9], 1.7, 1.85, pitch < -15 ? paint.map(() => paint[3]) : paint);
			line(context, [[x - 1.7, y + sole - 0.3], [x + 1.7, y + sole - 0.3]], paint[3], 0.6);
			return;
		}

		limb(context, [x, y + 1.1], tip, 1.75, 2.05, paint);
		line(context, [[tip[0] - 1.8, tip[1] + 1.4], [tip[0] + 1.8, tip[1] + 1.4]], paint[3], 0.7);
		line(context, [[x - 0.6, y + 1.2], [x + 0.6, y + 1.2]], paint[0], 0.5);
	}

	_paintArm({ which, shoulder, elbow, wrist }, far) {
		const { context, build, top } = this,
			short = top === 'tee',
			sleeve = far ? darker(this.shirt) : this.shirt,
			skin = far ? darker(this.skin) : this.skin,
			loose = ['coat', 'robe', 'jacket'].includes(top) ? 1.08 : 1,
			wide = build.arm * loose,
			[from, bend, to] = [shoulder, elbow, wrist].map(point => this._at(point)),
			length = Math.hypot(to[0] - bend[0], to[1] - bend[1]) || 1,
			along = [(to[0] - bend[0]) / length, (to[1] - bend[1]) / length],
			//a hand that points at the camera is still a hand
			hand = [to[0] + along[0] * 1.9, to[1] + along[1] * 1.9 + (length < 3 ? 0.4 : 0)];

		//what is carried hangs from the fingers of one hand
		if (which < 0 && !this.state.pose)
			this.style.hold?.(this.brush, [hand[0], hand[1] + 0.8], this.state.facing);

		limb(context, to, hand, 1.35 * build.arm, 1.25 * build.arm, skin);
		line(context, [[to[0] + 0.9, to[1] + 0.2], [to[0] + 1.3, to[1] + 1.6]], skin[2], 0.6);
		if (short) {
			limb(context, bend, to, 1.45 * wide, 1.15 * wide, skin);
			limb(context, from, bend, 2 * wide, 1.5 * wide, skin);
			limb(context, from, [(from[0] + bend[0] * 2) / 3, (from[1] + bend[1] * 2) / 3], 2.15 * wide, 2.1 * wide, sleeve);
			return;
		}

		limb(context, bend, to, 1.75 * wide, 1.5 * wide, sleeve);
		limb(context, from, bend, 2.2 * wide, 1.8 * wide, sleeve);
		//folds in the crook of the arm, and the cuff
		line(context, [[bend[0] - 1.2, bend[1] - 0.7], [bend[0] + 0.7, bend[1] + 0.1]], fade(sleeve[3], 0.7), 0.55);
		line(context, [[bend[0] - 0.7, bend[1] + 1], [bend[0] + 1, bend[1] + 0.9]], fade(sleeve[3], 0.45), 0.5);
		const cuff = top === 'jacket' ? this.colors.inner ?? '#e8e8e4' : this.style.rolled ? sleeve[0] : sleeve[3],
			across = [-along[1] * 1.4 * wide, along[0] * 1.4 * wide];

		line(context, [[to[0] - across[0], to[1] - across[1]], [to[0] + across[0], to[1] + across[1]]], cuff, 0.8);
	}

	_paintNeck() {
		const x = this.side ? middle - 0.4 : middle,
			wide = this.build === builds.woman ? 1.6 : 2.2;

		limb(this.context, [x, 10], [x - (this.side ? 0.5 : 0), 14],
			wide, wide + 0.2, this.skin.map((color, index) => this.skin[Math.min(3, index + 1)]));
	}

	_paintTorso(legs) {
		const { context, build, top, side, state } = this,
			long = { coat: 41, robe: 43, jacket: 33.4, open: 33 }[top] ?? 31,
			hem = state.sitting ? Math.min(long, 31.4) : long,
			skirted = hem > 36,
			knees = skirted || this.style.skirt ? legs.map(leg => state.sitting ? 0 : this._at(leg.knee)[0] - middle) : [0, 0],
			forward = Math.max(0, ...knees) * 0.9,
			backward = Math.min(0, ...knees) * 0.9;

		if (this.style.skirt)
			this._paintSkirt(forward, backward);

		if (side) {
			const { front, back, belly } = build,
				bust = build === builds.woman ? 0.7 : 0;

			fill(context, [
				[middle - 2.6, 12.4], [middle - back + 0.3, 14.4], [middle - back, 18.5], [middle - back + 0.9, 25],
				[middle - back + 0.2, 31], ...hem > 31.4 ? [[middle - back - 0.2 + backward, hem]] : [],
				[middle + (hem > 31.4 ? 4.4 + forward : 4), hem], [middle + belly + 0.3, 27], [middle + belly, 24],
				[middle + front + bust, 19], [middle + front - 0.9, 15.4], [middle + 1.8, 12.8]
			], across(context, middle - back, middle + front + 0.4, this.shirt), true);
		}
		else {
			const { shoulder, chest, waist, hip } = build,
				flare = skirted ? 1 : 0;

			fill(context, [
				[middle - 2.2, 12], [middle - shoulder + 1, 13.5], [middle - shoulder, 15.4], [middle - chest, 19.5], [middle - waist, 25],
				[middle - hip, 30], [middle - hip - flare * 0.8, hem], [middle + hip + flare * 0.8, hem], [middle + hip, 30],
					[middle + waist, 25],
				[middle + chest, 19.5], [middle + shoulder, 15.4], [middle + shoulder - 1, 13.5], [middle + 2.2, 12]
			], across(context, middle - chest - 0.4, middle + chest + 0.6, this.shirt), true);
		}
		this._paintClothes(hem);
	}

	_paintSkirt(forward, backward) {
		const { context, build, side, state } = this,
			hem = state.sitting ? 33.4 : 42,
			[left, right] = side ? [build.back - 0.2, 4.2] : [build.hip, build.hip];

		fill(context, [
			[middle - left + 0.4, 28], [middle - left, 32], [middle - left + 0.3 + (side ? backward : 0), hem],
			[middle + right - 0.3 + (side ? forward : 0), hem], [middle + right, 32], [middle + right - 0.4, 28]
		], across(context, middle - left, middle + right, this.pants));
		if (!side && this.walking)
			line(context, [[middle + this.turn * 1.4, 35], [middle + this.turn * 2, hem - 0.4]], this.pants[2], 0.7);
	}

	//what makes a shirt a shirt and a coat a coat
	_paintClothes(hem) {
		const { context, build, top, side, away, colors } = this,
			[light, , shade, deep] = this.shirt,
			inner = colors.inner ?? '#e8e8e4',
			innerShade = tone(inner, -0.18),
			chest = middle + (side ? build.front - 0.7 : 0),
			dark = fade(deep, 0.75);

		//folds that gather at the waist and under the arm
		if (side) {
			line(context, [[middle - build.back + 1, 26], [middle - 1, 27.4]], fade(deep, 0.5), 0.6);
			line(context, [[middle + 1.4, 25], [middle + build.belly - 0.4, 23.6]], fade(deep, 0.45), 0.6);
		}
		else {
			line(context, [[middle - build.chest + 0.6, 17.6], [middle - build.chest + 2.2, 19.4]], fade(deep, 0.6), 0.6);
			line(context, [[middle + build.chest - 0.6, 17.6], [middle + build.chest - 2.2, 19.4]], fade(deep, 0.6), 0.6);
			line(context, [[middle - build.waist + 0.3, 26.6], [middle - build.waist + 2.6, 27.6]], fade(deep, 0.5), 0.6);
			line(context, [[middle + build.waist - 0.3, 25.4], [middle + build.waist - 2.8, 26.8]], fade(deep, 0.5), 0.6);
		}

		if (away) {
			line(context, [[middle - build.shoulder + 1.6, 16], [middle, 16.8], [middle + build.shoulder - 1.6, 16]], fade(deep, 0.5), 0.6);
			line(context, [[middle - 2, 12.9], [middle + 2, 12.9]], light, 0.9);
			if (hem > 31.4)
				line(context, [[middle, hem - (hem > 36 ? 8 : 4)], [middle, hem]], dark, 0.6);
			else
				this._paintBelt();

			if (top === 'robe')
				this._paintSash();

			return;
		}

		switch (top) {
			case 'jacket':
			case 'coat':
			case 'robe': {
				const low = top === 'robe' ? 20 : 22,
					open = top === 'robe' && !colors.inner ? this.skin[1] : inner;

				if (side) {
					fill(context, [[middle + 1, 12.6], [chest - 0.4, 14.6], [chest + 0.6, low], [chest - 0.8, 17]], open);
					line(context, [[middle + 0.8, 12.8], [chest - 1, 17], [chest + 0.3, low + 0.6]], light, 0.9);
					line(context, [[chest + 0.2, low + 1], [middle + 3.4, hem - 0.5]], dark, 0.6);
				}
				else {
					fill(context, [[middle - 2.4, 12.2], [middle + 2.4, 12.2], [middle + 0.3, low], [middle - 0.3, low]], open);
					line(context, [[middle + 0.8, 13], [middle + 0.2, low - 1]], top === 'robe' ? this.skin[2] : innerShade, 0.6);
					if (colors.tie)
						fill(context, [[middle - 0.8, 13], [middle + 0.8, 13], [middle + 0.9, 19], [middle, low - 0.6],
							[middle - 0.9, 19]], colors.tie);

					for (const which of [-1, 1]) {
						fill(context, [[middle + which * 2.1, 12.2], [middle + which * 3.7, 13.6], [middle + which * 3, 17.4],
							[middle + which * 0.3, low + 0.4]],
							which < 0 ? light : this.shirt[1]);
						line(context, [[middle + which * 3.7, 13.8], [middle + which * 3, 17.4], [middle + which * 0.5, low]], dark, 0.5);
					}
					line(context, [[middle + 0.2, low], [middle + 0.2, hem]], dark, 0.6);
					line(context, [[middle - 4.1, 27.6], [middle - 1.9, 27.8]], dark, 0.7);
					line(context, [[middle + 1.9, 27.8], [middle + 4.1, 27.6]], dark, 0.7);
					if (top !== 'robe') {
						line(context, [[middle + 2.4, 18.6], [middle + 4, 18.4]], top === 'coat' ? dark : inner, 0.8);
						dot(context, middle - 0.6, 24.4, 0.9, 0.9, deep);
					}
				}
				if (top === 'robe')
					this._paintSash();

				break;
			}
			case 'open': {
				if (side)
					fill(context, [[middle + 1.4, 12.8], [chest - 0.2, 15], [chest + 0.8, 19], [chest + 0.2, 25], [middle + 4.2, 31.4],
						[middle + 2.4, 31.4], [middle + 2, 20]],
						inner);
				else {
					fill(context, [[middle - 2.6, 12.6], [middle + 2.6, 12.6], [middle + 2.3, 20], [middle + 2.6, 31.6],
						[middle - 2.6, 31.6], [middle - 2, 20]], inner);
					fill(context, [[middle - 1.6, 12], [middle + 1.6, 12], [middle, 14.2]], this.skin[1], true);
					line(context, [[middle + 1.8, 15], [middle + 1.7, 31]], innerShade, 0.8);
					line(context, [[middle - 1.6, 27], [middle + 0.8, 28.2]], innerShade, 0.6);
					fill(context, [[middle - 1.2, 17.6], [middle + 1.2, 17.6], [middle + 1.2, 20.2], [middle - 1.2, 20.2]],
						colors.trim ?? innerShade);
					for (const which of [-1, 1]) {
						fill(context, [[middle + which * 1.8, 12], [middle + which * 3.8, 13.2], [middle + which * 2.9, 16.2]],
							which < 0 ? light : this.shirt[1]);
						line(context, [[middle + which * 3.6, 13.6], [middle + which * 2.8, 16.2], [middle + which * 2.3, 20],
							[middle + which * 2.7, hem]], dark, 0.5);
					}
				}
				this._paintCheck(hem);
				break;
			}
			case 'sweater':
				for (let y = 17; y < 29; y += 2.4)
					line(context, [[middle - (side ? 3 : 4.4), y], [middle + (side ? 3 : 4.4), y]], fade(shade, 0.4), 0.4);
				line(context, [[middle - (side ? 1.6 : 2.4), 13], [middle, 13.8], [middle + (side ? 2.4 : 2.4), 13]], light, 1.1);
				line(context, [[middle - build.hip + 0.6, 30.2], [middle + (side ? 3.6 : build.hip - 0.6), 30.2]], shade, 1.2);
				break;
			case 'tee':
				if (!side)
					fill(context, [[middle - 1.9, 12], [middle + 1.9, 12], [middle, 14.4]], this.skin[1], true);
				if (colors.trim) {
					if (side)
						dot(context, chest - 0.6, 18, 1.4, 3, colors.trim);
					else
						dot(context, middle - 2.2, 18, 4.4, 3, colors.trim);
				}
				break;
			case 'blouse':
				if (side)
					fill(context, [[middle + 1, 12.6], [chest - 0.6, 14.6], [chest - 1.6, 16]], this.skin[1]);
				else {
					fill(context, [[middle - 1.8, 12], [middle + 1.8, 12], [middle, 16.8]], this.skin[1]);
					line(context, [[middle - 1.9, 12.6], [middle, 17], [middle + 1.9, 12.6]], light, 0.8);
					line(context, [[middle - 3, 20.2], [middle - 1, 20.8]], fade(deep, 0.5), 0.6);
					line(context, [[middle + 1, 20.8], [middle + 3.2, 20.2]], fade(deep, 0.6), 0.7);
				}
				this._paintBelt();
				break;
			default: {
				const straps = top === 'uniform';
				if (side) {
					line(context, [[middle + 0.6, 13], [middle + 2.6, 14.4]], light, 1.1);
					line(context, [[chest, 16], [chest + 0.2, 20], [chest - 0.8, 29]], dark, 0.5);
				}
				else {
					fill(context, [[middle - 1.3, 12], [middle + 1.3, 12], [middle, 14.6]], this.skin[1]);
					line(context, [[middle, 14.4], [middle, 30]], dark, 0.5);
					for (let y = 16.6; y < 29; y += 3.4)
						dot(context, middle - 0.9, y, 0.8, 0.8, light);

					for (const which of [-1, 1]) {
						fill(context, [[middle + which * 1.2, 12], [middle + which * 2.8, 12.9], [middle + which * 1.9, 15.2],
							[middle, 14]], which < 0 ? light : this.shirt[1]);
						if (straps || which > 0) {
							line(context, [[middle + which * 1.9, 18.2], [middle + which * 4, 18.2]], dark, 0.7);
							line(context, [[middle + which * 1.9, 18.2], [middle + which * 1.9, 21], [middle + which * 4, 21]],
								fade(deep, 0.35), 0.5);
						}
						if (straps)
							line(context, [[middle + which * 3.6, 13.6], [middle + which * 5.8, 14.6]], colors.trim ?? deep, 0.9);
					}
					if (colors.tie)
						fill(context, [[middle - 0.8, 13.4], [middle + 0.8, 13.4], [middle + 0.9, 22], [middle, 23.6],
							[middle - 0.9, 22]], colors.tie);
				}
				this._paintBelt();
			}
		}
	}

	_paintBelt() {
		const { context, build, side, away, colors } = this,
			belt = colors.belt ?? tone(colors.pants, -0.5),
			[left, right] = side ? [build.back - 1.2, 3.4] : [build.hip - 0.6, build.hip - 0.6];

		line(context, [[middle - left, 30.4], [middle + right, 30.4]], belt, 1.4);
		if (!away)
			dot(context, middle + (side ? 2.8 : -0.8), 29.8, 1.6, 1.4, colors.buckle ?? '#c8b060');
	}

	_paintSash() {
		const { context, build, side, away, colors } = this,
			sash = colors.belt ?? this.shirt[3],
			[left, right] = side ? [build.back - 0.6, 4] : [build.waist, build.waist];

		line(context, [[middle - left, 26.4], [middle + right, 26.4]], sash, 1.8);
		if (!away)
			line(context, [[middle + (side ? 3.2 : 1.2), 26.6], [middle + (side ? 3.6 : 1.8), 32]], sash, 1.2);
	}

	//the check of a flannel shirt, only as strong as it can be at this size
	_paintCheck(hem) {
		const { context, build, side, colors } = this,
			color = fade(colors.check ?? this.shirt[3], 0.55),
			parts = side ? [[-build.back + 0.6, 2]] : [[-build.chest + 0.3, -3], [3, build.chest - 0.3]];

		for (const [from, to] of parts) {
			for (let y = 17; y < hem - 1; y += 3.6)
				line(context, [[middle + from, y], [middle + to, y]], color, 0.6);
		}
	}

	//----- the head, painted on a grid of its own

	_onHead(paint) {
		const { context } = this;
		context.save();
		context.translate(middle, neckRow);
		context.scale(headWide * this.head, headHigh * this.head);
		context.translate(-middle, -neckRow);
		paint(context);
		context.restore();
	}

	//long hair falls behind the shoulders
	_paintHairBehind() {
		const long = this.style.hair === 'long';
		if (!long && this.style.hair !== 'bob')
			return;

		const low = long ? 20 : 13,
			paint = this.hair.map((color, index) => this.hair[Math.min(3, index + 1)]);

		this._onHead(context => this.side ?
			fill(context, [[8, 2], [3.4, 3], [2.8, 9], [2.6, low - 2], [4, low], [7, low - 1], [8.5, 9]], paint[1]) :
			fill(context, [[8, 0.5], [3.4, 3], [2.8, 9], [2.6, low - 1], [5, low], [11, low], [13.4, low - 1], [13.2, 9], [12.6, 3]],
				paint[1]));
	}

	_paintHead() {
		if (this.parts.head)
			this._onHead(() => this.parts.head(this.brush, this.state.facing, this.state));
		else if (this.away)
			this._onHead(context => this._paintHeadBack(context));
		else if (this.side)
			this._onHead(context => this._paintProfile(context));
		else
			this._onHead(context => this._paintFace(context));
	}

	_paintHeadBack(context) {
		const { hair, skin, style } = this,
			shaved = style.hair === 'bald',
			low = { long: 20, bob: 12.6, bun: 9.4 }[style.hair] ?? 9.6;

		fill(context, [[4.4, 5], [4.6, 9], [6, 11.6], [10, 11.6], [11.4, 9], [11.6, 5], [8, 1]], across(context, 4, 12, skin), true);
		dot(context, 3.4, 5.6, 1, 2.4, skin[1]);
		dot(context, 11.7, 5.6, 1, 2.4, skin[2]);
		fill(context, [[8, 0], [4.8, 0.9], [3.7, 4], [3.9, shaved ? 6 : 8], [low > 12 ? 3 : 5, low], [low > 12 ? 13 : 11, low],
			[12.1, shaved ? 6 : 8], [12.3, 4], [11.2, 0.9]], across(context, 3.6, 12.4, shaved ? skin : hair), true);
		if (shaved)
			return;

		for (const [x, y] of [[5.8, 2.4], [7.6, 1.8]])
			line(context, [[x, y], [x - 0.5, y + 3]], hair[0], 0.6);
		for (const x of [6.4, 8.6, 10.6])
			line(context, [[x, 4.5], [x + 0.1, low - 0.8]], fade(hair[3], 0.6), 0.5);

		this._paintBun(context, 8, -1.2);
	}

	_paintProfile(context) {
		const { hair, skin, colors, style, state } = this,
			woman = this.build === builds.woman;

		fill(context, [[5, 2], [11, 1.8], [11.8, 3.4], [11.9, 5.2], [12.2, 6], [13.2, 7.7], [12.3, 8.3], [12.2, 9.2], [12.2, 10], [11.8, 11.5],
			[10.4, 12], [8, 11.4], [6.4, 10], [5, 8]], across(context, 3.6, 13, [skin[2], skin[1], skin[1], skin[0]]));
		//the jaw, the cheek and the ear
		line(context, [[6.8, 10.2], [8.4, 11.3], [10.6, 11.7]], skin[2], 0.8);
		line(context, [[9.4, 8.6], [10.2, 9.8]], fade(skin[2], 0.7), 0.6);
		this._paintBeard(context);

		const hairline = style.hair === 'receding' ? 8.4 : 10.8;
		if (style.hair !== 'bald') {
			fill(context, [[7.6, -0.1], [4.6, 0.8], [3.4, 3.6], [3.7, 7], [4.8, 9.8], [6.3, 9.6], [6.6, 7], [7.6, 5.6], [8, 3.9],
				[hairline, 3.4],
				[hairline + 0.8, 1.8], [10, 0.3]], across(context, 3.4, 12, [hair[1], hair[0], hair[1], hair[2]]), true);
			line(context, [[5, 2.4], [7.6, 1.3], [9.6, 1.5]], hair[0], 0.7);
			line(context, [[4.6, 5], [5, 8.4]], fade(hair[3], 0.6), 0.6);
			if (style.hair === 'tousled')
				fill(context, [[7.4, 0.4], [8.6, -1.4], [9.6, 0], [11.2, -1], [11.4, 0.6], [12.9, 0.9], [11.9, 3.6], [10.4, 3],
					[8.6, 2.2]], hair[1]);
			if (style.hair === 'long' || style.hair === 'bob')
				fill(context, [[7.4, 2], [4, 3], [3.2, 8], [3, style.hair === 'long' ? 17 : 12.4],
					[6.6, style.hair === 'long' ? 16 : 12.4], [7.4, 9], [8.4, 5]],
					across(context, 3, 8.4, [hair[1], hair[0], hair[1], hair[2]]));
			this._paintBun(context, 2.4, 3.4);
		}
		if (style.hair !== 'long' && style.hair !== 'bob') {
			dot(context, 6.9, 5.7, 1.5, 2.5, skin[1]);
			dot(context, 7.4, 6.4, 0.8, 1.2, skin[2]);
		}

		dot(context, 9.7, 4, 1.8, 0.8, fade(woman ? hair[2] : hair[3], 0.65));
		if (state.blink)
			dot(context, 10, 6.4, 1.5, 0.7, skin[3]);
		else {
			dot(context, 9.6, 5.5, 1.8, 1.6, colors.whites);
			dot(context, 10.4, 5.5, 1, 1.6, colors.eyes);
			if (woman)
				dot(context, 9.4, 4.9, 2, 0.7, colors.eyes);
		}

		dot(context, 12, 8, 0.8, 0.6, skin[2]);
		if (state.talking) {
			dot(context, 10.3, 9, 1.9, 1.5, colors.mouth);
			dot(context, 10.8, 9, 1.4, 0.5, colors.whites);
		}
		else
			line(context, [[10.4, 9.7], [12.2, 9.5]], woman ? '#b84050' : colors.beard ? tone(colors.beard, -0.45) : skin[3],
				woman ? 0.9 : 0.7);
	}

	_paintFace(context) {
		const { hair, skin, colors, style, state } = this,
			woman = this.build === builds.woman,
			jaw = woman ? 0.7 : 0;

		dot(context, 3.4, 5.7, 1.2, 2.5, skin[1]);
		dot(context, 11.6, 5.7, 1.1, 2.5, skin[2]);
		fill(context, [[4.4, 3], [4.2, 6], [4.5, 8.8], [5.6 + jaw, 10.8], [7.2, 12], [8.8, 12], [10.4 - jaw, 10.8], [11.5, 8.8],
			[11.8, 6], [11.6, 3], [8, 1]],
			across(context, 4, 12, skin));
		//the cheek in the shade, and the light on the other one
		line(context, [[10.9, 7.6], [10.2, 9.8]], fade(skin[2], 0.8), 0.9);
		line(context, [[5.6, 8.6], [5.9, 9.4]], fade(skin[0], 0.8), 0.9);
		this._paintBeard(context);

		if (style.hair !== 'bald') {
			const top = style.hair === 'receding' ? 2.2 : 3.4;
			fill(context, [[8, -0.1], [5, 0.7], [3.6, 3], [3.7, 6.2], [4.6, 6], [5, 4], [6.2, top], [9.4, top - 0.5], [11, 4], [11.5, 6],
				[12.3, 6.2],
				[12.4, 3], [11, 0.7]], across(context, 3.6, 12.4, hair), true);
			line(context, [[5.2, 2.2], [6.6, 1], [8.8, 0.9]], hair[0], 0.8);
			line(context, [[9, 0.8], [9.9, 2.8]], fade(hair[3], 0.6), 0.5);
			if (style.hair === 'tousled') {
				fill(context, [[4, 3], [3, 1.4], [4.8, 1], [5.4, -0.7], [7, 0], [8.8, -1.5], [9.4, -0.2], [11.4, -0.7], [11.3, 0.8],
					[13, 1.6], [12.2, 3.4]],
					across(context, 3.4, 12.8, hair));
				fill(context, [[5, 2.6], [9.6, 2], [8.4, 4.9], [7.2, 3.8], [6, 4.8]], hair[1]);
				line(context, [[6, 1.4], [7.8, 0.6]], hair[0], 0.7);
			}
			if (style.hair === 'long' || style.hair === 'bob') {
				const low = style.hair === 'long' ? 15.5 : 12;
				fill(context, [[7, 0.6], [4, 2], [3, 6], [2.9, low], [4.6, low - 0.6], [4.9, 7], [6.4, 3.4]],
					across(context, 2.8, 6, [hair[0], hair[0], hair[1], hair[1]]));
				fill(context, [[7, 0.6], [12, 2], [13, 6], [13.1, low], [11.4, low - 0.6], [11.2, 7], [9.6, 3.4]],
					across(context, 10, 13.2, [hair[1], hair[1], hair[2], hair[3]]));
			}
			this._paintBun(context, 8, -1.6);
		}

		for (const [x, out] of [[6, -1], [9, 1]]) {
			dot(context, x - (out < 0 ? 0.8 : 0), 4.2, 1.8, 0.8, fade(woman ? hair[2] : hair[3], 0.65));
			if (state.blink)
				dot(context, x - 0.4, 7, 1.8, 0.7, skin[3]);
			else {
				dot(context, x - (out < 0 ? 0.8 : 0), 6, 1.8, 1.9, colors.whites);
				dot(context, x, 6, 1, 1.9, colors.eyes);
				if (woman)
					dot(context, x - (out < 0 ? 0.9 : 0), 5.6, 1.9, 0.7, colors.eyes);
			}
		}

		dot(context, 8.2, 6.4, 0.8, 2, fade(skin[2], 0.8));
		dot(context, 7.4, 8.2, 1.6, 0.6, skin[2]);
		if (state.talking) {
			dot(context, 6.8, 9.4, 2.4, 1.5, colors.mouth);
			dot(context, 7, 9.4, 2, 0.5, colors.whites);
		}
		else {
			line(context, [[6.7, 10], [9.3, 10]], woman ? '#b84050' : colors.beard ? tone(colors.beard, -0.45) : skin[3], woman ? 0.9 : 0.7);
			dot(context, 7.4, 10.8, 1.2, 0.5, fade(skin[2], 0.7));
		}
	}

	_paintBeard(context) {
		const { colors, side } = this;
		if (!colors.beard) {
			if (!this.style.moustache)
				return;

			line(context, side ? [[10.4, 8.9], [12.6, 8.8]] : [[6.2, 9], [9.8, 9]], colors.hair, 1);
			return;
		}

		const beard = shades(colors.beard);
		if (side)
			fill(context, [[7, 7.4], [8.6, 8.8], [12.2, 8.5], [12.6, 11], [12.2, 15], [11, 19], [9.6, 18], [8.6, 14], [6.8, 11]],
				across(context, 7, 13, beard));
		else {
			fill(context, [[4.1, 7], [5.4, 8.8], [8, 8.6], [10.6, 8.8], [11.9, 7], [11.7, 11], [10.8, 15], [9.2, 19.4], [6.8, 19.4],
				[5.2, 15], [4.3, 11]],
				across(context, 4, 12, beard));
			for (const [x, low] of [[6.4, 16], [8, 18.4], [9.6, 16]])
				line(context, [[x, 12], [x + 0.1, low]], beard[2], 0.6);
		}
	}

	_paintBun(context, x, y) {
		if (this.style.hair !== 'bun')
			return;

		const { hair } = this;
		fill(context, [[x - 2.6, y], [x - 1.4, y - 2], [x + 1.4, y - 2], [x + 2.6, y], [x + 1.6, y + 2], [x - 1.6, y + 2]],
			across(context, x - 2.6, x + 2.6, hair), true);
		line(context, [[x - 1.2, y - 1], [x + 0.6, y - 1.2]], hair[0], 0.7);
	}

	//paints something moved, and turned round the hips
	_moved(x, y, paint, angle = 0) {
		this.context.save();
		this.context.translate(x, y);
		if (angle) {
			this.context.translate(middle, hipRow);
			this.context.rotate(angle);
			this.context.translate(-middle, -hipRow);
		}
		paint();
		this.context.restore();
	}
}

//where the ankle of a walking figure is, and how its foot is tilted, toes up above zero
function footAt(phase) {
	const touch = 14.2;
	if (phase < stance) {
		//the ball of the foot stays where it is on the ground, which goes back under the figure
		const pitch = phase < 0.07 ? 20 * (1 - phase / 0.07) : phase < 0.3 ? 0 : -46 * ((phase - 0.3) / (stance - 0.3)) ** 1.4,
			angle = pitch * Math.PI / 180,
			ballAt = touch - strideLength * phase;

		//while the toes are up the foot stands on its heel instead
		if (pitch > 0)
			return { f: ballAt - ball, y: ankleRow - Math.sin(angle) * 0.8, pitch };

		return { f: ballAt - ball * Math.cos(angle) - sole * Math.sin(angle), y: ground - sole * Math.cos(angle) + ball * Math.sin(angle),
			pitch };
	}

	const off = footAt(stance - 0.0001),
		on = footAt(0),
		keys = [[stance, off.f, off.y, off.pitch], ...swing, [1, on.f, on.y, on.pitch]],
		index = Math.max(0, keys.findIndex(([at]) => phase <= at) - 1),
		[before, from, to, after] = [-1, 0, 1, 2].map(step => keys[Math.min(keys.length - 1, Math.max(0, index + step))]),
		part = (phase - from[0]) / (to[0] - from[0]),
		smooth = at => 0.5 * (2 * from[at] + (to[at] - before[at]) * part + (2 * before[at] - 5 * from[at] + 4 * to[at] - after[at]) * part ** 2 +
			(3 * from[at] - before[at] - 3 * to[at] + after[at]) * part ** 3);

	return { f: smooth(1), y: smooth(2), pitch: smooth(3) };
}

//The context hats and poses paint on. They think of a figure as a grid of 16x48 pixels: the head in the columns 4-12 and the rows 0-12,
//the body in the columns 3-13 from the row 13, the arms beside it. This puts their rectangles where the parts of the painted figure are, on whole pixels.
//shape and limb paint what a rectangle can't, in the same grid.
class Pixels {
	constructor(context, colors, build, side) {
		this.context = context;
		this.fillStyle = '#000';
		this.flesh = [];
		this.head = build.head ?? 1;
		this.edges = side ? [5, 11] : [3, 13];
		this.wider = side ? [build.back - 3, build.front - 3.4] : [build.chest - 4.6, build.chest - 4.6];
		this.colors = colors;
	}

	//the same, with arms and hands painted round and as thick as those of the figure
	soft() {
		const { shirt, shirtShade, skin, skinShade } = this.colors;
		this.flesh = [shirt, shirtShade, skin, skinShade];
		return this;
	}

	fillRect(x, y, width, height) {
		const center = x + width / 2,
			isUp = y + height / 2 < neckRow + 0.4,
			isFlesh = !(isUp && center > 3.5 && center < 12.5) && this.flesh.includes(this.fillStyle) && Math.min(width, height) >= 2,
			isHead = isUp && !isFlesh;

		let [left, top, right, bottom] = this._place(x, y, width, height, isHead);
		if (!isFlesh) {
			box(this.context, left, top, right, bottom, this.fillStyle);
			return;
		}

		const { context } = this,
			grow = Math.min(width, height) <= 3 ? 0.5 : 0.2;

		left -= width <= 3 ? grow : 0.1;
		right += width <= 3 ? grow : 0.1;
		top -= height <= 3 ? grow : 0.1;
		bottom += height <= 3 ? grow : 0.1;
		const paint = shades(this.fillStyle),
			radius = Math.min(right - left, bottom - top) * 0.4,
			flat = right - left > bottom - top,
			ink = flat ? context.createLinearGradient(0, top, 0, bottom) : context.createLinearGradient(left, 0, right, 0);

		stops(ink, paint);
		context.beginPath();
		context.roundRect(left, top, right - left, bottom - top, radius);
		outlined(context, ink);
	}

	clearRect(x, y, width, height) {
		const [left, top, right, bottom] = this._place(x, y, width, height, y + height / 2 < neckRow + 0.4);
		this.context.clearRect(left, top, right - left, bottom - top);
	}

	//a rounded shape through the points
	shape(points, color) {
		const placed = points.map(([x, y]) => this._point(x, y)),
			columns = placed.map(([x]) => x);

		fill(this.context, placed, across(this.context, Math.min(...columns), Math.max(...columns), shades(color)), true);
	}

	//an arm or a leg through the points, as thick as its width
	limb(points, width, color) {
		for (let index = points.length - 1; index > 0; index--)
			limb(this.context, this._point(...points[index - 1]), this._point(...points[index]), width / 2, width / 2, shades(color));
	}

	_point(x, y) {
		return [y < 2 ? middle + (x - middle) * headWide * this.head : this._column(x), this._row(y)];
	}

	_place(x, y, width, height, isHead) {
		const [left, right] = isHead ? [x, x + width].map(at => middle + (at - middle) * headWide * this.head) : [x, x + width].map(at => this._column(at));
		return [left, this._row(y), right, this._row(y + height)];
	}

	_row(y) {
		return y < neckRow ? neckRow + (y - neckRow) * headHigh * this.head : y;
	}

	_column(x) {
		const [from, to] = this.edges,
			part = Math.min(1, Math.max(0, (x - from) / (to - from)));

		return x - this.wider[0] * (1 - part) + this.wider[1] * part;
	}
}

//The brushes for what somebody has of his own, in the units of the figure. A color is lit from the left where the shape is round.
function brushes(context) {
	return {
		fill: (points, color, isRound = true) => {
			const columns = points.map(([x]) => x);
			fill(context, points, isRound ? across(context, Math.min(...columns), Math.max(...columns), shades(color)) : color, isRound);
		},
		limb: (from, to, fromRadius, toRadius, color) => limb(context, from, to, fromRadius, toRadius, shades(color)),
		line: (points, color, width) => line(context, points, color, width),
		dot: (x, y, width, height, color) => dot(context, x, y, width, height, color)
	};
}

//----- brushes; a paint is four shades of a color: in the light, its own, in the shade and in the deep shade

function shades(color, shade = tone(color, -0.22)) {
	return [tone(color, 0.16), color, shade, tone(shade, -0.3)];
}

function darker(paint) {
	return paint.map(color => tone(color, -0.3));
}

//a color made lighter by the amount, or darker by an amount below zero
export function tone(color, amount) {
	const target = amount > 0 ? 255 : 0,
		part = Math.abs(amount),
		channels = [1, 3, 5].map(at => Math.round(parseInt(color.slice(at, at + 2), 16) * (1 - part) + target * part));

	return `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
}

function fade(color, alpha) {
	return color + Math.round(alpha * 255).toString(16).padStart(2, '0');
}

function stops(ink, paint) {
	for (const [at, index] of [[0, 0], [0.18, 0], [0.32, 1], [0.6, 1], [0.76, 2], [0.88, 2], [1, 3]])
		ink.addColorStop(at, paint[index]);
}

//light from the left between two columns
function across(context, left, right, paint) {
	const ink = context.createLinearGradient(left, 0, right, 0);
	stops(ink, paint);
	return ink;
}

//fills the current path and darkens what is just around it, so that a part stands out from what is behind it
function outlined(context, ink) {
	context.strokeStyle = '#00000048';
	context.lineWidth = 0.8;
	context.stroke();
	context.fillStyle = ink;
	context.fill();
}

//a shape with corners, or a rounded one
function fill(context, points, ink, isRound = false) {
	context.beginPath();
	if (isRound) {
		const between = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
			start = between(points.at(-1), points[0]);

		context.moveTo(...start);
		points.forEach((point, index) => context.quadraticCurveTo(...point, ...between(point, points[(index + 1) % points.length])));
	}
	else
		points.forEach((point, index) => index ? context.lineTo(...point) : context.moveTo(...point));

	context.closePath();
	context.fillStyle = ink;
	context.fill();
}

//a tapered round limb, lit from the upper left
function limb(context, from, to, fromRadius, toRadius, paint) {
	const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
	let across = [-Math.sin(angle), Math.cos(angle)];
	if (across[0] + across[1] * 0.6 > 0)
		across = across.map(value => -value);

	const wide = Math.max(fromRadius, toRadius),
		center = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
		ink = context.createLinearGradient(center[0] + across[0] * wide, center[1] + across[1] * wide, center[0] - across[0] * wide,
			center[1] - across[1] * wide);

	stops(ink, paint);
	context.beginPath();
	context.arc(...from, fromRadius, angle + Math.PI / 2, angle - Math.PI / 2);
	context.arc(...to, toRadius, angle - Math.PI / 2, angle + Math.PI / 2);
	context.closePath();
	outlined(context, ink);
}

function line(context, points, color, width) {
	context.beginPath();
	points.forEach((point, index) => index ? context.lineTo(...point) : context.moveTo(...point));
	context.strokeStyle = color;
	context.lineWidth = width;
	context.stroke();
}

//A rectangle on whole pixels, at least one of them. Its size does not depend on where it is, so an eye stays an eye while the head moves.
function dot(context, x, y, width, height, color) {
	const { a, b, c, d, e, f } = context.getTransform();
	if (b || c) {
		//somebody who leans: it goes with him, but stays upright
		const wide = Math.round(width * Math.hypot(a, b)),
			tall = Math.round(height * Math.hypot(c, d)),
			[middleX, middleY] = [x + width / 2, y + height / 2];

		stamp(context, Math.round(middleX * a + middleY * c + e - wide / 2), Math.round(middleX * b + middleY * d + f - tall / 2), wide, tall, color);
		return;
	}

	stamp(context, Math.round((a < 0 ? x + width : x) * a + e), Math.round(y * d + f), Math.round(width * Math.abs(a)), Math.round(height * d), color);
}

//a rectangle on whole pixels whose edges meet those of its neighbors
function box(context, left, top, right, bottom, color) {
	const { a, d, e, f } = context.getTransform(),
		x = Math.round(left * a + e),
		y = Math.round(top * d + f);

	stamp(context, x, y, Math.round(right * a + e) - x, Math.round(bottom * d + f) - y, color);
}

function stamp(context, x, y, width, height, color) {
	context.save();
	context.setTransform(1, 0, 0, 1, 0, 0);
	context.fillStyle = color;
	context.fillRect(x, y, Math.max(1, width), Math.max(1, height));
	context.restore();
}
