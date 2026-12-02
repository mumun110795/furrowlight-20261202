// Where the game lives on the paintings. The board is the painting itself, so every season
// carries its own layout: the state paintings share a composition but their fields sit a
// little differently, and each season's eighteen bed quads are registered onto that
// painting's own painted beds and rows. Six orchard trees and the animal pen get the same
// treatment. All coordinates are in art space (1920x1280); renderers scale by ART_SCALE.

/** Bilinear point inside a quad whose corners are TL, TR, BR, BL at (u, v) in 0..1. */
export function quadPoint(quad, u, v) {
  const top = lerp2(quad[0], quad[1], u);
  const bottom = lerp2(quad[3], quad[2], u);
  return lerp2(top, bottom, v);
}

function lerp2(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** The four corners of one grid cell, shrunk toward its centre so zones sit on soil, not paths. */
function gridCell(quad, colFracs, rowFracs, col, row, shrink) {
  const corners = [
    quadPoint(quad, colFracs[col], rowFracs[row]),
    quadPoint(quad, colFracs[col + 1], rowFracs[row]),
    quadPoint(quad, colFracs[col + 1], rowFracs[row + 1]),
    quadPoint(quad, colFracs[col], rowFracs[row + 1]),
  ];
  const cx = (corners[0][0] + corners[1][0] + corners[2][0] + corners[3][0]) / 4;
  const cy = (corners[0][1] + corners[1][1] + corners[2][1] + corners[3][1]) / 4;
  return corners.map(([x, y]) => [cx + (x - cx) * shrink, cy + (y - cy) * shrink]);
}

const even = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** One painted field block: a perspective quad cut into cols x rows bed cells.
 *  A 1x1 block is a single painted plot registered as one bed. */
function block(quad, cols, rows, shrink = 0.88) {
  const colFracs = Array.isArray(cols) ? cols : even(cols);
  const rowFracs = Array.isArray(rows) ? rows : even(rows);
  const cells = [];
  for (let row = 0; row < rowFracs.length - 1; row += 1) {
    for (let col = 0; col < colFracs.length - 1; col += 1) {
      cells.push(gridCell(quad, colFracs, rowFracs, col, row, shrink));
    }
  }
  return cells;
}

function makeLayout(blocks, trees, pen) {
  const quads = blocks.flatMap((cells) => cells);
  return {
    beds: quads.map((quad, id) => ({ id, quad })),
    trees: trees.map((tree, id) => ({ id, ...tree })),
    pen,
  };
}

// Spring: one slanted field — a back block of twelve small plots, six larger plots in front.
const SPRING = makeLayout([
  block([[712, 598], [1702, 540], [1418, 772], [636, 742]], 4, 3),
  block([[238, 760], [1030, 800], [892, 1108], [226, 918]], 3, 2, 0.9),
], [
  { x: 110, y: 545, r: 100 }, { x: 365, y: 495, r: 95 }, { x: 570, y: 470, r: 85 },
  { x: 865, y: 390, r: 80 }, { x: 1035, y: 375, r: 78 }, { x: 1165, y: 390, r: 72 },
], { x0: 1000, y0: 850, x1: 1840, y1: 1225, tagX: 1500, tagY: 838 });

// Summer: a leafy back block at upper right, the two corn plots, then the big front plots.
const SUMMER = makeLayout([
  block([[1170, 552], [1702, 548], [1566, 728], [1150, 692]], 4, 3),
  block([[240, 615], [1180, 540], [1160, 755], [245, 885]], [0, 0.58, 1], 1, 0.9),
  block([[722, 762], [1198, 758], [1190, 985], [730, 982]], 1, 1, 0.94),
  block([[332, 838], [612, 845], [600, 962], [330, 958]], 1, 1, 0.94),
  block([[478, 918], [862, 925], [855, 1092], [470, 1085]], 1, 1, 0.94),
  block([[1082, 688], [1412, 695], [1400, 822], [1075, 815]], 1, 1, 0.94),
], [
  { x: 100, y: 535, r: 100 }, { x: 370, y: 495, r: 95 }, { x: 570, y: 480, r: 85 },
  { x: 885, y: 385, r: 80 }, { x: 1020, y: 365, r: 78 }, { x: 1140, y: 350, r: 75 },
], { x0: 1000, y0: 850, x1: 1840, y1: 1220, tagX: 1500, tagY: 838 });

// Autumn: a greens block at upper right, the corn block split in two, then the front plots —
// leeks, cabbages, beet rows, greens rows, the kale bed and the pumpkin patch.
const AUTUMN = makeLayout([
  block([[905, 492], [1548, 520], [1452, 668], [862, 640]], 4, 2),
  block([[1095, 545], [1702, 560], [1680, 818], [1108, 812]], 2, 1, 0.9),
  block([[742, 592], [995, 600], [985, 672], [735, 665]], 1, 1, 0.94),
  block([[905, 642], [1198, 650], [1195, 905], [848, 798]], 1, 2, 0.9),
  block([[540, 792], [735, 800], [725, 878], [535, 870]], 1, 1, 0.94),
  block([[225, 740], [620, 758], [615, 990], [310, 975]], 1, 2, 0.9),
  block([[472, 912], [868, 918], [860, 1092], [465, 1085]], 1, 1, 0.94),
  block([[5, 900], [645, 955], [660, 1272], [5, 1235]], 1, 1, 0.96),
], [
  { x: 95, y: 530, r: 100 }, { x: 350, y: 480, r: 95 }, { x: 565, y: 470, r: 88 },
  { x: 880, y: 390, r: 80 }, { x: 1015, y: 375, r: 78 }, { x: 1135, y: 355, r: 72 },
], { x0: 1000, y0: 850, x1: 1840, y1: 1225, tagX: 1500, tagY: 838 });

// Winter: the resting field — a wide back block of frosted rows, six big plots in front.
const WINTER = makeLayout([
  block([[1095, 490], [1745, 558], [1330, 745], [690, 655]], 6, 2),
  block([[240, 740], [1280, 712], [885, 1095], [225, 900]], 3, 2, 0.9),
], [
  { x: 260, y: 475, r: 85 }, { x: 410, y: 460, r: 82 }, { x: 570, y: 445, r: 80 },
  { x: 875, y: 365, r: 75 }, { x: 1010, y: 350, r: 72 }, { x: 1135, y: 340, r: 68 },
], { x0: 995, y0: 855, x1: 1835, y1: 1220, tagX: 1500, tagY: 838 });

const LAYOUTS = { Spring: SPRING, Summer: SUMMER, Autumn: AUTUMN, Winter: WINTER };

export const BED_COUNT = 18;
export const TREE_COUNT = 6;

/** The layout registered onto one season's painting: { beds: [{id, quad}], trees, pen }. */
export function layoutFor(season) {
  return LAYOUTS[season] || SPRING;
}

/** Centre of a bed quad in art space — where feedback pops float. */
export function bedCentre(bed) {
  const q = bed.quad;
  return [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
}

/** Top-centre of a bed quad — where its tag floats. */
export function bedTagAnchor(bed) {
  const q = bed.quad;
  return [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2];
}
