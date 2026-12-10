// The apéro, the one time it moves: Le Triplex, a talk on the mezzanine.
//
// Included at the end of kebab.px.js, after bar.px.js, whose people it
// reuses. Le Charlatan is for talking; Le Triplex is for slides. So this is a
// talk: a big screen on a stand at the back, the founder beside it at a mic,
// and the room on two green sofas, their backs to you, facing the stage.
//
// From photos of the evening: white walls under a sloping ceiling crossed by
// black steel beams and track spots, a black round column, light oak boards,
// a high table for the laptop, a low fluted side table with the water, and
// the name on the wall in big orange letters.

const TRIPLEX_FLOOR = 52
/** The screen on its stand, and the slide inside its bezel. */
const TRIPLEX_TV = { x: 104, y: 13, w: 64, h: 32 }
const SLIDE = { w: 62, h: 30 }
/** The back of each sofa, which the game lays over the row sitting on it. */
const TRIPLEX_SOFA = { w: 154, h: 14 }
const TRIPLEX_SOFAS = [{ x: 28, y: 80 }, { x: 28, y: 107 }]

const TC = {
  oak: ["#d6b27c", "#cca670", "#ddbb88", "#c99f68"],
  oakSeam: "#a8814f",
  wall: "#efebe3",
  wallShade: "#ddd7cb",
  ceiling: "#e4e0d8",
  steel: "#2b2a2c",
  steelLight: "#4d4c50",
  leafLight: "#4f8a44",
  sign: "#f47a24",
  signShade: "#7a3410",
  sofa: "#41694a",
  sofaDark: "#30513a",
  sofaLight: "#5b8763",
  fluted: "#9a6a44",
  flutedDark: "#7c5234",
  top: "#e8e4dc",
  lamp: "#f07a2a",
  slide: "#2747d6",
  slideTop: "#3b5cf0",
  slideText: "#9fe6ff",
  cream: "#f4f6ff",
  grey: "#b6c2f0",
  gold: "#ffd23a",
  green: "#4fd06a",
  red: "#ff6a5a",
}

// ---------------------------------------------------------------------------
// The deck on the screen
// ---------------------------------------------------------------------------

/** A slide: blue, with the window's bar along the top. */
function slide(name, paint) {
  sprite(`triplex_${name}`, { w: SLIDE.w, h: SLIDE.h }, (c) => {
    c.rect(0, 0, SLIDE.w, SLIDE.h, TC.slide)
    c.rect(0, 0, SLIDE.w, 1, TC.slideTop)
    paint(c)
  })
}
/** Lines of text down a slide: [text, colour, scale]. A scale-2 line takes two rows. */
const lines = (rows) => (c) => {
  let y = 3
  for (const [str, colour, scale = 1] of rows) {
    c.text(3, y, str, colour, { scale, gap: 1 })
    y += scale === 2 ? 13 : 7
  }
}

