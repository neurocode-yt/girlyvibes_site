// The map, path texture and coin trails share world coordinates.
const Valley = (() => {
  const bounds = { west: -92, east: 92, north: -104, south: 56 };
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
  const secrets = [
    { x: -81, z: -47, turn: 1.1, hint: 'Follow the wheat beyond the windmill.' },
    { x: 81, z: -54, turn: -0.8, hint: 'Look behind the rocks northeast of the lighthouse.' },
    { x: -31, z: -86, turn: 1.82, hint: 'Find the break in the palace hedges.' },
    { x: -63, z: 42, turn: Math.PI, hint: 'Search the blossom trees south of the tea pavilion.' },
    { x: 81, z: 34, turn: -2.35, hint: 'Slip behind the striped tents at the fair.' },
    { x: 23, z: -57, turn: 2.35, hint: 'Follow the butterflies east of the palace road.' },
  ];
  const reward = 15;
  function district(x, z) {
    if (z < -61 || (z < -47 && Math.abs(x) < 30)) return 'Clock Gardens';
    if (x < -24) return z < -3 ? 'Honeywind Mill' : 'Cherry Grove';
    if (x > 24) return z < -3 ? 'Pearl Lake' : 'Starfall Fair';
    if (z > 38) return 'Picnic Way';
    return z > -0.5 ? 'Petal Lane' : z > -21 ? 'Rose Garden' : 'Lily Market';
  }
  return { bounds, roads, trail, secrets, reward, district };
})();
