// Faces: the members' portraits and the guests' avatars, 32 by 32.
//
// Included from kebab.px.js, whose colours and finishing it uses. They are
// drawn the way a 16-bit role-playing game draws the faces in its menus: the
// head fills the frame and is cut by it, turned three-quarters, with large
// eyes under heavy brows, hair in thick locks, and shading in flat steps on a
// bright ground.

// ---------------------------------------------------------------------------
// One head for everybody
// ---------------------------------------------------------------------------

/**
 * A bare head turned three-quarters to the right, lit from the top left.
 * `H` is skin, `I` where the light lands, `Y` in shade, `N` in deep shade.
 * Everything else (eyes, brows, mouth, hair, clothes) is laid over it.
 */
const FACE = `
  ................................
  ................................
  ...........HHHHHHHHHH...........
  ........HHHHHHHHHHHHHHHH........
  ......HHHHHHHHHHHHHHHHHHH.......
  .....HHHHHHHHHHHHHHHHHHHHH......
  ....HHHHHHHHHHHHHHHHHHHHHHH.....
  ....HHHHHHHHHHHHHHHHHHHHHHH.....
  ....HHHHHHHHIIIIIHHHHHHHHHY.....
  ....HHHHHHHIIIIIIIHHHHHHHHY.....
  ....HHHHHHHIIIIIIHHHHHHHHHY.....
  ....HHHHHHHHHIIHHHHHHHHHHHY.....
  ....HHHHHHHHHHHHHHHHHHHHHHY.....
  ....HHHHHHHHHHHHHHHHHHHHHY......
  ....HHHHHHHHHHHHHHHHYHHHY.......
  ...HHHYHHHHHHHHHHHHYHHHHY.......
  ...HIHYHHHHHHHHHHHHYHHHHY.......
  ...HIYYHHHHHHHHHHHHYHHHHYY......
  ...HHYYIIIIHHHHHHHHYHHHYYY......
  ....HYYIIIIIHHHHHHHIIHHYYY......
  ....YYYHIIIIHHHHHHNNIHHYY.......
  .....YYHHHHHHHHHHYYYYYHYY.......
  ......YHHHHHHHHHHHHHHYYY........
  ......YYHHHHHHHHHHHHHYYY........
  .......YHHHHHHHHHHHHHYY.........
  ........YHHHHHHHHHHHYY..........
  .........YYHHHHYYYYYY...........
  ...........YYHHHYYYY............
  ..........NNNNNNNNN.............
  ..........YYNNNNNYY.............
  .........HYYYYYYYYH.............
  ........HHHYYYYYYHHH............`

/** The eyes: a heavy lid, an iris with a glint in it, and the shade under them. */
const EYES = {
  open: [grid(8, 14, "kkkkkk\nwwEEEw\nwwxkew\n.weee."), grid(20, 14, "kkkk\nwEEw\nwxkw\n.ee.")],
  // Looking the other way, at something off to the left.
  aside: [grid(8, 14, "kkkkkk\nwEEEww\nwxkeww\n.eeew."), grid(20, 14, "kkkk\nEEww\nxkww\nee..")],
  // Rolled up and away, to the left: the whites show underneath.
  up: [grid(8, 14, "kkkkkk\nwEEEww\nwxkeww\n.wwww."), grid(20, 14, "kkkk\nEEww\nxkww\n.ww.")],
  // Narrowed: the lid comes down over the top of the iris.
  keen: [grid(8, 14, "......\nkkkkkk\nwwxkew\n.weee."), grid(20, 14, "....\nkkkk\nwxkw\n.ee.")],
  // Shut in a smile.
  glad: [grid(8, 14, "......\n.kkkk.\nk....k"), grid(20, 14, "....\n.kk.\nk..k")],
  none: [],
}

/** The brows, from the temple to the nose. */
const BROWS = {
  level: [grid(8, 12, "BBBBBB"), grid(20, 12, "BBBB")],
  // Down towards the nose: sure of it.
  set: [grid(7, 11, "BBB....\n..BBBBB"), grid(19, 11, "..BBB\nBBBB.")],
  // Up in the middle: kind, or worried.
  soft: [grid(8, 11, "...BBB\nBBBB.."), grid(20, 11, "BBB.\n..BB")],
  // One up, one down.
  wry: [grid(7, 11, "BBB....\n..BBBBB"), grid(20, 10, "BBBB")],
  high: [grid(8, 11, ".BBBB.\nB....B"), grid(20, 11, "BBB.\n...B")],
  // Heavy and dark, two rows deep.
  thick: [grid(8, 11, ".BBBBB\nBBBBBB"), grid(19, 11, "BBBB.\nBBBBB")],
  none: [],
}

/** The mouth, under the nose, which points to the right. */
const MOUTHS = {
  flat: [grid(14, 24, "mmmmm")],
  // Pressed shut and pushed out: not convinced.
  pout: [grid(14, 23, ".mmmm.\nmrrrrm\n.YYYY.")],
  smile: [grid(13, 23, "m.....m\n.mmmmm.")],
  smirk: [grid(14, 23, ".....m\nmmmmm.")],
  grin: [grid(12, 23, "mmmmmmmm\n.mxxxxm.\n..mmmm..")],
  // Wide open: a laugh, or a shout.
  open: [grid(13, 23, "mmmmmmm\nmxxxxxm\n.MMrrM.\n..MMM..")],
}

