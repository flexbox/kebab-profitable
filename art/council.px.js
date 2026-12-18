// The council, for the build-in-public update: a night in the kebab shop, the
// chairs pushed back, a fire on the tiles with a spit turning over it, and four
// marketers around it, built like the founders. Chef keeps to his counter, by
// the other spit. Each one says one word, then Chef points at his slate: ten
// seats at the table, three taken.
//
// The four are affectionate caricatures of public figures, drawn from their
// press photos, and the council is a simulation: nothing here is their words.
// Included after intro.px.js and bar.px.js, whose body, figures and helpers it uses.

const CW = 256
const CH = 144
const CT = 4 // rows left above each head, for a toque or a cap
const COUNCIL_FLOOR = 70
const FIRE = { x: 120, y: 106 }
const SPIT_LIGHT = { x: 214, y: 42 }
const MENU = { x: 84, y: 4, w: 88, h: 58 }
const SEATS_TAKEN = 3

// ---------------------------------------------------------------------------
// The council, and Chef
// ---------------------------------------------------------------------------

/** Sitting, facing you: the standing figure down to the waist, then knees and shins. */
const SEATED = [
  ...rows(FRONT).slice(0, 18),
  "..UUUUU",
  ".UQQQqQ",
  ".UQQQqQ",
  "..UQQ..",
  "..UQQ..",
  ".SSOS..",
].join("\n")
/** Behind a counter: only down to the waist shows. */
const BUST = rows(FRONT).slice(0, 18).join("\n")

/** Forearms folded across the chest, in the sleeve colour, hands at each end. */
const CROSSED = (sleeve) => [grid(1, CT + 13, `.${sleeve.repeat(10)}.\nHH${sleeve.repeat(8)}HH\nYY........YY`)]
/** A mouth open on a word: over the closed one, whatever is round it. */
const TALK = [grid(6, CT + 9, "MM")]

const GREY_CURLS = `
  .KLKKLKKLKKLK.
  KLKKLKKLKKLKKK
  KKLKKLKKLKKLKK
  KLKKLKKLKKLKKK
  KKKKKKKKKKKKKK
  KKZHHZHHHZHHKK`

