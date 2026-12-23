// BUDDY 3D: "Bàn Phím Nhỏ", the little keyboard friend beside the hands on the
// practice screen and on the result card. Built in code from simple shapes
// with three.js (assets/lib/three.min.js, MIT). No model file, so it works
// when index.html is opened straight from disk.
//
//   Buddy3D.mount(box)   put the buddy's canvas inside `box`; loads three.js on
//                        first use. Returns a Promise<boolean>: false = this
//                        computer cannot show it (the caller keeps `box` hidden).
//   Buddy3D.react(mood)  'happy' | 'cheer' | 'shake' | 'nod' | 'wave' | ''

var Buddy3D = (function () {
  var THREE_URL = 'assets/lib/three.min.js';
  var ARM_REST = 0.45;
  // Seconds each reaction lasts.
  var ACTIONS = { happy: 1.5, cheer: 0.7, shake: 0.9, nod: 0.8, wave: 1.5 };
  // Same finger colours as the on-screen keyboard (.f-lp … .f-rp in css/style.css).
  var FINGER_COLORS = [0xff8fa3, 0xffb36b, 0xffe066, 0x8ce99a, 0x74c0fc, 0xb197fc, 0xf783ac, 0x63e6be];
  // Finger of each of the 10 key columns: the two index fingers cover two columns each.
  var COLUMN_FINGERS = [0, 1, 2, 3, 3, 4, 4, 5, 6, 7];
  var THUMB_COLOR = 0xdee2e6;
  // What the camera must show (the buddy with arms out, its cable, a jump), in scene units.
  var VIEW = { width: 4.2, height: 3.1, x: 0.3, y: 0.1 };

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var loading = null;  // Promise<boolean>: three.js is there
  var buddy = null;    // { renderer, scene, camera, parts, startedAt, width, height }
  var action = null;   // { name, startedAt }

  function loadThree() {
    if (!loading) {
      loading = new Promise(function (resolve) {
        if (window.THREE) return resolve(true);
        var script = document.createElement('script');
        script.src = THREE_URL;
        script.onload = function () { resolve(!!window.THREE); };
        script.onerror = function () { resolve(false); };
        document.head.appendChild(script);
      });
    }
    return loading;
  }

  function material(color, extra) {
    var options = { color: color, roughness: 0.5 };
    for (var k in extra) options[k] = extra[k];
    return new THREE.MeshStandardMaterial(options);
  }
  function sphere(radius) { return new THREE.SphereGeometry(radius, 28, 20); }
  function mesh(geometry, mat, x, y, z, parent) {
    var m = new THREE.Mesh(geometry, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function roundedRect(width, height, radius) {
    var shape = new THREE.Shape(), x = -width / 2, y = -height / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }
  // A box with rounded corners and soft edges, centred. Total depth = depth + 2 × edgeDepth.
  function pillow(width, height, depth, radius, edge, edgeDepth) {
    var geometry = new THREE.ExtrudeGeometry(roundedRect(width - 2 * edge, height - 2 * edge, radius), {
      depth: depth, bevelEnabled: true, bevelSize: edge, bevelThickness: edgeDepth, bevelSegments: 6, curveSegments: 10
    });
    geometry.center();
    return geometry;
  }

  function build() {
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = 'buddy-canvas';

    var scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcfe6ff, 1.7));
    var sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(3, 5, 5);
    scene.add(sun);
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);

    var root = new THREE.Group();
    scene.add(root);
    var body = new THREE.Group();
    root.add(body);
    mesh(pillow(2.9, 1.9, 0.08, 0.3, 0.08, 0.08), material(0x2b3550), 0, 0, -0.14, body); // dark tray
    mesh(pillow(2.7, 1.7, 0.16, 0.25, 0.08, 0.1), material(0xfff4dc), 0, 0, 0, body);     // cream top

    // Keys: the top row has all 10 columns; the rows below keep only the outer
    // columns, to leave room for the face.
    var keyShape = pillow(0.2, 0.2, 0.04, 0.04, 0.03, 0.04), keys = [];
    function addKey(geometry, color, x, y) {
      keys.push(mesh(geometry, material(color, { emissive: color, emissiveIntensity: 0 }), x, y, 0.22, body));
    }
    function columnX(column) { return (column - 4.5) * 0.25; }
    function columnColor(column) { return FINGER_COLORS[COLUMN_FINGERS[column]]; }
    COLUMN_FINGERS.forEach(function (finger, column) { addKey(keyShape, columnColor(column), columnX(column), 0.58); });
    [0, 1, 8, 9].forEach(function (column) {
      [0.31, 0.04, -0.58].forEach(function (y) { addKey(keyShape, columnColor(column), columnX(column), y); });
    });
    addKey(pillow(1.4, 0.2, 0.04, 0.04, 0.03, 0.04), THUMB_COLOR, 0, -0.58); // space bar = thumbs
    keys.sort(function (a, b) { return a.position.x - b.position.x; }); // they light up from left to right

    // Face: eyes with a highlight, cheeks, smile
    var dark = material(0x33261c), white = material(0xffffff, { roughness: 0.2 }), pink = material(0xff9bb0);
    var eyes = [-1, 1].map(function (side) {
      var eye = mesh(sphere(0.16), dark, side * 0.32, 0.14, 0.2, body);
      eye.scale.z = 0.4;
      mesh(sphere(0.05), white, side * 0.32 + 0.05, 0.19, 0.26, body);
      mesh(sphere(0.12), pink, side * 0.56, -0.1, 0.19, body).scale.z = 0.25;
      return eye;
    });
    mesh(new THREE.TorusGeometry(0.12, 0.03, 10, 24, Math.PI), dark, 0, -0.06, 0.21, body).rotation.z = Math.PI;

    // Arms with white gloves, legs with shoes; each pivots at the shoulder or hip
    var limb = material(0x2b3550), glove = material(0xffffff, { roughness: 0.35 }), shoe = material(0xff9f1c);
    var arms = [-1, 1].map(function (side) {
      var pivot = new THREE.Group();
      pivot.position.set(side * 1.42, 0, 0.05);
      root.add(pivot);
      mesh(new THREE.CapsuleGeometry(0.075, 0.3, 6, 12), limb, 0, -0.2, 0, pivot);
      mesh(sphere(0.15), glove, 0, -0.45, 0, pivot);
      return pivot;
    });
    var legs = [-1, 1].map(function (side) {
      var pivot = new THREE.Group();
      pivot.position.set(side * 0.62, -0.88, 0);
      root.add(pivot);
      mesh(new THREE.CapsuleGeometry(0.075, 0.16, 6, 12), limb, 0, -0.12, 0, pivot);
      mesh(sphere(0.15), shoe, 0, -0.3, 0.06, pivot).scale.set(1, 0.7, 1.4);
      return pivot;
    });

    // Cable with a plug: a tail trailing along the floor, clear of the right hand
    var cable = material(0x4a5a80);
    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, -0.6, -0.3), new THREE.Vector3(1.35, -0.98, -0.45),
      new THREE.Vector3(1.75, -1.15, -0.4), new THREE.Vector3(2.0, -1.0, -0.35)
    ]);
    mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8), cable, 0, 0, 0, root);
    var plug = new THREE.Group();
    plug.position.set(2.0, -1.0, -0.35);
    plug.rotation.z = -1.03; // along the end of the cable
    root.add(plug);
    mesh(new THREE.BoxGeometry(0.2, 0.2, 0.1), cable, 0, 0.08, 0, plug);
    mesh(new THREE.BoxGeometry(0.13, 0.14, 0.05), material(0xdee2e6, { roughness: 0.25, metalness: 0.6 }), 0, 0.24, 0, plug);

    return {
      renderer: renderer, scene: scene, camera: camera,
      parts: { root: root, body: body, eyes: eyes, arms: arms, legs: legs, keys: keys },
      startedAt: performance.now(), width: 0, height: 0
    };
  }

  // How brightly a key is lit while a band of light runs across the keyboard.
  // run = 0..1 across one pass, where = the key's place from left (0) to right (1).
  function litBy(run, where) {
    return Math.max(0, 1 - Math.abs(run * 1.4 - 0.2 - where) / 0.2);
  }

  // Pose the buddy. t = seconds (idle motion), name/p = running reaction and its progress 0..1
  function pose(t, name, p) {
    var parts = buddy.parts;
    var swell = Math.sin(p * Math.PI); // 0 → 1 → 0 over the reaction
    var y = Math.sin(t * 2.2) * 0.04;
    var spin = 0, tiltX = 0, tiltZ = Math.sin(t * 1.1) * 0.03;
    var armLeft = ARM_REST + Math.sin(t * 1.8) * 0.05, armRight = ARM_REST - Math.sin(t * 1.8) * 0.05;
    var kick = 0, run = -1; // run: where the band of light is, -1 = keys not lit

    if (name === 'happy') {
      // lesson done: jump with both arms up, the keys light up twice
      var up = Math.min(1, swell * 1.6);
      y += swell * 0.45;
      spin = Math.sin(p * Math.PI * 2) * 0.3;
      armLeft = armRight = ARM_REST + up * 2.0;
      kick = up * 0.45;
      run = (p * 2) % 1;
    } else if (name === 'cheer') {
      // a word typed right: a little hop, the keys light up once
      y += swell * 0.12;
      armLeft = armRight = ARM_REST + swell * 0.5;
      run = p;
    } else if (name === 'shake') {
      // wrong key: a gentle shake of the head, "not that one"
      y -= swell * 0.06;
      spin = Math.sin(p * Math.PI * 6) * 0.5 * swell;
    } else if (name === 'nod') {
      tiltX = Math.sin(p * Math.PI * 4) * 0.25 * swell;
    } else if (name === 'wave') {
      armRight = ARM_REST + swell * 2.0 + Math.sin(t * 14) * 0.3 * swell;
      tiltZ = -swell * 0.1;
    }

    parts.root.position.y = y;
    parts.root.rotation.set(tiltX, -0.25 + spin, tiltZ);
    parts.body.scale.y = 1 + Math.sin(t * 2.2) * 0.012;
    parts.arms[0].rotation.z = -armLeft;
    parts.arms[1].rotation.z = armRight;
    parts.legs[0].rotation.z = -kick;
    parts.legs[1].rotation.z = kick;
    parts.keys.forEach(function (key, i) {
      var lit = run < 0 ? 0 : litBy(run, i / (parts.keys.length - 1));
      key.material.emissiveIntensity = lit * 0.9;
      key.position.z = 0.22 + lit * 0.07;
      key.scale.setScalar(1 + lit * 0.25);
    });
    var blink = (t % 3.2) < 0.12 ? 0.1 : 1;
    parts.eyes.forEach(function (eye) { eye.scale.y = blink; });
  }

  // Match the drawing size to the canvas' CSS size and move the camera back
  // until the whole buddy fits. Returns false while the canvas is hidden.
  function fitToCanvas() {
    var canvas = buddy.renderer.domElement, width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return false;
    if (width !== buddy.width || height !== buddy.height) {
      buddy.width = width;
      buddy.height = height;
      buddy.renderer.setSize(width, height, false);
      var camera = buddy.camera, aspect = width / height;
      var tallEnough = Math.max(VIEW.height, VIEW.width / aspect);
      camera.aspect = aspect;
      camera.position.set(VIEW.x, VIEW.y + 0.3, tallEnough / (2 * Math.tan(camera.fov * Math.PI / 360)));
      camera.lookAt(VIEW.x, VIEW.y, 0);
      camera.updateProjectionMatrix();
    }
    return true;
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!fitToCanvas()) return; // its screen is not showing
    var t = (performance.now() - buddy.startedAt) / 1000, name = '', p = 0;
    if (action) {
      p = (t - action.startedAt) / ACTIONS[action.name];
      if (p >= 1) action = null; else name = action.name;
    }
    // "Reduce motion": no idle swaying, only the short reactions
    pose(reducedMotion && !name ? 0.5 : t, name, p);
    buddy.renderer.render(buddy.scene, buddy.camera);
  }

  function mount(box) {
    return loadThree().then(function (loaded) {
      if (!loaded) return false;
      try {
        if (!buddy) {
          buddy = build();
          requestAnimationFrame(frame);
        }
      } catch (e) {
        // No WebGL on this computer: the game goes on without the buddy
        buddy = null;
        loading = Promise.resolve(false);
        return false;
      }
      if (buddy.renderer.domElement.parentNode !== box) box.appendChild(buddy.renderer.domElement);
      return true;
    });
  }

  function react(mood) {
    if (!buddy) return;
    action = ACTIONS[mood] ? { name: mood, startedAt: (performance.now() - buddy.startedAt) / 1000 } : null;
  }

  return { mount: mount, react: react };
})();
