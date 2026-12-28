// Circuit geometry and scenery.
const ROAD_HALF = 8, SAMPLES = 600;

function buildTrack(scene) {
  const pts = [[0,0],[0,110],[45,180],[130,175],[165,110],[110,55],[145,-10],[190,-75],[135,-140],[45,-125],[0,-75]]
    .map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  const points = curve.getSpacedPoints(SAMPLES).slice(0, SAMPLES);
  const dirs = points.map((p, i) => points[(i + 1) % SAMPLES].clone().sub(p).normalize());
  const sides = dirs.map(d => new THREE.Vector3(d.z, 0, -d.x));
  const at = (i, off, y = 0) => points[i].clone().addScaledVector(sides[i], off).setY(y);

  function noiseTexture(base, spread, repeat) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '60,80,100'},${Math.random() * spread})`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2 + Math.random() * 6);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function ribbon(a, ya, b, yb, material) {
    const pos = [], uv = [], index = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const j = i % SAMPLES;
      pos.push(...at(j, a, ya).toArray(), ...at(j, b, yb).toArray());
      uv.push(0, i / 8, 1, i / 8);
      if (i < SAMPLES) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    material.side = THREE.DoubleSide;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const snow = new THREE.MeshStandardMaterial({ map: noiseTexture('#e8eef4', .15, 1), roughness: .95 });
  const road = new THREE.MeshStandardMaterial({ map: noiseTexture('#98a7b5', .35, 1), roughness: .55 });
  ribbon(-ROAD_HALF, .05, ROAD_HALF, .05, road);
  for (const s of [-1, 1]) {
    ribbon(s * ROAD_HALF, .05, s * (ROAD_HALF + 1.5), 1.1, snow);
    ribbon(s * (ROAD_HALF + 1.5), 1.1, s * (ROAD_HALF + 3), 0, snow);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200),
    new THREE.MeshStandardMaterial({ map: noiseTexture('#e3eaf1', .18, 120), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.02;
  ground.receiveShadow = true;
  scene.add(ground);

  // Start/finish line
  for (let n = 0; n < 16; n++) for (let r = 0; r < 2; r++) {
    const tile = new THREE.Mesh(new THREE.BoxGeometry(1, .02, 1),
      new THREE.MeshStandardMaterial({ color: (n + r) % 2 ? 0x111111 : 0xffffff }));
    tile.position.copy(at(0, n - 7.5, .07)).addScaledVector(dirs[0], r);
    tile.rotation.y = Math.atan2(dirs[0].x, dirs[0].z);
    scene.add(tile);
  }

  // Pine trees, kept clear of every part of the road
  const trees = [];
  while (trees.length < 450) {
    const x = Math.random() * 440 - 130, z = Math.random() * 480 - 240;
    if (points.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > 260)) trees.push([x, z, .7 + Math.random()]);
  }
  const dummy = new THREE.Object3D();
  for (const [radius, height, y, color] of [[2.8, 5, 3.5, 0x1f3d33], [2, 4, 5.8, 0x335248], [1, 2, 7.6, 0xdde7ee]]) {
    const mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(radius, height, 8),
      new THREE.MeshStandardMaterial({ color, roughness: .9 }), trees.length);
    trees.forEach(([x, z, s], i) => {
      dummy.position.set(x, y * s, z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.castShadow = true;
    scene.add(mesh);
  }
  return { points, dirs, sides, at };
}