const COUNCIL_PEOPLE = {
  // Dark hair swept back off a high forehead, a full dark beard white at the
  // chin, and a pale open-collared shirt.
  halbert: {
    pose: SEATED,
    colors: { H: "#e2a68a", I: "#f2c8ae", Y: "#c2866a", K: "#4a3226", L: "#6a4a36", Z: "#33221a", B: "#4a3226", F: "#e8e4dc", C: "#c9d6d2", m: "#8a4a3a" },
    worn: [
      grid(4, CT + 2, "HHHHHH\n.HHHH."),
      grid(1, CT + 8, "BB........BB\nBBBB....BBBB\n.BBBB..BBBB.\n..BBFFFFBB..\n...BFFFFB..."),
    ],
  },
  // A dark cap, long dark hair to the shoulders, a big dark beard and a wide
  // grin; a grey plaid shirt open on a white T-shirt, arms folded.
  hormozi: {
    pose: SEATED,
    colors: { H: "#dca27e", I: "#efc4a4", Y: "#bc8462", K: "#2e221c", L: "#4a382c", Z: "#1e1612", B: "#2e221c", F: "#241a14", C: "#4c4e56", c: "#2c2d33", D: "#6a6c74", y: "#3a3f52", w: "#262a38", P: "#24252b" },
    worn: [
      grid(0, CT - 1, "..yyyyyyyyyy..\n.yyyyyyyyyyyy.\nyyyyyyyyyyyyyy\nyyyyyyyyyyyyyy\nwwwwwwwwwwwwww"),
      rect(0, CT + 4, 2, 10, "K"),
      rect(12, CT + 4, 2, 10, "K"),
      px(0, CT + 6, "L"),
      px(13, CT + 7, "L"),
      grid(1, CT + 8, "BB........BB\nBBBBxxxxBBBB\n.BBBBBBBBBB.\n..BBBBBBBB..\n..FBBBBBBF..\n...FFFFFF..."),
      grid(5, CT + 11, ".xx.\n.xx.\n.xx.\n.xx."),
      grid(2, CT + 11, "P....."),
      vline(3, CT + 12, 6, "P"),
      vline(10, CT + 12, 6, "P"),
      hline(2, CT + 16, 10, "P"),
      ...CROSSED("C"),
    ],
  },
  // Grey curls standing up all round, a broad smile, a navy jacket open on a
  // blue shirt, and red braces.
  sutherland: {
    pose: SEATED,
    colors: { H: "#eab49a", I: "#f8d2bc", Y: "#c8907a", K: "#9a9894", L: "#c4c2bc", Z: "#6c6a68", C: "#2c3550", c: "#1e2438", D: "#40496a", p: "#5a5aa8", r: "#d0342c", m: "#8a4a3a" },
    worn: [
      grid(0, CT, GREY_CURLS),
      px(0, CT + 6, "L"),
      px(13, CT + 6, "K"),
      grid(5, CT + 9, "MxxM\n.MM."),
      grid(4, CT + 11, "rppppr\nrppppr\nrppppr\nrppppr\nrppppr\nrppppr\nrppppr"),
    ],
  },
  // Bald, round red-brown glasses, a grey suit, a striped shirt and a purple tie.
  godin: {
    pose: FRONT,
    colors: { H: "#ecb89c", I: "#f8d4bc", Y: "#cc957a", K: "#ecb89c", L: "#f8d4bc", Z: "#cc957a", C: "#585c66", c: "#3e414a", D: "#71757f", Q: "#585c66", U: "#3e414a", q: "#71757f", g: "#8a3a2a", W: "#dce4ec", t: "#7a3ab0", m: "#8a4a3a" },
    worn: [
      grid(2, CT + 5, "gggg..gggg\ng..gggg..g\ng..g..g..g\ngggg..gggg"),
      grid(5, CT + 11, "WttW\nWttW\n.tt.\n.tt.\n.tt.\n.tt.\n.tt."),
    ],
  },
  // Chef, as in the intro: the toque, black hair, the moustache turned up, the
  // red shirt and the apron, arms folded.
  chef: {
    pose: BUST,
    colors: { H: "#d9a47c", I: "#efc6a2", Y: "#b87e5a", K: "#2e2622", L: "#4c4038", Z: "#1c1614", C: "#b8452f", c: "#8c3423", D: "#d4604a", m: "#8a4a3a" },
    worn: [
      grid(1, 0, "..xxxxxxxx..\n.xxxxxxxxxx.\nxxxxxxxxxxxx\nxxxxxxxxxxxx\n.XXXXXXXXXX.\n.xxxxxxxxxx."),
      grid(3, CT + 8, "KKKKKKKK"),
      px(2, CT + 7, "K"),
      px(11, CT + 7, "K"),
      rect(4, CT + 11, 6, 7, "x"),
      ...CROSSED("C"),
    ],
  },
}

for (const [who, look] of Object.entries(COUNCIL_PEOPLE)) {
  pal({ ...BODY, ...look.colors })
  const tall = rows(look.pose).length
  sprite(`_council_${who}_body`, { mx: true }, look.pose)
  const items = [stamp(`_council_${who}_body`, 0, CT), ...look.worn]
  figure(`council_${who}_0`, { w: 14, h: tall + CT }, BODY.k, ...items)
  figure(`council_${who}_1`, { w: 14, h: tall + CT }, BODY.k, ...items, ...(who === "sutherland" ? [] : TALK))
}

// ---------------------------------------------------------------------------
// The shop, lights out
// ---------------------------------------------------------------------------

