// GPU-accelerated photorealistic champagne silk & motion engine.
// Loads the studio champagne satin photograph as a WebGL texture and adds:
//   - Subtle, heavy silk-breeze UV displacement masked strictly to the fabric
//   - Interactive cursor-tracking warm champagne/copper specular sheen
//   - Scroll-linked parallax depth separation against the chocolate bar & fragments
//   - Anti-banding film dither for smooth velvety espresso shadows
//   - Graceful CSS fallback using the same WebP image when WebGL is unavailable

const SILK_URL = '/images/hero/champagne-silk-bg.webp';

const VS = `
attribute vec2 aPos;
varying vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FS = `
precision highp float;
uniform sampler2D uTex;
uniform float uAspect;
uniform float uTexAspect;
uniform float uTime;
uniform float uScroll;
uniform float uPortrait;
uniform vec2 uPointer;
uniform vec2 uBarCenter;
uniform vec2 uBarHalf;
uniform float uBarAngle;
varying vec2 vUV;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Compute aspect-preserving cover UV with responsive focal framing.
vec2 coverUV(vec2 uv, float viewAspect, float texAspect, vec2 focal) {
  vec2 scale = vec2(1.0);
  if (viewAspect > texAspect) {
    scale.y = texAspect / viewAspect;
  } else {
    scale.x = viewAspect / texAspect;
  }
  return (uv - focal) * scale + focal;
}

