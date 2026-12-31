/* MathSpace — Har bir mavzu uchun osondan qiyinga 100 ta misol generatori */
// ---------- MATH HELPERS ----------
    function gcd(a, b) {
      a = Math.abs(Math.round(a));
      b = Math.abs(Math.round(b));
      while (b !== 0) { const tmp = b; b = a % b; a = tmp; }
      return a || 1;
    }
    function lcm(a, b) {
      return Math.abs(Math.round(a * b)) / gcd(a, b);
    }

    function createRng(seedStr) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return function () {
        h += 0x6D2B79F5;
        let t = h;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function randInt(rng, min, max) {
      return Math.floor(rng() * (max - min + 1)) + min;
    }

    // ---------- 100 GRADED EXAMPLES GENERATOR PER TOPIC ----------
    const ex100Cache = new Map();

    function generate100Examples(topic, forcedCount) {
      const totalCount = forcedCount || (typeof getPlanExampleCount === 'function' ? getPlanExampleCount() : 100);
      const cacheKey = `${topic.id}_${totalCount}`;
      if (ex100Cache.has(cacheKey)) return ex100Cache.get(cacheKey);
      const rng = createRng(topic.id);
      const list = [];
      const easyCut = Math.round(totalCount * 0.35);
      const medCut = Math.round(totalCount * 0.70);

      for (let i = 1; i <= totalCount; i++) {
        const tier = i <= easyCut ? 'easy' : (i <= medCut ? 'medium' : 'hard');
        const ex = buildSectionExample(topic.sectionId, tier, i, rng);
        list.push({ num: i, tier, q: ex.q, ans: ex.ans, steps: ex.steps });
      }
      ex100Cache.set(cacheKey, list);
      return list;
    }

    function buildSectionExample(secId, tier, i, rng) {
      const k = tier === 'easy' ? 1 : (tier === 'medium' ? 2 : 3);
      switch (secId) {
        case 'alg-1': {
          if (k === 1) {
            const a = randInt(rng, 12, 95), b = randInt(rng, 11, 88);
            if (i % 2 === 0) return { q: `Hisoblang: ${a} + ${b}`, ans: `${a + b}`, steps: `${a} + ${b} = ${a + b}` };
            const x = Math.max(a, b), y = Math.min(a, b);
            return { q: `Hisoblang: ${x} − ${y}`, ans: `${x - y}`, steps: `${x} − ${y} = ${x - y}` };
          }
          if (k === 2) {
            const a = randInt(rng, 12, 40), b = randInt(rng, 4, 15), c = randInt(rng, 10, 60);
            return { q: `Hisoblang: ${a} · ${b} + ${c}`, ans: `${a * b + c}`, steps: `1) ${a}·${b} = ${a * b};  2) ${a * b} + ${c} = ${a * b + c}` };
          }
          const a = randInt(rng, 10, 35), b = randInt(rng, 3, 12), d = randInt(rng, 2, 9), qv = randInt(rng, 5, 25);
          const dividend = d * qv;
          return { q: `Amallar tartibini saqlab hisoblang: (${a} + ${b}) · ${d} − ${dividend} : ${d}`, ans: `${(a + b) * d - qv}`, steps: `1) ${a}+${b}=${a + b}; 2) ${a + b}·${d}=${(a + b) * d}; 3) ${dividend}:${d}=${qv}; 4) ${(a + b) * d}−${qv}=${(a + b) * d - qv}` };
        }
        case 'alg-2': {
          if (k === 1) {
            const a = randInt(rng, 12, 48), b = randInt(rng, 10, 40);
            const g = gcd(a, b);
            return { q: `EKUB(${a}, ${b}) ni toping.`, ans: `${g}`, steps: `Evklid algoritmi bilan eng katta umumiy bo‘luvchi: ${g}` };
          }
          if (k === 2) {
            const a = randInt(rng, 8, 30), b = randInt(rng, 6, 28);
            const l = lcm(a, b), g = gcd(a, b);
            return { q: `EKUK(${a}, ${b}) ni toping.`, ans: `${l}`, steps: `EKUB=${g} → EKUK = (${a}·${b})/${g} = ${l}` };
          }
          const p = [2, 3, 5][randInt(rng, 0, 2)], e1 = randInt(rng, 1, 3), q2 = [3, 5, 7][randInt(rng, 0, 2)];
          const num = Math.pow(p, e1) * (q2 === p ? 11 : q2);
          const realQ = q2 === p ? 11 : q2;
          const cnt = (e1 + 1) * 2;
          return { q: `${num} sonining barcha natural bo‘luvchilari sonini toping.`, ans: `${cnt}`, steps: `${num} = ${p}^${e1} · ${realQ}^1 → (${e1}+1)(1+1) = ${cnt}` };
        }
        case 'alg-3': {
          const d1 = randInt(rng, 2, 6 + k * 2), d2 = randInt(rng, 2, 6 + k * 2);
          const n1 = randInt(rng, 1, d1 * k), n2 = randInt(rng, 1, d2 * k);
          if (k === 3 && i % 2 === 0) {
            const num = n1 * d2, den = d1 * n2, g = gcd(num, den);
            return { q: `Hisoblang: (${n1}/${d1}) : (${n2}/${d2})`, ans: `${num / g}/${den / g}`, steps: `(${n1}/${d1})·(${d2}/${n2}) = ${num}/${den} = ${num / g}/${den / g}` };
          }
          const num = n1 * d2 + n2 * d1, den = d1 * d2, g = gcd(num, den);
          return { q: `Qo‘shing va qisqartiring: ${n1}/${d1} + ${n2}/${d2}`, ans: `${num / g}/${den / g}`, steps: `(${n1 * d2}+${n2 * d1})/${den} = ${num}/${den} = ${num / g}/${den / g}` };
        }
        case 'alg-4': {
          const p = [5, 10, 12, 15, 20, 25, 30, 40, 60, 75][randInt(rng, 0, 9)];
          const base = randInt(rng, 2, 20 * k) * 10;
          if (k === 1) return { q: `${base} sonining ${p}% ini toping.`, ans: `${(base * p) / 100}`, steps: `${base} · ${p}/100 = ${(base * p) / 100}` };
          if (k === 2) {
            const inc = base + (base * p) / 100;
            return { q: `${base} so‘mlik mahsulot ${p}% ga qimmatlashdi. Yangi narxi qancha?`, ans: `${inc} so‘m`, steps: `${base} · (1 + ${p}/100) = ${inc}` };
          }
          const val = (base * p) / 100;
          return { q: `${p}% i ${val} ga teng bo‘lgan sonni toping.`, ans: `${base}`, steps: `${val} · 100 / ${p} = ${base}` };
        }
        case 'alg-5': {
          const a = randInt(rng, 2, 9 + k * 2), b = randInt(rng, 2, 9 + k * 2), m = randInt(rng, 2, 7 + k * 3);
          return { q: `Proporsiyadan x ni toping: ${a} : ${b} = x : ${b * m}`, ans: `${a * m}`, steps: `x = (${a} · ${b * m}) / ${b} = ${a * m}` };
        }
        case 'alg-6': {
          const a = randInt(rng, -15 * k, 15 * k), b = randInt(rng, -15 * k, 15 * k);
          if (k === 1) return { q: `Hisoblang: (${a}) + (${b})`, ans: `${a + b}`, steps: `${a} + (${b}) = ${a + b}` };
          if (k === 2) return { q: `Hisoblang: (${a}) − (${b})`, ans: `${a - b}`, steps: `${a} + (${-b}) = ${a - b}` };
          return { q: `Modulni hisoblang: |${a} − (${b})| + |${b}|`, ans: `${Math.abs(a - b) + Math.abs(b)}`, steps: `|${a - b}| + ${Math.abs(b)} = ${Math.abs(a - b) + Math.abs(b)}` };
        }
        case 'alg-7': {
          if (k === 1) {
            const a = randInt(rng, 2, 12);
            return { q: `Hisoblang: √${a * a} + ${a}²`, ans: `${a + a * a}`, steps: `√${a * a} = ${a}; ${a}² = ${a * a}; yig‘indi = ${a + a * a}` };
          }
          if (k === 2) {
            const m = randInt(rng, 2, 5), n = randInt(rng, 1, 4);
            return { q: `Soddalashtiring: 2^${m} · 2^${n}`, ans: `${Math.pow(2, m + n)}`, steps: `2^(${m}+${n}) = 2^${m + n} = ${Math.pow(2, m + n)}` };
          }
          const a = randInt(rng, 2, 6), b = randInt(rng, 2, 10);
          return { q: `Hisoblang: √(${a * a * b}) · √${b}`, ans: `${a * b}`, steps: `${a}√${b} · √${b} = ${a}·${b} = ${a * b}` };
        }
        case 'alg-8': {
          const a = randInt(rng, 2, 8 * k), x = randInt(rng, 1, 5 + k);
          if (k === 1) return { q: `x = ${x} da ifoda qiymatini toping: ${a}x + ${a + 3}`, ans: `${a * x + a + 3}`, steps: `${a}·${x} + ${a + 3} = ${a * x + a + 3}` };
          if (k === 2) return { q: `Qavsni oching: (x + ${a})²`, ans: `x² + ${2 * a}x + ${a * a}`, steps: `x² + 2·${a}·x + ${a}² = x² + ${2 * a}x + ${a * a}` };
          return { q: `Hisoblang: (${x + a})² − (${x})²`, ans: `${(x + a) * (x + a) - x * x}`, steps: `(${x + a}−${x})(${x + a}+${x}) = ${a}·${2 * x + a} = ${(x + a) * (x + a) - x * x}` };
        }
        case 'alg-9': {
          const a = randInt(rng, 2, 6 + k * 2), x = randInt(rng, -5 * k, 8 * k), b = randInt(rng, -12, 15);
          const c = a * x + b;
          const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
          return { q: `Tenglamani yeching: ${a}x ${bStr} = ${c}`, ans: `x = ${x}`, steps: `${a}x = ${c} − (${b}) = ${c - b} → x = ${x}` };
        }
        case 'alg-10': {
          const r1 = randInt(rng, -4 * k, 5 * k), r2 = randInt(rng, -3 * k, 6 * k);
          const sum = r1 + r2, prod = r1 * r2;
          const bPart = sum === 0 ? '' : (sum > 0 ? `− ${sum}x` : `+ ${Math.abs(sum)}x`);
          const cPart = prod === 0 ? '' : (prod > 0 ? `+ ${prod}` : `− ${Math.abs(prod)}`);
          const D = sum * sum - 4 * prod;
          return { q: `Kvadrat tenglamani yeching: x² ${bPart} ${cPart} = 0`, ans: `x₁=${r1}, x₂=${r2}`, steps: `D = ${D}, √D = ${Math.abs(r1 - r2)} → ildizlar ${r1} va ${r2}` };
        }
        case 'alg-11': {
          const x = randInt(rng, -3 * k, 7 * k), y = randInt(rng, -2 * k, 6 * k);
          const m = k === 1 ? 1 : randInt(rng, 2, 4);
          return { q: `Sistemani yeching: { x + y = ${x + y};  ${m}x − y = ${m * x - y} }`, ans: `(${x}; ${y})`, steps: `Qo‘shish usuli: (${m + 1})x = ${(m + 1) * x} → x=${x}, y=${y}` };
        }
        case 'alg-12': {
          const a = randInt(rng, 2, 5 + k), x0 = randInt(rng, -4 * k, 8 * k), b = randInt(rng, -10, 10);
          const c = a * x0 + b;
          const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
          if (k === 3) {
            return { q: `Tengsizlikni yeching: −${a}x ${bStr} > ${-a * x0 + b}`, ans: `x < ${x0}`, steps: `−${a}x > ${-a * x0} → manfiyga bo‘lganda ishora o‘zgaradi: x < ${x0}` };
          }
          return { q: `Tengsizlikni yeching: ${a}x ${bStr} ≥ ${c}`, ans: `x ≥ ${x0}`, steps: `${a}x ≥ ${c - b} → x ∈ [${x0}; +∞)` };
        }
        case 'alg-13': {
          const a = randInt(rng, 1, 3 + k), b = randInt(rng, -6, 6), x = randInt(rng, -3, 5 + k);
          if (k === 1) return { q: `f(x) = ${a}x + (${b}) bo‘lsa, f(${x}) ni toping.`, ans: `${a * x + b}`, steps: `f(${x}) = ${a}·(${x}) + (${b}) = ${a * x + b}` };
          const y = a * x * x + b * x;
          return { q: `f(x) = ${a}x² + (${b})x bo‘lsa, f(${x}) qiymatini toping.`, ans: `${y}`, steps: `${a}·${x * x} + (${b})·${x} = ${y}` };
        }
        case 'alg-14': {
          const a1 = randInt(rng, 1, 12), d = randInt(rng, 2, 7 + k * 2), n = randInt(rng, 4, 8 + k * 4);
          const an = a1 + (n - 1) * d;
          if (k < 3) return { q: `Arifmetik progressiyada a₁=${a1}, d=${d}. a_${n} ni toping.`, ans: `${an}`, steps: `a_${n} = ${a1} + (${n}−1)·${d} = ${an}` };
          const sn = ((a1 + an) * n) / 2;
          return { q: `Arifmetik progressiyada a₁=${a1}, d=${d}. Dastlabki ${n} ta had yig‘indisi S_${n} ni toping.`, ans: `${sn}`, steps: `a_${n}=${an} → S_${n} = (${a1}+${an})·${n}/2 = ${sn}` };
        }
        case 'alg-15': {
          if (k < 3) {
            const b = randInt(rng, 2, 5), p = randInt(rng, 2, 5);
            return { q: `Hisoblang: log_${b}(${Math.pow(b, p)})`, ans: `${p}`, steps: `${b}^${p} = ${Math.pow(b, p)} bo‘lgani uchun logarifm = ${p}` };
          }
          const angles = [[30, '1/2', '√3/2'], [45, '√2/2', '√2/2'], [60, '√3/2', '1/2']];
          const [ang, sv, cv] = angles[randInt(rng, 0, 2)];
          return { q: `sin²${ang}° + cos²${ang}° − 1 + 2·sin${ang}° ni soddalashtiring.`, ans: `${sv === '1/2' ? '1' : sv === '√2/2' ? '√2' : '√3'}`, steps: `Asosiy ayniyat: sin²+cos²=1, 1−1=0 → 2·(${sv})` };
        }
        case 'alg-16': {
          if (k === 1) {
            const a = randInt(rng, 1, 6), b = randInt(rng, -4, 6), c = randInt(rng, -4, 6), d = randInt(rng, 1, 6);
            return { q: `2×2 determinantni toping: | ${a}  ${b} ; ${c}  ${d} |`, ans: `${a * d - b * c}`, steps: `${a}·${d} − (${b})·(${c}) = ${a * d - b * c}` };
          }
          const c = randInt(rng, 2, 8), p = randInt(rng, 2, 5), x = randInt(rng, 1, 3);
          if (k === 2) return { q: `f(x) = ${c}x^${p} bo‘lsa, f'(${x}) ni toping.`, ans: `${c * p * Math.pow(x, p - 1)}`, steps: `f'(x) = ${c * p}x^${p - 1} → f'(${x}) = ${c * p * Math.pow(x, p - 1)}` };
          const b = randInt(rng, 2, 6);
          return { q: `Aniq integralni hisoblang: ∫₀^${b} ${2 * c}x dx`, ans: `${c * b * b}`, steps: `[${c}x²]₀^${b} = ${c}·${b * b} = ${c * b * b}` };
        }
        case 'geo-1': {
          const a = randInt(rng, 15, 160);
          if (k === 1) return { q: `Qo‘shni burchaklardan biri ${a}°. Ikkinchisini toping.`, ans: `${180 - a}°`, steps: `180° − ${a}° = ${180 - a}°` };
          if (k === 2) {
            const c = randInt(rng, 10, 80);
            return { q: `Burchak bissektrisasi bilan ${c}° hosil qildi. Butun burchak qancha?`, ans: `${2 * c}°`, steps: `2 · ${c}° = ${2 * c}°` };
          }
          return { q: `To‘g‘ri burchakning bir qismi ${Math.min(a, 75)}°. Qolgan qismini toping.`, ans: `${90 - Math.min(a, 75)}°`, steps: `90° − ${Math.min(a, 75)}° = ${90 - Math.min(a, 75)}°` };
        }
        case 'geo-2': {
          const a = randInt(rng, 25, 75), b = randInt(rng, 25, 75);
          if (k === 1) return { q: `Uchburchakning 2 burchagi ${a}° va ${b}°. 3-burchakni toping.`, ans: `${180 - a - b}°`, steps: `180° − (${a}° + ${b}°) = ${180 - a - b}°` };
          const base = randInt(rng, 6, 18) * 2;
          if (k === 2) return { q: `Uchburchak asosi ${base} sm. O‘rta chiziq uzunligini toping.`, ans: `${base / 2} sm`, steps: `m = ${base} / 2 = ${base / 2} sm` };
          const top = randInt(rng, 20, 120) & ~1;
          return { q: `Teng yonli uchburchakning uch burchagi ${top}°. Asos burchagini toping.`, ans: `${(180 - top) / 2}°`, steps: `(180° − ${top}°) / 2 = ${(180 - top) / 2}°` };
        }
        case 'geo-3': {
          const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
          const [t1, t2, t3] = triples[randInt(rng, 0, triples.length - 1)];
          const s = randInt(rng, 1, k + 2);
          const a = t1 * s, b = t2 * s, c = t3 * s;
          if (k === 1) return { q: `Katetlari ${a} sm va ${b} sm. Gipotenuza uzunligini toping.`, ans: `${c} sm`, steps: `c = √(${a}²+${b}²) = √${c * c} = ${c} sm` };
          return { q: `Katetlari ${a} sm va ${b} sm bo‘lgan uchburchak yuzasi va perimetrini toping.`, ans: `S=${(a * b) / 2} sm², P=${a + b + c} sm`, steps: `c=${c}; S=${a}·${b}/2=${(a * b) / 2}; P=${a}+${b}+${c}=${a + b + c}` };
        }
        case 'geo-4': {
          const a = randInt(rng, 3, 12 * k), b = randInt(rng, 4, 14 * k);
          if (k === 1) return { q: `To‘g‘ri to‘rtburchak tomonlari ${a} va ${b} sm. Yuzasini toping.`, ans: `${a * b} sm²`, steps: `S = ${a} · ${b} = ${a * b} sm²` };
          if (k === 2) return { q: `Romb diagonallari ${a * 2} sm va ${b * 2} sm. Yuzasini toping.`, ans: `${a * b * 2} sm²`, steps: `S = (${a * 2}·${b * 2})/2 = ${a * b * 2} sm²` };
          const h = randInt(rng, 3, 10);
          return { q: `Trapetsiya asoslari ${a} sm va ${b} sm, balandligi ${h} sm. Yuzasini toping.`, ans: `${((a + b) * h) / 2} sm²`, steps: `S = (${a}+${b})/2 · ${h} = ${((a + b) * h) / 2} sm²` };
        }
        case 'geo-5': {
          const n = randInt(rng, 4, 6 + k * 4);
          if (k === 1) return { q: `${n}-burchak ichki burchaklari yig‘indisini toping.`, ans: `${180 * (n - 2)}°`, steps: `180° · (${n} − 2) = ${180 * (n - 2)}°` };
          if (k === 2) return { q: `${n}-burchakning barcha diagonallari sonini toping.`, ans: `${(n * (n - 3)) / 2}`, steps: `${n}·(${n}−3)/2 = ${(n * (n - 3)) / 2}` };
          const nn = [3, 4, 5, 6, 8, 9, 10, 12][randInt(rng, 0, 7)];
          return { q: `Muntazam ${nn}-burchakning bitta ichki burchagini toping.`, ans: `${(180 * (nn - 2)) / nn}°`, steps: `180°(${nn}−2)/${nn} = ${(180 * (nn - 2)) / nn}°` };
        }
        case 'geo-6': {
          const r = randInt(rng, 2, 6 * k);
          if (k === 1) return { q: `Radiusi ${r} sm bo‘lgan aylana uzunligini toping (π da).`, ans: `${2 * r}π sm`, steps: `C = 2π·${r} = ${2 * r}π sm` };
          if (k === 2) return { q: `Radiusi ${r} sm bo‘lgan doira yuzasini toping (π da).`, ans: `${r * r}π sm²`, steps: `S = π·${r}² = ${r * r}π sm²` };
          const ang = [60, 90, 120, 180][randInt(rng, 0, 3)];
          return { q: `r=${r * 6} sm, α=${ang}° sektor yuzasini toping.`, ans: `${((r * 6) * (r * 6) * ang) / 360}π sm²`, steps: `S = π·${(r * 6) ** 2}·(${ang}/360)` };
        }
        case 'geo-7': {
          const ratio = randInt(rng, 2, 4 + k);
          const s1 = randInt(rng, 4, 15);
          if (k < 3) return { q: `O‘xshashlik koeffitsiyenti k=${ratio}, kichik perimetr P₁=${s1} sm. Katta perimetr P₂?`, ans: `${s1 * ratio} sm`, steps: `P₂ = k·P₁ = ${ratio}·${s1} = ${s1 * ratio} sm` };
          return { q: `O‘xshash uchburchaklarda k=${ratio}, S₁=${s1} sm². S₂ ni toping.`, ans: `${s1 * ratio * ratio} sm²`, steps: `S₂ = k²·S₁ = ${ratio * ratio}·${s1} = ${s1 * ratio * ratio} sm²` };
        }
        case 'geo-8': {
          const x1 = randInt(rng, -5, 5), y1 = randInt(rng, -5, 5);
          const dx = randInt(rng, -6, 6), dy = randInt(rng, -6, 6);
          if (k === 1) return { q: `A(${x1}; ${y1}) va B(${x1 + 2 * dx}; ${y1 + 2 * dy}) kesma o‘rtasini toping.`, ans: `(${x1 + dx}; ${y1 + dy})`, steps: `M = (${x1 + dx}; ${y1 + dy})` };
          if (k === 2) return { q: `a=(${x1}; ${y1}) va b=(${dx}; ${dy}) skalyar ko‘paytmasini toping.`, ans: `${x1 * dx + y1 * dy}`, steps: `${x1}·(${dx}) + ${y1}·(${dy}) = ${x1 * dx + y1 * dy}` };
          const s = randInt(rng, 1, 3);
          return { q: `(${x1}; ${y1}) va (${x1 + 3 * s}; ${y1 + 4 * s}) nuqtalar orasidagi masofani toping.`, ans: `${5 * s}`, steps: `√((${3 * s})²+(${4 * s})²) = ${5 * s}` };
        }
        case 'geo-9': {
          const a = randInt(rng, 2, 6 + k * 2);
          if (k === 1) return { q: `Qirrasi ${a} sm bo‘lgan kub hajmi va sirt yuzasini toping.`, ans: `V=${a ** 3} sm³, S=${6 * a * a} sm²`, steps: `V=${a}³=${a ** 3}; S=6·${a}²=${6 * a * a}` };
          const b = randInt(rng, 2, 9), c = randInt(rng, 2, 9);
          if (k === 2) return { q: `Parallelepiped o‘lchamlari ${a}×${b}×${c} sm. Hajmini toping.`, ans: `${a * b * c} sm³`, steps: `V = ${a}·${b}·${c} = ${a * b * c} sm³` };
          const h = randInt(rng, 1, 6) * 3;
          return { q: `Asos yuzasi ${a * b} sm², balandligi ${h} sm bo‘lgan piramida hajmini toping.`, ans: `${(a * b * h) / 3} sm³`, steps: `V = ⅓ · ${a * b} · ${h} = ${(a * b * h) / 3} sm³` };
        }
        default: {
          const r = randInt(rng, 2, 5 + k), h = randInt(rng, 1, 4) * 3;
          if (k === 1) return { q: `Silindr: r=${r} sm, h=${h} sm. Hajmini toping.`, ans: `${r * r * h}π sm³`, steps: `V = π·${r}²·${h} = ${r * r * h}π sm³` };
          if (k === 2) return { q: `Konus: r=${r} sm, h=${h} sm. Hajmini toping.`, ans: `${(r * r * h) / 3}π sm³`, steps: `V = ⅓π·${r}²·${h} = ${(r * r * h) / 3}π sm³` };
          const R = randInt(rng, 1, 4) * 3;
          return { q: `Shar radiusi R=${R} sm. Sirti va hajmini toping.`, ans: `S=${4 * R * R}π sm², V=${(4 * R * R * R) / 3}π sm³`, steps: `S=4πR²; V=4/3πR³` };
        }
      }
    }