const SC = {
  tile: "#d8d2c0",
  tileSeam: "#b4ad9c",
  red: "#b8452f",
  redSeam: "#8c3423",
  floorA: "#857c6e",
  floorB: "#6e665a",
  steel: "#a8b0b4",
  steelDark: "#6e767c",
  glass: "#8fb4c0",
  wood: "#8a6444",
  woodDark: "#5e4230",
  night: "#1c2650",
  slateFrame: "#6a4a30",
  slate: "#26332f",
  chalk: "#eef0e6",
  chalkDim: "#8b9b95",
  seat: "#e8b04a",
  hot: "#ff5d3a",
  meat: "#8a4a2a",
  meatLight: "#b06a3a",
}

function paintMenu(c, blink, left) {
  const { x, y, w, h } = MENU
  c.rect(x, y, w, h, SC.slateFrame)
  c.rect(x + 2, y + 2, w - 4, h - 4, SC.slate)
  c.text(x + w / 2, y + 5, "THE COUNCIL", SC.chalk, { align: "c" })
  c.hline(x + 12, y + 12, w - 24, SC.chalkDim)
  for (let i = 0; i < 10; i++) {
    const sx = x + 12 + (i % 5) * 13
    const sy = y + 16 + Math.floor(i / 5) * 13
    const taken = i < SEATS_TAKEN
    const next = i === SEATS_TAKEN && blink
    c.box(sx, sy, 10, 10, taken || next ? SC.chalk : SC.chalkDim)
    if (taken) {
      c.rect(sx + 3, sy + 2, 4, 6, SC.seat)
      c.rect(sx + 3, sy + 2, 4, 1, SC.hot)
      c.rect(sx + 4, sy + 8, 2, 1, SC.chalkDim)
    }
    if (next) c.text(sx + 5, sy + 3, "?", SC.hot, { align: "c" })
  }
  c.text(x + w / 2, y + 44, "81 / 270 EUR", SC.chalk, { align: "c" })
  if (left) c.text(x + w / 2, y + 51, "7 LEFT", SC.hot, { align: "c" })
}

scene("_council_room", { w: CW, h: CH }, (c) => {
  // The back wall: white tiles above, a band of red ones below.
  c.rect(0, 0, CW, COUNCIL_FLOOR, SC.tile)
  for (let y = 0; y < 50; y += 8) c.hline(0, y, CW, SC.tileSeam)
  for (let y = 0; y < 50; y += 8) for (let x = (y / 8) % 2 ? 0 : 4; x < CW; x += 8) c.vline(x, y, 8, SC.tileSeam)
  c.rect(0, 50, CW, 20, SC.red)
  for (let x = 0; x < CW; x += 6) c.vline(x, 50, 20, SC.redSeam)
  c.hline(0, 50, CW, SC.redSeam)
  c.hline(0, 60, CW, SC.redSeam)
  // The window onto the street, and the street at night through it.
  c.rect(10, 10, 58, 42, SC.woodDark)
  c.rect(12, 12, 54, 38, SC.night)
  c.rect(14, 30, 10, 20, "#26305e")
  c.rect(40, 24, 18, 26, "#26305e")
  for (const [wx, wy] of [[16, 33], [44, 28], [50, 28], [44, 36]]) c.rect(wx, wy, 3, 3, "#f8c868")
  c.vline(32, 20, 30, "#3a4060")
  c.rect(30, 18, 5, 3, "#ffe9a8")
  c.vline(39, 12, 38, SC.woodDark)
  c.text(25, 14, "BABEK", "#ff5d3a", { align: "c" })
  // The floor: big tiles in two greys, and the line where the wall meets it.
  for (let y = COUNCIL_FLOOR; y < CH; y += 10) {
    for (let x = 0; x < CW; x += 16) c.rect(x, y, 16, 10, ((x / 16 + (y - COUNCIL_FLOOR) / 10) % 2) ? SC.floorA : SC.floorB)
  }
  c.hline(0, COUNCIL_FLOOR, CW, "#4a4238")
})

