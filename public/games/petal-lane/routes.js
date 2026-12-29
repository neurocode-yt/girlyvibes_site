// The map, path texture and coin trails share world coordinates.
const Valley = (() => {
  // Keep the old town at its original scale. 575 × 512 is ten times 184 × 160.
  const bounds = { west: -349, east: 287.5, north: -280, south: 232 };
  const centerZ = (bounds.north + bounds.south) / 2;
  const destinations = {
    home: { name: 'Rose Garden', x: 0, z: -5.4 },
    garden: { name: 'Grand Rose Garden', x: 0, z: -128 },
    cavern: { name: 'Moonfall Cavern', x: 0, z: -257 },
    waterpark: { name: 'Moonwave Waterpark', x: 0, z: -483 },
    park: { name: 'Star Jump Park', x: 0, z: 125 },
    pines: { name: 'Pine Hollow', x: -194, z: -175 },
    orchard: { name: 'Peach Orchard', x: 194, z: -175 },
    tower: { name: 'Dive Tower', x: -266, z: -107, yaw: Math.PI / 2 },
    pearl: { name: 'Mermaid River', x: -284, z: -24, yaw: Math.PI / 2 },
    lavender: { name: 'Lavender Fields', x: -179, z: -22 },
    lakes: { name: 'Lotus Lakes', x: 179, z: -22 },
    sun: { name: 'Sunflower Farm', x: -174, z: 149 },
    meadow: { name: 'Butterfly Meadow', x: 0, z: 200 },
    road: { name: 'Open Road', x: 0, z: 212, yaw: Math.PI },
    race: { name: 'Ribbon Run', x: 174, z: 149 },
  };
  // The connected estate is opt-in while its wings are being furnished.
  // Existing visits must not load the estate, alter the map or reseed any trees.
  const params = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
  const house = params?.get('house') === '1' ? {
    x: -84, y: .98, z: -298, fork: -223, gate: -261, halfGate: 3.45,
    name: params.get('lang') === 'ar' ? 'بيت مريم' : 'Maryam’s House',
  } : null;
  if (house) destinations.house = {name: house.name, x: house.x, z: house.fork - 3};
  const ponds = [
    [179, -54, 21],
    [221, 7, 18],
    [145, 15, 12],
    [0, -187, 10],
    [-205, -212, 13],
  ];
  const roads = [];
  const trail = [];
  function road(width, points, count = 0) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    roads.push({ width, points: curve.getSpacedPoints(Math.ceil(curve.getLength() * 1.5)) });
    for (let i = 0; i < count; i++) {
      const p = curve.getPointAt((i + 0.5) / count);
      trail.push([p.x, p.z]);
    }
  }
  road(7.7, [
    [0, -6],
    [0, -10],
    [1, -15],
    [0.7, -18],
    [0, -21],
  ]);
  for (const s of [-1, 1]) {
    road(6.2, [
      [0, -20.8],
      [4 * s, -23],
      [7.4 * s, -26],
      [8.3 * s, -31],
      [6.4 * s, -35],
      [0, -38],
    ]);
    road(4.95, [
      [5 * s, -23],
      [12 * s, -22],
      [18 * s, -24],
      [20 * s, -30],
      [18 * s, -37],
      [10 * s, -43],
      [0, -43],
    ]);
  }
  road(5.8, [
    [0, -37],
    [0.4, -41],
    [0, -44],
  ]);
  road(
    6,
    [
      [0, -43],
      [4, -49],
      [5, -56],
      [2, -63],
      [2, -71],
    ],
    5,
  );
  road(
    6.4,
    [
      [0, 36],
      [0, 43],
      [0, 49],
    ],
    2,
  );
  for (const s of [-1, 1]) {
    // Through the two garden gates, around the lake and mill, then up to the palace.
    road(
      5.8,
      [
        [20 * s, -30],
        [29 * s, -30],
        [35 * s, -28],
        [41 * s, -29],
      ],
      3,
    );
    road(
      5.2,
      [
        [41 * s, -29],
        [45 * s, -42],
        [57 * s, -49],
        [58 * s, -60],
        [47 * s, -71],
        [26 * s, -69],
        [12 * s, -66],
        [2, -71],
      ],
      10,
    );
    road(
      5.4,
      [
        [41 * s, -29],
        [45 * s, -16],
        [57 * s, -10],
        [71 * s, -17],
        [76 * s, -30],
        [71 * s, -44],
        [57 * s, -49],
      ],
      9,
    );
    road(
      5.2,
      [
        [57 * s, -10],
        [53 * s, 0],
        [44 * s, 9],
        [42 * s, 19],
        [49 * s, 29],
        [60 * s, 32],
        [71 * s, 24],
        [71 * s, 11],
        [64 * s, 4],
        [53 * s, 0],
      ],
      9,
    );
    road(
      5.2,
      [
        [0, 46],
        [13 * s, 47],
        [30 * s, 41],
        [38 * s, 32],
        [49 * s, 29],
      ],
      6,
    );
    road(
      3.5,
      [
        [47 * s, -71],
        [46 * s, -82],
        [37 * s, -91],
        [22 * s, -90],
        [18 * s, -84],
        [19 * s, -76],
        [12 * s, -66],
      ],
      4,
    );
    road(3.6, [
      [35 * s, -28],
      [31 * s, -16],
      [33 * s, -4],
      [44 * s, 9],
    ]);
    road(3.5, [
      [71 * s, 24],
      [82 * s, 12],
      [84 * s, -11],
      [76 * s, -30],
    ]);
  }
  // Append trails to preserve the original coin indices in saved games.
  const townRoads = roads.length;
  const path = (width, points, spacing = 13) => {
    let length = 0;
    for (let i = 1; i < points.length; i++)
      length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    road(width, points, Math.round(length / spacing));
  };
  // South of Picnic Way, leave the centre of the loop clear for the bike park.
  path(
    7,
    [
      [0, 49],
      [0, 58],
      [0, 66],
    ],
    9,
  );
  path(
    7,
    [
      [0, 130],
      [0, 145],
      [0, 165],
      [0, 186],
      [0, 200],
    ],
    10,
  );
  for (const side of [-1, 1]) {
    const route = (width, points, spacing) =>
      path(
        width,
        points.map(([x, z]) => [side * x, z]),
        spacing,
      );
    route(
      6,
      [
        [0, 66],
        [18, 68],
        [28, 81],
        [29, 105],
        [20, 123],
        [0, 130],
      ],
      10,
    );
    route(6, [
      [29, 105],
      [50, 98],
      [77, 76],
      [102, 59],
      [123, 42],
      [127, 10],
      [111, -18],
      [84, -11],
    ]);
    route(6, [
      [60, 32],
      ...(side < 0
        ? [
            [74, 41],
            [77, 60],
          ]
        : [[70, 60]]),
      [77, 76],
      [79, 109],
      [102, 131],
      [137, 132],
      [174, 149],
    ]);
    route(6, [
      [0, 200],
      [40, 203],
      [72, 189],
      [102, 157],
      [102, 131],
    ]);
    route(5, [
      [0, 145],
      [27, 145],
      [49, 167],
      [40, 203],
    ]);
    route(7, [
      [174, 149],
      [148, 170],
      [158, 201],
      [197, 206],
      [237, 184],
      [261, 142],
      [248, 103],
      [222, 84],
      [177, 92],
      [146, 79],
      [123, 42],
    ]);
    route(6, [
      [174, 149],
      [201, 139],
      [201, 115],
      [177, 92],
    ]);
    route(5, [
      [137, 132],
      [146, 104],
      [177, 92],
    ]);
    route(5, [
      [201, 115],
      [226, 122],
      [240, 145],
      [226, 163],
      [197, 165],
      [174, 149],
    ]);
    route(6, [
      [123, 42],
      [152, 37],
      [177, 49],
      [210, 53],
      [247, 36],
      [264, 0],
      [252, -47],
      [223, -80],
      [196, -96],
      [157, -101],
      [125, -76],
      [111, -18],
    ]);
    route(6, [
      [111, -18],
      [142, -11],
      [179, -22],
      [196, 1],
      [177, 49],
    ]);
    route(5, [
      [196, 1],
      [215, -23],
      [216, -54],
      [223, -80],
    ]);
    route(6, [
      [142, -11],
      [140, -49],
      [125, -76],
      [92, -84],
      [68, -71],
      [47, -71],
    ]);
    route(6, [
      [196, -96],
      [194, -132],
      [194, -175],
      [176, -212],
      [148, -235],
      [111, -232],
      [92, -187],
    ]);
    route(6, [
      [247, 36],
      [263, 63],
      [248, 103],
    ]);
    route(6, [
      [223, -80],
      [247, -106],
      [266, -158],
      [251, -215],
      [214, -249],
      [180, -254],
      [148, -235],
    ]);
    route(5, [
      [194, -175],
      [219, -158],
      [245, -159],
      [266, -158],
    ]);
    route(5, [
      [125, -76],
      [116, -121],
      [136, -157],
      [165, -169],
      [194, -175],
    ]);
    route(5, [
      [136, -157],
      [128, -190],
      [148, -235],
    ]);

    // Two entrances beyond the palace open onto a twelve-petal rose walk.
    route(6, [
      [37, -91],
      [35, -105],
      [21, -117],
      [0, -120],
    ]);
    route(6, [
      [0, -120],
      [53, -124],
      [86, -152],
      [92, -187],
      [84, -223],
      [55, -248],
      [0, -256],
    ]);
    route(5, [
      [116, -121],
      [90, -128],
      [86, -152],
    ]);
    route(
      5,
      [
        [0, -205],
        [14, -200],
        [18, -187],
        [12, -173],
        [0, -169],
      ],
      9,
    );
    route(
      5,
      [
        [18, -187],
        [43, -187],
        [70, -187],
        [92, -187],
      ],
      10,
    );
    for (const end of [-1, 1]) {
      route(
        4.5,
        [
          [12, 14],
          [33, 37],
          [60, 42],
          [76, 30],
          [70, 12],
          [43, 0],
        ].map(([x, z]) => [x, -187 + end * z]),
        10,
      );
    }
  }
  path(
    7,
    [
      [0, -120],
      [0, -144],
      [0, -169],
    ],
    9,
  );
  path(
    6,
    [
      [0, -205],
      [0, -230],
      [0, -256],
    ],
    9,
  );
  road(7, [
    [0, -256],
    [0, -267],
    [0, bounds.north - 2],
  ]);
  road(4.8, [
    [-264, 0],
    [-272, -8],
    [-275, -21],
    [-285, -24],
  ]);
  // Gate approach, without changing the existing treasure trail.
  road(7, [[0, 200], [0, 215], [0, 231]]);
  const secrets = [
    { x: -81, z: -47, turn: 1.1, hint: 'Follow the wheat beyond the windmill.', ar: 'اتبعي حقول القمح خلف الطاحونة.' },
    { x: 81, z: -54, turn: -0.8, hint: 'Look behind the rocks northeast of the lighthouse.', ar: 'ابحثي خلف الصخور شمال شرق المنارة.' },
    { x: -31, z: -86, turn: 1.82, hint: 'Find the break in the palace hedges.', ar: 'ابحثي عن فتحة في سياج القصر الأخضر.' },
    { x: -63, z: 42, turn: Math.PI, hint: 'Search the blossom trees south of the tea pavilion.', ar: 'فتّشي بين الأشجار المزهرة جنوب جناح الشاي.' },
    { x: 81, z: 34, turn: -2.35, hint: 'Slip behind the striped tents at the fair.', ar: 'تسلّلي خلف الخيام المخططة في الملاهي.' },
    { x: 23, z: -57, turn: 2.35, hint: 'Follow the butterflies east of the palace road.', ar: 'اتبعي الفراشات شرق طريق القصر.' },
    { x: -51, z: -207, turn: 0, hint: 'Check the roses northwest of the garden fountain.', ar: 'تفقدي الورود شمال غرب نافورة الحديقة.' },
    { x: 21, z: 94, turn: -1.57, hint: 'Look beside the flags on the east side of Star Jump Park.', ar: 'ابحثي قرب الأعلام شرق حديقة قفزة النجوم.' },
    { x: -221, z: -190, turn: 0.8, hint: 'Find the campsite south of the pond in Pine Hollow.', ar: 'ابحثي عن المخيم جنوب بركة وادي الصنوبر.' },
    { x: 225, z: -207, turn: -0.5, hint: 'Follow the butterflies among the northern peach trees.', ar: 'اتبعي الفراشات بين أشجار الخوخ في الشمال.' },
    { x: 244, z: 8, turn: 1.6, hint: 'Visit the far eastern shore of Lotus Lakes.', ar: 'زوري أقصى الشاطئ الشرقي لبحيرات اللوتس.' },
    { x: -164, z: -63, turn: 0, hint: 'Check the north end of the lavender rows.', ar: 'تفقدي الطرف الشمالي لصفوف الخزامى.' },
    { x: -193, z: 182, turn: Math.PI, hint: 'Look beyond the farmhouse in the sunflower fields.', ar: 'ابحثي خلف بيت المزرعة في حقول دوّار الشمس.' },
    { x: -27, z: 171, turn: 1.55, hint: 'Explore the west side of Butterfly Meadow.', ar: 'استكشفي الجانب الغربي لمرج الفراشات.' },
    { x: 220, z: 143, turn: Math.PI, hint: 'Follow the flags inside the tight bend at Ribbon Run.', ar: 'اتبعي الأعلام داخل المنعطف الحاد في مضمار الشرائط.' },
  ];
  const reward = 15;
  function district(x, z) {
    if (x < -278 && Math.abs(z + 24) < Swimming.pearl.h + 5) return destinations.pearl.name;
    if (z < bounds.north || (z < -254 && Math.abs(x) < 20)) return Cavern.district(x, z);
    if (Math.abs(x) < 28 && z > 65 && z < 130) return destinations.park.name;
    if (z < -109 && Math.abs(x) < 110) return destinations.garden.name;
    if (z < -110) return x < 0 ? destinations.pines.name : destinations.orchard.name;
    if (z > 66 && Math.abs(x) < 90) return destinations.meadow.name;
    if (z > 60) return x < 0 ? destinations.sun.name : destinations.race.name;
    if (Math.abs(x) > 94) return x < 0 ? destinations.lavender.name : destinations.lakes.name;
    if (z < -61 || (z < -47 && Math.abs(x) < 30)) return 'Clock Gardens';
    if (x < -24) return z < -3 ? 'Honeywind Mill' : 'Cherry Grove';
    if (x > 24) return z < -3 ? 'Pearl Lake' : 'Starfall Fair';
    if (z > 38) return 'Picnic Way';
    return z > -0.5 ? 'Petal Lane' : z > -21 ? 'Rose Garden' : 'Lily Market';
  }
  // A quick tap can begin and end between two frames. Remember a short
  // turn, never a queued walk that could push the player past a doorway.
  function turnKey(s, code) {
    if (code === 'KeyA' || code === 'ArrowLeft') s.tapTurn = 0.36;
    if (code === 'KeyD' || code === 'ArrowRight') s.tapTurn = -0.36;
  }
  function direction(yaw, right, forward) {
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    return { x: right * cos - forward * sin, z: -right * sin - forward * cos };
  }
  function walkDirection(s, right, forward, dt, stick) {
    const strength = Math.hypot(right, forward);
    const steering = !stick && forward > 0 && right !== 0;
    let angle;
    if (strength < 0.04 || (!stick && forward > 0)) {
      // Holding forward + left/right steers continuously. Releasing the
      // turn keeps walking on the resulting heading.
      s.moveYaw = null;
      angle = steering ? -right * 0.2 : s.tapTurn || 0;
    } else {
      // Anchor a held stick or a single direction in world space so that
      // following the turn doesn't send her around in circles.
      s.moveYaw ??= s.yaw;
      const delta = s.moveYaw - Math.atan2(right, forward) - s.yaw;
      angle = Math.atan2(Math.sin(delta), Math.cos(delta));
      if (stick || forward < 0) s.tapTurn = 0;
    }
    const limit = 4.2;
    const speed = Math.max(-limit, Math.min(limit, angle * 12));
    const change = 38 * dt;
    s.walkRate ??= 0;
    s.walkRate += Math.max(-change, Math.min(change, speed - s.walkRate));
    const step = s.walkRate * dt;
    if (Math.abs(angle) < 0.0001 || (step * angle > 0 && Math.abs(step) >= Math.abs(angle))) {
      s.yaw += angle;
      s.walkRate = 0;
      s.walkRemaining = 0;
    } else {
      s.yaw += step;
      s.walkRemaining = angle - step;
    }
    if (s.tapTurn) {
      const turned = angle - s.walkRemaining;
      const sign = Math.sign(s.tapTurn);
      s.tapTurn = sign * Math.max(0, sign * (s.tapTurn - turned));
    }
    if (!stick && forward >= 0) {
      // Plant the turning foot and accelerate along the new facing. Avoid
      // sliding sideways at full walking speed while she is still turning.
      const alignment = Math.max(0, Math.cos(s.walkRemaining));
      const stride = forward ? 1 : 0.12 + 0.88 * alignment * alignment;
      return direction(s.yaw, 0, strength * stride);
    }
    return direction(s.moveYaw ?? s.yaw, right, forward);
  }
  return { bounds, centerZ, house, roads, townRoads, trail, secrets, reward, district, destinations, ponds, turnKey, direction, walkDirection };
})();
