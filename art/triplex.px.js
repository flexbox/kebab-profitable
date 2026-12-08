// The apéro, the one time it moves: Le Triplex, under the roof.
//
// Included at the end of kebab.px.js, after bar.px.js, whose people it
// reuses: the same sixteen sit down here, and the founder stands at the
// front, on the left, as at the bar. Le Charlatan is for talking; Le Triplex
// is for slides. So the screen shows a deck instead of the match, and there
// is no long table: two green sofas, face to face, with a low table between.
//
// From a photo of the evening: black steel trusses under a timber roof, low
// white walls, green sofas, a light oak floor laid in chevrons, and the
// kitchen at the back with its mural of coloured rounds.

const TRIPLEX_FLOOR = 48
/** The screen hangs where the bar's does, so the slides go where the match goes. */
const TRIPLEX_SCREEN = { x: 70, y: 6, w: 56, h: 30 }
const SLIDE = { w: 54, h: 26 }
/** What the game lays over the far row's laps: the front of their sofa, and the low table. */
const TRIPLEX_FRONT = { x: 28, y: 66, w: 154, h: 22 }
/** What it lays over the near row's backs: the back of theirs. */
const TRIPLEX_BACK = { x: 28, y: 103, w: 154, h: 15 }

const TC = {
  oak: ["#c99c64", "#bd9058", "#d3a972"],
  oakSeam: "#94693c",
  roof: "#a87c4e",
  roofSeam: "#87603a",
  steel: "#2b2a2c",
  steelLight: "#4a494c",
  partition: "#ece7db",
  partitionShade: "#cfc8b8",
  kitchen: "#e6d8b8",
  muralBlue: "#2f5fb0",
  muralRed: "#d0452f",
  muralYellow: "#e3b23a",
  sofa: "#41694a",
  sofaDark: "#30513a",
  sofaLight: "#5b8763",
  table: "#cfa66e",
  spot: "#fff4d6",
  coat: ["#2e3138", "#3c3a35", "#4a4f5c", "#26282d"],
  navy: "#1c2438",
  cream: "#f4eedd",
  gold: "#f2b43c",
  green: "#3f9a4c",
  red: "#e0483f",
  ink: "#2a1c18",
  grey: "#9fb3c8",
}

// ---------------------------------------------------------------------------
// The deck on the screen
// ---------------------------------------------------------------------------

// Four slides, gone through in turn while the evening lasts. They glow, so
// they are not graded.
sprite("triplex_slide_0", { w: SLIDE.w, h: SLIDE.h }, (c) => {
  c.rect(0, 0, SLIDE.w, SLIDE.h, TC.navy)
  c.text(27, 3, "APERO IH", TC.gold, { align: "c" })
  c.text(27, 11, "LE TRIPLEX", TC.cream, { align: "c" })
  c.text(27, 19, "LILLE", TC.grey, { align: "c" })
})
sprite("triplex_slide_1", { w: SLIDE.w, h: SLIDE.h }, (c) => {
  // The chart everyone shows: MRR, month by month, up to the kebab line.
  c.rect(0, 0, SLIDE.w, SLIDE.h, TC.cream)
  c.text(2, 2, "MRR", TC.ink)
  c.text(51, 2, "270", TC.red, { align: "r" })
  for (let x = 2; x < SLIDE.w - 2; x += 3) c.rect(x, 9, 2, 1, TC.red)
  ;[3, 5, 7, 10, 13, 16].forEach((h, i) => {
    c.rect(5 + i * 8, 24 - h, 5, h, TC.green)
    c.rect(5 + i * 8, 24 - h, 5, 1, "#6cc076")
  })
  c.rect(2, 24, SLIDE.w - 4, 1, TC.ink)
})
sprite("triplex_slide_2", { w: SLIDE.w, h: SLIDE.h }, (c) => {
  c.rect(0, 0, SLIDE.w, SLIDE.h, TC.cream)
  c.text(4, 3, "0 LEVEE", TC.ink)
  c.text(4, 10, "0 CDI", TC.ink)
  c.text(4, 17, "1 KEBAB/JOUR", TC.red)
})
sprite("triplex_slide_3", { w: SLIDE.w, h: SLIDE.h }, (c) => {
  c.rect(0, 0, SLIDE.w, SLIDE.h, TC.navy)
  c.text(27, 6, "MERCI !", TC.gold, { align: "c" })
  c.text(27, 15, "QUESTIONS ?", TC.cream, { align: "c" })
})

