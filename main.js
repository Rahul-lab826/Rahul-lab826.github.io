/* ═══════════════════════════════════════════════════════════
   PRO PORTFOLIO — MAIN.JS
   Three.js Neural Network Scene + All Interactivity
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ── 1. THREE.JS NEURAL NETWORK SCENE ───────────────────────── */
(function initScene() {
  if (typeof THREE === 'undefined') return;

  const canvas   = document.getElementById('bg-canvas');
  const W        = () => window.innerWidth;
  const H        = () => window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W(), H());
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, W() / H(), 0.1, 1000);
  camera.position.set(0, 0, 28);

  /* ── AMBIENT LIGHT ── */
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const ptLight = new THREE.PointLight(0x4361EE, 2.5, 60);
  ptLight.position.set(0, 0, 10);
  scene.add(ptLight);

  /* ── STAR FIELD ── */
  const starCount = 600;
  const starPos   = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3]     = (Math.random() - 0.5) * 120;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 80;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 10;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.12,
    color: 0xffffff,
    transparent: true,
    opacity: 0.45
  });
  scene.add(new THREE.Points(starGeo, starMat));

  /* ── NEURAL NETWORK NODES ── */
  const NODE_COUNT = 180;
  const nodeData   = [];
  const nodePos    = new Float32Array(NODE_COUNT * 3);

  for (let i = 0; i < NODE_COUNT; i++) {
    // Distribute nodes roughly in a sphere + some scattered
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = 6 + Math.random() * 8;
    const x     = r * Math.sin(phi) * Math.cos(theta) + (Math.random() - 0.5) * 4;
    const y     = r * Math.sin(phi) * Math.sin(theta) + (Math.random() - 0.5) * 4;
    const z     = r * Math.cos(phi) * 0.5;

    nodePos[i * 3]     = x;
    nodePos[i * 3 + 1] = y;
    nodePos[i * 3 + 2] = z;

    nodeData.push({ x, y, z,
      vx: (Math.random() - 0.5) * 0.003,
      vy: (Math.random() - 0.5) * 0.003,
      vz: (Math.random() - 0.5) * 0.001,
    });
  }

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos.slice(), 3));
  const nodeMat = new THREE.PointsMaterial({
    size: 0.18,
    color: 0x6B8BFF,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  const nodePoints = new THREE.Points(nodeGeo, nodeMat);
  scene.add(nodePoints);

  /* ── NEURAL NETWORK CONNECTIONS (LineSegments, single draw call) ── */
  const MAX_DIST    = 5.0;
  const MAX_LINES   = 1200;
  const linePosArr  = new Float32Array(MAX_LINES * 6);
  let   lineCount   = 0;

  function buildConnections() {
    lineCount = 0;
    for (let i = 0; i < NODE_COUNT && lineCount < MAX_LINES; i++) {
      for (let j = i + 1; j < NODE_COUNT && lineCount < MAX_LINES; j++) {
        const dx = nodeData[i].x - nodeData[j].x;
        const dy = nodeData[i].y - nodeData[j].y;
        const dz = nodeData[i].z - nodeData[j].z;
        const d  = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < MAX_DIST) {
          const base = lineCount * 6;
          linePosArr[base]     = nodeData[i].x;
          linePosArr[base + 1] = nodeData[i].y;
          linePosArr[base + 2] = nodeData[i].z;
          linePosArr[base + 3] = nodeData[j].x;
          linePosArr[base + 4] = nodeData[j].y;
          linePosArr[base + 5] = nodeData[j].z;
          lineCount++;
        }
      }
    }
  }
  buildConnections();

  const lineGeo = new THREE.BufferGeometry();
  const lineBuf = new THREE.BufferAttribute(new Float32Array(MAX_LINES * 6), 3);
  lineBuf.array.set(linePosArr);
  lineGeo.setAttribute('position', lineBuf);
  lineGeo.setDrawRange(0, lineCount * 2);
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x4361EE,
    transparent: true,
    opacity: 0.14,
  });
  const lineSegs = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lineSegs);

  /* ── CENTRAL ICOSAHEDRON ── */
  const icoGeo  = new THREE.IcosahedronGeometry(2.8, 1);
  const icoMat  = new THREE.MeshPhongMaterial({
    color: 0x4361EE,
    emissive: 0x1a1060,
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });
  const ico = new THREE.Mesh(icoGeo, icoMat);
  scene.add(ico);

  /* Inner glow sphere */
  const sphereGeo = new THREE.SphereGeometry(1.8, 24, 24);
  const sphereMat = new THREE.MeshPhongMaterial({
    color: 0x7B2FBE,
    emissive: 0x3a0080,
    transparent: true,
    opacity: 0.12,
  });
  scene.add(new THREE.Mesh(sphereGeo, sphereMat));

  /* Outer ring */
  const ringGeo = new THREE.TorusGeometry(4.5, 0.04, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x4361EE, transparent: true, opacity: 0.18 });
  const ring    = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 3;
  scene.add(ring);

  const ring2    = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.03, 8, 80),
    new THREE.MeshBasicMaterial({ color: 0x7B2FBE, transparent: true, opacity: 0.15 })
  );
  ring2.rotation.x = -Math.PI / 4;
  ring2.rotation.y =  Math.PI / 5;
  scene.add(ring2);

  /* ── MOUSE TRACKING ── */
  let mouseX = 0, mouseY = 0, targetCamX = 0, targetCamY = 0;
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── SCROLL TRACKING ── */
  let scrollY = window.scrollY;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  /* ── RESIZE ── */
  window.addEventListener('resize', () => {
    renderer.setSize(W(), H());
    camera.aspect = W() / H();
    camera.updateProjectionMatrix();
  });

  /* ── ANIMATION LOOP ── */
  let t = 0;
  let lastTick = -1;
  const nodePosAttr = nodeGeo.attributes.position;

  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;

    /* Animate nodes slightly (breathing effect) - run every frame for smooth motion */
    for (let i = 0; i < NODE_COUNT; i++) {
      nodeData[i].x += nodeData[i].vx;
      nodeData[i].y += nodeData[i].vy;
      nodeData[i].z += nodeData[i].vz;
      const r2 = nodeData[i].x*nodeData[i].x + nodeData[i].y*nodeData[i].y;
      // Reverse velocity only if moving outward to prevent boundary jitter
      const dot = nodeData[i].x * nodeData[i].vx + nodeData[i].y * nodeData[i].vy;
      if (r2 > 200 && dot > 0) {
        nodeData[i].vx *= -1;
        nodeData[i].vy *= -1;
      }
      nodePosAttr.setXYZ(i, nodeData[i].x, nodeData[i].y, nodeData[i].z);
    }
    nodePosAttr.needsUpdate = true;

    /* Rebuild connections periodically (once per tick interval) */
    const currentTick = Math.floor(t * 10);
    if (currentTick !== lastTick) {
      if (currentTick % 12 === 0) {
        buildConnections();
        lineBuf.array.set(linePosArr);
        lineBuf.needsUpdate = true;
        lineGeo.setDrawRange(0, lineCount * 2);
      }
      lastTick = currentTick;
    }

    /* Rotate entire neural group slowly */
    nodePoints.rotation.y = t * 0.12;
    lineSegs.rotation.y   = t * 0.12;

    /* Spin icosahedron & rings */
    ico.rotation.x   = t * 0.18;
    ico.rotation.y   = t * 0.22;
    ring.rotation.z  = t * 0.1;
    ring2.rotation.z = -t * 0.08;

    /* Pulse point light */
    ptLight.intensity = 2 + Math.sin(t * 1.5) * 0.6;

    /* Camera parallax */
    targetCamX += (mouseX * 3.5 - targetCamX) * 0.04;
    targetCamY += (-mouseY * 2.5 - targetCamY) * 0.04;
    camera.position.x  = targetCamX;
    camera.position.y  = targetCamY;

    /* Scroll camera zoom */
    const maxScroll  = document.body.scrollHeight - window.innerHeight;
    const scrollFrac = Math.min(scrollY / Math.max(maxScroll, 1), 1);
    camera.position.z = 28 + scrollFrac * 12; // zoom out as scroll goes down
    lineMat.opacity   = 0.14 - scrollFrac * 0.06;
    nodeMat.opacity   = 0.85 - scrollFrac * 0.3;

    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  animate();
})();


