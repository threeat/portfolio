// 3D 프로젝트 맵: 프로젝트를 우주 공간의 패널로 띄우고, 드래그로 돌리고, 누르면 스토리를 연다.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLORS = { '앱': '#60a5fa', '자동화·봇': '#2dd4bf', '실습·과제': '#facc15', 'AI 협업': '#a78bfa' };
const EXTRA = ['#f472b6', '#22d3ee', '#a3e635', '#fb923c'];
const colorOf = c => COLORS[c] || EXTRA[[...String(c)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % EXTRA.length];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// 패널 그림: 위는 화면 캡처(없으면 큰 글자), 아래는 분류·제목
function makeTexture(p, phone) {
  const W = 512, H = phone ? 780 : 400, BAND = 128;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const col = colorOf(p.category);
  const draw = img => {
    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 0, 0, W, H, 28); ctx.save(); ctx.clip();
    ctx.fillStyle = '#15131f'; ctx.fillRect(0, 0, W, H);
    const ih = H - BAND;
    if (img) {
      const s = phone ? Math.min(W / img.width, ih / img.height) : Math.max(W / img.width, ih / img.height);
      const w = img.width * s, h = img.height * s;
      if (phone) { const g = ctx.createLinearGradient(0, 0, 0, ih); g.addColorStop(0, '#221f33'); g.addColorStop(1, '#15131f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, ih); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ih); ctx.clip();
      ctx.drawImage(img, (W - w) / 2, phone ? (ih - h) / 2 : 0, w, h); ctx.restore();
    } else {
      const g = ctx.createLinearGradient(0, 0, W, ih); g.addColorStop(0, col + '55'); g.addColorStop(1, '#15131f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, ih);
      ctx.fillStyle = col; ctx.globalAlpha = .9; ctx.font = `800 ${phone ? 150 : 120}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((p.title || '?').replace(/\s|\(.*\)/g, '').slice(0, 2), W / 2, ih / 2); ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }
    const g2 = ctx.createLinearGradient(0, ih - 40, 0, ih); g2.addColorStop(0, 'rgba(21,19,31,0)'); g2.addColorStop(1, '#15131f');
    ctx.fillStyle = g2; ctx.fillRect(0, ih - 40, W, 40);
    ctx.fillStyle = '#15131f'; ctx.fillRect(0, ih, W, BAND);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(34, ih + 38, 8, 0, Math.PI * 2); ctx.fill();
    ctx.font = `600 24px ${FONT}`; ctx.fillStyle = '#b9b4c9'; ctx.textBaseline = 'middle';
    ctx.fillText(`${p.category} · ${p.period || ''}`, 52, ih + 39);
    ctx.font = `800 38px ${FONT}`; ctx.fillStyle = '#ffffff';
    let t = p.title || ''; while (ctx.measureText(t).width > W - 52 && t.length > 2) t = t.slice(0, -2) + '…';
    ctx.fillText(t, 26, ih + 88);
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = col + 'aa'; roundRect(ctx, 2, 2, W - 4, H - 4, 27); ctx.stroke();
    tex.needsUpdate = true;
  };
  draw(null);
  if (p.image) { const img = new Image(); img.onload = () => draw(img); img.src = p.image; }
  return tex;
}

async function start(PROJECTS) {
  const stage = document.getElementById('stage');
  if (!stage || !PROJECTS.length) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { stage.closest('section')?.remove(); return; }
  try { await document.fonts.ready; } catch (e) {}
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b0a12, 10, 24);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0, 1.8, 11);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: .06, enablePan: false, minDistance: 6, maxDistance: 16,
    minPolarAngle: Math.PI * .28, maxPolarAngle: Math.PI * .6, autoRotate: !reduced, autoRotateSpeed: .55, rotateSpeed: .6, zoomSpeed: .6 });
  controls.target.set(0, .2, 0);

  // 별
  const N = 1400, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 20 + Math.random() * 40, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .75, fog: false }));
  scene.add(stars);

  // 바닥 궤도
  const FLOOR = -2.1;
  [3, 5.2, 7.4].forEach((r, k) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - .012, r + .012, 160), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1 - k * .02, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = FLOOR; scene.add(ring);
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(.55, 48, 48), new THREE.MeshBasicMaterial({ color: 0xfb923c }));
  core.position.y = FLOOR + .9; scene.add(core);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(.85, 48, 48), new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: .15 }));
  halo.position.copy(core.position); scene.add(halo);

  // 패널
  const n = PROJECTS.length, R = 5.2, panels = [], hitTargets = [];
  PROJECTS.forEach((p, i) => {
    const a = i / n * Math.PI * 2 - Math.PI / 2;
    const phone = p.imageShape === 'phone';
    const w = phone ? 1.3 : 2.1, h = phone ? 1.98 : 1.64;
    const col = new THREE.Color(colorOf(p.category));
    const grp = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: makeTexture(p, phone), transparent: true, side: THREE.DoubleSide }));
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + .22, h + .22), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false }));
    glow.position.z = -.02; grp.add(glow, mesh);
    const y = Math.sin(i * 2.1) * .55 + (p.featured ? .35 : 0);
    grp.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
    grp.userData = { p, base: y, phase: i * .9, glow, scale: 1 };
    mesh.userData.grp = grp;
    // 바닥까지 이어지는 빛줄기
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(grp.position.x, FLOOR, grp.position.z), new THREE.Vector3(grp.position.x, y - h / 2, grp.position.z)]);
    scene.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .35 })));
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.09, 24), new THREE.MeshBasicMaterial({ color: col }));
    dot.rotation.x = -Math.PI / 2; dot.position.set(grp.position.x, FLOOR + .01, grp.position.z); scene.add(dot);
    scene.add(grp); panels.push(grp); hitTargets.push(mesh);
  });

  // 크기
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < 640 ? 58 : 42; camera.updateProjectionMatrix();
  };
  new ResizeObserver(fit).observe(stage); fit();

  // 마우스·터치
  const tip = document.getElementById('stageTip');
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = null, down = null, idleUntil = 0;
  const pick = e => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hitTargets)[0];
    return { g: hit ? hit.object.userData.grp : null, x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const setHover = (g, x, y) => {
    hovered = g; renderer.domElement.style.cursor = g ? 'pointer' : 'grab';
    if (g) { const p = g.userData.p; tip.innerHTML = `<b>${p.title.replace(/[<>&]/g, '')}</b><span>${(p.subtitle || '').replace(/[<>&]/g, '')}</span>`; tip.style.transform = `translate(${Math.min(x + 16, stage.clientWidth - 260)}px, ${y + 16}px)`; tip.classList.add('on'); }
    else tip.classList.remove('on');
  };
  renderer.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const { g, x, y } = pick(e); setHover(g, x, y); } });
  renderer.domElement.addEventListener('pointerleave', () => setHover(null));
  renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; idleUntil = performance.now() + 4000; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    const { g } = pick(e);
    if (g) window.__openDetail?.(g.userData.p.id);
  });
  document.querySelectorAll('[data-legend]').forEach(b => b.addEventListener('click', () => {
    const c = b.dataset.legend;
    panels.forEach(g => g.userData.dim = c !== '전체' && g.userData.p.category !== c);
    document.querySelectorAll('[data-legend]').forEach(x => x.setAttribute('aria-pressed', x === b));
  }));

  // 보일 때만 그리기
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(stage);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    controls.autoRotate = !reduced && !hovered && performance.now() > idleUntil;
    controls.update();
    for (const g of panels) {
      const u = g.userData;
      g.quaternion.copy(camera.quaternion);
      if (!reduced) g.position.y = u.base + Math.sin(t * .9 + u.phase) * .1;
      const target = g === hovered ? 1.14 : u.dim ? .82 : 1;
      u.scale += (target - u.scale) * .12; g.scale.setScalar(u.scale);
      u.glow.material.opacity += ((g === hovered ? .55 : u.p.featured && !u.dim ? .18 : 0) - u.glow.material.opacity) * .12;
      g.children[1].material.opacity += ((u.dim ? .25 : 1) - g.children[1].material.opacity) * .12;
    }
    halo.scale.setScalar(1 + Math.sin(t * 1.6) * .08);
    stars.rotation.y = t * .01;
    renderer.render(scene, camera);
  });
  stage.classList.add('ready');
}

const go = () => start(window.PORTFOLIO || []);
if (window.PORTFOLIO) go(); else addEventListener('portfolio-ready', go, { once: true });