// ---------------------------------------------------------------------------
// The sofas
// ---------------------------------------------------------------------------

/** The front of the far sofa, its arms, and the low table in front of it, with its top-left at x, y. */
function paintTriplexFront(p, x, y) {
  const { w } = TRIPLEX_FRONT
  // The seat: three cushions, their tops catching the light.
  for (let k = 0; k < 3; k++) {
    const x0 = x + 6 + Math.round((k * (w - 12)) / 3)
    const x1 = x + 6 + Math.round(((k + 1) * (w - 12)) / 3)
    p.r(x0, y, x1 - x0, 4, TC.sofaLight)
    p.r(x0, y, x1 - x0, 1, lighten(TC.sofaLight, 0.14))
    p.r(x0, y + 4, x1 - x0, 6, TC.sofa)
    p.r(x0, y + 9, x1 - x0, 1, TC.sofaDark)
    if (k > 0) p.r(x0, y, 1, 10, TC.sofaDark)
  }
  // The base, and the arms at each end, standing taller than the seat.
  p.r(x + 6, y + 10, w - 12, 2, TC.sofaDark)
  for (const ax of [x, x + w - 6]) {
    p.box(ax, y - 4, 6, 15, TC.sofa)
    p.r(ax, y - 4, 6, 2, TC.sofaLight)
    p.r(ax + 5, y - 2, 1, 13, TC.sofaDark)
  }
  p.r(x, y + 11, w, 1, TC.ink)

  // The low table: light oak, like the floor, and long enough for everyone's glass.
  const tx = x + 12
  const tw = w - 24
  p.box(tx, y + 13, tw, 6, TC.table)
  p.r(tx, y + 13, tw, 1, lighten(TC.table, 0.2))
  for (let gx = tx + 9; gx < tx + tw - 10; gx += 23) p.r(gx, y + 15, 12, 1, darken(TC.table, 0.08))
  p.r(tx, y + 19, tw, 3, darken(TC.table, 0.3))
  p.r(tx, y + 19, tw, 1, darken(TC.table, 0.18))
  p.r(tx - 1, y + 22, tw + 2, 1, TC.ink)
  // What is on it: phones face down, a bowl of crisps, a laptop still open on the last slide.
  for (const dx of [14, 58, 98]) {
    p.box(tx + dx, y + 15, 3, 2, "#2b2f3a")
  }
  p.box(tx + 36, y + 14, 7, 3, "#e8e2d0")
  p.r(tx + 37, y + 14, 5, 1, "#e9b44a")
  p.r(tx + 38, y + 15, 3, 1, "#d79a36")
  p.box(tx + 112, y + 14, 9, 3, "#9aa0a8")
  p.r(tx + 113, y + 14, 7, 1, "#c8ccd2")
}

/** The back of the near sofa, which the near row leans into, with its top-left at x, y. */
function paintTriplexBack(p, x, y) {
  const { w } = TRIPLEX_BACK
  p.box(x + 1, y + 2, w - 2, 9, TC.sofa)
  p.r(x + 1, y + 2, w - 2, 2, TC.sofaLight)
  p.r(x + 1, y + 2, w - 2, 1, lighten(TC.sofaLight, 0.14))
  // Buttoned, the way the real ones are.
  for (let bx = x + 8; bx < x + w - 6; bx += 9) p.r(bx, y + 7, 1, 1, TC.sofaDark)
  p.r(x + 1, y + 10, w - 2, 1, TC.sofaDark)
  for (const ax of [x, x + w - 6]) {
    p.box(ax, y, 6, 12, TC.sofa)
    p.r(ax, y, 6, 2, TC.sofaLight)
  }
  // The base, and its feet.
  p.r(x + 1, y + 12, w - 2, 1, TC.sofaDark)
  for (const fx of [x + 3, x + 50, x + 100, x + w - 5]) p.r(fx, y + 13, 2, 2, TC.ink)
}