/* ── 2. NAVBAR ────────────────────────────────────────────── */
(function initNavbar() {
  const nav  = document.getElementById('navbar');
  const ham  = document.getElementById('hamburger');
  const mNav = document.getElementById('mobile-nav');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    mNav.classList.toggle('open');
  });

  /* Close mobile nav on link click */
  document.querySelectorAll('.mn-link').forEach(l => {
    l.addEventListener('click', () => {
      ham.classList.remove('open');
      mNav.classList.remove('open');
    });
  });

  /* Active nav highlight on scroll */
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nl');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nl[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.45 });
  sections.forEach(s => obs.observe(s));
})();


/* ── 3. TYPEWRITER EFFECT ─────────────────────────────────── */
(function initTypewriter() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const phrases = [
    'AI applications.',
    'ML models.',
    'data-driven solutions.',
    'intelligent systems.',
    'Flask APIs.',
    'the future of tech.',
  ];

  let pi = 0, ci = 0, deleting = false;

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ++ci);
      if (ci === phrase.length) {
        deleting = true;
        setTimeout(tick, 2200);
        return;
      }
    } else {
      el.textContent = phrase.slice(0, --ci);
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? 38 : 80);
  }
  tick();
})();


/* ── 4. SCROLL REVEAL ─────────────────────────────────────── */
(function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();


/* ── 5. SKILL BARS ANIMATION ──────────────────────────────── */
(function initSkillBars() {
  const bars = document.querySelectorAll('.sbar-fill');
  const obs  = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.w + '%';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  bars.forEach(b => obs.observe(b));
})();


/* ── 6. 3D CARD HOVER TILT ────────────────────────────────── */
(function init3DCards() {
  document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = dy * -8;
      const rotY   = dx *  8;
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px) scale(1.015)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* Info cards slight tilt */
  document.querySelectorAll('.info-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const dx   = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
      const dy   = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);
      card.style.transform = `perspective(700px) rotateX(${dy * -4}deg) rotateY(${dx * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();


/* ── 7. CONTACT FORM ──────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('cf-success');
  const btn     = document.getElementById('cf-submit-btn');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const origHTML = btn.innerHTML;
    btn.innerHTML = 'Sending…';
    btn.disabled  = true;

    setTimeout(() => {
      form.querySelectorAll('input, textarea').forEach(f => { f.value = ''; });
      success.classList.add('show');
      btn.innerHTML = origHTML;
      btn.disabled  = false;
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1000);
  });
})();


/* ── 8. SMOOTH SCROLL OFFSET (for fixed nav) ──────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ── 9. BACK TO TOP ───────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('footer-top-btn');
  if (btn) {
    btn.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();


/* ── 10. CURSOR GLOW (desktop) ────────────────────────────── */
(function initCursorGlow() {
  if (window.matchMedia('(hover: none)').matches) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 400px; height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(67,97,238,0.06) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: left 0.12s ease, top 0.12s ease;
  `;
  document.body.appendChild(glow);

  window.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  }, { passive: true });
})();


/* ── 11. NUMBER COUNT-UP ANIMATION ───────────────────────── */
(function initCountUp() {
  const stats = document.querySelectorAll('.hstat-n');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const val = el.textContent;
      if (val === '∞') return;
      const num = parseInt(val);
      if (isNaN(num)) return;
      let cur = 0;
      const step = () => {
        cur = Math.min(cur + Math.ceil(num / 20), num);
        el.textContent = cur + '+';
        if (cur < num) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.8 });
  stats.forEach(s => obs.observe(s));
})();
