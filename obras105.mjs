// Canoas 51 v10.5 — obras na rua (interdição de faixa com cones, barreiras e sinalizadores)
// Lógica pura, sem Three.js: escolha dos trechos, posição de cada peça e física simples dos cones.
// Peças 3D: Kenney City Kit (Roads), CC0.

export const HIGHWAY = /BR-|Freeway|Rodovia|RS-/i;

// gerador determinístico (mesmas obras em todo aparelho)
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function cum(p) { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); return c; }

// ponto, direção e normal (lado direito do sentido da linha) a uma distância d da via
export function along(p, c, d) {
  let i = 1; while (i < c.length - 1 && c[i] < d) i++;
  const a = p[i - 1], b = p[i], L = (c[i] - c[i - 1]) || 1, t = Math.max(0, Math.min(1, (d - c[i - 1]) / L));
  const dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, dx, dz, nx: dz, nz: -dx, head: Math.atan2(dx, dz) };
}

// curva da via no trecho: soma dos desvios de direção (rad)
function bend(p, c, d0, d1) { let s = 0, prev = null; for (let d = d0; d <= d1; d += 6) { const q = along(p, c, d); if (prev !== null) { let k = q.head - prev; while (k > Math.PI) k -= 2 * Math.PI; while (k < -Math.PI) k += 2 * Math.PI; s += Math.abs(k); } prev = q.head; } return s; }

// escolhe os trechos de obra: ruas comuns (não rodovia, não ponte), pelo menos 2 faixas,
// longe de cruzamentos marcados (j), retas, espalhadas pela cidade e longe dos pontos proibidos
export function pickSites(D, opt = {}) {
  const max = opt.max ?? 14, minGap = opt.minGap ?? 420, len = opt.len ?? 46, avoid = opt.avoid || [], avoidR = opt.avoidR ?? 160;
  const R = rng(opt.seed ?? 105), names = D.roadNames || [];
  const cand = [];
  D.roads.forEach((r, ri) => {
    if (r.fix91 || r.b || !(r.l >= 2) || !(r.w >= 3) || !r.p || r.p.length < 3) return;
    if (!names[r.n] || HIGHWAY.test(names[r.n])) return;
    const c = cum(r.p), total = c[c.length - 1]; if (total < len + 90) return;
    cand.push({ ri, r, c, total, k: R() });
  });
  cand.sort((a, b) => a.k - b.k);
  const out = [];
  for (const cd of cand) {
    if (out.length >= max) break;
    const { r, c, total } = cd;
    // tenta algumas posições no miolo da via
    for (let tr = 0; tr < 4; tr++) {
      const d0 = 45 + R() * (total - len - 90), d1 = d0 + len;
      // longe de nós marcados como cruzamento
      let nearJ = false; if (r.j) for (let i = 0; i < r.p.length; i++) if (r.j[i] && c[i] > d0 - 22 && c[i] < d1 + 22) { nearJ = true; break; }
      if (nearJ) continue;
      if (bend(r.p, c, d0, d1) > 0.18) continue;
      const m = along(r.p, c, (d0 + d1) / 2);
      if (out.some(s => Math.hypot(s.x - m.x, s.z - m.z) < minGap)) continue;
      if (avoid.some(([ax, az]) => Math.hypot(ax - m.x, az - m.z) < avoidR)) continue;
      out.push({ id: out.length, ri: cd.ri, d0, d1, x: m.x, z: m.z, name: names[r.n] || '', side: R() < 0.5 ? 1 : -1, w: r.w, ow: !!r.ow, sw: r.sw || 0 });
      break;
    }
  }
  return out;
}

