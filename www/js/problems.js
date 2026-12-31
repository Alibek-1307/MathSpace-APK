/* MathSpace — Har bir mavzu uchun 100 ta hayotiy masala generatori hamda Misollar / Masalalar bo‘limlari */

const prob100Cache = new Map();

function generate100Problems(topic, forcedCount) {
  const totalCount = forcedCount || (typeof getPlanExampleCount === 'function' ? getPlanExampleCount() : 100);
  const cacheKey = `${topic.id}_${totalCount}`;
  if (prob100Cache.has(cacheKey)) return prob100Cache.get(cacheKey);
  const rng = createRng('prob_' + topic.id);
  const list = [];
  const easyCut = Math.round(totalCount * 0.35);
  const medCut = Math.round(totalCount * 0.70);

  for (let i = 1; i <= totalCount; i++) {
    const tier = i <= easyCut ? 'easy' : (i <= medCut ? 'medium' : 'hard');
    const pr = buildSectionProblem(topic.sectionId, tier, i, rng);
    list.push({ num: i, tier, q: pr.q, ans: pr.ans, steps: pr.steps });
  }
  prob100Cache.set(cacheKey, list);
  return list;
}

function buildSectionProblem(secId, tier, i, rng) {
  const k = tier === 'easy' ? 1 : (tier === 'medium' ? 2 : 3);
  const names = ['Aziz', 'Dilnoza', 'Jasur', 'Madina', 'Sardor', 'Zilola', 'Bekzod', 'Nodira', 'Otabek', 'Shahnoza'];
  const name = names[randInt(rng, 0, names.length - 1)];

  switch (secId) {
    case 'alg-1': {
      if (k === 1) {
        const a = randInt(rng, 15, 120), b = randInt(rng, 12, 95);
        if (i % 2 === 0) {
          return {
            q: `${name} kutubxonadan dushanba kuni ${a} bet, seshanba kuni ${b} bet kitob o‘qidi. U ikki kunda jami necha bet o‘qigan?`,
            ans: `${a + b} bet`,
            steps: `Jami = ${a} + ${b} = ${a + b} bet.`
          };
        }
        const total = a + b;
        return {
          q: `Do‘konda ${total} kg olma bor edi. Kun davomida ${a} kg sotildi. Necha kg olma qoldi?`,
          ans: `${b} kg`,
          steps: `Qolgani = ${total} − ${a} = ${b} kg.`
        };
      }
      if (k === 2) {
        const v = randInt(rng, 45, 85), t = randInt(rng, 2, 6), s2 = randInt(rng, 20, 90);
        return {
          q: `Avtomobil ${v} km/soat tezlik bilan ${t} soat yurdi va yana ${s2} km masofa bosdi. Jami qancha yo‘l bosilgan?`,
          ans: `${v * t + s2} km`,
          steps: `1) ${v} · ${t} = ${v * t} km;  2) ${v * t} + ${s2} = ${v * t + s2} km.`
        };
      }
      const p1 = randInt(rng, 4, 15), c1 = randInt(rng, 3, 9), p2 = randInt(rng, 2, 10), c2 = randInt(rng, 2, 8);
      const sum = p1 * c1 + p2 * c2;
      const pay = Math.ceil(sum / 10) * 10 + 20;
      return {
        q: `${name} bozordan ${c1} kg olmani ${p1} ming so‘mdan va ${c2} kg nokni ${p2} ming so‘mdan oldi. U kassaga ${pay} ming so‘m bersa, qancha qaytim oladi?`,
        ans: `${pay - sum} ming so‘m`,
        steps: `1) ${c1}·${p1} + ${c2}·${p2} = ${p1 * c1} + ${p2 * c2} = ${sum} ming;  2) ${pay} − ${sum} = ${pay - sum} ming so‘m.`
      };
    }
    case 'alg-2': {
      if (k === 1) {
        const g = randInt(rng, 4, 12), m = randInt(rng, 2, 7), n = randInt(rng, 2, 7);
        const a = g * m, b = g * n;
        const ans = gcd(a, b);
        return {
          q: `${a} ta daftar va ${b} ta ruchkani eng ko‘p nechta o‘quvchiga teng va qoldiqsiz taqsimlash mumkin?`,
          ans: `${ans} ta o‘quvchiga`,
          steps: `EKUB(${a}, ${b}) = ${ans}.`
        };
      }
      if (k === 2) {
        const t1 = randInt(rng, 6, 18), t2 = randInt(rng, 8, 24);
        const l = lcm(t1, t2);
        return {
          q: `Birinchi avtobus bekatdan har ${t1} daqiqada, ikkinchisi har ${t2} daqiqada jo‘naydi. Ular bir vaqtda jo‘nagach, necha daqiqadan keyin yana birga jo‘naydi?`,
          ans: `${l} daqiqadan keyin`,
          steps: `EKUB(${t1}, ${t2}) = ${gcd(t1, t2)} → EKUK(${t1}, ${t2}) = ${l} daqiqa.`
        };
      }
      const n = randInt(rng, 10, 45) * 12;
      const g = gcd(n, 36);
      const l = lcm(n, 36);
      return {
        q: `Ikki g‘ildirakli mexanizmning katta tishlisi ${n} ta, kichigi 36 ta tishga ega. Ular dastlabki holatga qaytishi uchun katta g‘ildirak necha marta to‘liq aylanishi kerak?`,
        ans: `${l / n} marta`,
        steps: `EKUK(${n}, 36) = ${l} (tish). Aylanishlar soni = ${l} / ${n} = ${l / n} marta.`
      };
    }
    case 'alg-3': {
      if (k === 1) {
        const den = randInt(rng, 3, 9), num = randInt(rng, 1, den - 1), mult = randInt(rng, 3, 12);
        const total = den * mult;
        return {
          q: `Sinfda ${total} ta o‘quvchi bor. Ularning ${num}/${den} qismi qizlar. Sinfda nechta qiz bor?`,
          ans: `${num * mult} ta qiz`,
          steps: `${total} · (${num}/${den}) = ${num * mult} ta.`
        };
      }
      if (k === 2) {
        const d1 = randInt(rng, 2, 5), d2 = randInt(rng, 2, 6);
        const num = d2 + d1, den = d1 * d2, g = gcd(num, den);
        return {
          q: `Birinchi traktor dalaning 1/${d1} qismini, ikkinchisi 1/${d2} qismini haydadi. Ular birgalikda dalaning qancha qismini haydashdi?`,
          ans: `${num / g}/${den / g} qismini`,
          steps: `1/${d1} + 1/${d2} = (${d2} + ${d1})/${den} = ${num / g}/${den / g}.`
        };
      }
      const den = randInt(rng, 4, 8), num = randInt(rng, 2, den - 1), mult = randInt(rng, 4, 15);
      const part = num * mult;
      return {
        q: `Sayyoh yo‘lning ${num}/${den} qismini yurib, ${part} km masofa bosdi. Butun yo‘l uzunligi necha km?`,
        ans: `${den * mult} km`,
        steps: `${part} : (${num}/${den}) = ${part} · ${den} / ${num} = ${den * mult} km.`
      };
    }
    case 'alg-4': {
      const p = [5, 10, 15, 20, 25, 30, 40][randInt(rng, 0, 6)];
      const base = randInt(rng, 4, 25 * k) * 1000;
      if (k === 1) {
        const disc = (base * p) / 100;
        return {
          q: `Narxi ${base} so‘m bo‘lgan kitobga ${p}% chegirma berildi. Kitobning chegirma bilan narxi qancha?`,
          ans: `${base - disc} so‘m`,
          steps: `Chegirma: ${base}·${p}/100 = ${disc}. Yangi narx: ${base} − ${disc} = ${base - disc} so‘m.`
        };
      }
      if (k === 2) {
        const val = (base * p) / 100;
        return {
          q: `${name} oyligining ${p}% ini jamg‘arib, ${val} so‘m yig‘di. Uning to‘liq oyligi qancha?`,
          ans: `${base} so‘m`,
          steps: `${val} · 100 / ${p} = ${base} so‘m.`
        };
      }
      const m1 = randInt(rng, 1, 5) * 100, m2 = randInt(rng, 1, 5) * 100;
      const c1 = [10, 20, 30][randInt(rng, 0, 2)], c2 = [30, 40, 50][randInt(rng, 0, 2)];
      const conc = (m1 * c1 + m2 * c2) / (m1 + m2);
      return {
        q: `${m1} g ${c1}% li tuzli eritmaga ${m2} g ${c2}% li eritma qo‘shildi. Hosil bo‘lgan eritmaning konsentratsiyasi necha foiz?`,
        ans: `${conc.toFixed(1)}%`,
        steps: `(${m1}·${c1} + ${m2}·${c2}) / (${m1} + ${m2}) = ${conc.toFixed(1)}%.`
      };
    }
    case 'alg-5': {
      if (k === 1) {
        const price = randInt(rng, 5, 18), n1 = randInt(rng, 2, 5), n2 = randInt(rng, 6, 12);
        return {
          q: `${n1} kg shakar ${n1 * price} ming so‘m tursa, ${n2} kg shakar necha ming so‘m turadi?`,
          ans: `${n2 * price} ming so‘m`,
          steps: `1 kg narxi: ${price} ming. ${n2} kg = ${n2} · ${price} = ${n2 * price} ming so‘m.`
        };
      }
      if (k === 2) {
        const a = randInt(rng, 1, 4), b = randInt(rng, 2, 5), mult = randInt(rng, 5, 20);
        const total = (a + b) * mult;
        return {
          q: `${total} so‘m mukofotni ${name} va do‘sti ${a}:${b} nisbatda bo‘lishdi. Har biri qanchadan oldi?`,
          ans: `${a * mult} va ${b * mult} so‘m`,
          steps: `1 qism = ${total} / (${a}+${b}) = ${mult}. Natija: ${a * mult} va ${b * mult}.`
        };
      }
      const t1 = [4, 6, 10, 12][randInt(rng, 0, 3)];
      const t2 = t1 * 2;
      const both = (t1 * t2) / (t1 + t2);
      return {
        q: `Birinchi nasos hovuzni ${t1} soatda, ikkinchisi ${t2} soatda to‘ldiradi. Ikkalasi birga hovuzni necha soatda to‘ldiradi?`,
        ans: `${both.toFixed(2)} soatda`,
        steps: `1/T = 1/${t1} + 1/${t2} = 3/${t2} → T = ${t2}/3 = ${both.toFixed(2)} soat.`
      };
    }
    case 'alg-6': {
      const t1 = randInt(rng, -15, -2), d = randInt(rng, 3, 18);
      if (k === 1) {
        return {
          q: `Ertalab havo harorati ${t1}°C edi. Tushga kelib ${d}°C ga isidi. Tushdagi harorat necha gradus?`,
          ans: `${t1 + d}°C`,
          steps: `${t1} + ${d} = ${t1 + d}°C.`
        };
      }
      const t2 = t1 - randInt(rng, 2, 10);
      return {
        q: `Qishda kunduzi harorat ${t1}°C, kechasi esa ${t2}°C bo‘ldi. Harorat necha gradusga pasaygan?`,
        ans: `${t1 - t2}°C ga`,
        steps: `Farq = (${t1}) − (${t2}) = ${t1 - t2}°C.`
      };
    }
    case 'alg-7': {
      if (k === 1) {
        const s = randInt(rng, 4, 18);
        return {
          q: `Kvadrat shaklidagi bog‘ning yuzasi ${s * s} m². Bog‘ning bir tomoni uzunligi necha metr?`,
          ans: `${s} m`,
          steps: `a = √${s * s} = ${s} m.`
        };
      }
      const p = randInt(rng, 2, 5), n = randInt(rng, 3, 6);
      return {
        q: `Bakteriya har 1 soatda ${p} barobar ko‘payadi. Dastlab 1 ta bakteriya bo‘lsa, ${n} soatdan keyin nechta bo‘ladi?`,
        ans: `${Math.pow(p, n)} ta`,
        steps: `Soni = ${p}^${n} = ${Math.pow(p, n)} ta.`
      };
    }
    case 'alg-8': {
      const x = randInt(rng, 3, 12), add = randInt(rng, 2, 9);
      return {
        q: `To‘g‘ri to‘rtburchak shaklidagi maydonning eni x metr, bo‘yi esa undan ${add} m uzun. x = ${x} m bo‘lganda maydon perimetrini toping.`,
        ans: `${4 * x + 2 * add} m`,
        steps: `P = 2(x + x + ${add}) = 4x + ${2 * add} = 4·${x} + ${2 * add} = ${4 * x + 2 * add} m.`
      };
    }
    case 'alg-9': {
      if (k === 1) {
        const x = randInt(rng, 5, 25), diff = randInt(rng, 3, 15);
        const sum = 2 * x + diff;
        return {
          q: `Ikki javonda jami ${sum} ta kitob bor. Ikkinchi javonda birinchisidan ${diff} ta ko‘p. Birinchi javonda nechta kitob bor?`,
          ans: `${x} ta`,
          steps: `x + (x + ${diff}) = ${sum} → 2x = ${sum - diff} → x = ${x} ta.`
        };
      }
      const v1 = randInt(rng, 40, 70), v2 = randInt(rng, 50, 80), t = randInt(rng, 2, 5);
      const dist = (v1 + v2) * t;
      return {
        q: `Ikki shahar orasidagi masofa ${dist} km. Ulardan bir-biriga qarab ${v1} km/soat va ${v2} km/soat tezlikda poyezdlar yo‘lga chiqdi. Ular necha soatdan keyin uchrashadi?`,
        ans: `${t} soatdan keyin`,
        steps: `(${v1} + ${v2})·t = ${dist} → ${v1 + v2}t = ${dist} → t = ${t} soat.`
      };
    }
    case 'alg-10': {
      const a = randInt(rng, 3, 12), d = randInt(rng, 2, 7), b = a + d;
      const S = a * b;
      return {
        q: `To‘g‘ri to‘rtburchak shaklidagi xonaning bo‘yi enidan ${d} m uzun, yuzasi esa ${S} m². Xonaning o‘lchamlarini toping.`,
        ans: `${a} m va ${b} m`,
        steps: `x(x + ${d}) = ${S} → x² + ${d}x − ${S} = 0 → musbat ildiz x = ${a}, bo‘yi = ${b} m.`
      };
    }
    case 'alg-11': {
      const x = randInt(rng, 4, 15), y = randInt(rng, 2, 12);
      const sum = x + y, diff = x - y;
      return {
        q: `O‘ylangan ikki sonning yig‘indisi ${sum} ga, ayirmasi esa ${diff} ga teng. Shu sonlarni toping.`,
        ans: `${x} va ${y}`,
        steps: `{ x+y=${sum}; x−y=${diff} } → 2x = ${sum + diff} → x = ${x}, y = ${y}.`
      };
    }
    case 'alg-12': {
      const price = randInt(rng, 4, 15), budget = randInt(rng, 50, 140), fee = randInt(rng, 5, 20);
      const maxCount = Math.floor((budget - fee) / price);
      return {
        q: `${name}da ${budget} ming so‘m bor. Yetkazib berish narxi ${fee} ming so‘m, bitta daftar narxi ${price} ming so‘m. U eng ko‘pi bilan nechta daftar sotib olishi mumkin?`,
        ans: `${maxCount} ta`,
        steps: `${price}x + ${fee} ≤ ${budget} → ${price}x ≤ ${budget - fee} → x ≤ ${((budget - fee) / price).toFixed(2)} → ${maxCount} ta.`
      };
    }
    case 'alg-13': {
      const kRate = randInt(rng, 5, 14), base = randInt(rng, 10, 30), km = randInt(rng, 3, 12);
      const cost = kRate * km + base;
      return {
        q: `Taksi xizmati narxi f(x) = ${kRate}x + ${base} (ming so‘m) formula bilan hisoblanadi, bu yerda x — yurilgan km. ${km} km yo‘l haqi qancha bo‘ladi?`,
        ans: `${cost} ming so‘m`,
        steps: `f(${km}) = ${kRate}·${km} + ${base} = ${cost} ming so‘m.`
      };
    }
    case 'alg-14': {
      const a1 = randInt(rng, 10, 30), d = randInt(rng, 2, 6), n = randInt(rng, 5, 12);
      if (k < 3) {
        const an = a1 + (n - 1) * d;
        return {
          q: `Teatrning 1-qatorida ${a1} ta, har keyingi qatorda oldingisidan ${d} ta ko‘p o‘rindiq bor. ${n}-qatorda nechta o‘rindiq bor?`,
          ans: `${an} ta`,
          steps: `a_${n} = ${a1} + (${n} − 1)·${d} = ${an} ta.`
        };
      }
      const an = a1 + (n - 1) * d;
      const sn = ((a1 + an) * n) / 2;
      return {
        q: `Zalning 1-qatorida ${a1} ta, har keyingi qatorda ${d} tadan ko‘p o‘rindiq bor. Dastlabki ${n} ta qatorda jami nechta o‘rindiq bor?`,
        ans: `${sn} ta`,
        steps: `a_${n} = ${an} → S_${n} = (${a1} + ${an})·${n}/2 = ${sn} ta.`
      };
    }
    case 'alg-15': {
      const ang = [30, 45, 60][randInt(rng, 0, 2)];
      const L = randInt(rng, 5, 25);
      const ans = ang === 45 ? `${L} m` : (ang === 30 ? `${L}/√3 m` : `${L}√3 m`);
      return {
        q: `Quyosh nuri yerga ${ang}° burchak ostida tushganda, daraxtning soyasi ${L} m bo‘ldi. Daraxt balandligini toping.`,
        ans: ans,
        steps: `h = L · tg(${ang}°) = ${L} · tg(${ang}°) = ${ans}.`
      };
    }
    case 'alg-16': {
      const a = randInt(rng, 2, 8), t = randInt(rng, 1, 5);
      return {
        q: `Jism s(t) = ${a}t² + 3t qonun bo‘yicha harakatlanmoqda. t = ${t} s paytdagi oniy tezlik v(t) = s'(t) ni toping.`,
        ans: `${2 * a * t + 3} m/s`,
        steps: `v(t) = s'(t) = ${2 * a}t + 3 → v(${t}) = ${2 * a}·${t} + 3 = ${2 * a * t + 3} m/s.`
      };
    }
    case 'geo-1': {
      const a = randInt(rng, 20, 140);
      return {
        q: `Ikki yo‘l kesishmasida hosil bo‘lgan o‘tkir burchaklardan biri ${a > 90 ? 180 - a : a}°. Unga qo‘shni bo‘lgan burchakni toping.`,
        ans: `${180 - (a > 90 ? 180 - a : a)}°`,
        steps: `Qo‘shni burchaklar yig‘indisi 180° → 180° − ${a > 90 ? 180 - a : a}° = ${180 - (a > 90 ? 180 - a : a)}°.`
      };
    }
    case 'geo-2': {
      const a = randInt(rng, 35, 75), b = randInt(rng, 35, 75);
      if (k < 3) {
        return {
          q: `Uchburchak shaklidagi yer uchastkasining ikki burchagi ${a}° va ${b}°. Uchinchi burchak necha gradus?`,
          ans: `${180 - a - b}°`,
          steps: `180° − (${a}° + ${b}°) = ${180 - a - b}°.`
        };
      }
      const base = randInt(rng, 6, 20) * 2;
      return {
        q: `Tomning uchburchak ko‘rinishidagi asos uzunligi ${base} m. O‘rta balandlikda o‘rnatilgan gorizontal tirgak (o‘rta chiziq) uzunligi qancha?`,
        ans: `${base / 2} m`,
        steps: `O‘rta chiziq = asos / 2 = ${base} / 2 = ${base / 2} m.`
      };
    }
    case 'geo-3': {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
      const [t1, t2, t3] = triples[randInt(rng, 0, 2)];
      const s = randInt(rng, 1, k + 1);
      const a = t1 * s, b = t2 * s, c = t3 * s;
      return {
        q: `Narvon devordan ${a} m uzoqlikda turibdi va uning uchi devorning ${b} m balandligiga yetadi. Narvon uzunligi necha metr?`,
        ans: `${c} m`,
        steps: `Pifagor teoremasi: c = √(${a}² + ${b}²) = √${c * c} = ${c} m.`
      };
    }
    case 'geo-4': {
      const a = randInt(rng, 4, 15), b = randInt(rng, 6, 20);
      if (k === 1) {
        return {
          q: `To‘g‘ri to‘rtburchak shaklidagi bog‘ning eni ${a} m, bo‘yi ${b} m. Uni o‘rash uchun necha metr panjara kerak?`,
          ans: `${2 * (a + b)} m`,
          steps: `P = 2(${a} + ${b}) = ${2 * (a + b)} m.`
        };
      }
      return {
        q: `Xonaning eni ${a} m, bo‘yi ${b} m. Polni qoplash uchun necha m² laminat kerak bo‘ladi?`,
        ans: `${a * b} m²`,
        steps: `S = a · b = ${a} · ${b} = ${a * b} m².`
      };
    }
    case 'geo-5': {
      const n = randInt(rng, 5, 10);
      return {
        q: `Muntazam ${n}-burchak shaklidagi parkning barcha ichki burchaklari yig‘indisi va bitta ichki burchagini toping.`,
        ans: `${180 * (n - 2)}° (bitta: ${((180 * (n - 2)) / n).toFixed(1)}°)`,
        steps: `Σ = 180°(${n} − 2) = ${180 * (n - 2)}°. Bitta burchak = ${180 * (n - 2)}° / ${n}.`
      };
    }
    case 'geo-6': {
      const r = randInt(rng, 2, 12);
      if (k === 1) {
        return {
          q: `Velosiped g‘ildiragining radiusi ${r} dm. G‘ildirak 1 marta to‘liq aylanganda necha dm yo‘l bosadi (π ≈ 3,14)?`,
          ans: `${(2 * 3.14 * r).toFixed(2)} dm`,
          steps: `C = 2πr ≈ 2 · 3,14 · ${r} = ${(2 * 3.14 * r).toFixed(2)} dm.`
        };
      }
      return {
        q: `Radiusi ${r} m bo‘lgan dumaloq favvora yuzasini toping (π ≈ 3,14).`,
        ans: `${(3.14 * r * r).toFixed(2)} m²`,
        steps: `S = πr² ≈ 3,14 · ${r}² = ${(3.14 * r * r).toFixed(2)} m².`
      };
    }
    case 'geo-7': {
      const ratio = randInt(rng, 2, 5), h1 = randInt(rng, 2, 6);
      return {
        q: `Balandligi ${h1} m bo‘lgan ustun soyasi ${h1} m ga, yonidagi daraxt soyasi esa ${h1 * ratio} m ga teng. Daraxt balandligini toping.`,
        ans: `${h1 * ratio} m`,
        steps: `O‘xshash uchburchaklar: h / ${h1 * ratio} = ${h1} / ${h1} → h = ${h1 * ratio} m.`
      };
    }
    case 'geo-8': {
      const s = randInt(rng, 1, 5);
      return {
        q: `Xaritada A(0; 0) nuqtadan B(${3 * s}; ${4 * s}) nuqtagacha to‘g‘ri chiziq bo‘ylab masofani toping.`,
        ans: `${5 * s} birlik`,
        steps: `d = √((${3 * s})² + (${4 * s})²) = ${5 * s}.`
      };
    }
    case 'geo-9': {
      const a = randInt(rng, 2, 8), b = randInt(rng, 2, 7), c = randInt(rng, 2, 6);
      return {
        q: `Akvariumning o‘lchamlari ${a} dm × ${b} dm × ${c} dm. U to‘ldirilganda necha litr suv sig‘adi (1 dm³ = 1 litr)?`,
        ans: `${a * b * c} litr`,
        steps: `V = a·b·c = ${a}·${b}·${c} = ${a * b * c} dm³ = ${a * b * c} litr.`
      };
    }
    default: {
      const r = randInt(rng, 2, 6), h = randInt(rng, 3, 10);
      return {
        q: `Silindr shaklidagi suv idishining radiusi ${r} dm, balandligi ${h} dm. Idishga necha litr suv sig‘adi (π ≈ 3,14)?`,
        ans: `${(3.14 * r * r * h).toFixed(2)} litr`,
        steps: `V = πr²h ≈ 3,14 · ${r}² · ${h} = ${(3.14 * r * r * h).toFixed(2)} dm³ = litr.`
      };
    }
  }
}