/** The counter, the other spit behind it, and the menu above. Drawn over Chef. */
function paintCounter(c) {
  // The counter: a steel top, a glass case, a red-tiled front.
  c.rect(176, 64, 80, 4, SC.steel)
  c.hline(176, 67, 80, SC.steelDark)
  c.rect(176, 68, 80, 30, SC.red)
  for (let x = 176; x < CW; x += 6) c.vline(x, 68, 30, SC.redSeam)
  c.rect(176, 96, 80, 3, SC.redSeam)
  c.rect(236, 56, 20, 8, SC.glass)
  c.hline(236, 56, 20, "#cfe4ea")
  c.rect(238, 59, 5, 4, "#5fa04a")
  c.rect(245, 59, 5, 4, "#e0583f")
}
function paintSpit(c, f) {
  // The heater behind, then the cone of meat on its rod, shaved on one side.
  c.rect(223, 20, 7, 42, "#4a3a34")
  c.rect(224, 22, 5, 38, f % 2 ? "#e8602a" : "#d8542a")
  c.vline(214, 14, 50, SC.steelDark)
  c.poly([206, 22, 222, 22, 219, 58, 209, 58], SC.meat)
  for (let y = 24; y < 58; y += 4) c.hline(208, y, 13, SC.meatLight)
  c.rect(206, 58, 16, 3, SC.steel)
}

/** The fire on the tiles: a ring of bricks, the coals, the flames, and a spit across. */
function paintFire(c, f) {
  const { x, y } = FIRE
  c.ellipse(x, y + 4, 16, 5, "#4a3a34")
  c.ellipse(x, y + 3, 13, 4, "#2a1c18")
  for (let i = -12; i <= 12; i += 4) c.rect(x + i - 1, y + 1 + Math.round(Math.abs(i) / 6), 3, 2, (i / 4 + f) % 3 ? "#e0583f" : "#ffb04a")
  // The flames: three tongues, each leaning and growing on its own beat.
  const tongues = [[-6, 12, 0], [0, 18, 2], [6, 11, 4]]
  for (const [dx, tall, off] of tongues) {
    const k = ((f + off) / 6) * Math.PI * 2
    const top = Math.round(tall + Math.sin(k) * 3)
    const lean = Math.round(Math.sin(k * 0.5) * 2)
    c.poly([x + dx - 4, y + 2, x + dx + lean, y + 2 - top, x + dx + 4, y + 2], "#e8502e")
    c.poly([x + dx - 2, y + 2, x + dx + lean, y + 2 - Math.round(top * 0.65), x + dx + 2, y + 2], "#ffb04a")
    c.poly([x + dx - 1, y + 2, x + dx + lean, y + 2 - Math.round(top * 0.3), x + dx + 1, y + 2], "#fff2c0")
  }
  // The spit: two forked stakes, a rod, and the meat turning on it.
  for (const sx of [x - 20, x + 20]) {
    c.vline(sx, y - 14, 18, SC.woodDark)
    c.px(sx - 1, y - 15, SC.woodDark)
    c.px(sx + 1, y - 15, SC.woodDark)
  }
  c.hline(x - 22, y - 14, 45, SC.steelDark)
  // Chunks of meat, onion and pepper, turning: the light side moves along.
  const CHUNKS = [SC.meat, "#e8e2d0", SC.meat, "#c0432f", SC.meat, "#e8e2d0", SC.meat]
  CHUNKS.forEach((col, i) => {
    const cx = x - 12 + i * 4
    c.rect(cx - 1, y - 17, 4, 6, col)
    if ((i + f) % 3 === 0) c.vline(cx, y - 16, 4, col === SC.meat ? SC.meatLight : "#fffaf0")
  })
}