/** Skin directly under hair, a hat or glasses falls into their shadow. */
function castShadow(above, onto = "HI", into = "Y") {
  return (c) => {
    const hit = []
    for (let y = 1; y < c.h; y++) {
      for (let x = 0; x < c.w; x++) {
        if (c.is(x, y, onto) && c.is(x, y - 1, above)) hit.push([x, y])
      }
    }
    for (const [x, y] of hit) c.px(x, y, into)
  }
}

/**
 * A finished face on its ground. `under` goes between the bare head and the
 * features (a beard), `over` on top of everything (hair, hats, glasses).
 * `flip` turns the head to the left instead.
 */
function face(name, { look, ground, eyes = "open", brows = "level", mouth = "smile", under = [], over = [], flip = false, shadow = "KLZ" }) {
  pal(look)
  figure(
    `_${name}_cut`,
    { w: 32, h: 32 },
    look.k,
    FACE,
    ...under,
    ...BROWS[brows],
    ...EYES[eyes],
    ...MOUTHS[mouth],
    ...over,
    castShadow(shadow),
  )
  sprite(name, { w: 32, h: 32 }, ...ground, stamp(`_${name}_cut`, -1, -1, flip ? { flip: "x" } : {}))
}

/** A ground that goes from one tone on the left to another on the right, in dithered bands. */
function fadeAcross(left, right, steps = 4) {
  return (c) => {
    for (let i = 0; i < steps; i++) {
      const x0 = Math.round((i * 32) / steps)
      const x1 = Math.round(((i + 1) * 32) / steps)
      const tone = hex(mix(rgb(left), rgb(right), i / (steps - 1)))
      c.rect(x0, 0, x1 - x0, 32, tone)
      if (i > 0) for (let y = 0; y < 32; y++) if (dithered(x0 - 1, y, 0.5)) c.px(x0 - 1, y, tone)
    }
  }
}

/** A ground that goes from one tone at the top to another at the bottom, in dithered bands. */
function fade(top, bottom, steps = 4) {
  return (c) => {
    for (let i = 0; i < steps; i++) {
      const y0 = Math.round((i * 32) / steps)
      const y1 = Math.round(((i + 1) * 32) / steps)
      const tone = hex(mix(rgb(top), rgb(bottom), i / (steps - 1)))
      c.rect(0, y0, 32, y1 - y0, tone)
      if (i > 0) for (let x = 0; x < 32; x++) if (dithered(x, y0 - 1, 0.5)) c.px(x, y0 - 1, tone)
    }
  }
}

// ---------------------------------------------------------------------------
// The members
// ---------------------------------------------------------------------------

/**
 * Each member is drawn after their avatar on X or a photo they sent, with their agreement:
 * their skin, hair, beard and clothes are their own. What they share is here:
 * the ink, the whites of the eyes, and a yellow skin for whoever joins before
 * their own face is drawn.
 */
const MEMBER = {
  k: BODY.k,
  H: BODY.H, I: BODY.I, Y: BODY.Y, N: "#a8702a",
  K: BODY.K, L: BODY.L, Z: BODY.Z, B: BODY.Z,
  w: "#fff8e6", x: "#ffffff", m: "#8a3c22", M: "#5c2014", r: "#d8604a",
  a: BODY.a, s: BODY.s, S: "#6d756b", R: BODY.R, X: BODY.X,
}

const shirtOf = (shirt) => ({ C: shirt, c: darken(shirt, 0.24), D: lighten(shirt, 0.22), d: darken(shirt, 0.44) })
const skinOf = (skin) => ({ H: skin, I: lighten(skin, 0.3), Y: darken(skin, 0.2), N: darken(skin, 0.42), m: darken(skin, 0.5), M: darken(skin, 0.7), r: "#d0705e" })
const hairOf = (hair, beard = hair) => ({ K: hair, L: lighten(hair, 0.28), Z: darken(hair, 0.32), B: darken(hair, 0.32), F: beard, f: darken(beard, 0.28) })

/** Shoulders in a T-shirt: the near one wide, the far one behind the chin. */
const TEE = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ....cCDDDc...........cCCc.......
  ..cCDDCCCCc.........cCCCCCc.....
  .cCDCCCCCCCc.......cCCCCCCCCc...
  cCCCCCCCCCCCc.....cCCCCCCCCCCCc.`

/** Hair swept across from a parting on the far side, in one wave. */
const WAVE = `
  ..........KKKKKKKKKKK...........
  .......KKKLLLLKKKKKKKKK.........
  .....KKKLLLKKKKKLLLKKKKKK.......
  ....KKLLLKKKKLLLLKKKKKZKKK......
  ...KKLLKKKKLLLKKKKKKZZKKKKK.....
  ...KLLKKKLLLKKKKKKZZKKKKKKK.....
  ..KKLKKKLLKKKKKKZZKKKKKKKKKK....
  ..KKKKKLKKKKKKZZKKKKK.KKKKKK....
  ..KKKKKKKKKKZZKKKK.....KKKKK....
  ..KKKKKKKKZZKKK.........KKKK....
  ..KKKZKKKKKK.............KKZ....
  ...KKZ.KKK...............KZ.....
  ...KKZ....................Z.....
  ...KZ...........................`

/** Hair brushed up and back off the forehead: a quiff. */
const QUIFF = `
  ........KKKKKKKKKKKKKKKK........
  ......KKKLLKKKLLLKKKLLKKKK......
  ....KKKLLKKKLLLKKKLLLKKKKKK.....
  ...KKKLLKKKLLKKKKLLKKKKZKKKK....
  ..KKKLLKKKLLKKKKLLKKKKZKKKKK....
  ..KKLLKKKLKKKKKLKKKKKZKKKKKK....
  ..KKLKKKKKKKZKKKKKKZZKKKKKKK....
  ..KKKKKKZKKKKZKKKKZ..KKKKKKK....
  ..KKKKZZ..ZZ..ZZ.......KKKKK....
  ..KKKZ..................KKKZ....
  ..KKKZ...................KKZ....
  ...KKZ....................Z.....
  ...KKZ..........................
  ...KZ...........................`

/** What shows of the hair under a hat: the sides, down to the ears. */
const SIDES = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ..KKKK..................KKKK....
  ..KKLKZ.................ZKKK....
  ...KLKZ..................KKZ....
  ...KKZ....................Z.....
  ...KZ...........................`

