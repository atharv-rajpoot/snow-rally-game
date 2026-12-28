// Scene, input, AI, race rules, camera and main loop.
const LAPS = 3;

function startGame() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9c9d8);
  scene.fog = new THREE.Fog(0xb9c9d8, 80, 420);
  const camera = new THREE.PerspectiveCamera(65, 1, .5, 900);
  scene.add(new THREE.HemisphereLight(0xdcecff, 0x8793a5, 1.6));
  const sun = new THREE.DirectionalLight(0xffe2bd, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 });
  scene.add(sun, sun.target);

  const resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const track = buildTrack(scene);
  const player = createCar(scene, 0xd9331f, track, SAMPLES - 6, 3);
  const rival = createCar(scene, 0x1565c0, track, SAMPLES - 6, -3);
  const keys = {};
  addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'KeyR') location.reload();
  });
  addEventListener('keyup', e => keys[e.code] = false);
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  const $ = id => document.getElementById(id);
  const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  let countdown = 3, time = 0, winner = null, last = performance.now();

  function driveRival(dt) {
    const look = 8 + Math.floor(Math.max(rival.speed, 0) / 4);
    const target = track.points[(rival.index + look) % SAMPLES];
    let error = Math.atan2(target.x - rival.pos.x, target.z - rival.pos.z) - rival.heading;
    error = Math.atan2(Math.sin(error), Math.cos(error));
    const bend = track.dirs[rival.index].angleTo(track.dirs[(rival.index + 30) % SAMPLES]);
    const wanted = Math.max(19, 37 - bend * 17);
    const throttle = rival.speed < wanted ? 1 : rival.speed > wanted + 3 ? -1 : 0;
    driveCar(rival, throttle, Math.max(-1, Math.min(1, error * 3)), dt, track);
  }

  function update(dt) {
    if (countdown > 0) { countdown -= dt; return; }
    time += dt;
    const done = player.finish !== null;
    driveCar(player, done ? 0 : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0),
      (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0), dt, track);
    driveRival(dt);

    const gap = player.pos.clone().sub(rival.pos);
    const dist = gap.length();
    if (dist < 2.8 && dist > 0) {
      gap.multiplyScalar((2.8 - dist) / dist / 2);
      player.pos.add(gap);
      rival.pos.sub(gap);
      player.speed *= .99;
    }
    for (const car of [player, rival]) {
      followTrack(car, dt, track);
      if (car.finish === null && car.progress >= LAPS * SAMPLES) {
        car.finish = time;
        winner ??= car;
      }
    }
  }

  function draw() {
    const forward = new THREE.Vector3(Math.sin(player.heading), 0, Math.cos(player.heading));
    const want = player.pos.clone().addScaledVector(forward, -10).setY(4.8);
    camera.position.lerp(want, camera.position.lengthSq() ? .12 : 1);
    camera.lookAt(player.pos.clone().addScaledVector(forward, 7).setY(1));
    sun.position.copy(player.pos).add(new THREE.Vector3(40, 60, 20));
    sun.target.position.copy(player.pos);

    const lap = Math.max(1, Math.min(LAPS, Math.floor(player.progress / SAMPLES) + 1));
    $('lap').textContent = `Lap ${lap} / ${LAPS}`;
    $('time').textContent = clock(player.finish ?? time);
    const ahead = winner ? winner === player : player.progress >= rival.progress;
    $('pos').textContent = ahead ? '1st of 2' : '2nd of 2';
    $('speed').textContent = `${Math.round(Math.abs(player.speed) * 3.6)} km/h`;
    $('msg').textContent = countdown > 0 ? Math.ceil(countdown)
      : winner ? `${winner === player ? 'You win!' : 'Rival wins'}\n${player.finish === null ? 'Finish your laps, or press R' : 'Press R to race again'}`
      : time < 1 ? 'Go!' : '';
    renderer.render(scene, camera);
  }

  // Exposed for testing from the browser console.
  window.race = { player, rival, update, draw, state: () => ({ time, winner }) };

  renderer.setAnimationLoop(now => {
    update(Math.max(0, Math.min((now - last) / 1000, .05)));
    last = now;
    draw();
  });
}