// Each founder presents their own project: its name and pitch, then the one
// thing they would want you to remember. The chart and the thanks are everyone's.
const DECKS = {
  david: [
    [["HOW I SHIPPED", TC.slideText], ["KEBAB", TC.slideText], ["PROFITABLE", TC.slideText]],
    [["UN JEU,", TC.cream], ["EN UNE SEMAINE,", TC.cream], ["AVEC L'IA", TC.gold]],
  ],
  karl: [
    [["VIGIE", TC.gold, 2], ["AGENTS IA POUR", TC.slideText], ["MARKETPLACES", TC.slideText]],
    [["PEU DE CLIENTS,", TC.cream], ["DE GROS", TC.cream], ["CONTRATS", TC.gold]],
  ],
  mickael: [
    [["SCRYBECAST", TC.gold], ["1 PODCAST =", TC.slideText], ["DES SEMAINES", TC.slideText], ["DE CONTENU", TC.slideText]],
    [["PAS DEV.", TC.cream], ["SHIPPE", TC.cream], ["QUAND MEME.", TC.gold]],
  ],
  christophe: [
    [["EANSCAN", TC.gold, 2], ["UN CODE-BARRES", TC.slideText], ["UNE FICHE", TC.slideText]],
    [["API", TC.gold, 2], ["29 EUR / MOIS", TC.cream]],
  ],
  matthys: [
    [["EKKLO", TC.gold, 2], ["UNE APP", TC.slideText], ["A SERIES", TC.slideText]],
    [["12 JOURS", TC.gold], ["D'AFFILEE.", TC.cream], ["QUI DIT MIEUX ?", TC.cream]],
  ],
  patrick: [
    [["SNAPCAL", TC.gold, 2], ["1 PHOTO =", TC.slideText], ["LES CALORIES", TC.slideText]],
    [["VIVEMENT", TC.cream], ["LA RETRAITE", TC.cream], ["POUR SHIPPER", TC.gold]],
  ],
}
/** What some slides have besides their text. */
const DRAWN = {
  // David's title has the kebab after it, as on the real one.
  david_0: (c) => {
    c.rect(26, 10, 5, 5, "#e9b44a")
    c.rect(27, 11, 3, 2, "#5fa04a")
    c.rect(26, 14, 5, 1, "#c0693f")
  },
  // A barcode going into Eanscan.
  christophe_1: (c) => {
    for (let x = 0; x < 20; x++) if ((x * 7) % 5 < 3) c.rect(38 + x, 4, 1, 10, TC.cream)
  },
  // The streak: twelve days in a row, each lit.
  matthys_1: (c) => {
    for (let d = 0; d < 12; d++) c.rect(50 + (d % 3) * 3, 3 + Math.floor(d / 3) * 3, 2, 2, TC.gold)
  },
}
for (const [who, deck] of Object.entries(DECKS)) {
  deck.forEach((rows, n) =>
    slide(`${who}_${n}`, (c) => {
      lines(rows)(c)
      DRAWN[`${who}_${n}`]?.(c)
    }),
  )
}
slide("mrr", (c) => {
  // The chart everyone shows: MRR, month by month, up to the kebab line.
  c.text(3, 3, "MRR", TC.cream)
  c.text(59, 3, "270", TC.gold, { align: "r" })
  for (let x = 3; x < SLIDE.w - 3; x += 3) c.rect(x, 10, 2, 1, TC.gold)
  ;[3, 5, 7, 10, 13, 17].forEach((h, i) => c.rect(6 + i * 9, 27 - h, 6, h, TC.green))
  c.rect(3, 27, SLIDE.w - 6, 1, TC.cream)
})
slide("merci", (c) => {
  c.text(31, 7, "MERCI !", TC.gold, { align: "c" })
  c.text(31, 17, "QUESTIONS ?", TC.slideText, { align: "c" })
})

// ---------------------------------------------------------------------------
// The sofas, and the mic
// ---------------------------------------------------------------------------

/** The back of a sofa, seen from behind, with its top-left at x, y. */
function paintSofaBack(p, x, y) {
  const { w } = TRIPLEX_SOFA
  p.box(x + 1, y + 2, w - 2, 8, TC.sofa)
  p.r(x + 1, y + 2, w - 2, 2, TC.sofaLight)
  p.r(x + 1, y + 2, w - 2, 1, lighten(TC.sofaLight, 0.14))
  // Where one sofa meets the next: the room is lined with them.
  for (const sx of [x + 52, x + 103]) p.r(sx, y + 2, 1, 9, TC.sofaDark)
  p.r(x + 1, y + 9, w - 2, 1, TC.sofaDark)
  for (const ax of [x, x + w - 6]) {
    p.box(ax, y, 6, 11, TC.sofa)
    p.r(ax, y, 6, 2, TC.sofaLight)
  }
  p.r(x + 1, y + 11, w - 2, 1, TC.sofaDark)
  for (const fx of [x + 3, x + 50, x + 100, x + w - 5]) p.r(fx, y + 12, 2, 2, TC.steel)
}