// ---------------------------------------------------------------------------
// The room
// ---------------------------------------------------------------------------

function paintTriplex(c) {
  const tint = grader("lamp")
  const p = painter(c, tint)

  // The floor: light oak, in chevrons. Each column of planks leans the other
  // way from the one beside it.
  for (let y = TRIPLEX_FLOOR; y < BOTTOM; y++) {
    for (let x = LEFT; x < RIGHT; x++) {
      const band = Math.floor((x - LEFT) / 8)
      const i = (x - LEFT) % 8
      const d = band % 2 ? i : 7 - i
      const plank = Math.floor((y + d) / 4)
      const seam = (y + d) % 4 === 0 || i === 0
      p.r(x, y, 1, 1, seam ? TC.oakSeam : TC.oak[(plank * 2 + band) % 3])
    }
  }

  // Under the roof: boards running across, seen from below.
  for (let y = WALL_Y; y < 32; y++) p.r(LEFT, y, RIGHT - LEFT, 1, (y - WALL_Y) % 3 === 0 ? TC.roofSeam : TC.roof)

  // The low wall at the back: white partitions on the left, the kitchen on
  // the right, and the coats on their rail between the two.
  p.r(LEFT, 32, 60, TRIPLEX_FLOOR - 32, TC.partition)
  p.r(LEFT, 32, 60, 1, C.white)
  p.r(LEFT, 33, 60, 1, TC.partitionShade)
  p.r(LEFT + 28, 34, 1, TRIPLEX_FLOOR - 35, TC.partitionShade)

  p.r(66, 32, 62, TRIPLEX_FLOOR - 32, darken(TC.roof, 0.25))
  p.r(70, 34, 54, 1, TC.steelLight)
  for (let k = 0; k < 12; k++) {
    const cx = 72 + k * 4 + (k % 3)
    const tone = TC.coat[k % TC.coat.length]
    p.r(cx, 35, 4, 7 + (k % 3), tone)
    p.r(cx, 35, 1, 5, lighten(tone, 0.12))
  }

  p.r(128, 32, RIGHT - 128, TRIPLEX_FLOOR - 32, TC.kitchen)
  // The mural: a blue ring, a red round cut in half, a yellow one.
  c.circ(141, 39, 5, tint(TC.muralBlue))
  c.circ(141, 39, 3, tint(TC.kitchen))
  c.circ(156, 42, 6, tint(TC.muralRed))
  p.r(150, 42, 13, 6, TC.kitchen)
  c.circ(170, 37, 4, tint(TC.muralYellow))
  // The counter, and its lamps hanging over it, lit.
  p.box(132, 43, 50, 4, "#d8cfbf")
  p.r(132, 43, 50, 1, C.white)
  for (const lx of [140, 158, 176]) {
    p.r(lx + 1, 26, 1, 6, TC.steel)
    p.e(lx, 32, 4, 2, "#ffe7a8")
    p.shine(lx - 1, 34, 6, 6, 0.18, 0.5)
  }
  p.r(LEFT, TRIPLEX_FLOOR - 1, RIGHT - LEFT, 1, C.ink)

  // The trusses: black steel, a rafter up to the ridge on each side, a tie
  // across, and two posts down to the floor.
  const ridge = 96
  c.poly([LEFT, 28, ridge, WALL_Y - 1, ridge, WALL_Y + 2, LEFT, 31], tint(TC.steel))
  c.poly([ridge, WALL_Y - 1, RIGHT, 28, RIGHT, 31, ridge, WALL_Y + 2], tint(TC.steel))
  p.r(LEFT, 28, RIGHT - LEFT, 3, TC.steel)
  p.r(LEFT, 28, RIGHT - LEFT, 1, TC.steelLight)
  for (const x of [38, 152]) {
    p.r(x, WALL_Y, 3, TRIPLEX_FLOOR - WALL_Y - 1, TC.steel)
    p.r(x, WALL_Y, 1, TRIPLEX_FLOOR - WALL_Y - 1, TC.steelLight)
  }
  c.line(41, 27, 60, 15, tint(TC.steel), 2)
  c.line(151, 27, 132, 15, tint(TC.steel), 2)
  // Spots along the tie, each throwing a little light down the wall.
  for (const sx of [20, 60, 132, 170]) {
    p.e(sx, 31, 2, 1, TC.spot)
    p.shine(sx - 2, 32, 6, 10, 0.12, 0.5)
  }

  // The screen, from the tie beam, and the deck on it.
  const s = TRIPLEX_SCREEN
  p.box(s.x - 1, s.y - 2, s.w + 2, 2, C.steel)
  p.r(s.x - 1, s.y - 2, s.w + 2, 1, C.steelLight)
  p.box(s.x, s.y, s.w, s.h, C.white)
  p.r(s.x, s.y + s.h - 2, s.w, 2, C.whiteShade)
  c.stamp("triplex_slide_0", s.x + 1, s.y + 1)
  p.dim(s.x, s.y + s.h + 1, s.w + 1, 1, 0.24)

  // The corners of the room are darker than its middle.
  for (const [inset, amount] of [[0, 0.18], [2, 0.09]]) {
    p.dim(LEFT + inset, WALL_Y, 2, BOTTOM - WALL_Y, amount)
    p.dim(RIGHT - 2 - inset, WALL_Y, 2, BOTTOM - WALL_Y, amount)
    p.dim(LEFT + 4, BOTTOM - 2 - inset, RIGHT - LEFT - 8, 2, amount)
  }
  p.shadow(LEFT, TRIPLEX_FLOOR, RIGHT - LEFT, 3)

  // The far sofa, against the wall: its back, behind the far row.
  const f = TRIPLEX_FRONT
  p.shadow(f.x - 2, f.y + 10, f.w + 4, 4)
  p.box(f.x + 2, 52, f.w - 4, f.y - 52, TC.sofa)
  p.r(f.x + 2, 52, f.w - 4, 2, TC.sofaLight)
  p.r(f.x + 2, 52, f.w - 4, 1, lighten(TC.sofaLight, 0.14))
  for (let bx = f.x + 8; bx < f.x + f.w - 6; bx += 9) {
    p.r(bx, 56, 1, 1, TC.sofaDark)
    p.r(bx + 4, 59, 1, 1, TC.sofaDark)
  }
  paintTriplexFront(p, f.x, f.y)

  // The near sofa: its seat, which shows between those sitting on it.
  const b = TRIPLEX_BACK
  p.shadow(b.x - 2, b.y + 13, b.w + 4, 4)
  p.r(b.x + 6, 96, b.w - 12, b.y - 96, TC.sofaDark)
  p.r(b.x + 6, 96, b.w - 12, 1, TC.sofa)
  paintTriplexBack(p, b.x, b.y)

  // The tops of the walls, cut through, as in the flat.
  p.r(0, 0, W, WALL_Y, C.wallTop)
  p.r(0, 0, LEFT, H, C.wallTop)
  p.r(RIGHT, 0, W - RIGHT, H, C.wallTop)
  p.r(0, BOTTOM, W, H - BOTTOM, C.wallTop)
  p.r(LEFT - 1, WALL_Y - 1, RIGHT - LEFT + 2, 1, C.wallTopEdge)
  p.r(LEFT - 1, WALL_Y - 1, 1, BOTTOM - WALL_Y + 2, C.wallTopEdge)
  p.r(RIGHT, WALL_Y - 1, 1, BOTTOM - WALL_Y + 2, C.wallTopEdge)
  p.r(LEFT - 1, BOTTOM, RIGHT - LEFT + 2, 1, C.wallTopEdge)
  p.r(LEFT, WALL_Y, 1, BOTTOM - WALL_Y, C.ink)
  p.r(RIGHT - 1, WALL_Y, 1, BOTTOM - WALL_Y, C.ink)
}

scene("triplex", { w: W, h: H }, paintTriplex)
// The two pieces the game lays over the people: one over the far row's laps, one over the near row's backs.
sprite("triplex_front", { w: TRIPLEX_FRONT.w, h: TRIPLEX_FRONT.h + 4 }, (c) =>
  paintTriplexFront(painter(c, grader("lamp")), 0, 4),
)
sprite("triplex_back", { w: TRIPLEX_BACK.w, h: TRIPLEX_BACK.h }, (c) => paintTriplexBack(painter(c, grader("lamp")), 0, 0))