void main() {
  // Flip Y because HTML image coordinates start at top-left.
  vec2 screenUV = vec2(vUV.x, 1.0 - vUV.y);

  // Subtle responsive focal framing so desktop shows full sweep and
  // tablet/mobile frame the flowing satin curve right behind the bar.
  vec2 focalDesk = vec2(0.50, 0.50);
  vec2 focalPort = vec2(0.72, 0.52);
  vec2 focal = mix(focalDesk, focalPort, uPortrait);

  vec2 uv = coverUV(screenUV, uAspect, uTexAspect, focal);
  // Gently zoom out slightly on narrow portrait screens so silk weaves smoothly across the bar.
  uv = mix(uv, (uv - vec2(0.68, 0.45)) * 1.16 + vec2(0.68, 0.45), uPortrait);

  // Subtle parallax drift of the silk layer against foreground product.
  uv.x -= uPointer.x * 0.010 * (1.0 - 0.5 * uPortrait);
  uv.y -= uPointer.y * 0.007 + uScroll * 0.028;

  // Sample once to build a smooth mask isolating the champagne silk from espresso bg.
  float inBounds = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec3 baseSample = texture2D(uTex, clamp(uv, 0.002, 0.998)).rgb * inBounds;
  float luma = dot(baseSample, vec3(0.299, 0.587, 0.114));
  float silkMask = smoothstep(0.085, 0.28, luma);

  // Delicate organic breathing cloth ripple (ONLY on the silk fabric itself).
  float wave1 = sin(uv.x * 7.5 + uv.y * 3.8 - uTime * 0.58);
  float wave2 = cos(uv.y * 9.0 - uv.x * 4.2 + uTime * 0.44);
  float wave3 = sin((uv.x * 13.0 - uv.y * 6.5) + uTime * 0.35);
  vec2 ripple = vec2(
    wave1 * 0.0030 + wave3 * 0.0011,
    wave2 * 0.0032 - wave3 * 0.0009
  ) * silkMask;

  vec2 warpedUV = uv + ripple;
  float edgeFade = smoothstep(0.0, 0.04, warpedUV.x) * smoothstep(1.0, 0.96, warpedUV.x)
                 * smoothstep(0.0, 0.04, warpedUV.y) * smoothstep(1.0, 0.96, warpedUV.y);
  vec3 col = mix(vec3(0.086, 0.039, 0.024), texture2D(uTex, clamp(warpedUV, 0.002, 0.998)).rgb, edgeFade);

  // Softly deepen espresso floor shadows slightly to match brand #160A06-#24140F cleanly.
  float wLuma = dot(col, vec3(0.299, 0.587, 0.114));
  float fabric = smoothstep(0.09, 0.30, wLuma);
  col = mix(col * 0.88, col * vec3(1.01, 0.985, 0.955), fabric);

  // Interactive cursor-tracking studio sheen — warm champagne light glides over the folds!
  vec2 lightPos = mix(vec2(0.70, 0.46), vec2(0.55, 0.32), uPortrait) + uPointer * vec2(0.18, 0.14);
  float distLight = length(vec2((screenUV.x - lightPos.x) * uAspect, screenUV.y - lightPos.y));
  float spot = exp(-distLight * distLight * 3.2);
  float crestMask = smoothstep(0.28, 0.72, wLuma);
  col += vec3(0.115, 0.088, 0.056) * spot * fabric * (0.45 + 0.55 * crestMask);

  // Gentle slow breathing warm studio highlight along the upper silk curve.
  float breathe = 0.5 + 0.5 * sin(uTime * 0.48);
  float upperGlow = exp(-pow(length(vec2((screenUV.x - 0.80) * uAspect, screenUV.y - 0.28)), 2.0) * 3.5);
  col += vec3(0.042, 0.032, 0.020) * upperGlow * breathe * fabric;

  // Soft grounding shadow cast by the chocolate bar onto the real silk behind it.
  vec2 rel = vec2((screenUV.x - (uBarCenter.x - 0.020)) * uAspect, screenUV.y - (uBarCenter.y + 0.026));
  float cs = cos(-uBarAngle), sn = sin(-uBarAngle);
  vec2 rRel = vec2(cs * rel.x - sn * rel.y, sn * rel.x + cs * rel.y);
  float dBar = sdRoundedBox(rRel, vec2(uBarHalf.x * uAspect, uBarHalf.y), 0.022);
  float barShadow = smoothstep(-0.014, 0.072, dBar);
  col *= mix(0.56, 1.0, barShadow);

  // Soft vignette around edges & seamless dark fade under mobile/tablet headline.
  float vigX = smoothstep(0.0, 0.14, screenUV.x);
  float leftKeepDark = mix(1.0, mix(0.45, 1.0, smoothstep(0.0, 0.42, screenUV.x)), (1.0 - uPortrait) * (1.0 - fabric));
  col *= mix(0.76, 1.0, vigX) * leftKeepDark;

  // Smooth anti-banding film dither (removes subtle concentric bands in dark espresso).
  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + fract(uTime * 0.03)) * 43758.5453) - 0.5);
  col += dither * mix(0.010, 0.004, fabric);

  // Seamless portrait/mobile lower fade so headline sits over pure velvety Espresso.
  float portraitBottom = mix(1.0, smoothstep(0.54, 0.30, screenUV.y), uPortrait);
  float portraitTop = mix(1.0, smoothstep(0.0, 0.10, screenUV.y), uPortrait * 0.45);
  float alpha = portraitBottom * portraitTop;

  // Blend smoothly over the deep espresso hero background.
  vec3 espressoBg = vec3(0.086, 0.039, 0.024);
  gl_FragColor = vec4(mix(espressoBg, clamp(col, 0.0, 1.0), alpha), 1.0);
}
`;

function createSilk(canvas, onReady) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: true,
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw Error(msg);
    }
    return sh;
  }

  let program, buffer, texture, vert, frag;
  try {
    vert = compile(gl.VERTEX_SHADER, VS);
    frag = compile(gl.FRAGMENT_SHADER, FS);
    program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw Error(gl.getProgramInfoLog(program));
    }
  } catch (error) {
    console.warn('MELORA silk fallback:', error);
    return null;
  }

  // Fullscreen quad (2 triangles).
  buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  gl.useProgram(program);
  const loc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  // Create WebGL texture placeholder and load real champagne silk photograph.
  texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // Seed 1x1 espresso pixel while image decodes so nothing flashes black.
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([22, 10, 6, 255])
  );

  let ready = false;
  let texAspect = 16 / 9;
  let destroyed = false;

  const img = new Image();
  img.decoding = 'async';
  img.src = SILK_URL;
  img.onload = () => {
    if (destroyed) return;
    texAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    ready = true;
    onReady?.();
  };

  const u = Object.fromEntries(
    [
      'uTex',
      'uAspect',
      'uTexAspect',
      'uTime',
      'uScroll',
      'uPortrait',
      'uPointer',
      'uBarCenter',
      'uBarHalf',
      'uBarAngle',
    ].map((k) => [k, gl.getUniformLocation(program, k)])
  );
  gl.uniform1i(u.uTex, 0);

  return {
    draw(time, px, py, scroll, barRect, canvasRect) {
      if (!ready || !canvasRect.width || !canvasRect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.round(canvasRect.width * dpr);
      const h = Math.round(canvasRect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }

      const aspect = w / h;
      const portrait = Math.max(0, Math.min(1, (1.02 - aspect) / 0.35));

      let bx = 0.69;
      let by = 0.53;
      let bhx = 0.105;
      let bhy = 0.34;
      if (barRect && barRect.width > 0) {
        bx = (barRect.left + barRect.width * 0.5 - canvasRect.left) / canvasRect.width;
        by = (barRect.top + barRect.height * 0.5 - canvasRect.top) / canvasRect.height;
        bhx = (barRect.width * 0.33) / canvasRect.width;
        bhy = (barRect.height * 0.40) / canvasRect.height;
      }

      gl.uniform1f(u.uAspect, aspect);
      gl.uniform1f(u.uTexAspect, texAspect);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uScroll, scroll);
      gl.uniform1f(u.uPortrait, portrait);
      gl.uniform2f(u.uPointer, px, py);
      gl.uniform2f(u.uBarCenter, bx, by);
      gl.uniform2f(u.uBarHalf, bhx, bhy);
      gl.uniform1f(u.uBarAngle, portrait > 0.5 ? 0.22 : 0.26);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    destroy() {
      destroyed = true;
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    },
  };
}

export function mountHeroMotion(root) {
  const stage = root.querySelector('.mh-stage');
  const canvas = root.querySelector('.mh-silk');
  const bar = root.querySelector('.mh-product');
  if (!stage || !canvas) return () => {};

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(pointer:fine)');
  const silk = createSilk(canvas, () => {
    stage.dataset.silk = 'webgl';
  });

  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let raf = 0;
  let visible = true;
  const start = performance.now();
  const objects = Array.from(root.querySelectorAll('[data-depth]'));

  const onPointer = (e) => {
    if (!fine.matches || reduce.matches) return;
    const b = root.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
    ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
  };
  const reset = () => {
    tx = 0;
    ty = 0;
  };
  const contextLost = (e) => {
    e.preventDefault();
    delete stage.dataset.silk;
  };
  canvas.addEventListener('webglcontextlost', contextLost);

  function render(now) {
    const staticMotion = reduce.matches;
    if (visible) {
      const t = staticMotion ? 0 : (now - start) * 0.001;
      px = staticMotion ? 0 : px + (tx - px) * 0.065;
      py = staticMotion ? 0 : py + (ty - py) * 0.065;
      const rootRect = root.getBoundingClientRect();
      const scroll = staticMotion
        ? 0
        : Math.min(1, Math.max(0, -rootRect.top / Math.max(1, root.offsetHeight)));

      if (silk && !canvas.getContext('webgl').isContextLost()) {
        const canvasRect = canvas.getBoundingClientRect();
        const barRect = bar ? bar.getBoundingClientRect() : null;
        silk.draw(t, px, py, scroll, barRect, canvasRect);
      }

      // Smoothly ramp floating motion in after the entrance choreography settles.
      const floatRamp = staticMotion ? 0 : Math.min(1, Math.max(0, (t - 0.7) / 1.2));
      const easedRamp = floatRamp * floatRamp * (3 - 2 * floatRamp);

      objects.forEach((el) => {
        const d = Number(el.dataset.depth) || 0;
        const amp = Number(el.dataset.floatAmp) || 0;
        const speed = Number(el.dataset.floatSpeed) || 0.55;
        const phase = Number(el.dataset.floatPhase) || 0;
        // Main chocolate bar has amp=0 so it stays visually stable; smaller pieces drift gently.
        const floatY = amp > 0 ? Math.sin(t * speed + phase) * amp * easedRamp : 0;
        const floatX = amp > 0 ? Math.cos(t * speed * 0.78 + phase * 1.3) * (amp * 0.38) * easedRamp : 0;
        el.style.setProperty('--mx', `${(px * d * 9 + floatX).toFixed(2)}px`);
        el.style.setProperty('--my', `${(py * d * 5.5 + floatY - scroll * d * 10).toFixed(2)}px`);
        el.style.setProperty('--mr', `${(px * d * 0.7).toFixed(3)}deg`);
      });
    }
    raf = requestAnimationFrame(render);
  }

  const intersection = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
    },
    { rootMargin: '120px' }
  );
  intersection.observe(root);
  root.addEventListener('pointermove', onPointer, { passive: true });
  root.addEventListener('pointerleave', reset);
  raf = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(raf);
    intersection.disconnect();
    root.removeEventListener('pointermove', onPointer);
    root.removeEventListener('pointerleave', reset);
    canvas.removeEventListener('webglcontextlost', contextLost);
    silk?.destroy();
  };
}