// ---------- SHARED STATE FOR SEPARATE MISOL & MASALA VIEWS ----------
const exViewState = {
  topicId: null,
  filter: 'all',
  search: '',
  limit: 20,
  showAll: false
};

const prViewState = {
  topicId: null,
  filter: 'all',
  search: '',
  limit: 20,
  showAll: false
};

function ensureSelectedTopic(stateObj) {
  if (!stateObj.topicId || !ALL_TOPICS.some(t => t.id === stateObj.topicId)) {
    stateObj.topicId = ALL_TOPICS.length ? ALL_TOPICS[0].id : null;
  }
  return ALL_TOPICS.find(t => t.id === stateObj.topicId) || null;
}

function openTopicExamples(topicId) {
  exViewState.topicId = topicId;
  exViewState.filter = 'all';
  exViewState.search = '';
  exViewState.limit = 20;
  exViewState.showAll = false;
  switchView('examples');
}

function openTopicProblems(topicId) {
  prViewState.topicId = topicId;
  prViewState.filter = 'all';
  prViewState.search = '';
  prViewState.limit = 20;
  prViewState.showAll = false;
  switchView('problems');
}

function populateSectionAndTopicSelects(prefix, topic) {
  const secSel = document.getElementById(`${prefix}-section-select`);
  const topSel = document.getElementById(`${prefix}-topic-select`);
  if (!secSel || !topSel || !topic) return;

  const allSecs = [...ALGEBRA_SECTIONS, ...GEOMETRY_SECTIONS];
  if (secSel.options.length === 0) {
    secSel.innerHTML = allSecs.map(s =>
      `<option value="${s.id}">${s.code} · ${esc(s.name)} (${s.branch === 'algebra' ? 'Algebra' : 'Geometriya'})</option>`
    ).join('');
  }
  secSel.value = topic.sectionId;

  const secTopics = ALL_TOPICS.filter(t => t.sectionId === topic.sectionId);
  topSel.innerHTML = secTopics.map(t =>
    `<option value="${t.id}">${esc(t.code)} — ${esc(t.title)}</option>`
  ).join('');
  topSel.value = topic.id;
}