// peças da obra. frac = posição lateral em relação à meia-largura (0 = eixo, 1 = meio-fio)
// cones em diagonal fechando a faixa da beira (como nas interdições reais), linha reta e saída;
// barreiras nas pontas, sinalizadores piscando e placa de aviso antes da obra
export function layout(site, road) {
  const p = road.p, c = cum(p), w = road.w, items = [];
  // mão única: fecha a faixa da beira; mão dupla: só a faixa de estacionamento, para não bloquear um sentido inteiro
  const l = road.l || 2, inner = site.ow ? (l >= 3 ? 0.4 : 0.25) : (l >= 4 ? 0.5 : 0.7), edge = 0.94, sd = site.side;
  const at = (d, frac) => { const q = along(p, c, d); const o = frac * w * sd; return { x: q.x + q.nx * o, y: q.y, z: q.z + q.nz * o, a: q.head }; };
  const L = site.d1 - site.d0, taper = 12;
  for (let d = 0; d <= L + 0.01; d += 3) {
    let f; if (d < taper) f = edge + (inner - edge) * (d / taper); else if (d > L - taper * 0.6) f = inner + (edge - inner) * ((d - (L - taper * 0.6)) / (taper * 0.6)); else f = inner;
    items.push({ type: 'cone', ...at(site.d0 + d, f) });
  }
  // barreiras atravessadas na faixa fechada, logo depois do começo e antes do fim
  for (const d of [taper + 3, L - taper * 0.6 - 3]) for (const f of [inner + 0.14, (inner + edge) / 2 + 0.06, edge - 0.06]) { const q = at(site.d0 + d, f); items.push({ type: 'barrier', ...q, a: q.a + Math.PI / 2 }); }
  // sinalizadores piscando
  items.push({ type: 'light', ...at(site.d0 + taper + 1, (inner + edge) / 2) });
  items.push({ type: 'light', ...at(site.d0 + L - taper * 0.6 - 1, (inner + edge) / 2) });
  // placa de aviso na calçada, antes da obra (lado da obra)
  const sf = 1 + Math.min(0.5, (site.sw || 2) / (2 * w));
  items.push({ type: 'sign', ...at(Math.max(4, site.d0 - 32), sf) });
  return items;
}

// cone/barreira atingido: velocidade de saída a partir do carro (vx, vz em m/s)
export function kick(item, vx, vz, r = Math.random) {
  const heavy = item.type === 'barrier', sp = Math.hypot(vx, vz);
  const k = heavy ? 0.55 : 0.95;
  item.vx = vx * k + (r() - 0.5) * 3; item.vz = vz * k + (r() - 0.5) * 3;
  item.vy = (heavy ? 1.5 : 3) + Math.min(heavy ? 3 : 7, sp * 0.18);
  item.spin = (r() - 0.5) * (heavy ? 6 : 14); item.flying = true; item.hit = true;
  return heavy ? 0.82 : 0.97; // fator de velocidade que sobra para o carro
}

// passo de física: gravidade, quique no chão e atrito; devolve true quando parou
export function stepFly(it, dt, groundY) {
  if (!it.flying) return true;
  it.vy -= 22 * dt; it.x += it.vx * dt; it.z += it.vz * dt; it.y += it.vy * dt; it.rot = (it.rot || 0) + it.spin * dt; it.tilt = Math.min(Math.PI / 2, (it.tilt || 0) + Math.abs(it.spin) * dt * 0.4);
  if (it.y <= groundY) { it.y = groundY; if (Math.abs(it.vy) > 2.5) { it.vy = -it.vy * 0.3; it.vx *= 0.6; it.vz *= 0.6; it.spin *= 0.5; } else { it.vy = 0; it.vx *= Math.max(0, 1 - 6 * dt); it.vz *= Math.max(0, 1 - 6 * dt); it.spin *= Math.max(0, 1 - 6 * dt); if (Math.hypot(it.vx, it.vz) < 0.15) { it.flying = false; it.vx = it.vz = 0; it.tilt = Math.PI / 2 * (it.type === 'cone' ? 1 : 0.0); return true; } } }
  return false;
}

// cone/barreira volta ao lugar
export function reset(it) { it.x = it.hx; it.y = it.hy; it.z = it.hz; it.rot = 0; it.tilt = 0; it.vx = it.vy = it.vz = 0; it.flying = false; it.hit = false; }