/** A cap with its peak out to the right. */
const CAP = `
  .........kkkkkkkkkkkk...........
  ......kkkyyyyyyaayyyykkk........
  ....kkyyVVyyyyywyyyyyyyykk......
  ...kyyVVVyyyyywyyyyyyyyyyyk.....
  ..kyyVVyyyyyyywyyyyyyyyyyyyk....
  ..kyyVyyyyyyywyyyyyyyyyyyyywk...
  ..kyyyyyyyyyywyyyyyyyyyyyywwk...
  ..kyyyyyyyyyywyyyyyyyyyyywwwk...
  ..kwyyyyyyyyywyyyyyyyyywwwwwk...
  ..kkwwwwwwwwwwwwwwwwwwwwwwkkkkk.
  ...kkkkkkkkkkkyyyyyyyyyyyyyyyyyk
  .............kkwwwwwwwwwwwwwwwwk
  ...............kkkkkkkkkkkkkkkk.`
/** Short hair, brushed off the forehead. */
const SHORT = `
  ................................
  ..........KKKKKKKKKKKK..........
  .......KKKKLLLKKKLLKKKKK........
  .....KKKLLLKKKLLLKKKKKKKKK......
  ....KKLLLKKKLLLKKKKKKKKZKKK.....
  ...KKLLKKKKLLKKKKKKKKKZKKKKK....
  ...KKLKKKKKKKKKKKKKKKZKKKKKK....
  ...KKKKKKZKKKZKKKKZKKKKKKKKK....
  ...KKKKZZ.ZZZ.ZZZZ.ZZKKKKKKK....
  ...KKKZ................ZKKKK....
  ...KKKZ.................KKKZ....
  ...KKZ...................KKZ....
  ...KKZ....................Z.....
  ...KZ...........................`

/** Parted in the middle and down over the ears. */
const CURTAIN = `
  ..........KKKKKKKKKKKK..........
  .......KKKKKLLKKKKLLKKKK........
  .....KKKKLLLKKKKKKLLLKKKKK......
  ....KKKLLLKKKKKKZKKKKLLLKKK.....
  ...KKKLLKKKKKKKZ.ZKKKKKLLKKK....
  ..KKKLLKKKKKKKZ...ZKKKKKKLKKK...
  ..KKLLKKKKKKKZ.....ZKKKKKKKKK...
  ..KKLKKKKKKKZ.......ZKKKKKKKK...
  ..KKKKKKKKKZ.........ZKKKKKKK...
  ..KKKKKKKKZ...........ZKKKKKK...
  ..KKKKKKKZ.............ZKKKKK...
  ..KKKKKKZ...............ZKKKK...
  ..KKKKKZ................ZKKKK...
  ..KKKKKZ.................KKKK...
  ..KKKKZ..................KKKK...
  ..KKKKZ..................KKKZ...
  ..KKKKZ..................KKZ....
  ..KKKKZ..................KKZ....
  ..KKKZ...................KZ.....
  ..KKKZ..........................
  ...KZ...........................`

/** The same parting, and the hair goes on down over the shoulders. */
const LONG = CURTAIN + `
  ..KKKKZ..................KKK....
  ..KLKKZ..................KKKZ...
  ..KLKKKZ.................KKKZ...
  ..KLLKKZ................KKKKZ...
  ..KKLKKKZ...............KLKKK...
  .KKKLKKKZ..............KKLKKK...
  .KKKLLKKKZ.............KKLKKKK..
  .KKKKLKKKZ............KKKLLKKK..
  .KKKKLKKKZ............KKKKLKKK..
  KKKKKKKKKZ............KKKKKKKKK.
  KKKKKKKKZ.............ZKKKKKKKK.`.replace(/^\n  \.\.\.KZ\.+\n/, "\n")

