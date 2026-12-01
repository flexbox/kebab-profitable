// The page that is not there: your building at night, from the street of the
// intro, with the lamp in front of it on the blink and a letter of the neon
// going. Included after intro.px.js, whose street, lamps and neon it uses.

/** The piece of the street it shows: the lamp, the kebab shop, the flats. */
const LOST_X = 322
const LOST_W = 140
/** Where the skyline behind is, when the street is there: it pans more slowly. */
const LOST_FAR = Math.round(((LOST_X - 58) * (FAR_W - VIEW_W)) / (STREET_W - VIEW_W))
/** The lamp that is going. */
const BROKEN = LAMPS[1]

// The street with that lamp off: no pool of light under it, dark glass in it.
scene(
  "_lost_dark",
  { w: STREET_W, h: VIEW_H },
  stamp("_street_street", 0, 0),
  ...LAMPS.filter((x) => x !== BROKEN).flatMap((x, i) => [...pool("street1", [x + 1, 92, 40], i), ...pool("lamp", [x + 1, 92, 24], i)]),
  ...pool("street1", [SHOP.x + 34, 112, 46], "shop"),
  ...pool("lamp", [SHOP.x + 34, 110, 30], "shop"),
  (c) => {
    const p = painter(c, grader("street"))
    p.r(BROKEN - 1, 57, 4, 5, "#4a5048")
    p.r(BROKEN, 58, 2, 1, "#6a7068")
  },
)

// The neon, painted over the street rather than stamped, so its glow mixes
// with what is behind it, as it does in the game. With its last B dead, that
// tube is dark and gives no light.
function neon(c, x0, y0, dead) {
  const [w, h] = [76 + NEON_REACH * 2, 12 + NEON_REACH * 2]
  const before = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) before.push(c.get(x0 + x, y0 + y))
  c.text(x0 + NEON_REACH + 38, y0 + NEON_REACH + 1, "KEBAB", lighten(KEBAB_NEON, 0.55), { align: "c", scale: 2 })
  const tube = (x, y) => c.get(x0 + x, y0 + y) !== before[y * w + x]
  const tubes = []
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tube(x, y)) tubes.push([x, y])
  const right = Math.max(...tubes.map(([x]) => x))
  const off = ([x]) => dead && x >= right - 5
  for (const t of tubes) if (off(t)) c.px(x0 + t[0], y0 + t[1], "#7a3830")
  const lit = tubes.filter((t) => !off(t))
  const p = painter(c, (hx) => hx)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (tube(x, y)) continue
      const far = Math.min(...lit.map(([tx, ty]) => Math.hypot(tx - x, ty - y)))
      const step = NEON_FALLOFF.find(([reach]) => far <= reach)
      if (step) p.adjust(x0 + x, y0 + y, 1, 1, (px) => mix(px, rgb(KEBAB_NEON), step[1]))
    }
  }
}

// How it goes: [lamp on, last B on, milliseconds]. Mostly on, then a fit of
// blinking; the B gives up for a while and comes back with a buzz.
const LOST_BEATS = [
  [1, 1, 1600], [0, 1, 100], [1, 1, 100], [0, 1, 200], [1, 1, 100], [0, 0, 600],
  [1, 0, 1200], [1, 1, 100], [1, 0, 100], [1, 1, 1400], [0, 1, 100], [1, 1, 300],
  [0, 1, 100], [1, 1, 900], [1, 0, 200], [1, 1, 100], [1, 0, 300],
]
anim(
  "lost",
  { w: LOST_W, h: VIEW_H },
  ...LOST_BEATS.map(([lamp, b, ms]) =>
    frame(
      { ms },
      stamp("intro_sky", -60, 0),
      stamp("intro_far", -LOST_FAR, 0),
      stamp(lamp ? "intro_street" : "_lost_dark", -LOST_X, 0),
      (c) => neon(c, 343 - LOST_X, 66, !b),
    ),
  ),
)

// The same, held on its first frame, for those who would rather nothing blinked.
scene("lost_still", { w: LOST_W, h: VIEW_H }, stamp("lost", 0, 0, { frame: 0 }))
