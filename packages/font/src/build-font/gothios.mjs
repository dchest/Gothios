import { ContourSetGeometry, CPLX_NON_SIMPLE } from "@iosevka/geometry";
import { BezToContoursSink, strokeCenterline } from "@iosevka/geometry/curve-util";

// Centerlines on a 500-unit cell. Apply the font's slant after pen expansion.
// Keep the adaptive originals when a fixed pen would close the counters.
export function drawGothios(gs, p) {
	const w = p.width / 500,
		h = p.xHeight / 520;
	if (p.stroke > Math.min(104, 110 * w)) return;
	const radius = p.stroke / 2;
	const top = 520 - radius / h,
		base = radius / h,
		cap = p.cap / h - radius / h,
		bottom = (p.xHeight - p.ascender + radius) / h;
	const left = 54 + radius / w,
		right = 500 - left;
	function draw(name, ...paths) {
		drawWithPen(name, radius, paths);
	}
	function drawWithPen(name, penRadius, paths) {
		const g = gs.queryByName(name);
		if (!g) return;
		const sink = new BezToContoursSink(g.gizmo);
		for (const path of paths) {
			const [first, ...rest] = path.map((row) =>
				row.map((v, i) => (i % 2 ? v * h : (250 + (v - 250) * 0.96) * w)),
			);
			strokeCenterline(sink, penRadius, first, rest);
		}
		g.geometry = new PenStrokes(sink.contours);
	}
	const stem = (x, y1, y2) => [
		[x, y1],
		[x, y2],
	];
	function oval(x, y, rx, ry) {
		const dx = rx * 0.552285,
			dy = ry * 0.552285;
		return [
			[x, y + ry],
			[x + dx, y + ry, x + rx, y + dy, x + rx, y],
			[x + rx, y - dy, x + dx, y - ry, x, y - ry],
			[x - dx, y - ry, x - rx, y - dy, x - rx, y],
			[x - rx, y + dy, x - dx, y + ry, x, y + ry],
		];
	}
	// A compact round bowl under a short canopy. The foot leaves the stem
	// gradually, after the lower bowl has joined it.
	const aBowl = [
		[365, 234],
		[331, 274, 284, 299, 227, 299],
		[143, 299, 88, 243, 88, 161],
		[88, 84, 136, base, 210, base],
		[279, base, 330, 75, 365, 137],
	];
	draw(
		"a.doubleStoreySerifless",
		[
			[120, top - 28],
			[153, top - 8, 192, top, 230, top],
			[328, top, 365, top - 68, 365, 330],
			[365, 151],
			[365, 97, 378, 62, 414, base],
		],
		aBowl,
	);
	const shoulder = [
		[left, 318],
		[142, 429, 210, top, 287, top],
		[374, top, right, 418, right, 319],
		[right, base],
	];
	// Give the upright Cyrillic stems more room between adjacent cells.
	const inset = 103;
	const lStem = stem(inset, top, base);
	const rStem = stem(500 - inset, top, base);
	draw("cyrl/i.upright", lStem, [[inset, base], [500 - inset, top]], rStem);
	draw("cyrl/pe.upright", lStem, [[inset, top], [500 - inset, top]], rStem);
	draw("cyrl/en", lStem, [[inset, 260], [500 - inset, 260]], rStem);
	// Keep the reflected lower curve, then meet the stem at its top.
	const yaBowl = aBowl.slice(0, -1).map(row => row.map((v, i) => (i % 2 ? 520 - v : v + 23)));
	yaBowl.push([288, top, 340, top, 388, top]);
	draw(
		"cyrl/ya",
		stem(388, top, base),
		yaBowl,
		[[226, 222], [93, base]],
	);
	const entry = [
		[left - 24, top],
		[left, 434, left, 373, left, 315],
		[left, base],
	];
	const turn = (path) => path.map((row) => row.map((v, i) => (i % 2 ? 520 - v : 500 - v)));
	draw("n.straightSerifless", entry, shoulder);
	draw("h.straightSerifless", stem(left, cap, base), shoulder);
	draw("u.toothedSerifless", turn(entry), turn(shoulder));
	draw(
		"r.serifless",
		[
			[65, top],
			[109, 428, 118, 346, 118, 265],
			[118, base],
		],
		[
			[118, 210],
			[167, 399, 245, top, 330, top],
			[388, top, 415, 443, 425, 363],
		],
	);
	draw(
		"y.straightTurnSerifless",
		[
			[65, top],
			[252, 51],
		],
		[
			[435, top],
			[226, -37],
			[195, -114, 158, bottom, 109, bottom],
			[80, bottom, 59, bottom + 16, 42, bottom + 39],
		],
	);
	draw(
		"g.singleStoreyBentHookSerifless",
		[
			[410, top],
			[396, 431, 395, 408, 395, 355],
			[395, 54],
			[395, -79, 332, bottom, 232, bottom],
			[175, bottom, 126, bottom + 22, 92, bottom + 55],
		],
		[
			[395, 394],
			[350, 453, 309, top, 247, top],
			[145, top, 79, 393, 79, 258],
			[79, 143, 145, 73, 237, 73],
			[309, 73, 363, 115, 395, 166],
		],
	);
	const waist = cap * 0.54;
	draw(
		"eight.lnum.crossing",
		oval(250, (cap + waist) / 2, 146, (cap - waist) / 2),
		oval(250, (base + waist) / 2, 165, (waist - base) / 2),
	);
	const bar = (x, y, x2) => [
		[x, y],
		[x2, y],
	];
	const mirror = (path) => path.map((row) => row.map((v, i) => (i % 2 ? v : 500 - v)));
	const bowl = [
		[left, 377],
		[133, 449, 191, top, 255, top],
		[357, top, 424, 393, 424, 261],
		[424, 124, 358, base, 255, base],
		[188, base, 131, 75, left, 142],
	];
	draw("b.serifless", stem(left, cap, base), bowl);
	draw("d.toothedSerifless", stem(right, cap, base), mirror(bowl));
	draw(
		"p.earedSerifless",
		[
			[left - 20, top],
			[left, 437, left, 390, left, 310],
			[left, bottom],
		],
		bowl,
	);
	draw("q.serifless", stem(right, top, bottom), mirror(bowl));
	draw("o", oval(250, 260, 168, 260 - base));
	draw("c.serifless", [
		[413, top - 66],
		[373, top - 20, 333, top, 274, top],
		[164, top, 80, 397, 80, 257],
		[80, 124, 161, base, 271, base],
		[330, base, 381, base + 26, 420, base + 67],
	]);
	draw(
		"e.flatCrossbar",
		[
			[87, 259],
			[417, 259],
		],
		[
			[417, 259],
			[417, 397, 357, top, 257, top],
			[149, top, 78, 392, 78, 255],
			[78, 112, 151, base, 265, base],
			[319, base, 372, base + 16, 413, base + 45],
		],
	);
	draw(
		"f.seriflessCrossbarAtXHeight",
		[
			[197, base],
			[197, cap - 150],
			[197, cap - 49, 242, cap, 327, cap],
			[369, cap, 398, cap - 10, 428, cap - 33],
		],
		bar(55, top, 377),
	);
	draw("l.hooky", bar(131, cap, 285), stem(285, cap, base));
	draw(
		"k.straightSerifless",
		stem(left, cap, base),
		[
			[left, 196],
			[402, top],
		],
		[
			[197, 295],
			[420, base],
		],
	);
	draw("s.serifless", [
		[393, top - 48],
		[349, top - 17, 305, top, 244, top],
		[164, top, 107, 441, 107, 379],
		[107, 235, 398, 297, 398, 146],
		[398, 78, 337, base, 252, base],
		[187, base, 126, base + 24, 82, base + 59],
	]);
	draw(
		"t.bentHookShortNeck",
		[
			[174, cap - 62],
			[174, 168],
			[174, 80, 209, base, 278, base],
			[336, base, 378, base + 30, 415, base + 84],
		],
		bar(47, top, 385),
	);
	function poly(name, ...points) {
		draw(name, ...points.slice(1).map((pt, i) => [points[i], pt]));
	}
	poly("v.straightSerifless", [65, top], [250, base], [435, top]);
	// Four converging strokes share one cell. Leave daylight between the
	// diagonals even in narrow widths, keeping the tips on the alignment lines.
	function doubleV(name, height, valley) {
		const pen = Math.min(radius * 0.88, 37 * w);
		const foot = pen / h;
		const tip = height - foot;
		const peak = height * 0.78 - foot;
		const points = [[45, tip], [valley, foot], [250, peak], [500 - valley, foot], [455, tip]];
		drawWithPen(name, pen, points.slice(1).map((pt, i) => [points[i], pt]));
	}
	doubleV("w.straightSerifless", 520, 126);
	draw(
		"x.straightSerifless",
		[
			[87, top],
			[413, base],
		],
		[
			[413, top],
			[87, base],
		],
	);
	poly("z.straightSerifless", [93, top], [407, top], [84, base], [416, base]);
	if (p.stroke < 88 * w)
		draw(
			"m.serifless",
			[
				[49, top],
				[65, 445, 65, 387, 65, 350],
				[65, base],
			],
			[
				[65, 356],
				[89, 432, 130, top, 178, top],
				[227, top, 250, 441, 250, 357],
				[250, base],
			],
			[
				[250, 356],
				[274, 432, 313, top, 360, top],
				[410, top, 435, 440, 435, 356],
				[435, base],
			],
		);
	draw("dotlessi.hooky", bar(131, top, 285), stem(285, top, base));
	draw("dotlessj.bentHookSerifed", bar(167, top, 347), [
		[347, top],
		[347, bottom + 137],
		[347, bottom + 52, 303, bottom, 222, bottom],
		[143, bottom, 98, bottom + 51, 93, bottom + 127],
	]);
	// Capitals. Keep a short flat crown on A and a low junction on W.
	const mid = (cap + base) / 2;
	draw(
		"A.straightSerifless",
		[
			[54, base],
			[213, cap],
		],
		bar(213, cap, 287),
		[
			[287, cap],
			[446, base],
		],
		bar(110, 249, 390),
	);
	const round = oval(250, mid, 167, mid - base);
	draw("O", round);
	draw("Q.crossing", round, [
		[266, base + 6],
		[406, -111],
	]);
	const open = [
		[406, cap - 99],
		[370, cap - 24, 317, cap, 257, cap],
		[150, cap, 79, 552, 79, mid],
		[79, 143, 145, base, 254, base],
		[324, base, 377, 78, 413, 157],
	];
	draw("C.serifless", open);
	draw("G.toothedSeriflessHooked", open, stem(413, base, 325), bar(257, 325, 413));
	const upperBowl = [
		[99, cap],
		[234, cap],
		[348, cap, 403, 597, 403, 503],
		[403, 404, 335, mid, 230, mid],
		[99, mid],
	];
	draw("P.closedSerifless", stem(99, cap, base), upperBowl);
	draw("R.straightSerifless", stem(99, cap, base), upperBowl, [
		[229, mid],
		[431, base],
	]);
	draw("B.standardSerifless", stem(99, cap, base), upperBowl, [
		[218, mid],
		[350, mid, 426, 292, 426, 188],
		[426, 89, 355, base, 241, base],
		[99, base],
	]);
	draw("D.standardSerifless", stem(99, cap, base), [
		[99, cap],
		[195, cap],
		[355, cap, 423, 548, 423, mid],
		[423, 140, 355, base, 195, base],
		[99, base],
	]);
	const spine = stem(104, cap, base),
		head = bar(104, cap, 425),
		foot = bar(104, base, 425);
	draw("E.serifless", spine, head, bar(104, mid, 344), foot);
	draw("F.serifless", spine, head, bar(104, mid, 358));
	draw("L.serifless", spine, foot);
	draw("H.serifless", stem(left, cap, base), stem(right, cap, base), bar(left, mid, right));
	draw("I.shortSerifed", stem(250, cap, base), bar(154, cap, 346), bar(154, base, 346));
	draw("J.bentHookSerifed", bar(248, cap, 400), [
		[400, cap],
		[400, 224],
		[400, 98, 345, base, 241, base],
		[144, base, 83, 98, 83, 226],
	]);
	draw(
		"K.straightSerifless",
		stem(left, cap, base),
		[
			[left, mid],
			[395, cap],
		],
		[
			[left, mid],
			[430, base],
		],
	);
	poly("M.hangingSerifless", [72, base], [72, cap], [250, 365], [428, cap], [428, base]);
	poly("N.standardSerifless", [left, base], [left, cap], [right, base], [right, cap]);
	draw("S.serifless", [
		[406, cap - 79],
		[360, cap - 26, 309, cap, 246, cap],
		[151, cap, 91, 596, 91, 516],
		[91, 354, 417, 344, 417, 187],
		[417, 96, 349, base, 247, base],
		[169, base, 108, base + 36, 65, base + 89],
	]);
	draw("T.serifless", bar(58, cap, 442), stem(250, cap, base));
	draw("U.toothlessRoundedSerifless", [
		[left, cap],
		[left, 220],
		[left, 96, 146, base, 250, base],
		[354, base, right, 96, right, 220],
		[right, cap],
	]);
	poly("V.straightSerifless", [68, cap], [250, base], [432, cap]);
	doubleV("W.straightSerifless", p.cap / h, 115);
	draw(
		"X.straightSerifless",
		[
			[83, cap],
			[417, base],
		],
		[
			[417, cap],
			[83, base],
		],
	);
	draw(
		"Y.straightSerifless",
		[
			[72, cap],
			[250, mid],
		],
		[
			[428, cap],
			[250, mid],
		],
		stem(250, mid, base),
	);
	poly("Z.straightSerifless", [85, cap], [415, cap], [77, base], [423, base]);
	draw("zero.lnum.ovalUnslashed", round);
	draw(
		"one.lnum.base",
		[
			[146, cap - 61],
			[255, cap],
		],
		stem(255, cap, base),
		bar(117, base, 394),
	);
	draw(
		"two.lnum.curlyNeckSerifless",
		[
			[85, cap - 119],
			[108, cap - 39, 165, cap, 247, cap],
			[345, cap, 408, 601, 408, 512],
			[408, 364, 91, 197, 91, base],
		],
		bar(91, base, 420),
	);
	draw(
		"three.lnum.twoArcs",
		[
			[85, cap - 93],
			[126, cap - 28, 178, cap, 248, cap],
			[339, cap, 393, 601, 393, 515],
			[393, 426, 316, 365, 213, 365],
		],
		[
			[213, 365],
			[346, 365, 422, 301, 422, 198],
			[422, 103, 351, base, 245, base],
			[170, base, 109, base + 39, 69, base + 106],
		],
	);
	poly("four.lnum.closedCrossingSerifless", [350, base], [350, cap], [47, 206], [443, 206]);
	draw(
		"five.lnum.obliqueArchedSerifless",
		bar(131, cap, 409),
		[
			[131, cap],
			[107, 374],
		],
		[
			[107, 374],
			[143, 399, 187, 413, 239, 413],
			[347, 413, 414, 335, 414, 224],
			[414, 108, 346, base, 240, base],
			[174, base, 117, base + 34, 80, base + 83],
		],
	);
	const six = [
		[380, cap - 28],
		[349, cap - 9, 322, cap, 278, cap],
		[148, cap, 83, 507, 83, 269],
		[83, 219],
	];
	const sixBowl = oval(250, (base + 412) / 2, 167, (412 - base) / 2);
	draw("six.lnum.closedContour", six, sixBowl);
	const invert = (path) =>
		path.map((row) => row.map((v, i) => (i % 2 ? cap + base - v : 500 - v)));
	draw("nine.lnum.closedContour", invert(six), invert(sixBowl));
	poly("seven.lnum.straightSerifless", [78, cap], [422, cap], [160, base]);
}

// Individual pen strokes overlap at joins. Request the same union pass as
// native Spiro drawings and distinguish these paths in the geometry cache.
class PenStrokes extends ContourSetGeometry {
	measureComplexity() {
		return super.measureComplexity() | CPLX_NON_SIMPLE;
	}
	hash(h) {
		h.beginStruct("PenStrokes");
		super.hash(h);
		h.endStruct();
	}
}
