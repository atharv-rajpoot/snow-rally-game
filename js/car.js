// Car model and driving physics. Units: metres and seconds.
const MAX_SPEED = 45, MAX_REVERSE = 10;

function createCar(scene, color, track, index, offset) {
  const mesh = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, metalness: .5, roughness: .3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x151a20, metalness: .4, roughness: .2 });
  const box = (w, h, d, y, z, m) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(0, y, z);
    b.castShadow = true;
    mesh.add(b);
  };
  box(2, .6, 4.2, .8, 0, paint);
  box(1.8, .6, 2, 1.4, -.3, dark);
  box(1.85, .12, 1.5, 1.75, -.4, paint);
  box(2, .1, .5, 1.45, -1.95, dark);
  box(1.6, .15, .05, .9, 2.12, new THREE.MeshBasicMaterial({ color: 0xfff4c2 }));
  box(1.6, .15, .05, .9, -2.12, new THREE.MeshBasicMaterial({ color: 0xff2a1a }));
  const tyre = new THREE.CylinderGeometry(.48, .48, .4, 16).rotateZ(Math.PI / 2);
  for (const x of [-1, 1]) for (const z of [-1.35, 1.35]) {
    const w = new THREE.Mesh(tyre, dark);
    w.position.set(x, .5, z);
    mesh.add(w);
  }
  scene.add(mesh);
  const d = track.dirs[index];
  const car = { mesh, pos: track.at(index, offset), heading: Math.atan2(d.x, d.z), speed: 0,
    index, progress: index - SAMPLES, finish: null };
  mesh.position.copy(car.pos);
  mesh.rotation.y = car.heading;
  return car;
}

// throttle: 1 forward, -1 brake/reverse, 0 coast. steer: 1 left, -1 right.
function driveCar(car, throttle, steer, dt, track) {
  let v = car.speed;
  if (throttle > 0) v += (v < 0 ? 30 : 16 * (1 - Math.max(v, 0) / MAX_SPEED)) * dt;
  else if (throttle < 0) v -= (v > 0 ? 28 : 8) * dt;
  else v -= Math.sign(v) * Math.min(Math.abs(v), 4 * dt);
  car.speed = v = Math.max(-MAX_REVERSE, Math.min(MAX_SPEED, v));

  // Turning needs movement, and grip limits it at speed.
  const turn = Math.min(Math.abs(v) / 8, 1) * Math.min(1.9, 30 / Math.max(Math.abs(v), 1));
  car.heading += steer * turn * Math.sign(v) * dt;
  car.pos.x += Math.sin(car.heading) * v * dt;
  car.pos.z += Math.cos(car.heading) * v * dt;
}

// Track progress and keep the car between the snow banks.
function followTrack(car, dt, track) {
  let best = car.index, bestD = Infinity;
  for (let o = -12; o <= 12; o++) {
    const i = (car.index + o + SAMPLES) % SAMPLES;
    const d = car.pos.distanceToSquared(track.points[i]);
    if (d < bestD) { bestD = d; best = i; }
  }
  let step = best - car.index;
  if (step > SAMPLES / 2) step -= SAMPLES;
  if (step < -SAMPLES / 2) step += SAMPLES;
  car.progress += step;
  car.index = best;

  const side = track.sides[best];
  const lateral = car.pos.clone().sub(track.points[best]).dot(side);
  const limit = ROAD_HALF - 1;
  if (Math.abs(lateral) > limit) {
    car.pos.addScaledVector(side, Math.sign(lateral) * limit - lateral);
    car.speed *= Math.pow(.35, dt);
  }
  car.mesh.position.copy(car.pos);
  car.mesh.rotation.y = car.heading;
}
