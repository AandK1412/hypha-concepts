// <hypha-floor track="id"> — original three.js night forest floor: trunks, moss, glowing mushroom nodes,
// hyphae threads that grow with scroll, travelling pulses, spores, fireflies, bloom, generated ambient audio.
(function () {
  if (customElements.get('hypha-floor')) return;
  const B = 'https://esm.sh/three@0.160.0';
  class HyphaForest extends HTMLElement {
    connectedCallback() {
      if (this._booted) return; this._booted = true;
      Object.assign(this.style, { display: 'block', position: 'absolute', inset: '0', overflow: 'hidden' });
      this._calm = 0; this._calmT = 0;
      this.boot().catch(e => { console.error('hypha-floor', e); this._ready(); });
    }
    _measure() { this._dh = document.documentElement.scrollHeight - window.innerHeight; }
    disconnectedCallback() { window.removeEventListener('resize', this._onRs); clearInterval(this._mi);
      this._dead = true; cancelAnimationFrame(this._raf); clearInterval(this._wd); clearInterval(this._chime);
      if (this._ro) this._ro.disconnect();
      window.removeEventListener('pointermove', this._pm);
      if (this._ac) this._ac.close();
      if (this._renderer) this._renderer.dispose();
    }
    _ready() { if (this._sentReady) return; this._sentReady = true; this.dispatchEvent(new CustomEvent('forest-ready', { bubbles: true, composed: true })); }
    calm(on) { this._calmT = on ? 1 : 0; if (this._lp && this._ac) this._lp.frequency.setTargetAtTime(on ? 200 : 560, this._ac.currentTime, .4); }
    get soundOn() { return !!this._soundOn; }
    toggleSound() {
      if (!this._ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        const ac = new AC(); this._ac = ac;
        const master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); this._master = master;
        const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
        for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
        const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 560; this._lp = lp;
        const ng = ac.createGain(); ng.gain.value = .5; src.connect(lp).connect(ng).connect(master); src.start();
        [[110, .045], [164.81, .03], [220, .018], [329.63, .01]].forEach(([f, g], i) => {
          const o = ac.createOscillator(); o.frequency.value = f; const og = ac.createGain(); og.gain.value = g;
          const l = ac.createOscillator(); l.frequency.value = .05 + i * .03; const lg = ac.createGain(); lg.gain.value = g * .6;
          l.connect(lg).connect(og.gain); o.connect(og).connect(master); o.start(); l.start();
        });
        const notes = [659.25, 739.99, 880, 987.77, 1174.66];
        this._chime = setInterval(() => {
          if (!this._soundOn) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = notes[Math.floor(Math.random() * notes.length)];
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
          o.connect(g).connect(master); o.start(t); o.stop(t + 2.7);
        }, 2300);
      }
      this._soundOn = !this._soundOn; this._ac.resume();
      const t = this._ac.currentTime; this._master.gain.cancelScheduledValues(t); this._master.gain.setTargetAtTime(this._soundOn ? .9 : 0, t, .6);
      return this._soundOn;
    }
    progress() {
      if (this._dh == null) this._measure();
      return this._dh > 0 ? Math.max(0, Math.min(1, window.scrollY / this._dh)) : 0;
      const tr = document.getElementById(this.getAttribute('track') || '') || this.closest('[data-forest-track]');
      if (!tr) return 0; const r = tr.getBoundingClientRect(), stage = this.parentElement && this.parentElement.closest('[style*="sticky"]'), top = stage ? (parseFloat(getComputedStyle(stage).top) || 0) : 0, span = r.height - (window.innerHeight - top);
      return span > 0 ? Math.max(0, Math.min(1, (top - r.top) / span)) : 0;
    }
    async boot() {
      const THREE = await import(B);
      let EC = null, RP, UBP, OP;
      try {
        const m = await Promise.all([B + '/examples/jsm/postprocessing/EffectComposer.js', B + '/examples/jsm/postprocessing/RenderPass.js', B + '/examples/jsm/postprocessing/UnrealBloomPass.js', B + '/examples/jsm/postprocessing/OutputPass.js'].map(u => import(u)));
        EC = m[0].EffectComposer; RP = m[1].RenderPass; UBP = m[2].UnrealBloomPass; OP = m[3].OutputPass;
      } catch (e) { EC = null; }
      if (this._dead) return;
      const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false });
      let dpr = Math.min(window.devicePixelRatio || 1, 1.25); renderer.setPixelRatio(dpr);
      this._onRs = () => this._measure(); window.addEventListener('resize', this._onRs); this._mi = setInterval(() => this._measure(), 1000);
      renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      this._renderer = renderer;
      Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
      this.appendChild(renderer.domElement);
      const scene = new THREE.Scene(); scene.background = new THREE.Color('#040604'); scene.fog = new THREE.FogExp2('#040604', .055);
      const camera = new THREE.PerspectiveCamera(55, 1, .05, 200);
      let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      const H = (x, z) => .45 * Math.sin(x * .28 + 1.3) * Math.cos(z * .21) + .22 * Math.sin(x * .71 + z * .53) + .1 * Math.cos(z * 1.3 - x * .4);
      const PX = z => Math.sin(z * .045) * 3.2;

      const tg = new THREE.PlaneGeometry(90, 270, 90, 260); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -70);
      const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, H(pa.getX(i), pa.getZ(i)));
      tg.computeVertexNormals(); scene.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: '#0b100a', roughness: 1, metalness: 0 })));
      scene.add(new THREE.HemisphereLight('#3a4d36', '#050605', .75));
      const moon = new THREE.DirectionalLight('#b8d0a0', .55); moon.position.set(-10, 20, 10); scene.add(moon);

      const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
      const pts = (pos, col, size, opacity) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dot, vertexColors: !!col, transparent: true, opacity: opacity || 1, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(p); return p; };

      { const n = 9000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
        for (let i = 0; i < n; i++) { const x = (rnd() - .5) * 60, z = 22 - rnd() * 200; pos.set([x, H(x, z) + .03, z], i * 3); c.setHSL(.22 + rnd() * .12, .55, .07 + rnd() * .12); col.set([c.r, c.g, c.b], i * 3); }
        pts(pos, col, .09); }

      { const n = 160, geo = new THREE.CylinderGeometry(.22, .4, 28, 7); geo.translate(0, 14, 0);
        const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#030403', roughness: 1 }), n), o = new THREE.Object3D(); let k = 0;
        for (let i = 0; i < 900 && k < n; i++) { const z = 36 - rnd() * 205, x = (rnd() - .5) * 58; if (Math.abs(x - PX(z)) < 2.8) continue; const s = .6 + rnd() * 1.5; o.position.set(x, H(x, z) - .2, z); o.scale.set(s, 1 + rnd() * .4, s); o.rotation.set((rnd() - .5) * .06, rnd() * 6, (rnd() - .5) * .06); o.updateMatrix(); m.setMatrixAt(k++, o.matrix); }
        m.count = k; scene.add(m); }

      const sh = [];
      for (let i = 0; i < 300; i++) { const z = 24 - rnd() * 185, side = rnd() < .5 ? -1 : 1, off = rnd() < .7 ? rnd() * 3.2 * side : (2 + rnd() * 9) * side, x = PX(z) + off; sh.push({ x, z, y: H(x, z), s: .07 + rnd() * .15, node: false, hue: rnd() }); }
      const kinds = ['laptop', 'workstation', 'server', 'GPU node', 'CPU', 'TPU/NPU', 'workstation', 'server', 'laptop', 'GPU node', 'server', 'NPU'];
      for (let i = 0; i < 22; i++) { const z = 14 - i * 7.6 - rnd() * 2, x = PX(z) + (i % 2 ? 1 : -1) * (.9 + rnd() * 1.4); sh.push({ x, z, y: H(x, z), s: .3 + rnd() * .1, node: true, hue: .5, label: `agent-${String(i + 1).padStart(2, '0')} · ${kinds[i % kinds.length]}` }); }
      { const N = sh.length, stemG = new THREE.CylinderGeometry(.18, .26, 1, 6); stemG.translate(0, .5, 0);
        const capG = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); capG.scale(1, .62, 1);
        const stems = new THREE.InstancedMesh(stemG, new THREE.MeshBasicMaterial({ color: '#ffffff' }), N), caps = new THREE.InstancedMesh(capG, new THREE.MeshBasicMaterial({ color: '#ffffff' }), N);
        const o = new THREE.Object3D(), c = new THREE.Color();
        sh.forEach((m, i) => {
          const h = m.s * (2.2 + (m.node ? 1.2 : rnd() * 1.4));
          o.position.set(m.x, m.y, m.z); o.rotation.set((rnd() - .5) * .25, 0, (rnd() - .5) * .25); o.scale.set(m.s, h, m.s); o.updateMatrix(); stems.setMatrixAt(i, o.matrix);
          o.position.set(m.x, m.y + h * .97, m.z); o.scale.setScalar(m.s * 1.9); o.updateMatrix(); caps.setMatrixAt(i, o.matrix);
          m.top = new THREE.Vector3(m.x, m.y + h + m.s * 1.1, m.z);
          if (m.node) c.set('#c5e36b').multiplyScalar(1.45); else c.setHSL(.21 + m.hue * .07, .8, .2 + m.hue * .14).multiplyScalar(.55 + m.hue * .9);
          caps.setColorAt(i, c); c.set('#c9d1b4').multiplyScalar(m.node ? .8 : .28); stems.setColorAt(i, c);
        });
        stems.instanceColor.needsUpdate = true; caps.instanceColor.needsUpdate = true; scene.add(stems, caps); }
      { const nodes = sh.filter(m => m.node), small = sh.filter(m => !m.node && m.hue > .55);
        const a = new Float32Array(nodes.length * 3); nodes.forEach((m, i) => a.set([m.top.x, m.top.y - .1, m.top.z], i * 3));
        const b = new Float32Array(small.length * 3); small.forEach((m, i) => b.set([m.top.x, m.top.y - .05, m.top.z], i * 3));
        const ph = pts(a, null, 1.3, .38); ph.material.color.set('#b6e35a'); const ps = pts(b, null, .45, .25); ps.material.color.set('#8fd14f'); }
      const labels = sh.filter(m => m.node).map(m => {
        const c = document.createElement('canvas'); c.width = 640; c.height = 96; const g = c.getContext('2d');
        g.font = '500 38px "JetBrains Mono", ui-monospace, monospace'; g.fillStyle = 'rgba(245,239,226,.96)'; g.fillText(m.label.toUpperCase(), 10, 60);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, fog: false }));
        s.center.set(0, .5); s.scale.set(2.6, .39, 1); s.position.copy(m.top).add(new THREE.Vector3(.28, .3, 0)); scene.add(s); return s;
      });

      const edges = []; { const seen = new Set();
        sh.forEach((a, i) => {
          sh.map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.z - b.z) })).filter(o => o.j !== i && o.d < (a.node ? 7.5 : 4.2)).sort((p, q) => p.d - q.d).slice(0, a.node ? 4 : 2).forEach(({ j, d }) => {
            const key = i < j ? i + '-' + j : j + '-' + i; if (seen.has(key)) return; seen.add(key);
            const b = sh[j], nx = -(b.z - a.z) / d, nz = (b.x - a.x) / d, amp = (rnd() - .5) * d * .45, P = [];
            for (let k = 0; k <= 14; k++) { const t = k / 14, w = Math.sin(t * Math.PI) * amp + Math.sin(t * Math.PI * 3) * amp * .15, x = a.x + (b.x - a.x) * t + nx * w, z = a.z + (b.z - a.z) * t + nz * w; P.push(new THREE.Vector3(x, H(x, z) + .035, z)); }
            edges.push({ P, z: Math.max(a.z, b.z), hot: a.node || b.node });
          });
        });
        edges.sort((p, q) => q.z - p.z); }
      const ends = []; let lineGeo, lineMat;
      { const pos = [], col = [], c = new THREE.Color();
        edges.forEach(e => {
          c.set(e.hot ? '#d8f08a' : '#8fb64e').multiplyScalar(e.hot ? 2.0 : 1.05);
          for (let k = 0; k < e.P.length - 1; k++) { const a = e.P[k], b = e.P[k + 1]; pos.push(a.x, a.y, a.z, b.x, b.y, b.z); col.push(c.r, c.g, c.b, c.r, c.g, c.b); }
          for (let f = 0; f < 2; f++) { const k = 2 + Math.floor(rnd() * 10), a = e.P[k], ang = rnd() * 6.28, l = .15 + rnd() * .35, x = a.x + Math.cos(ang) * l, z = a.z + Math.sin(ang) * l; pos.push(a.x, a.y, a.z, x, H(x, z) + .035, z); col.push(c.r * .5, c.g * .5, c.b * .5, 0, 0, 0); }
          ends.push(pos.length / 3);
        });
        lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending });
        scene.add(new THREE.LineSegments(lineGeo, lineMat)); lineGeo.setDrawRange(0, 0); }

      const NP = 160, pul = [], pp = new Float32Array(NP * 3);
      const pulses = pts(pp, null, .2, 1); pulses.material.color.set('#f0ffd0').multiplyScalar(2.6);
      for (let i = 0; i < NP; i++) pul.push({ e: 0, t: Math.random(), v: .15 + Math.random() * .35, f: Math.random() < .5 });
      const NS = 700, sp = new Float32Array(NS * 3), sv = [];
      for (let i = 0; i < NS; i++) { sp.set([(rnd() - .5) * 50, rnd() * 9, 26 - rnd() * 200], i * 3); sv.push(.05 + rnd() * .15, rnd() * 6.28); }
      const spores = pts(sp, null, .06, .55); spores.material.color.set('#dfe8cc');
      const NF = 140, fp = new Float32Array(NF * 3), fc = new Float32Array(NF * 3), fv = [];
      for (let i = 0; i < NF; i++) { const z = 26 - rnd() * 190, x = PX(z) + (rnd() - .5) * 16; fp.set([x, H(x, z) + .3 + rnd() * 2.6, z], i * 3); fv.push(.6 + rnd() * 1.6, rnd() * 6.28); }
      const flies = pts(fp, fc, .26);

      const V = (x, y, z) => new THREE.Vector3(x, y + H(x, z), z);
      const posC = new THREE.CatmullRomCurve3([V(0, 4.6, 40), V(.4, 4.1, 31), V(PX(22), 3.1, 22), V(PX(12), 1.6, 12), V(PX(2), 1.15, 2), V(PX(-20), 1.05, -20), V(PX(-45), 1.1, -45), V(PX(-70), 1.05, -70), V(PX(-95), 1.1, -95), V(PX(-120), 1.05, -120), V(PX(-148), 1.1, -148)]);
      const lookC = new THREE.CatmullRomCurve3([V(0, 2.4, 18), V(0, 1.8, 10), V(PX(12), .6, 8), V(PX(2), .35, -2), V(PX(-10), .3, -12), V(PX(-32), .3, -34), V(PX(-57), .3, -59), V(PX(-82), .3, -84), V(PX(-107), .3, -109), V(PX(-132), .3, -134), V(PX(-162), .3, -162)]);

      let composer = null, bloom = null;
      if (EC) { composer = new EC(renderer); composer.addPass(new RP(scene, camera)); bloom = new UBP(new THREE.Vector2(128, 128), .7, .55, .82); composer.addPass(bloom); composer.addPass(new OP()); }
      let W = 0, Hh = 0;
      const fit = () => { const w = this.clientWidth, h = this.clientHeight; if (!w || !h || (w === W && h === Hh)) return; W = w; Hh = h; renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); bloom && bloom.setSize(Math.round(w * dpr / 2), Math.round(h * dpr / 2)); } camera.aspect = w / h; camera.updateProjectionMatrix(); };
      this._ro = new ResizeObserver(fit); this._ro.observe(this); fit();
      let mx = 0, my = 0, tmx = 0, tmy = 0;
      this._pm = e => { tmx = e.clientX / window.innerWidth * 2 - 1; tmy = e.clientY / window.innerHeight * 2 - 1; };
      window.addEventListener('pointermove', this._pm, { passive: true });

      let cur = this.progress(), last = performance.now(), t0 = last, frames = 0, ft = 16, qn = 0, quality = 2;
      const look = new THREE.Vector3();
      const tick = (now) => {
        cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(tick); if (this._dead) return;
        now = performance.now();
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (document.hidden || !this.offsetParent) return; fit(); if (!W) return;
        ft = ft * .92 + dt * 1000 * .08; if (++qn > 90 && ft > 24 && quality > 0) { quality--; qn = 0; if (quality === 1) { dpr = 1; renderer.setPixelRatio(1); W = 0; fit(); } else { composer = null; } }
        const time = (now - t0) / 1000, intro = Math.min(1, time / 3.5);
        this._calm += (this._calmT - this._calm) * .05;
        cur += (this.progress() - cur) * .06;
        mx += (tmx - mx) * .04; my += (tmy - my) * .04;
        const tt = Math.max(0, Math.min(1, cur * .97 + .012 * (1 - this._calm) * (1 - Math.cos(time * .12))));
        camera.position.copy(posC.getPointAt(tt)); camera.position.x += mx * .35; camera.position.y -= my * .18;
        look.copy(lookC.getPointAt(Math.min(1, tt + .001))); look.x += mx * .9; look.y -= my * .45; camera.lookAt(look);
        const reveal = Math.min(intro, .06 + cur * 1.05), ei = Math.max(0, Math.min(edges.length, Math.floor(reveal * edges.length)));
        lineGeo.setDrawRange(0, ei ? ends[ei - 1] : 0);
        const gate = Math.max(0, Math.min(1, (cur - .1) / .06)); labels.forEach(s => { const d = camera.position.distanceTo(s.position); s.material.opacity = gate * Math.max(0, Math.min(1, (22 - d) / 8)); });
        const sp1 = 1 + this._calm * 2.5;
        for (let i = 0; i < NP; i++) {
          const u = pul[i]; u.t += u.v * dt * sp1;
          if (u.t >= 1 || u.e >= ei) { u.t = 0; u.e = ei ? Math.floor(Math.random() * ei) : 0; u.f = Math.random() < .5; }
          const P = edges[u.e].P, x = (u.f ? u.t : 1 - u.t) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(x)), f = x - k;
          if (!ei) { pp[i * 3 + 1] = -99; continue; }
          pp[i * 3] = P[k].x + (P[k + 1].x - P[k].x) * f; pp[i * 3 + 1] = P[k].y + (P[k + 1].y - P[k].y) * f + .02; pp[i * 3 + 2] = P[k].z + (P[k + 1].z - P[k].z) * f;
        }
        pulses.geometry.attributes.position.needsUpdate = true;
        for (let i = 0; i < NS; i++) { const j = i * 3; sp[j + 1] += sv[i * 2] * dt * .35; sp[j] += Math.sin(time * .4 + sv[i * 2 + 1]) * dt * .05; if (sp[j + 1] > 9) sp[j + 1] = 0; }
        spores.geometry.attributes.position.needsUpdate = true;
        for (let i = 0; i < NF; i++) { const b = .15 + Math.pow(Math.max(0, Math.sin(time * fv[i * 2] + fv[i * 2 + 1])), 6) * 2.6; fc[i * 3] = b * .7; fc[i * 3 + 1] = b; fc[i * 3 + 2] = b * .35; fp[i * 3 + 1] += Math.sin(time * .7 + fv[i * 2 + 1]) * dt * .08; }
        flies.geometry.attributes.color.needsUpdate = true; if (frames % 2 === 0) flies.geometry.attributes.position.needsUpdate = true;
        if (bloom) bloom.strength = .7 + this._calm * .5;
        scene.fog.density = .055 - this._calm * .012;
        if (composer) composer.render(); else renderer.render(scene, camera);
        if (++frames === 2) this._ready();
      };
      this._raf = requestAnimationFrame(tick);
      this._wd = setInterval(() => { if (!this._dead && performance.now() - last > 80) tick(performance.now()); }, 40);
    }
  }
  customElements.define('hypha-floor', HyphaForest);
})();