// Where everyone sits or stands: [figure, x, y of the feet, seat].
const COUNCIL_PLACES = {
  godin: { x: 30, feet: 96 },
  halbert: { x: 66, feet: 118, seat: "crate" },
  hormozi: { x: 86, feet: 140, seat: "bucket" },
  sutherland: { x: 148, feet: 122, seat: "chair" },
}
function paintSeat(c, kind, x, feet) {
  if (kind === "crate") {
    c.rect(x - 2, feet - 8, 20, 9, SC.wood)
    c.hline(x - 2, feet - 5, 20, SC.woodDark)
    c.text(x + 8, feet - 4, "PITA", SC.woodDark, { align: "c" })
  } else if (kind === "bucket") {
    c.rect(x, feet - 9, 16, 10, "#e8e2d0")
    c.hline(x, feet - 9, 16, "#b8b0a0")
    c.text(x + 8, feet - 6, "SAUCE", "#c0432f", { align: "c" })
  } else {
    c.rect(x - 1, feet - 10, 18, 3, "#c0432f")
    c.vline(x, feet - 7, 8, "#8c2c22")
    c.vline(x + 15, feet - 7, 8, "#8c2c22")
  }
}

/** Closing time: a table, two chairs upturned on it. */
function paintTable(c) {
  c.rect(196, 112, 44, 4, SC.wood)
  c.hline(196, 115, 44, SC.woodDark)
  c.vline(200, 116, 18, SC.woodDark)
  c.vline(235, 116, 18, SC.woodDark)
  for (const x of [200, 220]) {
    c.rect(x, 104, 16, 3, "#c0432f")
    c.vline(x + 1, 94, 10, "#8c2c22")
    c.vline(x + 14, 94, 10, "#8c2c22")
    c.rect(x, 98, 16, 2, "#c0432f")
  }
}

/** One frame lit by the fire and the heater: everything else falls into the night. */
function lightUp(c, f) {
  const flicker = Math.sin((f / 6) * Math.PI * 2) * 3 + Math.sin((f / 4) * Math.PI * 2) * 2
  const reach = 84 + flicker
  const memo = new Map()
  for (let y = 0; y < CH; y++) {
    for (let x = 0; x < CW; x++) {
      const v = c.get(x, y)
      if ((v & 255) === 0) continue
      const dx = x - FIRE.x
      const dy = (y - FIRE.y + 6) * 1.5
      const fire = Math.max(0, 1 - Math.hypot(dx, dy) / reach)
      const spit = Math.max(0, 1 - Math.hypot(x - SPIT_LIGHT.x, (y - SPIT_LIGHT.y) * 1.2) / 46) * 0.8
      const window = x > 11 && x < 67 && y > 11 && y < 51 ? 0.2 : 0
      let light = Math.min(1, 0.2 + fire * 1.2 + spit + window)
      // In steps, dithered across each step: light the way pixel art draws it.
      const q = light * 5
      const step = Math.floor(q) + (dithered(x, y, q - Math.floor(q)) ? 1 : 0)
      light = step / 5
      const key = v * 8 + step
      let out = memo.get(key)
      if (!out) {
        const col = parts(v)
        const dark = mix(mul(col, [0.3, 0.34, 0.55]), [12, 16, 40], 0.25)
        const warm = mix(mul(col, [1.06, 0.88, 0.66]), [255, 170, 90], 0.1)
        memo.set(key, (out = hex(mix(dark, warm, light))))
      }
      c.px(x, y, out)
    }
  }
}