// The mic on its stand, set at the founder's mouth: a foot, a pole, a boom, the head.
pal({ k: C.ink, s: TC.steel, S: TC.steelLight, m: "#55565c", M: "#8a8c94" })
sprite("triplex_mic", `
  .Mm....
  mmmSS..
  ....sS.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  .....s.
  ...sssss`)

// ---------------------------------------------------------------------------
// The room
// ---------------------------------------------------------------------------

/** The name in big orange letters on the wall, lit from behind: a dark edge, then the orange. */
function paintSign(c, tint, x, y) {
  const words = [["LE", 0], ["TRI", 12], ["PLEX", 24]]
  for (const [word, dy] of words) c.text(x + 1, y + 1 + dy, word, tint(TC.signShade), { scale: 2, gap: 1 })
  for (const [word, dy] of words) c.text(x, y + dy, word, TC.sign, { scale: 2, gap: 1 })
}

function paintTriplex(c) {
  const tint = grader("lamp")
  const p = painter(c, tint)

  // The floor: light oak boards running across, their joints staggered.
  for (let k = 0; TRIPLEX_FLOOR + k * 5 < BOTTOM; k++) {
    const y = TRIPLEX_FLOOR + k * 5
    const h = Math.min(5, BOTTOM - y)
    const ends = [LEFT]
    for (let x = LEFT + 9 + ((k * 23) % 37); x < RIGHT; x += 41) ends.push(x)
    ends.push(RIGHT)
    for (let b = 0; b + 1 < ends.length; b++) p.r(ends[b], y, ends[b + 1] - ends[b], h, TC.oak[(k * 3 + b) % TC.oak.length])
    p.r(LEFT, y, RIGHT - LEFT, 1, TC.oakSeam)
    for (const x of ends.slice(1, -1)) p.r(x, y + 1, 1, h - 1, TC.oakSeam)
  }

  // The wall, white, a little darker low down, with its skirting.
  p.r(LEFT, WALL_Y, RIGHT - LEFT, TRIPLEX_FLOOR - WALL_Y, TC.wall)
  p.r(LEFT, TRIPLEX_FLOOR - 8, RIGHT - LEFT, 8, TC.wallShade)
  p.r(LEFT, TRIPLEX_FLOOR - 2, RIGHT - LEFT, 1, C.white)
  p.r(LEFT, TRIPLEX_FLOOR - 1, RIGHT - LEFT, 1, C.ink)

  // The ceiling slopes down to the wall, white too, crossed by black steel.
  p.r(LEFT, WALL_Y, RIGHT - LEFT, 8, TC.ceiling)
  p.r(LEFT, WALL_Y + 8, RIGHT - LEFT, 2, TC.steel)
  p.r(LEFT, WALL_Y + 8, RIGHT - LEFT, 1, TC.steelLight)
  for (const [x0, x1] of [[LEFT, 40], [96, 64], [150, 186]]) c.line(x0, WALL_Y + 8, x1, WALL_Y, tint(TC.steel), 2)
  // Spots on their track, each throwing a little light down the wall.
  for (const sx of [30, 84, 136, 176]) {
    p.r(sx, WALL_Y + 10, 2, 2, TC.steel)
    p.e(sx, WALL_Y + 12, 2, 1, "#fff4d6")
    p.shine(sx - 3, WALL_Y + 13, 8, 12, 0.1, 0.5)
  }

  // The name, on the wall to the left.
  p.shine(14, 12, 40, 36, 0.1, 0.5)
  paintSign(c, tint, 20, 14)

  // The black round column.
  p.strips(63, WALL_Y, TRIPLEX_FLOOR - WALL_Y + 6, TC.steel, [[1, 0.25], [2, 0.1], [2, 0], [1, -0.2]])

  // The screen on its stand: two legs on wheels, a shelf, and the picture, lit.
  const tv = TRIPLEX_TV
  for (const lx of [tv.x + 14, tv.x + tv.w - 17]) {
    p.r(lx, tv.y + tv.h, 3, TRIPLEX_FLOOR + 10 - tv.y - tv.h, TC.steel)
    p.r(lx, tv.y + tv.h, 1, TRIPLEX_FLOOR + 10 - tv.y - tv.h, TC.steelLight)
    p.r(lx - 4, TRIPLEX_FLOOR + 9, 11, 2, TC.steel)
    p.r(lx - 4, TRIPLEX_FLOOR + 11, 2, 1, C.ink)
    p.r(lx + 5, TRIPLEX_FLOOR + 11, 2, 1, C.ink)
  }
  p.r(tv.x + 14, TRIPLEX_FLOOR, tv.w - 28, 2, TC.steel)
  p.shadow(tv.x + 6, TRIPLEX_FLOOR + 11, tv.w - 12, 2)
  p.box(tv.x, tv.y, tv.w, tv.h, "#111216")
  c.stamp("triplex_merci", tv.x + 1, tv.y + 1)
  // The glow of it on the wall around.
  p.shine(tv.x - 4, tv.y - 2, 3, tv.h + 4, 0.12, 0.5)
  p.shine(tv.x + tv.w + 1, tv.y - 2, 3, tv.h + 4, 0.12, 0.5)

  // The high table for the laptop, between the speaker and the screen.
  p.r(93, 45, 9, 1, TC.steel)
  p.r(94, 46, 1, TRIPLEX_FLOOR + 9 - 46, TC.steel)
  p.r(100, 46, 1, TRIPLEX_FLOOR + 9 - 46, TC.steel)
  p.r(94, 54, 7, 1, TC.steel)
  p.box(94, 42, 7, 2, "#c8ccd2")
  p.r(95, 40, 5, 2, "#9aa0a8")

  // The low fluted side table, with the water and a little orange lamp.
  p.shadow(40, 61, 18, 2)
  for (let x = 42; x < 56; x++) p.r(x, 55, 1, 6, x % 2 ? TC.fluted : TC.flutedDark)
  c.ellipse(48, 54, 8, 2, tint(TC.top))
  p.r(42, 52, 2, 3, "#d6e6e8")
  p.r(42, 51, 1, 1, "#d6e6e8")
  p.e(51, 50, 4, 2, TC.lamp)
  p.e(52, 49, 2, 1, "#ffb070")
  p.r(52, 52, 2, 1, TC.lamp)

  // A palm in a pot, on the right.
  p.box(173, 54, 8, 7, "#e8e4dc")
  for (const [x0, y0, x1, y1] of [[177, 54, 170, 40], [177, 54, 184, 38], [177, 54, 176, 34], [177, 54, 168, 48], [177, 54, 185, 47]]) {
    c.line(x0, y0, x1, y1, tint(TC.leafLight))
  }

  // The corners of the room are darker than its middle.
  for (const [inset, amount] of [[0, 0.16], [2, 0.08]]) {
    p.dim(LEFT + inset, WALL_Y, 2, BOTTOM - WALL_Y, amount)
    p.dim(RIGHT - 2 - inset, WALL_Y, 2, BOTTOM - WALL_Y, amount)
    p.dim(LEFT + 4, BOTTOM - 2 - inset, RIGHT - LEFT - 8, 2, amount)
  }
  p.shadow(LEFT, TRIPLEX_FLOOR, RIGHT - LEFT, 2)

  // The sofas: their seats show between the people on them; the game lays their backs over them.
  for (const s of TRIPLEX_SOFAS) {
    p.shadow(s.x - 2, s.y + 12, TRIPLEX_SOFA.w + 4, 3)
    p.r(s.x + 6, s.y - 5, TRIPLEX_SOFA.w - 12, 5, TC.sofaDark)
    p.r(s.x + 6, s.y - 5, TRIPLEX_SOFA.w - 12, 1, TC.sofa)
    paintSofaBack(p, s.x, s.y)
  }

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
// The back of a sofa on its own: the game lays it over the row sitting on it.
sprite("triplex_sofa", { w: TRIPLEX_SOFA.w, h: TRIPLEX_SOFA.h }, (c) => paintSofaBack(painter(c, grader("lamp")), 0, 0))
