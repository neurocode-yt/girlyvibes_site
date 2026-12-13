"use strict";

// Render the original shoe, skin and hosiery together below the ankle.
// Coordinates are in the studio's 941 x 1672 wardrobe space. The source
// images and their registration in the rest of the scene never change.
window.studioFootwear = (() => {
  const H = 1672,
    start = 1420,
    left = 180,
    width = 480,
    scale = 2;
  const cache = new Map();
  const original = [
    [
      [1420, 306, 371],
      [1440, 300, 362],
      [1460, 291, 353],
      [1470, 284, 349],
      [1480, 275, 346],
      [1490, 263, 343],
      [1500, 255, 340],
      [1510, 251, 339],
      [1520, 250, 338],
      [1530, 253, 338],
      [1540, 256, 338],
      [1550, 260, 338],
      [1560, 264, 338],
      [1570, 266, 339],
      [1580, 267, 340],
      [1590, 267, 341],
      [1600, 268, 343],
      [1610, 268, 345],
      [1620, 269, 349],
      [1630, 274, 355],
      [1640, 281, 360],
      [1650, 290, 364],
      [1666, 300, 364],
    ],
    [
      [1420, 455, 522],
      [1440, 454, 516],
      [1460, 453, 512],
      [1480, 451, 507],
      [1500, 449, 503],
      [1510, 447, 501],
      [1520, 445, 500],
      [1530, 443, 500],
      [1540, 440, 500],
      [1550, 437, 502],
      [1560, 432, 505],
      [1570, 428, 510],
      [1580, 425, 516],
      [1590, 425, 523],
      [1600, 428, 531],
      [1610, 438, 540],
      [1620, 466, 552],
      [1630, 477, 566],
      [1640, 484, 572],
      [1650, 492, 570],
      [1660, 515, 554],
      [1667, 516, 553],
    ],
  ];
  // Each row describes the height, heel edge and instep edge. The last
  // row lies underneath a closed toe or just inside an open sole.
  const heels = [
    [1450, 295, 357],
    [1470, 280, 349],
    [1490, 263, 342],
    [1515, 255, 338],
    [1540, 262, 338],
    [1570, 270, 339],
    [1600, 273, 342],
    [1626, 280, 352],
  ];
  const pumps = [
    [1480, 451, 507],
    [1510, 444, 501],
    [1530, 437, 500],
    [1550, 439, 503],
    [1570, 455, 511],
    [1590, 470, 525],
    [1610, 480, 542],
    [1629, 492, 555],
    [1635, 501, 550],
  ];
  const platform = [
    [1480, 451, 507],
    [1510, 445, 501],
    [1530, 438, 499],
    [1550, 440, 501],
    [1570, 456, 508],
    [1590, 474, 524],
    [1606, 489, 537],
    [1618, 503, 544],
  ];
  const sandal = [
    [1480, 451, 507],
    [1508, 444, 502],
    [1530, 433, 501],
    [1548, 432, 503],
    [1563, 439, 507],
    [1580, 454, 518],
    [1600, 472, 534],
    [1620, 482, 554],
    [1640, 491, 570],
    [1653, 506, 567],
    [1662, 520, 553],
  ];
  const openLeft = [
    [1460, 291, 353],
    [1470, 283, 349],
    [1490, 262, 342],
    [1510, 252, 339],
    [1525, 253, 338],
    [1550, 262, 338],
    [1580, 267, 340],
    [1610, 268, 345],
    [1624, 272, 352],
    [1641, 286, 360],
    [1663, 304, 364],
  ];
  const narrowLeft = [
    [1450, 295, 357],
    [1470, 281, 349],
    [1490, 262, 342],
    [1515, 254, 339],
    [1540, 260, 340],
    [1560, 270, 341],
    [1580, 279, 343],
    [1595, 286, 346],
    [1607, 296, 345],
  ];
  const wideStraps = [
    [1470, 452, 510],
    [1500, 448, 505],
    [1515, 443, 505],
    [1535, 438, 513],
    [1550, 438, 521],
    [1570, 452, 530],
    [1590, 472, 541],
    [1607, 493, 552],
    [1616, 505, 553],
  ];
  const peepLeft = [
    [1465, 288, 351],
    [1485, 271, 345],
    [1505, 261, 341],
    [1530, 261, 340],
    [1560, 275, 344],
    [1590, 281, 352],
    [1605, 286, 356],
    [1622, 292, 366],
    [1635, 306, 367],
  ];
  const peepRight = [
    [1460, 453, 512],
    [1480, 448, 509],
    [1500, 441, 510],
    [1520, 434, 514],
    [1540, 435, 519],
    [1560, 449, 527],
    [1580, 472, 539],
    [1598, 484, 555],
    [1618, 497, 574],
    [1636, 508, 573],
  ];
  const profiles = new Map();
  function register(ids, l, r, open = false) {
    for (const id of ids) profiles.set(id, { l, r, open });
  }
  function adjust(rows, entries) {
    const map = new Map(rows.map((row) => [row[0], row]));
    for (const row of entries) map.set(row[0], row);
    return [...map.values()].sort((a, b) => a[0] - b[0]);
  }
  register(
    [
      "ruby-red-glitter-stilettos",
      "midnight-navy-glitter-stilettos",
      "rose-champagne-glitter-stilettos",
      "leopard-print-red-sole-stilettos",
      "forest-emerald-butterfly-wing-pumps",
      "black-crimson-lace-corset-pumps",
      "obsidian-crimson-winged-ankle-heels",
      "frost-blue-crystal-butterfly-pumps",
      "amethyst-glitter-stilettos",
      "hot-pink-glitter-stilettos",
      "obsidian-glitter-stilettos",
      "silver-glitter-stilettos",
      "rose-pink-glitter-stilettos",
      "burgundy-glitter-stilettos",
      "cobalt-glitter-stilettos",
    ],
    heels,
    pumps,
  );
  register(
    [
      "black-double-buckle-chunky-mary-janes",
      "chocolate-platform-mary-janes",
      "oxblood-platform-mary-janes",
      "baby-blue-platform-mary-janes",
      "cherry-red-platform-mary-janes",
      "butter-yellow-bow-mary-janes",
      "pearl-white-platform-mary-janes",
    ],
    narrowLeft,
    platform,
  );
  register(
    [
      "magenta-orchid-lace-up-heels",
      "champagne-crystal-fringe-heels",
      "gold-leaf-wing-gladiator-heels",
    ],
    openLeft,
    sandal,
    true,
  );
  register(
    ["lime-daisy-chunky-block-heels"],
    adjust(peepLeft, [
      [1505, 260, 341],
      [1530, 259, 338],
      [1560, 262, 339],
      [1590, 264, 344],
      [1605, 269, 349],
      [1622, 283, 357],
      [1635, 295, 364],
      [1645, 304, 364],
    ]),
    adjust(peepRight, [
      [1500, 448, 505],
      [1520, 445, 504],
      [1540, 439, 506],
      [1560, 432, 515],
      [1580, 449, 527],
      [1598, 471, 540],
      [1618, 488, 557],
      [1638, 500, 562],
      [1646, 512, 554],
    ]),
    true,
  );
  register(
    ["iridescent-pastel-platform-sandals"],
    adjust(openLeft.slice(0, -2), [
      [1624, 268, 350],
      [1641, 290, 355],
      [1650, 304, 355],
    ]),
    adjust(peepRight, [
      [1500, 448, 505],
      [1520, 443, 503],
      [1540, 438, 503],
      [1560, 434, 505],
      [1580, 442, 518],
      [1598, 462, 532],
      [1618, 490, 551],
      [1638, 504, 567],
      [1649, 517, 562],
    ]),
    true,
  );
  register(
    ["lavender-orchid-platform-sandals", "lavender-lace-up-orchid-heels"],
    adjust(openLeft, [
      [1624, 272, 353],
      [1641, 280, 361],
      [1663, 301, 365],
    ]),
    adjust(sandal, [
      [1600, 470, 537],
      [1620, 480, 554],
      [1640, 489, 567],
      [1653, 503, 563],
    ]),
    true,
  );
  register(
    [
      "cobalt-butterfly-lace-up-heels",
      "blush-rose-vine-lace-up-sandals",
      "gold-cherry-vine-strappy-heels",
      "emerald-gold-berry-vine-heels",
      "emerald-leaf-wrap-stiletto-sandals",
      "lavender-mermaid-shell-gladiator-sandals",
    ],
    openLeft,
    adjust(sandal, [
      [1530, 433, 504],
      [1548, 435, 510],
      [1563, 439, 519],
      [1580, 454, 527],
      [1600, 472, 538],
    ]),
    true,
  );
  register(
    ["lilac-platform-mary-janes", "forest-green-double-strap-mary-janes"],
    adjust(narrowLeft, [
      [1515, 255, 342],
      [1540, 260, 343],
      [1560, 270, 343],
      [1580, 279, 345],
    ]),
    adjust(wideStraps, [
      [1535, 438, 515],
      [1550, 438, 522],
      [1570, 452, 532],
      [1590, 473, 542],
    ]),
  );
  register(
    ["sage-chunky-ankle-strap-platforms"],
    adjust(narrowLeft, [
      [1470, 281, 351],
      [1490, 256, 347],
      [1515, 253, 343],
    ]),
    adjust(wideStraps, [
      [1515, 445, 505],
      [1535, 436, 513],
      [1550, 430, 519],
      [1570, 440, 531],
      [1590, 478, 542],
      [1607, 493, 548],
    ]),
  );
  register(
    ["lilac-black-bow-chain-heels", "emerald-gold-chain-bow-heels"],
    openLeft,
    adjust(sandal, [
      [1508, 444, 507],
      [1530, 433, 513],
      [1548, 431, 518],
      [1563, 438, 523],
      [1580, 454, 529],
      [1600, 472, 540],
      [1620, 481, 557],
    ]),
    true,
  );
  register(
    ["espresso-bow-mary-jane-flats", "navy-bow-block-heel-mary-janes"],
    narrowLeft,
    adjust(wideStraps, [
      [1515, 443, 501],
      [1535, 438, 507],
      [1550, 438, 515],
      [1570, 452, 523],
      [1590, 470, 536],
    ]),
  );
  register(
    [
      "black-patent-strap-mary-janes",
      "emerald-crystal-buckle-stilettos",
      "navy-starry-moon-chunky-heels",
      "cream-navy-scallop-bow-heels",
      "lime-pink-floral-ankle-heels",
    ],
    heels,
    adjust(pumps, [
      [1550, 438, 502],
      [1570, 446, 510],
      [1590, 462, 523],
      [1610, 478, 540],
      [1629, 491, 551],
    ]),
  );
  register(
    ["black-pink-bow-platform-mary-janes"],
    narrowLeft,
    adjust(platform, [
      [1530, 438, 501],
      [1550, 440, 504],
      [1570, 456, 512],
      [1580, 470, 519],
      [1590, 482, 525],
    ]),
  );
  register(
    ["black-triple-star-platform-mary-janes"],
    adjust(narrowLeft, [
      [1515, 255, 342],
      [1540, 260, 343],
      [1560, 270, 347],
      [1580, 279, 345],
    ]),
    adjust(wideStraps, [
      [1535, 438, 520],
      [1550, 438, 532],
      [1570, 452, 548],
      [1590, 474, 562],
    ]),
  );
  register(
    ["black-plaid-ruffle-platform-mary-janes"],
    adjust(narrowLeft, [
      [1515, 255, 342],
      [1540, 260, 343],
      [1560, 270, 343],
      [1580, 279, 345],
    ]),
    adjust(wideStraps, [
      [1535, 438, 522],
      [1550, 438, 529],
      [1570, 452, 539],
      [1590, 474, 551],
    ]),
  );
  register(
    ["lavender-glitter-chain-block-heels"],
    adjust(peepLeft, [
      [1530, 260, 345],
      [1560, 268, 344],
      [1590, 271, 347],
      [1605, 271, 352],
      [1622, 278, 357],
      [1635, 285, 362],
      [1641, 292, 362],
    ]),
    adjust(peepRight, [
      [1520, 434, 518],
      [1540, 435, 523],
      [1560, 449, 529],
      [1580, 472, 534],
      [1598, 485, 557],
      [1618, 495, 574],
      [1636, 502, 576],
    ]),
    true,
  );
  register(
    ["black-white-striped-ankle-pumps"],
    heels,
    adjust(pumps, [
      [1510, 444, 505],
      [1530, 437, 503],
      [1550, 438, 506],
      [1570, 454, 515],
      [1590, 472, 540],
      [1610, 489, 550],
    ]),
  );
  register(
    ["hot-pink-leopard-double-strap-heels"],
    narrowLeft,
    adjust(wideStraps, [
      [1515, 443, 501],
      [1535, 438, 510],
      [1550, 438, 518],
      [1570, 452, 526],
      [1590, 470, 537],
    ]),
  );
  register(
    ["beige-plaid-bow-mary-janes"],
    adjust(heels, [
      [1490, 258, 342],
      [1515, 252, 338],
    ]),
    adjust(pumps, [
      [1530, 438, 500],
      [1550, 433, 502],
      [1570, 441, 514],
      [1590, 465, 530],
    ]),
  );
  register(
    ["lavender-glitter-butterfly-wing-heels"],
    heels,
    adjust(pumps, [
      [1550, 439, 503],
      [1570, 455, 513],
      [1590, 470, 529],
      [1610, 480, 545],
      [1629, 492, 556],
    ]),
  );
  register(
    ["cream-lace-ruffle-ankle-bow-heels"],
    adjust(openLeft, [
      [1624, 272, 355],
      [1641, 286, 363],
    ]),
    adjust(sandal, [
      [1600, 472, 544],
      [1620, 480, 572],
      [1640, 496, 577],
      [1653, 509, 576],
      [1662, 519, 562],
    ]),
    true,
  );
  register(
    ["ivory-gold-lace-slingback-pumps"],
    adjust(heels, [
      [1470, 281, 349],
      [1490, 260, 342],
      [1515, 247, 338],
      [1540, 253, 338],
    ]),
    adjust(pumps, [
      [1510, 445, 501],
      [1530, 432, 500],
      [1550, 425, 503],
      [1570, 428, 511],
      [1580, 446, 518],
      [1590, 466, 526],
    ]),
  );
  register(
    [
      "cream-daisy-buckle-block-heels",
      "pastel-pink-platform-mary-janes",
      "blush-criss-cross-bow-heels",
    ],
    narrowLeft,
    adjust(platform, [
      [1530, 438, 501],
      [1550, 440, 505],
      [1570, 456, 511],
    ]),
  );
  register(
    ["sky-blue-ribbon-tie-pumps"],
    narrowLeft,
    adjust(platform, [
      [1530, 438, 502],
      [1550, 440, 507],
      [1570, 456, 513],
      [1590, 474, 526],
      [1606, 489, 542],
      [1618, 502, 551],
      [1625, 506, 550],
    ]),
  );
  register(
    ["white-pearl-scallop-bow-flats"],
    adjust(narrowLeft, [
      [1540, 260, 341],
      [1560, 270, 343],
      [1580, 279, 348],
    ]),
    adjust(wideStraps, [
      [1515, 443, 501],
      [1535, 438, 501],
      [1550, 438, 506],
      [1570, 452, 519],
      [1590, 470, 535],
    ]),
  );
  register(
    ["navy-celestial-slingback-pumps"],
    adjust(heels, [
      [1470, 280, 349],
      [1490, 260, 342],
      [1515, 248, 338],
      [1540, 254, 338],
    ]),
    adjust(pumps, [
      [1530, 437, 500],
      [1550, 436, 505],
      [1570, 426, 515],
      [1578, 425, 520],
      [1590, 437, 532],
      [1600, 455, 543],
      [1610, 474, 552],
      [1629, 506, 563],
    ]),
  );
  register(
    ["seashell-pearl-starfish-heels"],
    adjust(openLeft.slice(0, -2), [
      [1624, 267, 350],
      [1641, 278, 358],
      [1656, 290, 361],
    ]),
    adjust(sandal, [
      [1508, 444, 505],
      [1530, 433, 508],
      [1548, 432, 513],
      [1563, 439, 519],
      [1580, 454, 524],
      [1600, 470, 538],
      [1620, 480, 557],
      [1640, 481, 569],
      [1653, 485, 565],
      [1666, 506, 555],
    ]),
    true,
  );
  register(
    ["sage-floral-wedge-lace-up-sandals"],
    adjust(openLeft, [
      [1470, 273, 349],
      [1490, 255, 345],
      [1510, 250, 342],
      [1525, 250, 340],
      [1624, 268, 351],
      [1641, 280, 361],
    ]),
    adjust(sandal, [
      [1530, 433, 501],
      [1548, 432, 504],
      [1580, 454, 520],
      [1600, 471, 542],
      [1620, 482, 562],
      [1640, 496, 587],
      [1653, 514, 580],
    ]),
    true,
  );
  register(
    ["holographic-silver-stilettos"],
    heels,
    adjust(pumps, [
      [1570, 445, 511],
      [1590, 458, 525],
      [1610, 469, 538],
      [1629, 479, 550],
    ]),
  );
  register(
    ["orange-blossom-ivory-lace-up-heels"],
    adjust(openLeft, [
      [1490, 262, 342],
      [1510, 250, 339],
      [1525, 249, 338],
      [1580, 262, 340],
      [1610, 264, 345],
      [1624, 268, 352],
      [1641, 278, 360],
    ]),
    adjust(sandal, [
      [1530, 433, 501],
      [1548, 427, 502],
      [1563, 431, 510],
      [1580, 447, 523],
      [1620, 481, 557],
      [1640, 482, 574],
      [1653, 495, 568],
      [1662, 514, 555],
    ]),
    true,
  );
  register(
    [
      "burgundy-bow-chain-heels",
      "pastel-green-butterfly-lace-up-heels",
      "pastel-yellow-butterfly-lace-up-heels",
    ],
    openLeft,
    adjust(sandal, [
      [1508, 444, 508],
      [1530, 433, 511],
      [1548, 430, 515],
      [1563, 438, 520],
      [1580, 451, 529],
      [1600, 468, 540],
      [1620, 477, 556],
      [1640, 484, 572],
    ]),
    true,
  );
  register(
    ["mint-pearl-bow-kitten-heels"],
    adjust(heels, [
      [1490, 261, 342],
      [1515, 250, 338],
    ]),
    adjust(pumps, [
      [1530, 437, 500],
      [1550, 427, 503],
      [1562, 425, 506],
      [1570, 429, 512],
      [1590, 454, 525],
      [1610, 477, 542],
    ]),
  );
  register(
    ["rose-gold-crystal-slingback-pumps"],
    adjust(heels, [
      [1470, 282, 349],
      [1490, 257, 342],
      [1515, 250, 338],
      [1540, 254, 338],
    ]),
    adjust(pumps, [
      [1510, 445, 501],
      [1530, 432, 500],
      [1550, 425, 503],
      [1570, 428, 511],
      [1580, 446, 518],
      [1590, 466, 526],
    ]),
  );
  register(
    ["espresso-ruffle-double-strap-heels"],
    adjust(narrowLeft, [
      [1515, 255, 342],
      [1540, 260, 343],
      [1560, 270, 343],
      [1580, 279, 345],
    ]),
    adjust(wideStraps, [
      [1535, 438, 516],
      [1550, 438, 524],
      [1570, 452, 535],
      [1590, 473, 548],
    ]),
  );
  register(
    ["ice-blue-glitter-chain-block-heels"],
    adjust(peepLeft, [
      [1465, 282, 351],
      [1485, 267, 345],
      [1605, 283, 359],
      [1622, 294, 365],
    ]),
    adjust(peepRight, [
      [1598, 484, 560],
      [1608, 489, 569],
      [1618, 495, 575],
    ]),
    true,
  );
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c.getContext("2d", { willReadFrequently: true });
  }

  // Hermite interpolation keeps the ankle and the top of the foot tangent
  // at the strap. Limit extrema so a narrow arch cannot overshoot a sole.
  function span(rows, y) {
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < y) i++;
    const a = rows[i - 1],
      b = rows[i],
      prev = rows[Math.max(0, i - 2)],
      next = rows[Math.min(i + 1, rows.length - 1)];
    const d = b[0] - a[0],
      u = Math.max(0, Math.min(1, (y - a[0]) / d));
    return [1, 2].map((k) => {
      const m = ((b[k] - prev[k]) * d) / (b[0] - prev[0]);
      const n = ((next[k] - a[k]) * d) / (next[0] - a[0]);
      return a[k] + (b[k] - a[k]) * u * u * (3 - 2 * u) + u * (1 - u) * ((1 - u) * m - u * n);
    });
  }
  function fitFeet(g, profile, body, sock, top) {
    const base = canvas(width * scale, (H - start) * scale);
    base.setTransform(scale, 0, 0, scale, -left * scale, -start * scale);
    const ratio = body.image.naturalHeight / H;
    base.drawImage(body.image, body.layer.offsetX / ratio, 0, body.image.naturalWidth / ratio, H);
    if (sock) {
      base.save();
      if (sock.layer.clipToBody) base.globalCompositeOperation = "source-atop";
      if (sock.layer.clipPath) base.clip(new Path2D(sock.layer.clipPath), "evenodd");
      base.drawImage(sock.image, 0, 0);
      base.restore();
    }
    // Skin and fabric move together. Open sandals retain the actual painted
    // toes, including the redrawn fishnet and the skin tone's own outline.
    const source = base.getImageData(0, 0, base.canvas.width, base.canvas.height);
    const output = g.createImageData(source.width, source.height);
    for (const side of [0, 1]) {
      const ref = original[side];
      const rows = [ref[0], ref[1], ...(side ? profile.r : profile.l)];
      const end = rows.at(-1)[0];
      const pitch = profile.open ? ((side ? 1663 : 1658) - 1550) / (end - 1550) : 1;
      for (let j = 0; j < (end - start) * scale; j++) {
        const y = start + (j + 0.5) / scale;
        // Keep the painted toes rigid across the last part of the sole.
        // Re-scaling each row at the tips would pinch the toe separators.
        const sy = y > 1550 ? 1550 + (y - 1550) * pitch : y;
        const edge = profile.open ? Math.min(sy, side ? 1634 : 1643) : sy;
        const [a, b] = span(ref, edge);
        const [l, r] = span(rows, y - (sy - edge) / pitch);
        const factor = (b - a) / (r - l);
        const cy = Math.max(0, (sy - start) * scale - 0.5),
          v = Math.floor(cy),
          fy = cy - v;
        const pad = y < 1460 ? Math.max(6, (1460 - y) * 1.7) : 14;
        const from = Math.max(0, Math.floor((l - left - pad) * scale));
        const to = Math.min(source.width, Math.ceil((r - left + pad) * scale));
        for (let i = from; i < to; i++) {
          const cx = (a - left) * scale + (i + 0.5 - (l - left) * scale) * factor - 0.5;
          const u = Math.floor(cx);
          if (
            u < 0 ||
            u >= source.width - 1 ||
            (side === 0 ? u >= (410 - left) * scale : u < (410 - left) * scale)
          )
            continue;
          const fx = cx - u;
          const k = (v * source.width + u) * 4;
          const row = source.width * 4;
          const p = source.data;
          const tl = (1 - fx) * (1 - fy) * p[k + 3],
            tr = fx * (1 - fy) * p[k + 7],
            bl = (1 - fx) * fy * p[k + row + 3],
            br = fx * fy * p[k + row + 7];
          const alpha = tl + tr + bl + br;
          if (alpha < 1) continue;
          const d = (j * source.width + i) * 4;
          for (let ch = 0; ch < 3; ch++) {
            const x = k + ch;
            output.data[d + ch] =
              (tl * p[x] + tr * p[x + 4] + bl * p[x + row] + br * p[x + row + 4]) / alpha;
          }
          output.data[d + 3] = alpha;
        }
      }
    }
    g.putImageData(output, 0, (start - top) * scale);
  }
  // Only close enclosed extraction holes. Open sides, lace, bows and
  // gaps between the heel and sole remain transparent.
  function repairHoles(data, w, h, limit) {
    const offsets = [-w, w, -1, 1];
    const seen = new Uint8Array(w * h),
      queue = new Int32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || data[4 * i + 3] > 120) continue;
      let length = 1,
        border = false;
      queue[0] = i;
      seen[i] = 1;
      for (let j = 0; j < length; j++) {
        const k = queue[j];
        if (k < w || k >= w * (h - 1) || k % w === 0 || k % w === w - 1) {
          border = true;
          continue;
        }
        for (const offset of offsets) {
          const n = k + offset;
          if (seen[n] || data[n * 4 + 3] > 120) continue;
          seen[n] = 1;
          queue[length++] = n;
        }
      }
      if (border || length > limit) continue;
      // Propagate existing fabric colors inward one ring at a time.
      for (let remaining = length; remaining;) {
        let count = 0;
        for (let j = 0; j < remaining; j++) {
          const k = queue[j];
          let r = 0,
            g = 0,
            b = 0,
            n = 0;
          for (const p of [k - w, k + w, k - 1, k + 1]) {
            const z = p * 4;
            if (data[z + 3] < 128) continue;
            r += data[z];
            g += data[z + 1];
            b += data[z + 2];
            n++;
          }
          if (!n) {
            queue[count++] = k;
            continue;
          }
          data[k * 4] = r / n;
          data[k * 4 + 1] = g / n;
          data[k * 4 + 2] = b / n;
          data[k * 4 + 3] = 255;
        }
        if (count === remaining) break;
        remaining = count;
      }
    }
  }

  // Some original cutouts include a pale foot or a traced border from a
  // different pose. Clear only those remnants, in wardrobe coordinates.
  const remnants = new Map([
    [
      "orange-blossom-ivory-lace-up-heels",
      "M280 1638Q308 1654 361 1651L358 1656Q320 1663 282 1646Z",
    ],
    [
      "white-pearl-scallop-bow-flats",
      "M266 1424H310V1458H266Z M338 1505H344V1547H338Z M337 1550H352V1580H337Z M509 1555H547V1592H509Z",
    ],
    [
      "sage-chunky-ankle-strap-platforms",
      "M337 1533h14v40h-14Z M421 1520h17v28h-17Z M509 1546H546V1585H505Z",
    ],
    [
      "lavender-glitter-butterfly-wing-heels",
      "M507 1555H548V1607H514Z M481 1602L502 1609Q511 1617 516 1630Q492 1630 481 1602Z",
    ],
    [
      "beige-plaid-bow-mary-janes",
      "M498 1540H550L540 1597H501Z M330 1540H342V1570H330Z M421 1511L442 1515L436 1533L428 1553L428 1571H418Z",
    ],
    ["ivory-gold-lace-slingback-pumps", "M525 1585L550 1610L542 1615L521 1596Z"],
    [
      "cream-lace-ruffle-ankle-bow-heels",
      "M310 1638Q316 1643 331 1638L338 1629L345 1631L349 1638Q376 1641 358 1653Q349 1658 343 1650Q339 1657 333 1653L329 1650Q324 1655 314 1651Z M537 1657Q535 1646 548 1642Q548 1630 552 1620Q568 1618 577 1637L575 1645Q561 1662 537 1657Z M517 1564H541V1585H517Z",
    ],
    ["lavender-glitter-chain-block-heels", "M528 1564H545V1583H528Z M569 1605L584 1618H572Z"],
    [
      "ice-blue-glitter-chain-block-heels",
      "M519 1545H540V1576H517Z M306 1623Q313 1606 339 1604Q362 1602 365 1622L356 1626L310 1627Z M526 1626Q532 1605 553 1607Q570 1605 573 1616L559 1622L549 1628Z M481 1556H527L533 1575Q516 1577 497 1593Z",
    ],
  ]);

  function restoreDetails(g, id) {
    g.save();
    if (remnants.has(id)) {
      g.globalCompositeOperation = "destination-out";
      g.fill(new Path2D(remnants.get(id)));
    }
    // Complete the cropped ends of the two broken ankle bands.
    if (id === "white-pearl-scallop-bow-flats" || id === "cream-navy-scallop-bow-heels") {
      const pearl = id === "white-pearl-scallop-bow-flats";
      const band = new Path2D(
        pearl
          ? "M282 1466Q284 1460 289 1461Q293 1476 308 1487L303 1494Q286 1482 282 1466Z"
          : "M444 1496Q473 1509 502 1505L501 1514Q471 1518 444 1505ZM313 1474Q327 1482 344 1483L342 1491Q324 1491 312 1483Z",
      );
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = pearl ? "#fff7f0" : "#fcf1ce";
      g.strokeStyle = pearl ? "#ae8f84" : "#a68d6d";
      g.lineWidth = 1.6;
      g.fill(band);
      g.stroke(band);
    }
    // Restore the missing right sneaker tongue using the existing pink
    // panel and piping colors. The bow and laces stay in front of it.
    const mint = id === "mint-pastel-heart-chunky-sneakers";
    if (mint || id === "blush-white-chunky-sneakers") {
      if (!mint) {
        // The left tongue also retained part of the extraction matte.
        g.globalCompositeOperation = "source-atop";
        const insert = g.createLinearGradient(325, 1481, 350, 1501);
        insert.addColorStop(0, "#d5a4a4");
        insert.addColorStop(1, "#f7d0d3");
        g.fillStyle = insert;
        g.fill(new Path2D("M321 1483Q343 1474 349 1487L350 1501Q343 1497 329 1497Z"));
      }
      const y = mint ? 1516 : 1509;
      g.translate(0, y);
      const shade = g.createLinearGradient(483, 0, 522, 0);
      shade.addColorStop(0, "#e3b6ba");
      shade.addColorStop(0.55, "#f7d0d3");
      shade.addColorStop(1, "#d8a1a6");
      const tongue = new Path2D("M474 22Q476 10 497 2Q512 -4 518 9L526 25L494 36L474 28Z");
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = shade;
      g.fill(tongue);
      g.lineWidth = 1.8;
      g.strokeStyle = mint ? "#988c82" : "#805b59";
      g.stroke(tongue);
    }
    g.restore();
  }

  function cleanShoe(layer, image, top) {
    const g = canvas(width, H - top);
    g.translate(-left, -top);
    // The early lace-ups were exported on a body canvas. Keep their
    // registered cutouts. Later assets already have isolated alpha.
    if (cutouts.has(layer.id)) g.clip(new Path2D(layer.clipPath), "evenodd");
    g.drawImage(image, 0, 0);
    const pixels = g.getImageData(0, 0, width, H - top);
    const p = pixels.data;
    const limit = solid.has(layer.id)
      ? 650
      : ["cream-navy-scallop-bow-heels", "lime-pink-floral-ankle-heels"].includes(layer.id)
        ? 55
        : layer.id === "sage-floral-wedge-lace-up-sandals"
          ? 125
          : layer.id === "beige-plaid-bow-mary-janes"
            ? 245
            : layer.id === "ivory-gold-lace-slingback-pumps"
              ? 160
              : [
                    "rose-gold-crystal-slingback-pumps",
                    "espresso-ruffle-double-strap-heels",
                  ].includes(layer.id)
                ? 75
                : layer.id === "cream-lace-ruffle-ankle-bow-heels"
                  ? 435
                  : 10;
    repairHoles(p, width, H - top, limit);
    const source = p.slice();
    const step = width * 4;
    const neighbors = [-step - 4, -step, -step + 4, -4, 4, step - 4, step, step + 4];
    const matte = !cutouts.has(layer.id);
    // Correct the light fringe with nearby thread colors. Smooth coverage
    // only on boundary pixels, leaving interior stitches and gems sharp.
    for (let i = step + 4; i < p.length - step - 4; i += 4) {
      const a = source[i + 3];
      if (
        !a &&
        !(
          source[i - step - 1] |
          source[i - step + 3] |
          source[i - step + 7] |
          source[i - 1] |
          source[i + 7] |
          source[i + step - 1] |
          source[i + step + 3] |
          source[i + step + 7]
        )
      )
        continue;
      let total = 0,
        count = 0,
        r = 0,
        b = 0,
        green = 0,
        lowest = 255;
      for (const delta of neighbors) {
        const z = i + delta,
          alpha = source[z + 3];
        total += alpha;
        lowest = Math.min(lowest, alpha);
        if (alpha > 210) {
          r += source[z];
          green += source[z + 1];
          b += source[z + 2];
          count++;
        }
      }
      if ((lowest > 245 && a > 245) || !total) continue;
      let coverage = 0.72 * a + (0.28 * total) / 8;
      if (count) {
        r /= count;
        green /= count;
        b /= count;
        const light = Math.min(source[i] - r, source[i + 1] - green, source[i + 2] - b);
        const fringe = matte && lowest < 102 ? Math.min(1, Math.max(0, (light - 17) / 35)) : 0;
        const amount = Math.max(fringe, 1 - a / 255);
        p[i] += amount * (r - p[i]);
        p[i + 1] += amount * (green - p[i + 1]);
        p[i + 2] += amount * (b - p[i + 2]);
        coverage *= 1 - 0.48 * fringe;
      } else if (!a) coverage = 0;
      p[i + 3] = coverage;
    }
    g.putImageData(pixels, 0, 0);
    restoreDetails(g, layer.id);
    return g.canvas;
  }
  const cutouts = new Set([
    "burgundy-sneakers",
    "strawberry-boots",
    "lace-up-platform-boots",
    "black-high-tops",
    "sandy-retro-trainers",
    "strawberry-lace-trainers",
  ]);
  const solid = new Set([
    "ruby-red-glitter-stilettos",
    "midnight-navy-glitter-stilettos",
    "rose-champagne-glitter-stilettos",
    "holographic-silver-stilettos",
    "leopard-print-red-sole-stilettos",
    "white-chunky-dad-sneakers",
    "cream-butter-chunky-sneakers",
    "mint-pastel-heart-chunky-sneakers",
    "blush-white-chunky-sneakers",
    "amethyst-glitter-stilettos",
    "hot-pink-glitter-stilettos",
    "obsidian-glitter-stilettos",
    "silver-glitter-stilettos",
    "rose-pink-glitter-stilettos",
    "burgundy-glitter-stilettos",
    "cobalt-glitter-stilettos",
  ]);

  // Reuse the same clean cutout for the wardrobe tile and the stage.
  // Keep only a small working set of decoded canvases on mobile devices.
  const cutoutCache = new Map();
  const thumbnails = new Map();
  function artwork(layer, image) {
    if (!cutoutCache.has(layer.id)) {
      const top =
        layer.footCoverageY < 1100
          ? 908
          : layer.footCoverageY < 1380 || layer.id === "lavender-mermaid-shell-gladiator-sandals"
            ? 1140
            : 1300;
      const shoe = cleanShoe(layer, image, top);
      if (cutoutCache.size >= 6) cutoutCache.delete(cutoutCache.keys().next().value);
      cutoutCache.set(layer.id, { top, shoe });
    }
    return cutoutCache.get(layer.id);
  }
  async function preview(layer) {
    if (!thumbnails.has(layer.id)) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = layer.file;
      await image.decode();
      const { shoe, top } = artwork(layer, image);
      const c = canvas(Math.ceil(width / 2), Math.ceil(shoe.height / 2));
      c.imageSmoothingQuality = "high";
      c.drawImage(shoe, 0, 0, c.canvas.width, c.canvas.height);
      thumbnails.set(layer.id, {
        href: c.canvas.toDataURL(),
        x: left,
        y: top,
        width,
        height: shoe.height,
      });
    }
    return thumbnails.get(layer.id);
  }
  function fit(stack, images) {
    const index = stack.findIndex((l) => l.group === "shoes");
    if (index < 0) return;
    const layer = stack[index];
    const find = (part) => {
      const k = stack.findIndex(part);
      return k < 0 ? null : { layer: stack[k], image: images[k] };
    };
    const body = find((l) => l.part === "body"),
      sock = find((l) => l.group === "socks");
    const profile = profiles.get(layer.id);
    const key = [layer.id, profile && body.layer.file, profile && sock?.layer.id].join("/");
    let ready = cache.get(key);
    if (!ready) {
      const { top, shoe } = artwork(layer, images[index]);
      const factor = profile ? scale : 1;
      const g = canvas(width * factor, (H - top) * factor);
      if (profile) fitFeet(g, profile, body, sock, top);
      g.imageSmoothingQuality = "high";
      g.drawImage(shoe, 0, 0, g.canvas.width, g.canvas.height);
      ready = {
        canvas: g.canvas,
        file: g.canvas.toDataURL(),
        frame: { x: left, y: top, width, height: H - top },
      };
      if (cache.size >= 5) cache.delete(cache.keys().next().value);
      cache.set(key, ready);
    }
    layer.file = ready.file;
    layer.frame = ready.frame;
    layer.clipPath = null;
    if (profile) {
      layer.bodyOcclusion = null;
      layer.sockOcclusion = null;
      layer.footCoverageY = start + 1;
    } else if (layer.footCoverageY < 1480) {
      // A second traced cuff on the body was cutting into the fabric.
      // Let the boot's own alpha cover the leg, with a short underlap.
      layer.bodyOcclusion = null;
      layer.sockOcclusion = null;
      layer.footCoverageY += 6;
    }
    images[index] = ready.canvas;
  }
  return { fit, preview };
})();