/** Pulled back tight into a bun, high on the back of the head. */
const BUN = `
  ....KKKKK.......................
  ...KLLKKKK......................
  ...KLKKKKKKKKKKKKKKKKK..........
  ...KKKKZKLLKKKKLLLKKKKKK........
  ....KKKKLLKKKLLLKKKKKKKKKK......
  ....KKLLKKKLLKKKKKKKKKZKKKK.....
  ...KKLLKKKKKKKKKKKKKKZKKKKK.....
  ...KKLKKKKKZZZZZZZZZZ.ZKKKK.....
  ...KKKKKZZZ.............KKKK....
  ...KKKKZ................ZKKK....
  ...KKKZ..................KKZ....
  ...KKZ....................Z.....
  ...KKZ..........................
  ...KZ...........................`

/** A beard: down from the ears, along the jaw and round the mouth. */
const BEARD = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  .....F..........................
  .....FF.................F.......
  ....FFF.................F.......
  ....FFFF...............FF.......
  .....FFFF..............FF.......
  ......FFFFFFFFFFFFFFFFFF........
  ......FFFFFF.......FFFFF........
  .......FFFFF.......FFFF.........
  ........FFFFFFFFFFFFFf..........
  .........FFFFFFFFFFFff..........
  ...........fFFFFFFff............`
/** A longer one comes down over the throat. */
const BEARD_LONG = BEARD + `
  ...........fFFFFFFf.............
  ............ffFFff..............
  .............ffff...............`
/** Just the moustache, thin, with the ends turned down. */
const TACHE = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ............FFFFFFFFF...........
  ...........F.........F..........`