function renderCollectionView(mode) {
  const isEx = mode === 'examples';
  const prefix = isEx ? 'exv' : 'prv';
  const stateObj = isEx ? exViewState : prViewState;
  const topic = ensureSelectedTopic(stateObj);
  if (!topic) return;

  populateSectionAndTopicSelects(prefix, topic);

  const searchEl = document.getElementById(`${prefix}-search`);
  if (searchEl && searchEl.value !== stateObj.search) searchEl.value = stateObj.search;

  const titleEl = document.getElementById(`${prefix}-topic-title`);
  const metaEl = document.getElementById(`${prefix}-topic-meta`);
  const formulaEl = document.getElementById(`${prefix}-topic-formula`);
  if (titleEl) titleEl.textContent = topic.title;
  if (metaEl) metaEl.textContent = `${topic.code} · ${topic.sectionName} · ${topic.diff}`;
  if (formulaEl) formulaEl.textContent = topic.formula;

  // Update difficulty filter tab styles
  ['all', 'easy', 'medium', 'hard'].forEach(k => {
    const tab = document.getElementById(`${prefix}-tab-${k}`);
    if (!tab) return;
    const activeCls = isEx
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35'
      : 'bg-sky-500/20 text-sky-300 border-sky-500/35';
    tab.className = k === stateObj.filter
      ? `px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${activeCls}`
      : 'px-3.5 py-2 rounded-xl bg-slate-950 text-slate-300 border border-slate-800 hover:text-white text-xs font-semibold transition';
  });

  const allItems = isEx ? generate100Examples(topic) : generate100Problems(topic);
  const q = stateObj.search.trim().toLowerCase();
  const filtered = allItems.filter(item => {
    if (stateObj.filter !== 'all' && item.tier !== stateObj.filter) return false;
    if (q) {
      const hay = `${item.num} ${item.q} ${item.ans} ${item.steps}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const slice = filtered.slice(0, stateObj.limit);
  const infoEl = document.getElementById(`${prefix}-info`);
  if (infoEl) {
    const mult = typeof getPlanMultiplier === 'function' ? getPlanMultiplier() : 1;
    const planTag = mult === 3 ? ' (Premium 3×)' : (mult === 2 ? ' (Pro 2×)' : ' (Bepul 1× · Pro: 200, Premium: 300)');
    infoEl.textContent = `Ko‘rsatilmoqda: ${slice.length ? '1–' + slice.length : '0'} / ${filtered.length}${planTag}`;
  }

  const rem = filtered.length - slice.length;
  const moreWrap = document.getElementById(`${prefix}-more-wrap`);
  const remEl = document.getElementById(`${prefix}-rem`);
  if (moreWrap && remEl) {
    if (rem > 0) {
      remEl.textContent = String(rem);
      moreWrap.classList.remove('hidden');
    } else {
      moreWrap.classList.add('hidden');
    }
  }

  const listEl = document.getElementById(`${prefix}-list`);
  if (!listEl) return;

  if (slice.length === 0) {
    listEl.innerHTML = `<div class="col-span-full glass-card rounded-2xl p-10 text-center text-sm text-slate-400">Qidiruv bo‘yicha hech narsa topilmadi.</div>`;
    return;
  }

  const accentText = isEx ? 'text-emerald-300' : 'text-sky-300';
  const numText = isEx ? 'text-cyan-300' : 'text-amber-300';

  listEl.innerHTML = slice.map(item => {
    const [lbl, cls] = tierBadge(item.tier);
    const solId = `${prefix}-sol-${item.num}`;
    return `
      <div class="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div class="flex items-start justify-between gap-3">
          <div class="text-[14.5px] text-white font-medium leading-relaxed">
            <span class="font-mono ${numText} font-bold mr-1.5">#${item.num}</span>${esc(item.q)}
          </div>
          <span class="shrink-0 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${cls}">${lbl}</span>
        </div>
        <div class="space-y-2 pt-1">
          <div class="flex items-center justify-between gap-2">
            <button onclick="document.getElementById('${solId}').classList.toggle('hidden')" class="text-xs font-semibold ${accentText} hover:underline">
              Yechimni ko‘rsatish / yashirish
            </button>
            <span class="text-[11px] font-mono text-slate-500">№ ${item.num}</span>
          </div>
          <div id="${solId}" class="${stateObj.showAll ? '' : 'hidden'} rounded-xl bg-slate-950/90 border border-slate-800 p-3.5 text-[13px] font-mono text-slate-100 space-y-1.5 leading-relaxed">
            <div class="${accentText} font-bold">Javob: ${esc(item.ans)}</div>
            <div class="text-slate-300">${esc(item.steps)}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderExamplesView() { renderCollectionView('examples'); }
function renderProblemsView() { renderCollectionView('problems'); }

function onCollectionSectionChange(mode, secId) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  const firstTopic = ALL_TOPICS.find(t => t.sectionId === secId);
  if (firstTopic) {
    stateObj.topicId = firstTopic.id;
    stateObj.limit = 20;
    stateObj.showAll = false;
    renderCollectionView(mode);
  }
}

function onCollectionTopicChange(mode, topicId) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  stateObj.topicId = topicId;
  stateObj.limit = 20;
  stateObj.showAll = false;
  renderCollectionView(mode);
}

function setCollectionFilter(mode, f) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  stateObj.filter = f;
  stateObj.limit = 20;
  renderCollectionView(mode);
}

function setCollectionSearch(mode, val) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  stateObj.search = val || '';
  stateObj.limit = 20;
  renderCollectionView(mode);
}

function toggleCollectionAllSolutions(mode) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  stateObj.showAll = !stateObj.showAll;
  renderCollectionView(mode);
}

function loadMoreCollection(mode) {
  const stateObj = mode === 'examples' ? exViewState : prViewState;
  stateObj.limit += 20;
  renderCollectionView(mode);
}
