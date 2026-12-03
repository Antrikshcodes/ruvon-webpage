import * as THREE from 'three';
    import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

    function initLaptop() {
    const canvas = document.querySelector('#laptop-canvas');
    if (!(canvas instanceof HTMLCanvasElement) || canvas.dataset.ready) return;
    canvas.dataset.ready = 'true';
    const HINGE_ANGLE_DEG = 120;
    const DIM = { width: 31.2, depth: 22.1, baseThickness: 1.1, lidHeight: 21.5, lidThickness: 0.35, radius: 1, bevel: 0.08 };
    const scene = new THREE.Scene();
    scene.background = null;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvasBox = canvas.getBoundingClientRect();
    renderer.setSize(canvasBox.width, canvasBox.height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const environment = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment(renderer);
    scene.environment = environment.fromScene(room, 0.04).texture;
    environment.dispose();
    room.dispose();

    const camera = new THREE.PerspectiveCamera(35, canvasBox.width / canvasBox.height, 1, 3000);
    const ambient = new THREE.HemisphereLight(0xe1e6f0, 0x17191e, 1.45);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xfff4e5, 3.2);
    key.position.set(-24, 35, 28);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -35; key.shadow.camera.right = 35; key.shadow.camera.top = 35; key.shadow.camera.bottom = -35;
    key.shadow.bias = -0.0003;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8298ff, 2.2);
    rim.position.set(25, 20, -28);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xcad5ff, 0.85);
    fill.position.set(10, 8, 26);
    scene.add(fill);

    const machine = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xbfc3c6, metalness: 0.82, roughness: 0.42, clearcoat: 0.16, clearcoatRoughness: 0.38, envMapIntensity: 0.45 });
    const lidMat = bodyMat;
    const edgeMat = bodyMat;
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.6, metalness: 0 });
    const keyGlyphMat = new THREE.MeshBasicMaterial({ color: 0x9299a5 });
    const bezelMat = new THREE.MeshPhysicalMaterial({ color: 0x050609, roughness: 0.2, metalness: 0.05, clearcoat: 0.65, clearcoatRoughness: 0.12 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.21, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x10141f, emissiveIntensity: 0.18 });

    function roundedShape(w, h, r) {
      const x = -w / 2, y = -h / 2;
      const s = new THREE.Shape();
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
    }
    function roundedBox(w, h, d, r, material, bevel = DIM.bevel) {
      const b = Math.min(bevel, d * 0.22, w * 0.12, h * 0.12);
      const geo = new THREE.ExtrudeGeometry(roundedShape(w - 2 * b, h - 2 * b, Math.max(0.04, r - b)), { depth: d - 2 * b, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: b, bevelThickness: b, curveSegments: 6 });
      geo.translate(0, 0, -(d - 2 * b) / 2);
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
    }
    function makeCodeTexture() {
      const canvas = document.createElement('canvas'); canvas.width = 2560; canvas.height = 1600;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0d1117'; ctx.fillRect(0, 0, 2560, 1600);
      ctx.fillStyle = '#151a22'; ctx.fillRect(0, 0, 2560, 112);
      for (const [x, c] of [[52,'#ff5f57'],[92,'#febc2e'],[132,'#28c840']]) { ctx.beginPath(); ctx.fillStyle = c; ctx.arc(x, 56, 14, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#a5adba'; ctx.font = '38px Menlo, monospace'; ctx.textAlign = 'center'; ctx.fillText('ruvon.studio.ts', 1280, 68);
      ctx.fillStyle = '#4b5263'; ctx.font = '48px Menlo, monospace'; ctx.textAlign = 'right';
      for (let n = 1; n <= 8; n++) ctx.fillText(String(n), 152, 240 + (n - 1) * 112);
      ctx.fillStyle = '#252b36'; ctx.fillRect(188, 158, 2, 1080);
      const mono = '48px "JetBrains Mono", Menlo, monospace';
      ctx.font = mono; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const x = 230, y = 240, line = 112;
      const draw = (segments, lineNo) => { let cx = x; for (const [text, color, italic] of segments) { ctx.fillStyle = color; ctx.font = italic ? 'italic 48px "JetBrains Mono", Menlo, monospace' : mono; ctx.fillText(text, cx, y + (lineNo - 1) * line); cx += ctx.measureText(text).width; } };
      const kw = '#c792ea', variable = '#82aaff', fn = '#ffcb6b', punct = '#89ddff', prop = '#c3e88d', comment = '#5c6370';
      draw([['const ',kw],[ 'ruvon',variable],[' = ',punct],['createStudio',fn],['();',punct]],1);
      draw([['function ',kw],['build',fn],['(vision) ',punct],['{',punct]],3);
      draw([['  return ',kw],['{ ',punct],['design',prop],[', ',punct],['code',prop],[', ',punct],['care',prop],[' };',punct]],4);
      draw([['}',punct]],5);
      draw([['// ideas into useful things',comment,true]],7);
      draw([['export default ',kw],['build',variable],[';',punct]],8);
      ctx.fillStyle = '#82aaff'; ctx.fillRect(x + 595, y + 7 * line - 48, 3, 54);
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex;
    }

    // Base: actual 31.2 x 22.1 x 1.1 cm; z points toward the viewer.
    const deck = roundedBox(DIM.width, DIM.depth, DIM.baseThickness, DIM.radius, bodyMat);
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = DIM.baseThickness / 2;
    machine.add(deck);
    // Broad top skin and a dark perimeter seam make the thin aluminum deck read clearly.
    const deckTop = new THREE.Mesh(new THREE.ShapeGeometry(roundedShape(DIM.width - 0.16, DIM.depth - 0.16, DIM.radius - 0.08), 8), bodyMat);
    deckTop.rotation.x = -Math.PI / 2; deckTop.position.y = DIM.baseThickness + 0.002; deckTop.receiveShadow = true; machine.add(deckTop);

    // 4 low-profile rubber feet, measured inward from each corner.
    const footGeo = new THREE.CylinderGeometry(0.42, 0.48, 0.24, 20);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x25272a, roughness: 0.82 });
    for (const x of [-13.4, 13.4]) for (const z of [-8.9, 8.9]) {
      const foot = new THREE.Mesh(footGeo, footMat); foot.position.set(x, -0.12, z); foot.castShadow = true; machine.add(foot);
    }

    // Hinge axis is centered on the top/rear edge; its barrel overlaps the lid's lower edge.
    const HINGE_Y = DIM.baseThickness, HINGE_Z = -DIM.depth / 2 + 0.02;
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 26, 24), edgeMat);
    hinge.rotation.z = Math.PI / 2; hinge.position.set(0, HINGE_Y, HINGE_Z); hinge.castShadow = true; machine.add(hinge);
    const hingePinMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, metalness: 0.5, roughness: 0.4 });
    for (const x of [-13.2, 13.2]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20), hingePinMat); cap.rotation.z = Math.PI/2; cap.position.set(x, HINGE_Y, HINGE_Z); machine.add(cap); }

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, HINGE_Y, HINGE_Z);
    lidPivot.rotation.x = -(Math.PI / 2 + THREE.MathUtils.degToRad(HINGE_ANGLE_DEG - 90));
    machine.add(lidPivot);
    // One rounded, beveled slab: no duplicate back panel. Local +Y is screen-up before the hinge turn.
    const lid = roundedBox(DIM.width, DIM.lidHeight, DIM.lidThickness, DIM.radius, lidMat);
    lidPivot.add(lid);
    // roundedBox lies in local XY; rotate its face into the XZ plane, leaving its bottom edge exactly at the pivot.
    lid.rotation.x = Math.PI / 2;
    lid.position.set(0, 0, DIM.lidHeight / 2);

    // Black bezel and inset 16:10 lit panel on the inward-facing lid surface.
    const bezel = roundedBox(DIM.width - 0.12, DIM.lidHeight - 0.12, 0.035, 0.8, bezelMat, 0.02);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, -DIM.lidThickness / 2 - 0.022, DIM.lidHeight / 2);
    lidPivot.add(bezel);
    const displayW = DIM.width - 1.2, displayH = displayW * 10 / 16;
    const display = new THREE.Mesh(new THREE.PlaneGeometry(displayW, displayH), glassMat);
    display.material = new THREE.MeshBasicMaterial({ map: makeCodeTexture(), toneMapped: false });
    display.rotation.x = Math.PI / 2;
    display.position.set(0, -DIM.lidThickness / 2 - 0.047, DIM.lidHeight / 2);
    lidPivot.add(display);
    const glassReflection = new THREE.Mesh(new THREE.PlaneGeometry(displayW, displayH), new THREE.MeshBasicMaterial({ color: 0xdbe3ff, transparent: true, opacity: 0.025, depthWrite: false, depthTest: false, toneMapped: false }));
    glassReflection.rotation.x = Math.PI / 2; glassReflection.position.copy(display.position).add(new THREE.Vector3(0, -0.02, 0)); glassReflection.renderOrder = 2; lidPivot.add(glassReflection);
    const cameraDot = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), new THREE.MeshBasicMaterial({ color: 0x11151d }));
    cameraDot.rotation.x = Math.PI / 2; cameraDot.position.set(0, -DIM.lidThickness / 2 - 0.05, DIM.lidHeight - 0.38); lidPivot.add(cameraDot);
    const appleCanvas = document.createElement('canvas'); appleCanvas.width = 256; appleCanvas.height = 256;
    const appleCtx = appleCanvas.getContext('2d');
    appleCtx.fillStyle = '#737a80'; appleCtx.save(); appleCtx.translate(27, 20); appleCtx.scale(8.6, 8.6);
    const leafPath = new Path2D('M16.6 1.5c-.1 1.2-.5 2.2-1.3 3.1-.8.9-1.9 1.5-3.3 1.4-.1-1.1.4-2.2 1.1-3.1.8-.9 2-1.5 3.5-1.4Z');
    const fruitPath = new Path2D('M20.8 16.3c-.6 1.2-.9 1.8-1.6 2.9-1 1.5-2.3 3.4-4 3.4-1.5 0-1.9-1-4-.9-2 0-2.4 1-4 .9-1.7 0-3-1.7-4-3.2-2.7-4.2-3-9.2-1.3-11.9 1.2-1.9 3.1-3 5-3 1.8 0 3 1 4.5 1s2.4-1 4.5-1c1.6 0 3.3.9 4.5 2.4-4 2.2-3.4 7.8.4 9.4Z');
    appleCtx.save(); appleCtx.translate(0, -2.6); appleCtx.fill(leafPath); appleCtx.restore();
    appleCtx.fill(fruitPath);
    appleCtx.restore();
    const appleTexture = new THREE.CanvasTexture(appleCanvas); appleTexture.colorSpace = THREE.SRGBColorSpace;
    const appleLogo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: appleTexture, transparent: true, toneMapped: false }));
    appleLogo.rotation.set(-Math.PI / 2, 0, Math.PI); appleLogo.position.set(0, DIM.lidThickness / 2 + 0.006, DIM.lidHeight / 2); lidPivot.add(appleLogo);

    // Six rows of low black keycaps, function row smaller; layout is centered and behind the trackpad.
    const rows = [
      { count: 14, y: 9.7, w: 1.22, h: 0.72, gap: 0.15 },
      { count: 14, y: 8.55, w: 1.48, h: 0.92, gap: 0.15 },
      { count: 13, y: 7.35, w: 1.48, h: 0.92, gap: 0.15 },
      { count: 12, y: 6.15, w: 1.48, h: 0.92, gap: 0.15 },
      { count: 11, y: 4.95, w: 1.48, h: 0.92, gap: 0.15 },
      { count: 0, y: 3.72, w: 2.1, h: 0.95, gap: 0.18 },
    ];
    const keyboardWell = roundedBox(26.4, 9.6, 0.04, 0.6, new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.72, metalness: 0.18 }), 0.008);
    keyboardWell.rotation.x = -Math.PI / 2; keyboardWell.position.set(0, DIM.baseThickness - 0.01, -5.3); keyboardWell.receiveShadow = true; machine.add(keyboardWell);
    const keyGeos = new Map();
    for (const row of rows) {
      let kw = keyGeos.get(`${row.w}:${row.h}`);
      if (!kw) { kw = roundedBox(row.w, row.h, 0.14, 0.14, keyMat, 0.035).geometry; keyGeos.set(`${row.w}:${row.h}`, kw); }
      const total = row.count * row.w + (row.count - 1) * row.gap;
      for (let i = 0; i < row.count; i++) {
        const keycap = new THREE.Mesh(kw, keyMat); keycap.rotation.x = -Math.PI / 2;
        keycap.position.set(-total / 2 + row.w / 2 + i * (row.w + row.gap), DIM.baseThickness + 0.08, -row.y);
        keycap.castShadow = true; machine.add(keycap);
        // Restrained legends keep the small key rows readable without noisy detail.
        if (row.y > 4.5 && i % 2 === 0) {
          const glyph = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), keyGlyphMat);
          glyph.rotation.x = -Math.PI / 2; glyph.position.set(keycap.position.x, DIM.baseThickness + 0.153, keycap.position.z); machine.add(glyph);
        }
      }
    }
    // Modifier keys flank a centered spacebar; the 12.5 x 8 cm trackpad sits forward of them.
    const modifierX = [-12, -9.5, -7, 7, 9.5, 12];
    const modifierGeo = roundedBox(2.1, 0.95, 0.14, 0.14, keyMat, 0.035).geometry;
    for (const x of modifierX) { const cap = new THREE.Mesh(modifierGeo, keyMat); cap.rotation.x = -Math.PI/2; cap.position.set(x, DIM.baseThickness + 0.08, -3.72); cap.castShadow = true; machine.add(cap); }
    // Spacebar and the subtle 12.5 x 8 cm glass trackpad.
    const space = roundedBox(8.4, 0.95, 0.13, 0.14, keyMat, 0.035); space.rotation.x = -Math.PI/2; space.position.set(0, DIM.baseThickness + 0.08, -3.72); machine.add(space);
    const padMat = new THREE.MeshPhysicalMaterial({ color: 0x9fa4a8, roughness: 0.34, metalness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.25 });
    const trackpad = roundedBox(12.5, 8, 0.06, 0.42, padMat, 0.03); trackpad.rotation.x = -Math.PI / 2; trackpad.position.set(0, DIM.baseThickness + 0.01, 5.7); machine.add(trackpad);

    // Fine paired speaker slots along the keyboard's left and right edges.
    const slotMat = new THREE.MeshStandardMaterial({ color: 0x090a0b, roughness: 0.75 });
    const slotGeo = new THREE.CapsuleGeometry(0.045, 0.42, 2, 5);
    for (const side of [-1, 1]) for (let col = 0; col < 3; col++) for (let row = 0; row < 12; row++) {
      const slot = new THREE.Mesh(slotGeo, slotMat); slot.rotation.x = Math.PI / 2;
      slot.position.set(side * (12.1 + col * 0.23), DIM.baseThickness + 0.012, -9.2 + row * 0.68); machine.add(slot);
    }

    // Correct 120-degree interior angle: the deck's top normal and the glass's inward normal.
    const deckNormal = new THREE.Vector3(0, 1, 0);
    const screenNormal = new THREE.Vector3(0, -1, 0).applyEuler(lidPivot.rotation);
    const computedAngle = 180 - THREE.MathUtils.radToDeg(deckNormal.angleTo(screenNormal));
    console.info(`RUVON laptop hinge angle: ${computedAngle.toFixed(1)}° (target ${HINGE_ANGLE_DEG}°)`);

    // Center the whole open device on its bounds so the turntable rotation stays in place.
    machine.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(machine);
    const center = bounds.getCenter(new THREE.Vector3());
    machine.position.sub(center);
    const turntable = new THREE.Group(); turntable.add(machine); scene.add(turntable);
    const floorY = bounds.min.y - center.y - 0.14;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.16 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true; scene.add(floor);
    const underGlow = new THREE.PointLight(0x777bff, 1.2, 28, 2);
    const screenCenter = new THREE.Vector3(0, HINGE_Y - center.y, HINGE_Z - center.z).add(new THREE.Vector3(0, 9, 0).applyEuler(lidPivot.rotation));
    underGlow.position.copy(screenCenter).add(new THREE.Vector3(0, -2, 7)); scene.add(underGlow);

    const boxSize = bounds.getSize(new THREE.Vector3());
    const target = new THREE.Vector3(0, 0, 0);
    const fit = () => {
      const canvasBox = canvas.getBoundingClientRect();
      const aspect = canvasBox.width / canvasBox.height;
      camera.aspect = aspect;
      const verticalHalf = THREE.MathUtils.degToRad(camera.fov / 2);
      const horizontalHalf = Math.atan(Math.tan(verticalHalf) * aspect);
      const needH = boxSize.y / (2 * Math.tan(verticalHalf));
      const needW = Math.max(boxSize.x, boxSize.z) / (2 * Math.tan(horizontalHalf));
      const framingDistance = Math.max(55, needH, needW) * 1.18;
      const distance = framingDistance * 5.2;
      camera.zoom = 5.2;
      camera.near = distance * 0.45;
      camera.far = distance * 2.4;
      camera.position.set(0, distance * 0.27, distance);
      camera.lookAt(target); camera.updateProjectionMatrix();
    };
    fit();

    const view = new URLSearchParams(location.search).get('view');
    if (view === 'side') turntable.rotation.y = Math.PI / 2;
    if (view === 'back') turntable.rotation.y = Math.PI;
    if (view === 'top') { camera.up.set(0, 0, -1); camera.zoom = 1; camera.near = 0.1; camera.far = 2000; camera.position.set(0, 94, 0.01); camera.lookAt(target); camera.updateProjectionMatrix(); }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    function animate(now) {
      if (disposed) return;
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      if (!view && !reduced) turntable.rotation.y += 0.4 * delta;
      renderer.render(scene, camera);
    }
    frameId = requestAnimationFrame(animate);
    const resizeObserver = new ResizeObserver(() => { const box = canvas.getBoundingClientRect(); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(box.width, box.height, false); if (view !== 'top') fit(); });
    resizeObserver.observe(canvas);
    window.__ruvonLaptopDispose = () => { disposed = true; cancelAnimationFrame(frameId); resizeObserver.disconnect(); renderer.dispose(); canvas.dataset.ready = ''; delete window.__ruvonLaptopDispose; };
    }
    initLaptop();
