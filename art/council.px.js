// The council, for the build-in-public update: Chef in front of his shop, on
// the street of the intro, chairing a board you only hear. Each voice says one
// word, then Chef points at his slate: ten seats at the table, three taken.
// Included after intro.px.js, whose sky, street and Chef it uses.

/** The piece of the street it shows: the lamp, then the kebab shop. */
const COUNCIL_X = 256
const COUNCIL_W = VIEW_W
const COUNCIL_FAR = Math.round(((COUNCIL_X - 58) * (FAR_W - VIEW_W)) / (STREET_W - VIEW_W))

const SLATE = { x: 160, y: 50, w: 88, h: 78 }
const SEATS_TAKEN = 3
const CHALK = "#eef0e6"
const CHALK_DIM = "#8b9b95"
const SEAT_LIT = "#e8b04a"
const SEAT_ON = "#ff5d3a"

/** Chef's slate on the pavement: a wooden frame, chalk, and the ten seats. */
function slate(c, { blink, left }) {
  const { x, y, w, h } = SLATE
  // The legs of the easel, then the board.
  c.line(x + 10, y + h - 2, x + 4, y + h + 14, "#4a3020", 2)
  c.line(x + w - 10, y + h - 2, x + w - 4, y + h + 14, "#4a3020", 2)
  c.rect(x, y, w, h, "#6a4a30")
  c.rect(x + 1, y + 1, w - 2, 1, "#8a6444")
  c.rect(x + 3, y + 3, w - 6, h - 6, "#26332f")
  c.rect(x + 3, y + 3, w - 6, 1, "#1c2622")
  c.text(x + w / 2, y + 7, "THE COUNCIL", CHALK, { align: "c" })
  c.hline(x + 12, y + 14, w - 24, CHALK_DIM)
  c.text(x + w / 2, y + 18, "10 SEATS AT\nTHE TABLE", CHALK_DIM, { align: "c" })
  // Ten seats, five by two: a kebab on each one taken.
  for (let i = 0; i < 10; i++) {
    const sx = x + 12 + (i % 5) * 13
    const sy = y + 34 + Math.floor(i / 5) * 13
    const taken = i < SEATS_TAKEN
    const next = i === SEATS_TAKEN && blink
    c.box(sx, sy, 10, 10, taken || next ? CHALK : CHALK_DIM)
    if (taken) {
      c.rect(sx + 3, sy + 2, 4, 6, SEAT_LIT)
      c.rect(sx + 3, sy + 2, 4, 1, SEAT_ON)
      c.rect(sx + 4, sy + 8, 2, 1, CHALK_DIM)
    }
    if (next) c.text(sx + 5, sy + 3, "?", SEAT_ON, { align: "c" })
  }
  c.text(x + w / 2, y + 62, "81 / 270 EUR", CHALK, { align: "c" })
  if (left) c.text(x + w / 2, y + 69, "7 LEFT", SEAT_ON, { align: "c" })
}

/** A voice from the board, off the edge of the picture: one word in a bubble. */
function bubble(c, x, y, word, tail) {
  const w = word.length * 4 + 7
  c.rect(x + 1, y, w - 2, 11, "#2a1c18")
  c.rect(x, y + 1, w, 9, "#2a1c18")
  c.rect(x + 1, y + 1, w - 2, 9, "#fffaf0")
  c.text(x + 4, y + 3, word, "#2a1c18")
  // The tail points to where the voice comes from.
  const tx = tail === "l" ? x + 3 : x + w - 6
  const dir = tail === "l" ? -1 : 1
  c.px(tx + 1, y + 11, "#fffaf0")
  c.px(tx + 1 + dir, y + 11, "#2a1c18")
  c.px(tx + 1 + dir, y + 12, "#2a1c18")
  c.px(tx + 1 + dir * 2, y + 13, "#2a1c18")
  c.rect(tx, y + 11, 1, 1, "#2a1c18")
  c.rect(tx + 2, y + 11, 1, 1, "#2a1c18")
}

/** Where each voice speaks from, and its one word. */
const VOICES = [
  ["LIST", 92, 8, "r"],
  ["OFFER", 100, 26, "r"],
  ["SIGNAL", 6, 6, "l"],
  ["TRIBE", 104, 44, "r"],
]

// [Chef's face, voice or none, seat blinking, "7 left" shown, milliseconds].
const COUNCIL_BEATS = [
  [0, -1, 0, 0, 900],
  [0, 0, 0, 0, 1000],
  [0, 1, 0, 0, 1000],
  [0, 2, 0, 0, 1000],
  [0, 3, 0, 0, 1000],
  [1, -1, 0, 0, 500],
  [1, -1, 1, 1, 450],
  [2, -1, 0, 1, 350],
  [2, -1, 1, 1, 450],
  [2, -1, 0, 1, 350],
  [2, -1, 1, 1, 1600],
]

anim(
  "council",
  { w: COUNCIL_W, h: VIEW_H },
  ...COUNCIL_BEATS.map(([face, voice, blink, left, ms], i) =>
    frame(
      { ms },
      stamp("intro_sky", 0, 0),
      stamp("intro_far", -COUNCIL_FAR, 0),
      stamp("intro_street", -COUNCIL_X, 0),
      (c) => slate(c, { blink, left }),
      stamp(`intro_chef_${face}`, 10, VIEW_H - 104),
      // On the dare, the knife catches the light.
      ...(face === 2 ? [stamp(`intro_glint_${i % 4}`, 10 + 63, VIEW_H - 104 + 14)] : []),
      (c) => {
        if (voice < 0) return
        const [word, x, y, tail] = VOICES[voice]
        bubble(c, x, y, word, tail)
      },
    ),
  ),
)

// The same, held on its last frame, for a still picture and for less motion.
scene("council_still", { w: COUNCIL_W, h: VIEW_H }, stamp("council", 0, 0, { frame: COUNCIL_BEATS.length - 1 }))