/** A word from the council, in a bubble with its tail pointing down at whoever says it. */
function councilBubble(c, cx, bottom, word) {
  const w = word.length * 4 + 7
  const x = Math.max(1, Math.min(CW - w - 1, Math.round(cx - w / 2)))
  const y = bottom - 14
  c.rect(x + 1, y, w - 2, 11, "#2a1c18")
  c.rect(x, y + 1, w, 9, "#2a1c18")
  c.rect(x + 1, y + 1, w - 2, 9, "#fffaf0")
  c.text(x + 4, y + 3, word, "#2a1c18")
  c.rect(cx - 1, y + 10, 3, 1, "#fffaf0")
  c.px(cx - 2, y + 10, "#2a1c18")
  c.px(cx + 2, y + 10, "#2a1c18")
  c.px(cx - 1, y + 11, "#2a1c18")
  c.px(cx + 1, y + 11, "#2a1c18")
  c.px(cx, y + 11, "#fffaf0")
  c.px(cx, y + 12, "#2a1c18")
}

// Who speaks when, in frames of 120 ms: a pause, each voice in turn, a pause,
// then Chef, with the next seat blinking on the slate.
const COUNCIL_FRAMES = 72
const COUNCIL_TURNS = [
  { from: 6, to: 15, who: "halbert", word: "LIST" },
  { from: 16, to: 25, who: "hormozi", word: "OFFER" },
  { from: 26, to: 35, who: "sutherland", word: "SIGNAL" },
  { from: 36, to: 45, who: "godin", word: "TRIBE" },
  { from: 50, to: 71, who: "chef", word: "YOUR SEAT?" },
]
const CHEF_AT = { x: 186, top: 44 }

anim("council", { w: CW, h: CH, frames: COUNCIL_FRAMES, fps: 25 / 3 }, (c) => {
  const f = c.frame
  const turn = COUNCIL_TURNS.find((t) => f >= t.from && f <= t.to)
  const speaking = (who) => turn && turn.who === who && f % 4 < 2
  const chefTime = f >= 50
  c.stamp("_council_room", 0, 0)
  paintMenu(c, chefTime && f % 6 < 3, chefTime)
  paintSpit(c, f)
  c.stamp(`council_chef_${speaking("chef") ? 1 : 0}`, CHEF_AT.x, CHEF_AT.top)
  paintCounter(c)
  paintTable(c)
  // From the back of the room to the front, so nearer people cover farther ones.
  const order = Object.entries(COUNCIL_PLACES).sort((a, b) => a[1].feet - b[1].feet)
  let fireDrawn = false
  for (const [who, at] of order) {
    if (!fireDrawn && at.feet > FIRE.y + 8) {
      paintFire(c, f)
      fireDrawn = true
    }
    const tall = rows(COUNCIL_PEOPLE[who].pose).length + CT + 2
    if (at.seat) paintSeat(c, at.seat, at.x, at.feet)
    c.stamp(`council_${who}_${speaking(who) ? 1 : 0}`, at.x, at.feet - tall + (at.seat ? -6 : 0))
  }
  if (!fireDrawn) paintFire(c, f)
  lightUp(c, f)
  // Sparks rising from the fire, after the light: they are the light.
  for (let i = 0; i < 7; i++) {
    const life = 18
    const t = (f + i * 5) % life
    const sx = FIRE.x + Math.round(Math.sin(i * 2.3 + t * 0.35) * (3 + t * 0.4)) + (i % 3) - 1
    const sy = FIRE.y - 16 - Math.round(t * 2.6)
    if (t < life - 2) c.px(sx, sy, t < 8 ? "#ffe08a" : "#ff8a3a")
  }
  if (turn) {
    const at = turn.who === "chef" ? { x: CHEF_AT.x + 8, top: CHEF_AT.top } : null
    let cx, top
    if (at) {
      cx = at.x
      top = at.top
    } else {
      const p = COUNCIL_PLACES[turn.who]
      const tall = rows(COUNCIL_PEOPLE[turn.who].pose).length + CT + 2
      cx = p.x + 8
      top = p.feet - tall + (p.seat ? -6 : 0) + 2
    }
    councilBubble(c, cx, top, turn.word)
  }
})

// The same, held on the last frame, for a still picture and for less motion.
scene("council_still", { w: CW, h: CH }, stamp("council", 0, 0, { frame: COUNCIL_FRAMES - 1 }))
