import { Ot } from "ot-builder";

const { Corner, Quad } = Ot.Glyph.PointType;
const point = (x, y, kind) =>
	Ot.Glyph.Point.create(Math.round(x), Math.round(y), kind);

// Soften exposed corners after overlap removal. TrueType outer paths run
// clockwise. Leave inside joins and smooth curve tangencies alone.
export function softenGothios(contours, stroke) {
	return new Ot.Glyph.ContourSet(
		contours.map((path) => {
			const result = [];
			for (let i = 0; i < path.length; i++) {
				const p = path[i];
				const a = path[(i + path.length - 1) % path.length];
				const b = path[(i + 1) % path.length];
				const ax = a.x - p.x,
					ay = a.y - p.y;
				const bx = b.x - p.x,
					by = b.y - p.y;
				const u = Math.hypot(ax, ay),
					v = Math.hypot(bx, by);
				const trim = Math.min(stroke * 0.44, u * 0.45, v * 0.45);
				if (
					p.kind !== Corner ||
					trim < 3 ||
					ax * by <= ay * bx ||
					ax * bx + ay * by < -0.65 * u * v
				) {
					result.push(p);
					continue;
				}
				result.push(
					point(p.x + (ax * trim) / u, p.y + (ay * trim) / u, Corner),
					point(p.x, p.y, Quad),
					point(p.x + (bx * trim) / v, p.y + (by * trim) / v, Corner),
				);
			}
			return result;
		}),
	);
}