/** Round glasses with a thin rim, and the arm back to the ear. */
const ROUND = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ........gggggg......gggg........
  .......g......g....g....g.......
  ...ggggg......ggggg.....g.......
  .......g......g....g....g.......
  .......g......g....g....g.......
  ........gggggg......gggg........`
/** Square glasses with a heavy top rim. */
const SQUARE = `
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ................................
  ...gggggggggggggggggggggg.......
  .......g......g....g....g.......
  .......g......ggggg.....g.......
  .......g......g....g....g.......
  .......g......g....g....g.......
  .......gggggggg....gggggg.......`

/** No shoulders at all: a head on its own. */
const NO_NECK = rect(0, 28, 32, 4, "_")
/** A collar, on either side of the throat. */
const COLLAR = [grid(5, 28, "bb\n.bb\n..bb\n...b"), grid(19, 28, "..bb\n.bb\nbb\nb")]

// David Leuliette (@flexbox_), after his avatar on X: fair hair swept up and
// back, a short beard, one eyebrow up and his eyes to the ceiling, an earbud,
// a black roll-neck under a brown jacket, in a station behind glass.
/** Hair swept up off a high forehead and over to the far side. */
const SWEPT = `
  .........KKKKKKKKKKKKK..........
  ......KKKLLLLKKKLLLLKKKK........
  ....KKKLLLLKKKLLLLKKKLLKKK......
  ...KKKLLLKKKLLLLKKKLLLKKKKK.....
  ...KKLLKKKLLLKKKKLLLKKKKZKKK....
  ..KKLLKKLLLKKKKLLLKKKKZZKKKK....
  ..KKLKKLLKKKKKLLKKKKZZKKKKKK....
  ...KKKLKKKKKZZKKKKZZ...KKKKK....
  ...KKKKKZZZZ..ZZZZ......KKKZ....
  ...KKZZZ.................KKZ....
  ....KZ....................Z.....
  ....KZ..........................
  ....Z...........................`
/** A roll-neck: the collar comes up under the jaw, in ribs. */
const ROLL_NECK = grid(8, 27, `
  .uuUuuUuuUuu.
  uUuuUuuUuuUuu
  uUuuUuuUuuUuu
  uUuuUuuUuuUuu
  uUuuUuuUuuUuu`)
/** An earbud in the near ear, its stem down along the jaw. */
const EARBUD = grid(4, 17, "xx\nxX\n.x\n.x\n.X")

face("portrait_david", {
  look: {
    ...MEMBER,
    ...skinOf("#eebb9c"),
    ...hairOf("#c69a5c", "#c48a50"),
    L: "#ecd094",
    m: "#9a5a48", r: "#d48a78",
    e: "#7d9db8", E: "#3e5a78",
    ...shirtOf("#6a463c"),
    u: "#232026", U: "#3e3a44",
  },
  ground: [
    fade("#2f4c62", "#a7c8d2"),
    // The lights of the concourse, out of focus.
    ...[[0, 5, 5], [1, 9, 4], [25, 4, 7], [27, 8, 5], [28, 12, 4], [29, 16, 3]].map(([x, y, w]) => rect(x, y, w, 1, "#eaf6f4")),
    rect(0, 13, 3, 6, "#e9c46a"),
  ],
  eyes: "up",
  brows: "wry",
  mouth: "pout",
  under: [TEE, ROLL_NECK, BEARD],
  over: [SWEPT, EARBUD],
})

// Karl Leicht (@leichtdev), after his avatar on X: a black cap with white
// lettering, short hair, stubble, eyes narrowed by a wide smile, and a black
// polo shirt with Vigie's mark on the chest, on a pale grey ground.
face("portrait_karl", {
  look: {
    ...MEMBER,
    ...skinOf("#e3ae8a"),
    ...hairOf("#6a5038", "#bd8a6c"),
    f: "#a87458",
    m: "#9a5444", r: "#c8705e",
    e: "#5a4636", E: "#2e221c",
    ...shirtOf("#2b2b33"),
    b: "#4a4a56",
    y: "#2e2c36", V: "#4c4956", w: "#1a191f", a: "#2e2c36",
    o: "#e23b2e",
  },
  ground: [fade("#aab6c0", "#e4e9ec")],
  eyes: "keen",
  brows: "soft",
  mouth: "grin",
  under: [TEE, ...COLLAR, BEARD],
  over: [
    SIDES,
    CAP,
    // The lettering across the front of the cap.
    grid(15, 5, "x.x.xx.x.x.xx\nxxx.xx.xx.x.x"),
    // Vigie's mark: white letters, and the red dot.
    grid(22, 30, "xxoxx"),
  ],
  shadow: "KLZyw",
})

// Mickael Bourgois (@MickaelBourgois), after his avatar on X: a pale cap with
// a dark monogram, thin round glasses, a full dark beard going grey at the
// chin, a half smile, a dark overshirt on an olive T-shirt, and a green glow.
face("portrait_mickael", {
  look: {
    ...MEMBER,
    ...skinOf("#e2b08e"),
    ...hairOf("#3a3230", "#3e3634"),
    f: "#96928e",
    m: "#8a5244", r: "#c07866",
    e: "#7f9388", E: "#3a4a44",
    g: "#cdb67e",
    ...shirtOf("#1f3d3b"),
    b: "#35605c", t: "#77714a",
    y: "#dccfb4", V: "#f2e8d2", w: "#b4a688", a: "#dccfb4",
    u: "#2a2630",
  },
  ground: [
    rect(0, 0, 32, 32, "#06241a"),
    // The glow behind him, and the bright corners of the frame.
    circ(16, 17, 15, "#0c5a3a"),
    circ(16, 17, 11, "#14905a"),
    poly([23, 0, 32, 0, 32, 11], "#22c070"),
    poly([0, 17, 8, 27, 0, 32], "#0f6a44"),
  ],
  brows: "wry",
  mouth: "smirk",
  under: [TEE, ...COLLAR, grid(10, 30, "tttttttt\ntttttttt"), BEARD_LONG],
  over: [
    SIDES,
    CAP,
    // The monogram on the front of the cap.
    grid(17, 3, "u.u\nuuu\n.u.\n.uu"),
    ROUND,
  ],
  shadow: "KLZyw",
})

// Christophe Ribeiro (@ChristoRibeiro), after his avatar on X: a mass of
// black hair standing up, heavy brows, brown eyes, a short dark beard, an
// earbud, a navy sweatshirt, in a street with a blue car parked behind him.
/** A mop of hair, thick and untidy, standing up and falling a little over the forehead. */
const MOP = `
  ...K..KK.KKKK.KKKK..KKK..K
  ..KKKKKKKKLKKKKLKKKKKKKKKKK
  .KKKLKKKKLLKKKLLKKKKLLKKKKKK
  .KKLLKKKLLKKKLLKKKKLLKKKKKKKK
  KKKLKKKLLKKKKLKKKKLLKKKKZKKKK
  KKLLKKKLKKKKKKKKKKLKKKKZKKKKK
  .KKLKKKKKKKKKZKKKKKKKKZKKKKKK
  .KKKKKKKZKKKKZKKKKKZKKKKKKKKK
  ..KKKKKZZKKKZZ.ZKKZZ.ZKKKKKK
  ..KKKKZ..ZKZ....ZZ.....KKKKK
  ..KKKZ....Z.............KKKZ
  ...KKZ...................KKZ
  ...KKZ....................Z
  ...KZ`

face("portrait_christophe", {
  look: {
    ...MEMBER,
    ...skinOf("#d8a680"),
    ...hairOf("#242026", "#2c272c"),
    L: "#423c48",
    m: "#8e5446", r: "#b87060",
    e: "#7a5434", E: "#32221a",
    ...shirtOf("#2b3c62"),
  },
  ground: [
    // The sky, then the street: leaves on one side, a parked car on each, the pavement.
    rect(0, 0, 32, 22, "#d3dcdc"),
    rect(0, 6, 8, 10, "#c0b64c"),
    rect(0, 12, 8, 4, "#9a9238"),
    rect(0, 16, 9, 6, "#c9ced2"),
    rect(0, 16, 9, 2, "#8f9aa4"),
    rect(23, 14, 9, 9, "#3d64ae"),
    rect(23, 14, 9, 3, "#27457c"),
    rect(24, 19, 2, 1, "#e23b2e"),
    rect(0, 22, 32, 10, "#8f8d86"),
    rect(0, 22, 32, 1, "#6c6a64"),
  ],
  brows: "thick",
  mouth: "flat",
  under: [TEE, BEARD],
  over: [MOP, EARBUD],
  flip: true,
})

// Matthys Ducrocq (@MatthysDev), after his avatar on X: a black cap with a
// small white chevron, hair tied back, a short beard, a wide smile to one
// side, a black jacket and a red lanyard. The picture is lit like a stage,
// orange from behind and green from in front: the shade on his skin is
// orange, the light on it green, and the ground goes from one to the other.
face("portrait_matthys", {
  look: {
    ...MEMBER,
    H: "#d2a184", I: "#c4d6b4", Y: "#d06a3c", N: "#8c3a22",
    m: "#7a3a2a", M: "#4a1c14", r: "#b85a48",
    ...hairOf("#5a3a28", "#8a4c32"),
    e: "#5a6a52", E: "#26302a",
    ...shirtOf("#23262c"),
    b: "#3c424a",
    y: "#26242c", V: "#444050", w: "#141318", a: "#26242c",
    o: "#e8502e",
  },
  ground: [fadeAcross("#e8602e", "#1c4a3c")],
  eyes: "keen",
  brows: "soft",
  mouth: "grin",
  under: [TEE, ...COLLAR, grid(7, 28, "o\n.o\n..o\n...o"), grid(18, 28, "...o\n..o\n.o\no"), BEARD],
  over: [
    SIDES,
    // The knot of hair behind the ear.
    grid(0, 11, ".KK\nKLKK\nKKKK\n.KZ"),
    CAP,
    // The chevron on the front of the cap.
    grid(18, 4, ".x.\nx.x"),
  ],
  shadow: "KLZyw",
})

/** A crew cut: close to the skull, the hairline a little back at the temples. */
const CROP = `
  ................................
  ...........KKKKKKKKKK...........
  ........KKKLKKLKKLKKKKKK........
  ......KKKLKKLKKLKKLKKKKKKK......
  .....KKLKKLKKLKKKKKKKKKZKKK.....
  ....KKKKKKKKKKKKKKKKKKZKKKKK....
  ....KKKKZKKKKZKKKKZKKZKKKKKK....
  ....KKZ..ZZKZ..ZZZ.ZZ..ZKKKK....
  ....KZ..................KKKK....
  ....Z....................KKZ....
  .........................KZ.....`

// Patrick Lesaint (@lnxpck), after the photo he sent with his founder card:
// short brown hair, square glasses with a dark top rim and a copper bottom,
// pale blue eyes, a sandy beard going grey at the chin, a black mock neck, in
// a bright office out of focus behind him.
face("portrait_patrick", {
  look: {
    ...MEMBER,
    ...skinOf("#e8b49a"),
    ...hairOf("#6a5444", "#b4a090"),
    f: "#e2dcd4", o: "#a86a44",
    m: "#9a5a4a", r: "#c47a68",
    e: "#8ea6b4", E: "#4a5e6c",
    g: "#2e2a2c", a: "#b0683c",
    ...shirtOf("#232328"),
    u: "#1c1c20", U: "#34343a",
  },
  ground: [
    fade("#e6ebee", "#b8c0c4"),
    // The windows, and a desk in the room behind him.
    rect(25, 2, 7, 13, "#f6f8f8"),
    rect(28, 2, 1, 13, "#c8d0d4"),
    rect(0, 17, 6, 2, "#d8dcdc"),
    rect(0, 19, 6, 1, "#8a9094"),
  ],
  brows: "level",
  mouth: "flat",
  // The moustache is gingery where the rest of the beard has gone grey.
  under: [TEE, ROLL_NECK, BEARD, grid(12, 22, ".ooooooo.\no.......o")],
  over: [
    CROP,
    SQUARE,
    // The copper under each lens.
    grid(8, 18, "aaaaaa"),
    grid(20, 18, "aaaa"),
  ],
})

// ---------------------------------------------------------------------------
// The guests
// ---------------------------------------------------------------------------

/**
 * The public figures on the cameo cards, drawn after their avatar on X. Unlike
 * the members they are likenesses, so each keeps their own skin, hair, beard,
 * glasses, clothes and ground. They share the members' head and the way it is
 * painted.
 */

const GUEST = { k: BODY.k, w: "#f6f2ea", x: "#ffffff", E: "#2e2a2a", e: "#6a5a4a", s: "#c9ccd0", S: "#9a9ea6", a: "#e8c25a" }

const GUESTS = {
  // Pieter Levels: his avatar is him lying in the sun with his laptop.
  levels: {
    look: { ...skinOf("#d9a074"), ...hairOf("#8a6440", "#b08660"), e: "#6a8a9a", ...shirtOf("#d9a074"), c: "#ad7448" },
    ground: [fade("#2c5226", "#5d9a48")],
    eyes: "keen",
    mouth: "smile",
    under: [TEE, BEARD],
    // The laptop, open on his chest.
    over: [WAVE, rect(0, 29, 32, 3, "s"), rect(0, 29, 32, 1, "S"), rect(15, 30, 2, 1, "x")],
  },
  // Marc Lou: just his head, eyebrows up, a thin moustache.
  marc: {
    look: { ...skinOf("#ebb48c"), ...hairOf("#5e3a20"), e: "#6a4a2a", ...shirtOf("#26283a") },
    ground: [fade("#f08f34", "#fbc878")],
    brows: "high",
    mouth: "flat",
    under: [NO_NECK, TACHE],
    over: [QUIFF],
  },
  // Tibo Louis-Lucas: swept-up hair, short beard, a wide smile.
  tibo: {
    look: { ...skinOf("#e6ac86"), ...hairOf("#6a4a30", "#c4906c"), e: "#5a7a8a", ...shirtOf("#2a2a30") },
    ground: [fade("#eea27a", "#f8cdb0")],
    mouth: "grin",
    under: [TEE, BEARD],
    over: [QUIFF],
    flip: true,
  },
  // Dagobert Renouf: a dark cap, glasses, a short beard, a white tee, in black and white.
  dago: {
    look: { ...skinOf("#cfc9c4"), ...hairOf("#3c3a38", "#8a8580"), e: "#5a5856", r: "#8a8683", g: "#5e5a57", ...shirtOf("#f0eeea"), y: "#3a3a40", V: "#55555e", w: "#26262a", a: "#e8c040" },
    ground: [fade("#b4b4b4", "#e4e4e4")],
    mouth: "smile",
    under: [TEE, BEARD],
    over: [SIDES, CAP, SQUARE, rect(15, 4, 2, 2, "#d23a2a")],
    shadow: "KLZyw",
  },
  // Nico Jeannen: brushed-back hair, a full beard, a half smile, looking away.
  nico: {
    look: { ...skinOf("#e4aa8a"), ...hairOf("#6e4a2e", "#8e5c38"), e: "#5a7a9a", ...shirtOf("#e8e2d4") },
    ground: [fade("#3a3628", "#7a6a3e")],
    eyes: "aside",
    brows: "wry",
    mouth: "smirk",
    under: [TEE, BEARD_LONG],
    over: [SHORT],
  },
  // Thomas Sanlis: his avatar is a black and white photo on orange.
  thomas: {
    look: { ...skinOf("#c8c4c0"), ...hairOf("#2a2826"), e: "#5a5856", r: "#8a8683", ...shirtOf("#1e1d1c") },
    ground: [fade("#ee9460", "#f8b88c")],
    eyes: "aside",
    mouth: "grin",
    under: [TEE],
    over: [WAVE],
    flip: true,
  },
  // Tony Dinh: black hair over the ears, a denim shirt, a yellow disc on pink.
  tony: {
    look: { ...skinOf("#e6b48c"), ...hairOf("#1e1a1c"), L: "#3a3236", e: "#3a2a22", ...shirtOf("#4b6c8e"), b: "#c8d6e4" },
    ground: [rect(0, 0, 32, 32, "#ea2f86"), circ(16, 15, 14, "#f6c22c"), circ(16, 15, 11, "#fbd75a")],
    mouth: "smile",
    under: [TEE, ...COLLAR],
    over: [CURTAIN],
  },
  // Danny Postma: hair up in a bun, round glasses, a full beard, a red shirt.
  danny: {
    look: { ...skinOf("#ebb898"), ...hairOf("#8a4a26"), e: "#6a8a8a", g: "#4a4440", ...shirtOf("#c8352a") },
    ground: [fade("#467478", "#86b8ba")],
    eyes: "aside",
    mouth: "flat",
    under: [TEE, BEARD_LONG],
    over: [BUN, ROUND],
    flip: true,
  },
  // Arvid Kahl: auburn hair and beard, round glasses, a red and gold hoodie.
  arvid: {
    look: { ...skinOf("#ebb698"), ...hairOf("#8a5030", "#9a5a32"), e: "#5a7a6a", g: "#8a7c5c", ...shirtOf("#9e2a22"), a: "#e2b440" },
    ground: [fade("#262a28", "#525856")],
    brows: "soft",
    mouth: "grin",
    under: [TEE, BEARD_LONG],
    // Gold bands on the hood.
    over: [WAVE, ROUND, grid(1, 29, ".a\na..\n...a"), grid(4, 28, "a\n.a\n..a"), grid(22, 29, "a\n.a\n..a"), grid(26, 29, "a\n.a")],
  },
  // Benjamin Code: a short crop going grey, with a straight fringe, a dark
  // beard, a wide smile, an earring, a green leather jacket over a patterned
  // collar and a chain, in a pale street.
  benjamin: {
    look: {
      ...skinOf("#e2a988"), ...hairOf("#4a3e36", "#3e322c"), L: "#75675a", e: "#6a4a32", E: "#2e1e14",
      ...shirtOf("#2f9a4a"), b: "#62c476", p: "#d8ccb0", u: "#26222a",
    },
    ground: [fade("#bdb8a8", "#e8e2d2"), rect(0, 0, 6, 32, "#aaa696"), rect(5, 0, 1, 32, "#8f8b7c"), rect(27, 0, 5, 32, "#f2ecde")],
    eyes: "keen",
    brows: "soft",
    mouth: "grin",
    under: [
      TEE,
      ...COLLAR,
      // The collar of the shirt, the black T-shirt under it, and the chain.
      grid(8, 29, "p\npu\n.pu"), grid(18, 29, "..p\n.up\nup."),
      rect(12, 31, 6, 1, "u"),
      grid(11, 29, "s.....s\n.s.s.s."),
      BEARD,
    ],
    over: [
      `
        ..........KKKKKKKKKKK
        .......KKKKLKKLKKLKKKKK
        .....KKKLKKLKKLKKLKKKKKK
        ....KKLKKLKKLKKLKKLKKKKKK
        ...KKLKKLKKLKKLKKLKKKZKKKKK
        ...KLKKLKKLKKLKKLKKKZKKKKKK
        ...KKKLKKLKKLKKLKKKKKKKKKKK
        ...KKLKKLKKLKKLKKLKKKKKKKKK
        ...KKKZKZKKZKZKKZKZKKKKKKKK
        ...KKZ.Z.ZZ.Z.ZZ.Z.Z.ZKKKKZ
        ...KKZ.................KKZ
        ...KKZ..................Z
        ...KZ`,
      // A small hoop in the ear.
      grid(4, 20, "s\ns"),
    ],
    flip: true,
  },
  // Flavie Prévot: long brown hair parted in the middle, a wide smile, a denim
  // shirt, in front of a wall of wooden slats.
  flavie: {
    look: { ...skinOf("#e9b99c"), ...hairOf("#5c3b26"), e: "#6a8a5a", m: "#a8473a", r: "#e08a7a", ...shirtOf("#5b7fa8"), b: "#a9c4e0", a: "#dcb45c" },
    ground: [rect(0, 0, 32, 32, "#1c1612"), ...[3, 8, 13, 18, 23, 28].map((y) => rect(0, y, 32, 2, "#9a6238")), ...[4, 9, 14, 19, 24, 29].map((y) => rect(0, y, 32, 1, "#6e4424"))],
    brows: "soft",
    mouth: "grin",
    under: [TEE, ...COLLAR],
    // A small gold hoop shows through the hair.
    over: [LONG, grid(4, 20, "a\na")],
  },
  // Julien Coulaud (Shipmail): a black cap, eyes shut with laughing, stubble,
  // a black T-shirt, on yellow.
  shipmail: {
    look: {
      ...skinOf("#e6a874"), ...hairOf("#3a2c22", "#b4865e"), e: "#3a2a22",
      ...shirtOf("#26262a"),
      y: "#1e1e22", V: "#3a3a42", w: "#121214", a: "#1e1e22",
    },
    ground: [fade("#f2c40c", "#f8d63a")],
    eyes: "glad",
    brows: "soft",
    mouth: "open",
    under: [TEE, BEARD],
    over: [SIDES, CAP],
    shadow: "KLZyw",
  },
}

for (const [who, guest] of Object.entries(GUESTS)) {
  const { look, ...rest } = guest
  face(`guest_${who}`, { look: { ...GUEST, ...look }, ...rest })
}

// Indie Hackers: not a face but the community's avatar, an astronaut in front
// of the moon, the IH patch on the shoulder. It hosts the card of the apéro.
sprite("guest_ih", { w: 32, h: 32 },
  rect(0, 0, 32, 32, "#0b0b10"),
  ...[[2, 3], [28, 5], [5, 26], [29, 22], [1, 15], [25, 1]].map(([x, y]) => px(x, y, "#e8e8f0")),
  // The moon, lit from the top left, with its craters.
  circ(16, 14, 13, "#7c7c82"),
  clip([12, 10, 10], circ(16, 14, 13, "#a4a4aa")),
  circ(7, 10, 2, "#77777c"), circ(10, 22, 2, "#77777c"), circ(25, 9, 1, "#77777c"), circ(26, 19, 2, "#77777c"), px(14, 4, "#77777c"),
  // The backpack, behind the shoulders.
  rect(22, 15, 6, 13, "#b8b8bc"), rect(23, 16, 4, 11, "#d8d8dc"), rect(22, 15, 6, 1, "#5a5a60"),
  // The suit.
  poly([8, 32, 9, 23, 13, 20, 22, 20, 26, 23, 27, 32], "#e6e6ea"),
  rect(9, 26, 3, 6, "#c4c4c8"), rect(15, 24, 6, 4, "#c4c4c8"), rect(16, 25, 2, 2, "#3b7be8"),
  // The IH patch.
  rect(20, 21, 9, 7, "#2f6fde"), text(21, 22, "IH", "#ffffff"),
  // The helmet: a white shell, a black visor with a glint and a blue rim.
  circ(16, 13, 8, "#2a2a30"), circ(16, 13, 7, "#f4f4f6"), clip([18, 15, 7], circ(16, 13, 7, "#d0d0d6")),
  ellipse(17, 13, 5, 4, "#2f6fde"), ellipse(16, 13, 4, 4, "#0c0c12"),
  px(13, 11, "#ffffff"), px(14, 10, "#ffffff"), px(13, 12, "#9aa0b0"))

// Raycast: their avatar is their mark, white on near black: a diamond of
// diagonal stripes with a solid square set into it. The shapes are measured on
// the 400 px avatar and sampled at the centre of each pixel, a little larger.
sprite("guest_raycast", { w: 32, h: 32 },
  rect(0, 0, 32, 32, "#1a1a1a"),
  (c) => {
    const k = Math.SQRT1_2
    // Stripes run down to the right: [distance across, from, to along], at 400 px.
    const stripes = [[-75, 200, 366], [-37, 196, 365], [37, 196, 365], [75, 200, 366], [0, 198, 222], [0, 340, 364]]
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const X = 200 + (x + 0.5 - 16) / 0.1
        const Y = 200 + (y + 0.5 - 16) / 0.1
        const across = (Y - X) * k
        const along = (X + Y) * k
        const square = X >= 168 && X <= 257 && Y >= 143 && Y <= 232
        // A dark gap keeps the inner stripes off the square.
        const gap = X >= 152 && X <= 273 && Y >= 127 && Y <= 248
        const striped = stripes.some(
          ([d, from, to]) => Math.abs(across - d) <= 11 && along >= from && along <= to && !(gap && Math.abs(d) === 37),
        )
        if (square || striped) c.px(x, y, "#ffffff")
      }
    }
  })
