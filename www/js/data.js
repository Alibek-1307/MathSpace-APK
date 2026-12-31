/* MathSpace — 26 ta bo‘lim, 1 560 ta mavzu katalogi va chuqur tushuntirishlar bazasi */
// ---------- MATH CURRICULUM DATA (26 SECTIONS × 10 CORE × 6 ASPECTS = 1,560 TOPICS) ----------
    const ALGEBRA_SECTIONS = [
      { id: 'alg-1', code: 'A1', name: 'Natural sonlar va amallar', branch: 'algebra', diff: "Boshlang'ich", core: [
        ['Natural sonlar qatori', 'ℕ = {1, 2, 3, 4, ...}', 'Sanashda ishlatiladigan musbat butun sonlar to‘plami natural sonlar deyiladi. Eng kichik natural son 1, eng kattasi mavjud emas.', '1, 7, 25, 100 — natural sonlar; 0 va -3 esa natural son emas.'],
        ['O‘nlik sanoq sistemasi', 'abc = 100a + 10b + c', 'Har bir raqamning qiymati u turgan xonaga (birlik, o‘nlik, yuzlik) bog‘liq bo‘ladi.', '347 = 3·100 + 4·10 + 7 = 300 + 40 + 7.'],
        ['Qo‘shish qonunlari', 'a + b = b + a; (a+b)+c = a+(b+c)', 'Qo‘shiluvchilar o‘rnini almashtirganda va guruhlaganda yig‘indi o‘zgarmaydi.', '27 + 15 + 73 = (27 + 73) + 15 = 115.'],
        ['Ayirish xossalari', 'a − (b + c) = a − b − c', 'Yig‘indini sondan ayirish uchun har bir qo‘shiluvchini navbatma-navbat ayirish mumkin.', '100 − (36 + 14) = 100 − 50 = 50.'],
        ['Ko‘paytirish qonunlari', 'a(b + c) = ab + ac', 'Taqsimot qonuni yig‘indi yoki ayirmani songa tez ko‘paytirish imkonini beradi.', '8 · 103 = 8(100 + 3) = 800 + 24 = 824.'],
        ['Qoldiqli bo‘lish', 'a = b·q + r,  0 ≤ r < b', 'Bo‘linuvchi bo‘luvchi va to‘liqsiz bo‘linma ko‘paytmasiga qoldiq qo‘shilganiga teng.', '29 : 6 = 4 (qoldiq 5), chunki 29 = 6·4 + 5.'],
        ['Amallar bajarish tartibi', '( ) → daraja → ·, : → +, −', 'Avval qavslar ichi, so‘ng daraja, keyin ko‘paytirish/bo‘lish, oxirida qo‘shish/ayirish bajariladi.', '5 + 3 · (8 − 4) = 5 + 3 · 4 = 17.'],
        ['Sonlarni taqqoslash', 'a < b  yoki  a = b  yoki  a > b', 'Xonalari soni ko‘p bo‘lgan son katta; xonalari teng bo‘lsa, chapdan boshlab taqqoslanadi.', '1024 > 999 va 547 < 562.'],
        ['Sonlarni yaxlitlash', 'r ≥ 5 → +1,  r < 5 → o‘zgarmaydi', 'Tashlab yuborilayotgan birinchi raqam 5 yoki katta bo‘lsa, oldingi xonaga 1 qo‘shiladi.', '478 ni o‘nliklargacha yaxlitlasak: 480.'],
        ['Matnli arifmetik masalalar', 's = v · t;  Narx = Soni · Bitta', 'Harakat, ish va xaridga doir sodda masalalarda bog‘lanish formulasini tuzib yechiladi.', '60 km/soat tezlikda 3 soatda bosilgan yo‘l: 60·3 = 180 km.']
      ]},
      { id: 'alg-2', code: 'A2', name: 'Bo‘linish, EKUB va EKUK', branch: 'algebra', diff: "Boshlang'ich", core: [
        ['2, 5 va 10 ga bo‘linish', 'Oxirgi raqam: 2 (juft), 5 (0/5), 10 (0)', 'Sonning oxirgi raqamiga qarab 2, 5 va 10 ga qoldiqsiz bo‘linishi aniqlanadi.', '340 soni 2, 5 va 10 ga birdek bo‘linadi.'],
        ['3 va 9 ga bo‘linish', 'Raqamlar yig‘indisi 3 (yoki 9) ga bo‘linadi', 'Raqamlari yig‘indisi 3 ga bo‘linsa son 3 ga, 9 ga bo‘linsa son 9 ga bo‘linadi.', '279: 2+7+9 = 18 → 3 ga ham, 9 ga ham bo‘linadi.'],
        ['4 va 8 ga bo‘linish', 'Oxirgi 2 raqam ⋮ 4; oxirgi 3 raqam ⋮ 8', 'Katta sonlarda faqat oxirgi 2 yoki 3 raqamdan tuzilgan songa qaraladi.', '1516 sonida 16 ⋮ 4 bo‘lgani uchun 1516 ⋮ 4.'],
        ['11 ga bo‘linish belgisi', '|Yig‘_juft − Yig‘_toq| ⋮ 11', 'Toq va juft o‘rindagi raqamlar yig‘indilari ayirmasi 0 yoki 11 ga karrali bo‘lishi kerak.', '1331: (1+3) − (3+1) = 0 → 11 ga bo‘linadi.'],
        ['Tub va murakkab sonlar', 'Tub: faqat 2 ta bo‘luvchi (1 va p)', '1 dan katta faqat 1 va o‘ziga bo‘linadigan son tub son, qolganlari murakkab sondir.', '2, 3, 5, 7, 11, 13 — tub sonlar. 1 neytral.'],
        ['Tub ko‘paytuvchilarga ajratish', 'N = p₁^k₁ · p₂^k₂ · ... · pₘ^kₘ', 'Har qanday murakkab son tub sonlar ko‘paytmasi ko‘rinishida yagona tarzda yoziladi.', '60 = 2² · 3 · 5.'],
        ['Bo‘luvchilar soni', 'τ(N) = (k₁+1)(k₂+1)...(kₘ+1)', 'Kanonik yoyilmadagi daraja ko‘rsatkichlariga 1 qo‘shib ko‘paytiriladi.', '12 = 2²·3¹ → (2+1)(1+1) = 6 ta bo‘luvchi.'],
        ['EKUB tushunchasi', 'EKUB(a, b) = umumiy tublar (min daraja)', 'Berilgan sonlarning eng katta umumiy bo‘luvchisi EKUB deyiladi.', 'EKUB(12, 18) = 6.'],
        ['EKUK tushunchasi', 'EKUK(a, b) = (a · b) / EKUB(a, b)', 'Berilgan sonlarning eng kichik umumiy karralisi EKUK deyiladi.', 'EKUK(12, 18) = (12·18)/6 = 36.'],
        ['O‘zaro tub sonlar', 'EKUB(a, b) = 1', '1 dan boshqa umumiy bo‘luvchisi bo‘lmagan sonlar o‘zaro tub deyiladi.', '8 va 15 o‘zaro tub, chunki EKUB(8, 15) = 1.']
      ]},
      { id: 'alg-3', code: 'A3', name: 'Oddiy kasrlar', branch: 'algebra', diff: "Boshlang'ich", core: [
        ['Kasrning asosiy xossasi', 'a/b = (a·k)/(b·k),  k ≠ 0', 'Surat va maxrajni bir xil noldan farqli songa ko‘paytirish/bo‘lish kasrni o‘zgartirmaydi.', '2/3 = 6/9 = 10/15.'],
        ['Kasrlarni qisqartirish', '(a/d) / (b/d),  d = EKUB(a, b)', 'Surat va maxrajni ularning EKUBiga bo‘lib, qisqarmas kasr hosil qilinadi.', '18/24 = (18:6)/(24:6) = 3/4.'],
        ['To‘g‘ri va noto‘g‘ri kasrlar', 'a < b (to‘g‘ri),  a ≥ b (noto‘g‘ri)', 'Surati maxrajidan kichik kasr to‘g‘ri, katta yoki teng kasr noto‘g‘ri deyiladi.', '3/5 to‘g‘ri, 7/4 = 1 3/4 noto‘g‘ri.'],
        ['Aralash sonlar', 'k a/b = (k·b + a) / b', 'Butun va kasr qismdan iborat son aralash son deyiladi.', '2 3/5 = (2·5 + 3)/5 = 13/5.'],
        ['Umumiy maxrajga keltirish', 'Maxraj = EKUK(b, d)', 'Har xil maxrajli kasrlarni qo‘shish va taqqoslash uchun eng kichik umumiy maxraj topiladi.', '1/4 va 1/6 uchun umumiy maxraj 12: 3/12 va 2/12.'],
        ['Kasrlarni qo‘shish va ayirish', 'a/b ± c/d = (ad ± bc) / (bd)', 'Umumiy maxrajga keltirib, faqat suratlar qo‘shiladi yoki ayriladi.', '1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.'],
        ['Kasrlarni ko‘paytirish', '(a/b) · (c/d) = (a·c) / (b·d)', 'Surat suratga, maxraj maxrajga ko‘paytiriladi; avval qisqartirish qulay.', '(2/3) · (9/4) = 18/12 = 3/2.'],
        ['Teskari son va bo‘lish', '(a/b) : (c/d) = (a/b) · (d/c)', 'Kasrga bo‘lish uning teskari kasriga ko‘paytirish bilan bir xil.', '(3/5) : (9/10) = (3/5)·(10/9) = 2/3.'],
        ['Sonning qismini topish', 'S · (a/b)', 'Butunning berilgan qismini topish uchun son kasrga ko‘paytiriladi.', '40 ning 3/5 qismi: 40 · 3/5 = 24.'],
        ['Qismiga ko‘ra sonni topish', 'Natija : (a/b)', 'Qismi ma’lum bo‘lsa, butun sonni topish uchun natija kasrga bo‘linadi.', '2/3 qismi 16 bo‘lgan son: 16 : (2/3) = 24.']
      ]},
      { id: 'alg-4', code: 'A4', name: 'O‘nli kasrlar va foizlar', branch: 'algebra', diff: "Boshlang'ich", core: [
        ['O‘nli kasr yozuvi', 'a,bcd = a + b/10 + c/100 + d/1000', 'Maxraji 10, 100, 1000 bo‘lgan kasrlar vergul yordamida qisqa yoziladi.', '3,25 = 3 + 25/100 = 3 1/4.'],
        ['O‘nli kasrlarni qo‘shish/ayirish', 'Vergul ostiga vergul yoziladi', 'Xonalarni tekislab, natural sonlardagidek qo‘shish yoki ayirish bajariladi.', '4,7 + 2,15 = 4,70 + 2,15 = 6,85.'],
        ['O‘nli kasrlarni ko‘paytirish', 'Vergulsiz ko‘paytirib, xonalar yig‘indisi ajratiladi', 'Ko‘paytuvchilardagi verguldan keyingi raqamlar soni qo‘shib ajratiladi.', '0,3 · 0,4 = 0,12.'],
        ['O‘nli kasrga bo‘lish', 'Bo‘luvchi natural songa aylantiriladi', 'Bo‘linuvchi va bo‘luvchini 10, 100... ga ko‘paytirib natural songa bo‘linadi.', '1,5 : 0,5 = 15 : 5 = 3.'],
        ['Cheksiz davriy kasrlar', '0,(a) = a/9;  0,(ab) = ab/99', 'Takrorlanuvchi raqamlar guruhi davr deyiladi va oddiy kasrga o‘tkaziladi.', '0,(3) = 3/9 = 1/3; 0,(27) = 27/99 = 3/11.'],
        ['Foiz tushunchasi', '1% = 1/100 = 0,01', 'Foiz — sonning yuzdan bir qismi. 100% — butun sonning o‘zi.', '25% = 0,25 = 1/4; 50% = 0,5 = 1/2.'],
        ['Sonning foizini topish', 'P% of A = A · P / 100', 'Berilgan sonning foizini topish uchun P/100 ga ko‘paytiriladi.', '200 ning 15% i: 200 · 0,15 = 30.'],
        ['Foizga ko‘ra sonni topish', 'A = Q · 100 / P', 'Sonning ma’lum foiziga teng qiymat berilsa, butun son bo‘lish bilan topiladi.', '20% i 40 bo‘lgan son: 40 / 0,2 = 200.'],
        ['Foizli o‘sish va chegirma', 'A_yangi = A · (1 ± p/100)', 'Narx oshganda +, chegirmada − belgisi ishlatiladi.', '100 000 so‘m 10% arzonlashsa: 100000 · 0,9 = 90 000.'],
        ['Aralashma va qotishmalar', 'm₁c₁ + m₂c₂ = (m₁ + m₂)c', 'Eritma va qotishma masalalarida sof modda massasi saqlanishi qo‘llaniladi.', '100 g 10% + 100 g 30% = 200 g 20% eritma.']
      ]},
      { id: 'alg-5', code: 'A5', name: 'Nisbat va proporsiya', branch: 'algebra', diff: "Boshlang'ich", core: [
        ['Nisbat tushunchasi', 'a : b = a / b  (b ≠ 0)', 'Ikki sonning bo‘linmasi ularning nisbati deyiladi va necha marta kattaligini bildiradi.', '12 : 4 = 3 (3 marta katta).'],
        ['Proporsiyaning asosiy xossasi', 'a/b = c/d  ⟺  a·d = b·c', 'Chetki hadlar ko‘paytmasi o‘rta hadlar ko‘paytmasiga teng.', '2/3 = 6/9, chunki 2·9 = 3·6 = 18.'],
        ['Noma’lum hadni topish', 'x = (b · c) / a', 'Proporsiyada bitta noma’lum had chashma ko‘paytirish bilan topiladi.', '3/5 = x/20 → x = (3·20)/5 = 12.'],
        ['To‘g‘ri proporsional bog‘lanish', 'y = k · x', 'Bir miqdor necha marta ortsa, ikkinchisi ham shuncha marta ortadi.', 'Tezlik o‘zgarmasa, vaqt va yo‘l to‘g‘ri proporsional.'],
        ['Teskari proporsional bog‘lanish', 'y = k / x  (x·y = k)', 'Bir miqdor necha marta ortsa, ikkinchisi shuncha marta kamayadi.', 'Ishchilar soni va bajarish vaqti teskari proporsional.'],
        ['Masshtab', 'M = chizmadagi / haqiqiy', 'Xarita va chizmadagi uzunlikning haqiqiy uzunlikka nisbati masshtab deyiladi.', '1 : 100 000 da 1 sm = 1 km.'],
        ['Nisbatda bo‘lish', 'k = S / (m₁ + m₂ + ...)', 'Sonni berilgan nisbatda bo‘lish uchun avval bitta qism (k) topiladi.', '60 ni 2:3 da bo‘lish: k = 60/5 = 12 → 24 va 36.'],
        ['O‘rtacha arifmetik', 'x̄ = (x₁ + ... + xₙ) / n', 'Sonlar yig‘indisining ularning soniga nisbati o‘rtacha arifmetik deyiladi.', '(4 + 6 + 11) / 3 = 7.'],
        ['Unutmaydigan foiz proporsiyasi', '100% — A;  P% — x', 'Har qanday foiz masalasi oddiy proporsiya bilan ishonchli yechiladi.', '50 — 100%, 15 — x% → x = 30%.'],
        ['Birgalikda ishlash masalalari', '1/T = 1/t₁ + 1/t₂', 'Bir soatda bajarilgan ish qismlari qo‘shiladi.', '4 va 12 soatda: 1/4 + 1/12 = 1/3 → birga 3 soat.']
      ]},
      { id: 'alg-6', code: 'A6', name: 'Ratsional (butun) sonlar', branch: 'algebra', diff: "O'rta", core: [
        ['Musbat va manfiy sonlar', 'ℤ = {..., −2, −1, 0, 1, 2, ...}', 'Natural sonlar, ularga qarama-qarshi sonlar va nol butun sonlarni tashkil qiladi.', 'Harorat −5°C, foyda +200.'],
        ['Son o‘qi va taqqoslash', 'Chapdagi son doim kichik', 'Son o‘qida o‘ngda joylashgan son chapdagisidan katta bo‘ladi.', '−2 > −7 va −1 < 0.'],
        ['Sonning moduli', '|a| = a (a≥0),  −a (a<0)', 'Son o‘qida sanoq boshidan (0 dan) songacha bo‘lgan masofa modul deyiladi.', '|−9| = 9; |5| = 5; |0| = 0.'],
        ['Manfiy sonlarni qo‘shish', '(−a) + (−b) = −(a + b)', 'Ikkita manfiy son qo‘shilganda modullari qo‘shilib, oldiga minus qo‘yiladi.', '(−4) + (−7) = −11.'],
        ['Har xil ishorali sonlarni qo‘shish', 'Katta moduldan kichigi ayriladi', 'Natija ishorasi moduli kattaroq bo‘lgan son ishorasiga teng.', '(−8) + 5 = −3; 9 + (−4) = 5.'],
        ['Ayirishni qo‘shishga keltirish', 'a − b = a + (−b);  a − (−b) = a + b', 'Ikki minus yonma-yon kelsa, plusga aylanadi.', '5 − (−3) = 5 + 3 = 8.'],
        ['Ishoralar qoidasi (ko‘paytirish)', '(−)·(−)=+,  (−)·(+)=−', 'Bir xil ishoralar plus, har xil ishoralar minus beradi.', '(−6)·(−4) = 24; (−5)·3 = −15.'],
        ['Qavs ochish qoidasi', '+(a−b)=a−b;  −(a−b)=−a+b', 'Qavs oldida minus bo‘lsa, ichidagi barcha hadlar ishorasi o‘zgaradi.', '−(x − 5) = −x + 5.'],
        ['Ratsional sonlar to‘plami', 'ℚ = {m/n | m∈ℤ, n∈ℕ}', 'Butun sonni natural songa bo‘lish natijasi ratsional sondir.', '−3/4, 0, 2,5, 0,(6) ∈ ℚ.'],
        ['Qarama-qarshi sonlar', 'a + (−a) = 0', 'Yig‘indisi nolga teng bo‘lgan sonlar qarama-qarshi sonlar deyiladi.', '7 va −7 qarama-qarshi sonlar.']
      ]},
      { id: 'alg-7', code: 'A7', name: 'Daraja va ildizlar', branch: 'algebra', diff: "O'rta", core: [
        ['Natural daraja', 'aⁿ = a · a · ... · a (n marta)', 'Bir xil ko‘paytuvchini n marta ko‘paytirish qisqacha daraja ko‘rinishida yoziladi.', '2⁵ = 32; 3³ = 27.'],
        ['Ko‘paytma va bo‘linma darajasi', 'aᵐ · aⁿ = aᵐ⁺ⁿ;  aᵐ : aⁿ = aᵐ⁻ⁿ', 'Asoslar bir xil bo‘lsa ko‘paytirishda ko‘rsatkichlar qo‘shiladi, bo‘lishda ayriladi.', '2³ · 2⁴ = 2⁷ = 128.'],
        ['Darajaning darajasi', '(aᵐ)ⁿ = aᵐ·ⁿ', 'Daraja yana darajaga ko‘tarilsa, ko‘rsatkichlar ko‘paytiriladi.', '(3²)³ = 3⁶ = 729.'],
        ['Nol va manfiy ko‘rsatkich', 'a⁰ = 1;  a⁻ⁿ = 1 / aⁿ (a ≠ 0)', 'Manfiy daraja sonni maxrajga tushiradi, ishorasini manfiy qilmaydi!', '2⁻³ = 1/8; 7⁰ = 1.'],
        ['Kvadrat ildiz ta’rifi', '√a = b  ⟺  b² = a,  b ≥ 0', 'Kvadrati a ga teng bo‘lgan nomanfiy son arifmetik kvadrat ildiz deyiladi.', '√49 = 7; √0 = 0.'],
        ['Ildiz ostidagi kvadrat', '√(a²) = |a|', 'Ildizdan chiqarganda natija har doim nomanfiy (modulda) olinadi.', '√((−5)²) = |−5| = 5.'],
        ['Ko‘paytma va kasr ildizi', '√(ab) = √a · √b;  √(a/b) = √a/√b', 'Musbat ko‘paytuvchilarga ildizni alohida-alohida qo‘llash mumkin.', '√50 = √(25·2) = 5√2.'],
        ['Maxrajni irratsionallikdan qutqarish', '1/√a = √a/a', 'Kasr surat va maxraji qo‘shma ifodaga ko‘paytirilib maxrajdan ildiz olinadi.', '1/√3 = √3/3.'],
        ['n-darajali ildiz', 'ⁿ√a = a^(1/n)', 'Juft darajali ildiz faqat a ≥ 0 da, toq darajalisi barcha haqiqiy sonlarda mavjud.', '³√27 = 3; ³√(−8) = −2.'],
        ['Standart shakl (ilmiy yozuv)', 'a · 10ⁿ,  1 ≤ a < 10', 'Juda katta yoki juda kichik sonlar 10 ning darajasi bilan ixcham yoziladi.', '450 000 = 4,5 · 10⁵.']
      ]},
      { id: 'alg-8', code: 'A8', name: 'Algebraik ifodalar', branch: 'algebra', diff: "O'rta", core: [
        ['Birhad va ko‘phad', 'P(x) = aₙxⁿ + ... + a₁x + a₀', 'Son va harflarning ko‘paytmasi birhad, ularning yig‘indisi ko‘phad deyiladi.', '3x² − 5x + 2 — uchhad (2-darajali).'],
        ['O‘xshash hadlarni ixchamlash', 'ax + bx = (a + b)x', 'Harfli qismlari bir xil hadlarning koeffitsiyentlari qo‘shiladi.', '4x² + 3x − x² = 3x² + 3x.'],
        ['Yig‘indi va ayirma kvadrati', '(a ± b)² = a² ± 2ab + b²', 'Qisqa ko‘paytirishning eng muhim formulasi — ikkilangan ko‘paytmani unutmang!', '(x + 3)² = x² + 6x + 9.'],
        ['Kvadratlar ayirmasi', 'a² − b² = (a − b)(a + b)', 'Ikki ifoda kvadratlari ayirmasi ularning ayirmasi va yig‘indisi ko‘paytmasiga teng.', 'x² − 16 = (x − 4)(x + 4).'],
        ['Kublar yig‘indisi va ayirmasi', 'a³ ± b³ = (a ± b)(a² ∓ ab + b²)', 'Qavslardagi chala kvadratda 2 emas, 1 koeffitsiyent bo‘ladi.', 'x³ − 8 = (x − 2)(x² + 2x + 4).'],
        ['Yig‘indi va ayirma kubi', '(a ± b)³ = a³ ± 3a²b + 3ab² ± b³', 'Binom kubini yoyishda 1, 3, 3, 1 koeffitsiyentlari chiqadi.', '(x + 1)³ = x³ + 3x² + 3x + 1.'],
        ['Umumiy ko‘paytuvchini chiqarish', 'ab + ac = a(b + c)', 'Barcha hadlarni bo‘ladigan eng katta umumiy qism qavsdan tashqariga chiqariladi.', '6x² + 9x = 3x(2x + 3).'],
        ['Guruhlash usuli', 'ax+ay+bx+by = (a+b)(x+y)', 'To‘rt va undan ko‘p hadli ifodalar juftlab guruhlanadi.', 'x² + 2x + 3x + 6 = (x + 2)(x + 3).'],
        ['Algebraik kasrlar', 'P(x)/Q(x),  Q(x) ≠ 0', 'Surat va maxraj ko‘paytuvchilarga ajratilib umumiy qavs qisqartiriladi.', '(x²−9)/(x+3) = x − 3 (x ≠ −3).'],
        ['Aniqlanish sohasi (AS)', 'Maxraj ≠ 0;  √(ifoda) ≥ 0', 'Ifodaning ma’no kasb etadigan barcha x qiymatlari to‘plami.', '1/(x − 5) da x ≠ 5.']
      ]},
      { id: 'alg-9', code: 'A9', name: 'Chiziqli tenglamalar', branch: 'algebra', diff: "O'rta", core: [
        ['Tenglama va ildiz', 'ax + b = c', 'Tenglamani to‘g‘ri sonli tenglikka aylantiradigan noma’lum qiymati ildiz deyiladi.', '2x + 3 = 11 → x = 4.'],
        ['Hadlarni ko‘chirish', 'a + b = c  ⟺  a = c − b', 'Hadni tenglikning bir tomonidan ikkinchisiga o‘tkazganda ishorasi o‘zgaradi.', '5x − 7 = 18 → 5x = 25 → x = 5.'],
        ['Yechimlar soni tahlili', 'ax = b: a≠0 (1); a=b=0 (∞); a=0,b≠0 (∅)', 'Chiziqli tenglama birorta, bitta yoki cheksiz ko‘p yechimga ega bo‘lishi mumkin.', '0·x = 5 → yechimi yo‘q (∅).'],
        ['Qavsli chiziqli tenglamalar', 'k(ax + b) = c', 'Avval taqsimot qonuni bilan qavslar ochiladi, so‘ng x lar bir tomonga yig‘iladi.', '3(x − 2) = 15 → x − 2 = 5 → x = 7.'],
        ['Kasrli chiziqli tenglamalar', 'EKUK ga ko‘paytirib maxrajdan qutulish', 'Tenglikning ikkala tomonini umumiy maxrajga ko‘paytirish qulay.', 'x/2 + x/3 = 5 → 3x + 2x = 30 → x = 6.'],
        ['Modulli tenglamalar', '|x| = a (a ≥ 0) ⟺ x = ±a', 'Modul manfiy songa teng bo‘lsa yechim yo‘q; musbat bo‘lsa ikkita hol ko‘riladi.', '|x − 2| = 5 → x = 7 yoki x = −3.'],
        ['Proporsiya ko‘rinishidagi tenglama', 'a/b = c/d → ad = bc', 'Maxraj nolga teng bo‘lmasligi sharti (cheklov) albatta tekshiriladi.', '12/(x−1) = 4 → x − 1 = 3 → x = 4.'],
        ['Parametrli chiziqli tenglama', '(p − 2)x = p² − 4', 'Parametrning maxsus qiymatlari (koeffitsiyent 0 bo‘lganda) alohida tekshiriladi.', 'p = 2 da 0·x = 0 → cheksiz ko‘p yechim.'],
        ['Harakatga doir tenglamalar', 's = v · t', 'Uchrashishda tezliklar qo‘shiladi, quvib yetishda ayriladi.', '80t + 60t = 280 → t = 2 soat.'],
        ['Matnli masala tuzish algoritmi', 'Belgilash → tenglama → tekshiruv', 'Noma’lum x bilan belgilanib, shart tenglama tiliga tarjima qilinadi.', '2x + x = 36 → x = 12 va 24.']
      ]},
      { id: 'alg-10', code: 'A10', name: 'Kvadrat tenglamalar', branch: 'algebra', diff: "O'rta", core: [
        ['Umumiy ko‘rinish', 'ax² + bx + c = 0,  a ≠ 0', 'Ikkinchi darajali tenglama koeffitsiyentlari a, b, c bilan beriladi.', '2x² − 5x + 3 = 0 (a=2, b=−5, c=3).'],
        ['Chala kvadrat tenglamalar', 'ax² + c = 0  yoki  ax² + bx = 0', 'b = 0 yoki c = 0 bo‘lganda diskriminantsiz oson yechiladi.', 'x² − 9 = 0 → x = ±3; x² − 4x = 0 → 0 va 4.'],
        ['Diskriminant', 'D = b² − 4ac', 'D > 0: 2 ta ildiz; D = 0: 1 ta ildiz; D < 0: haqiqiy ildiz yo‘q.', 'x² − 2x − 3 = 0: D = 4 + 12 = 16.'],
        ['Ildizlar formulasi', 'x₁,₂ = (−b ± √D) / (2a)', 'Har qanday kvadrat tenglamani yechuvchi universal formula.', 'x = (2 ± 4)/2 → x₁ = 3, x₂ = −1.'],
        ['Juft b formulasi', 'x₁,₂ = (−k ± √(k² − ac)) / a  (b=2k)', 'b juft bo‘lganda hisob-kitobni ikki barobar soddalashtiradi.', 'x² − 6x + 5 = 0: k=−3 → 3 ± √4 = 5, 1.'],
        ['Viyet teoremasi', 'x₁ + x₂ = −b/a;  x₁ · x₂ = c/a', 'Keltirilgan tenglamada (a=1) ildizlarni og‘zaki topishga yordam beradi.', 'x² − 7x + 12 = 0: yig‘indi 7, ko‘paytma 12 → 3 va 4.'],
        ['Uchhadni ko‘paytuvchilarga ajratish', 'ax²+bx+c = a(x−x₁)(x−x₂)', 'Ildizlar topilgach kvadrat uchhad ikki chiziqli qavs ko‘paytmasiga ajraladi.', 'x² − 5x + 6 = (x − 2)(x − 3).'],
        ['Bikvadrat tenglamalar', 'ax⁴ + bx² + c = 0  (t = x² ≥ 0)', 't = x² belgilash kiritilib oddiy kvadrat tenglamaga keltiriladi.', 'x⁴ − 5x² + 4 = 0 → t=1,4 → x = ±1, ±2.'],
        ['Ratsional tenglamalar', 'P(x)/Q(x) = 0 ⟺ P(x)=0, Q(x)≠0', 'Topilgan ildizlar maxrajni nolga aylantirmasligi albatta tekshiriladi.', '(x²−1)/(x−1) = 0 → x = −1 (x=1 chetlatiladi).'],
        ['Kvadrat tenglama va parabola', 'Uchi: x₀ = −b/(2a)', 'Tenglama ildizlari parabolaning OX o‘qi bilan kesishish nuqtalaridir.', 'y = x² − 4 ning ildizlari −2 va 2.']
      ]},
      { id: 'alg-11', code: 'A11', name: 'Tenglamalar sistemalari', branch: 'algebra', diff: "O'rta", core: [
        ['Sistema tushunchasi', '{ a₁x+b₁y=c₁; a₂x+b₂y=c₂ }', 'Har ikkala tenglamani bir vaqtda qanoatlantiradigan (x; y) juftligi yechim deyiladi.', 'x+y=5, x−y=1 → (3; 2).'],
        ['O‘rniga qo‘yish usuli', 'y = f(x) ni ikkinchisiga qo‘yish', 'Bir tenglamadan bir o‘zgaruvchini ifodalab, ikkinchisiga qo‘yiladi.', 'y=x−1 → x+(x−1)=5 → x=3, y=2.'],
        ['Qo‘shish usuli', 'Tenglamalarni qo‘shib/ayirib yo‘qotish', 'Koeffitsiyentlari qarama-qarshi bo‘lganda o‘zgaruvchi bir zumda yo‘qoladi.', '(x+y)+(x−y) = 5+1 → 2x = 6 → x = 3.'],
        ['Grafik usul', 'Chiziqlar kesishish nuqtasi', 'Ikki to‘g‘ri chiziq kesishgan nuqta koordinatasi sistemaning yechimidir.', 'y = x va y = 2 − x → (1; 1).'],
        ['Yechimlar soni sharti', 'a₁/a₂ ≠ b₁/b₂ (1); teng (∞ yoki ∅)', 'Chiziqlar kesishsa 1 ta, ustma-ust tushsa ∞ ta, parallel bo‘lsa yechim yo‘q.', 'x+y=2 va 2x+2y=5 → yechim yo‘q.'],
        ['Uch noma’lumli sistema', 'x, y, z ni ketma-ket yo‘qotish', 'Gauss usuli bilan tenglamalar uchburchak ko‘rinishiga keltiriladi.', 'x+y+z=6, x−y=0, z=3 → (1.5; 1.5; 3).'],
        ['Ikkinchi darajali sistemalar', '{ x+y=s; xy=p } → t²−st+p=0', 'Viyet teoremasi yordamida bir zumda kvadrat tenglamaga keltiriladi.', 'x+y=7, xy=12 → (3;4) va (4;3).'],
        ['Yangi o‘zgaruvchi kiritish', 'u = 1/x, v = 1/y', 'Kasrli yoki murakkab sistemalar chiziqli sistemaga keltiriladi.', '1/x + 1/y = 5, 1/x − 1/y = 1 → x=1/3, y=1/2.'],
        ['Determinant (Kramer) usuli', 'Δ = a₁b₂ − a₂b₁; x = Δₓ/Δ', '2×2 determinantlar orqali chiziqli sistemani tezkor yechish usuli.', 'Δ ≠ 0 bo‘lganda yagona yechim mavjud.'],
        ['Sistemalar bilan masalalar', 'Ikki shart → ikki tenglama', 'Yoshi, narxi, aralashma masalalarida sistema tuzish eng qulay.', 'Sum=10, Farq=4 → 7 va 3.']
      ]},
      { id: 'alg-12', code: 'A12', name: 'Tengsizliklar', branch: 'algebra', diff: "O'rta", core: [
        ['Sonli tengsizlik xossalari', 'a>b ⇒ a+c > b+c; c<0 ⇒ ac < bc', 'Manfiy songa ko‘paytirganda yoki bo‘lganda tengsizlik ishorasi TESKARIGA o‘zgaradi!', '−2x > 6  ⟹  x < −3.'],
        ['Chiziqli tengsizliklar', 'ax + b > 0 → oraliq', 'Yechim son o‘qida oraliq (interval) ko‘rinishida yoziladi.', '3x − 6 ≥ 0 → x ∈ [2; +∞).'],
        ['Tengsizliklar sistemasi', 'Yechimlar kesishmasi (∩)', 'Har bir tengsizlik alohida yechilib, umumiy qismi olinadi.', 'x > 1 va x ≤ 4 → (1; 4].'],
        ['Qo‘sh tengsizlik', 'a < f(x) < b', 'O‘rtada faqat x qolguncha uchala qismga bir xil amal bajariladi.', '1 < x+2 ≤ 5 → −1 < x ≤ 3.'],
        ['Kvadrat tengsizliklar', 'ax²+bx+c > 0 (parabola ishorasi)', 'Ildizlar topilib parabola shoxlari yo‘nalishiga qarab oraliq tanlanadi.', 'x² − 4 < 0 → (−2; 2).'],
        ['Intervallar usuli', 'Nollar bo‘yicha +, − ishora almashtirish', 'Ko‘paytuvchilarga ajratilgan ratsional tengsizliklar uchun universal usul.', '(x−1)(x−3) ≥ 0 → (−∞;1] ∪ [3;+∞).'],
        ['Modulli tengsizliklar', '|x|<a ⟺ −a<x<a; |x|>a ⟺ x<−a ∪ x>a', 'Kichik belgisi kesishma, katta belgisi birlashma beradi.', '|x| ≤ 3 → [−3; 3].'],
        ['Koshi (AM ≥ GM) tengsizligi', '(a + b)/2 ≥ √(ab)  (a, b ≥ 0)', 'O‘rta arifmetik o‘rta geometrikdan kichik emas; tenglik a=b da.', 'x + 1/x ≥ 2 (x > 0).'],
        ['Irratsional tengsizliklar', '√f(x) < g(x) → f≥0, g>0, f<g²', 'Ikkala tomonni kvadratga ko‘tarishdan oldin ishoralar tekshiriladi.', '√x < 3 → 0 ≤ x < 9.'],
        ['Tengsizliklarni isbotlash', 'Chap − O‘ng ≥ 0 ni ko‘rsatish', 'Ko‘pincha to‘la kvadratga ajratish yordamida isbotlanadi.', 'a² + b² ≥ 2ab ⟺ (a−b)² ≥ 0.']
      ]},
      { id: 'alg-13', code: 'A13', name: 'Funksiyalar va grafiklar', branch: 'algebra', diff: "O'rta", core: [
        ['Funksiya tushunchasi', 'y = f(x)', 'Har bir x ga yagona y qiymatini mos qo‘yadigan qoida funksiya deyiladi.', 'f(x) = 2x + 1 da f(3) = 7.'],
        ['Aniqlanish va qiymatlar sohasi', 'D(f) — x lar;  E(f) — y lar', 'Funksiya qabul qila oladigan argument va qiymatlar to‘plamlari.', 'y = √x: D=[0;+∞), E=[0;+∞).'],
        ['Chiziqli funksiya', 'y = kx + b', 'Grafik — to‘g‘ri chiziq. k — burchak koeffitsiyenti, b — OY bilan kesishish.', 'y = 2x − 1 (k=2 o‘suvchi).'],
        ['Teskari proporsionallik', 'y = k / x  (x ≠ 0)', 'Grafik — giperbola (I–III yoki II–IV choraklarda joylashadi).', 'y = 4/x da x=2 → y=2.'],
        ['Kvadrat funksiya', 'y = ax² + bx + c', 'Grafik — parabola. Uchi: x₀ = −b/(2a), y₀ = f(x₀).', 'y = x² − 2x − 3: uchi (1; −4).'],
        ['Juft va toq funksiyalar', 'Juft: f(−x)=f(x); Toq: f(−x)=−f(x)', 'Juft OY ga, toq esa (0;0) nuqtaga nisbatan simmetrik.', 'x² juft, x³ toq funksiya.'],
        ['O‘suvchi va kamayuvchi funksiya', 'x₁<x₂ ⇒ f(x₁)<f(x₂) (o‘suvchi)', 'Chapdan o‘ngga qarab grafik yuqoriga ko‘tarilsa o‘suvchi bo‘ladi.', 'y = 3x + 2 butun ℝ da o‘suvchi.'],
        ['Grafiklarni siljitish', 'f(x − a) + b', 'x−a o‘ngga a birlik, +b yuqoriga b birlik siljitadi.', 'y = (x−2)² + 1 uchi (2; 1).'],
        ['Teskari funksiya', 'x va y ni almashtirish', 'Biyeektiv funksiyalarda y = x chizig‘iga simmetrik grafik.', 'y = 2x + 4 ning teskarisi x/2 − 2.'],
        ['Murakkab funksiya', '(f ∘ g)(x) = f(g(x))', 'Bir funksiyaning natijasi ikkinchisiga argument qilib beriladi.', 'f(x)=x², g(x)=x+1 → f(g(x))=(x+1)².']
      ]},
      { id: 'alg-14', code: 'A14', name: 'Progressiyalar', branch: 'algebra', diff: 'Yuqori', core: [
        ['Sonli ketma-ketlik', 'aₙ = f(n),  n ∈ ℕ', 'Natural sonlar tartibida joylashtirilgan sonlar ro‘yxati.', 'aₙ = 2n → 2, 4, 6, 8, ...'],
        ['Arifmetik progressiya', 'aₙ = a₁ + (n − 1)d', 'Har bir had oldingisiga o‘zgarmas d ayirmani qo‘shishdan hosil bo‘ladi.', '3, 7, 11, 15... (a₁=3, d=4).'],
        ['Arifmetik xarakteristik xossa', 'aₙ = (aₙ₋₁ + aₙ₊₁) / 2', 'O‘rtadagi had qo‘shnilarining o‘rta arifmetigiga teng.', '3, 7, 11: (3+11)/2 = 7.'],
        ['Arifmetik progressiya yig‘indisi', 'Sₙ = (a₁ + aₙ) · n / 2', 'Dastlabki n ta had yig‘indisi (Gauss formulasi).', '1+2+...+100 = (1+100)·100/2 = 5050.'],
        ['Geometrik progressiya', 'bₙ = b₁ · qⁿ⁻¹', 'Har bir had oldingisini o‘zgarmas q maxrajga ko‘paytirishdan olinadi.', '2, 6, 18, 54... (b₁=2, q=3).'],
        ['Geometrik xarakteristik xossa', 'bₙ² = bₙ₋₁ · bₙ₊₁', 'O‘rtadagi had kvadrati qo‘shnilar ko‘paytmasiga teng.', '2, 6, 18: 6² = 2·18 = 36.'],
        ['Geometrik progressiya yig‘indisi', 'Sₙ = b₁(qⁿ − 1) / (q − 1), q ≠ 1', 'Dastlabki n ta had yig‘indisi formulasi.', '1+2+4+8 = 1(2⁴−1)/(2−1) = 15.'],
        ['Cheksiz kamayuvchi progressiya', 'S = b₁ / (1 − q),  |q| < 1', '|q|<1 bo‘lganda cheksiz ko‘p hadlar yig‘indisi chekli songa teng.', '1 + 1/2 + 1/4 + ... = 1/(1−0.5) = 2.'],
        ['Murakkab foiz (bank)', 'A = A₀(1 + p/100)ⁿ', 'Bank omonatlari va o‘sish modellari geometrik progressiyaga tayanadi.', '1000 so‘m 10% dan 2 yil → 1210.'],
        ['Rekurrent ketma-ketliklar', 'Fₙ = Fₙ₋₁ + Fₙ₋₂', 'Fibonachchi kabi keyingi had oldingilari orqali beriladi.', '1, 1, 2, 3, 5, 8, 13, ...']
      ]},
      { id: 'alg-15', code: 'A15', name: 'Logarifm va trigonometriya', branch: 'algebra', diff: 'Yuqori', core: [
        ['Ko‘rsatkichli funksiya', 'y = aˣ,  a > 0, a ≠ 1', 'a>1 da o‘suvchi, 0<a<1 da kamayuvchi; qiymati doim musbat.', '2ˣ = 8 → x = 3.'],
        ['Logarifm ta’rifi', 'logₐ(b) = c  ⟺  aᶜ = b', 'a ni nechanchi darajaga ko‘tarsak b chiqadi? (a>0, a≠1, b>0).', 'log₂(32) = 5, chunki 2⁵ = 32.'],
        ['Logarifm xossalari', 'log(xy)=log x+log y; log(xᵏ)=k·log x', 'Ko‘paytma yig‘indiga, bo‘linma ayirmaga, daraja old koeffitsiyentga chiqadi.', 'log₂4 + log₂8 = 2 + 3 = 5.'],
        ['Asosni almashtirish', 'logₐ(b) = ln b / ln a', 'Har qanday logarifmni o‘nli (lg) yoki natural (ln) logarifmga o‘tkazish.', 'log₄(8) = log₂8 / log₂4 = 3/2.'],
        ['Radian va gradus', 'π rad = 180°;  α° = α · π/180', 'Burchak o‘lchovining ikki asosiy birligi o‘rtasidagi bog‘lanish.', 'π/6=30°, π/4=45°, π/3=60°.'],
        ['Asosiy trigonometrik ayniyat', 'sin²α + cos²α = 1', 'Birlik aylanadagi nuqta koordinatalari uchun Pifagor teoremasi.', 'sin 30°=1/2 → cos 30°=√3/2.'],
        ['Qo‘shish formulalari', 'sin(α±β) = sinα cosβ ± cosα sinβ', 'Yig‘indi va ayirma burchaklarining sin/cos qiymatlarini hisoblash.', 'sin 75° = sin(45°+30°).'],
        ['Ikkilangan burchak', 'sin2α = 2sinαcosα; cos2α = cos²α−sin²α', 'Eng ko‘p qo‘llaniladigan trigonometrik qisqartirish formulalari.', '2sin15°cos15° = sin30° = 1/2.'],
        ['Keltirish formulalari', 'π/2, 3π/2 da nom almashadi', 'Chorakka qarab ishora aniqlanadi, vertikal o‘qda funksiya kofunksiyaga o‘tadi.', 'sin(90°−α) = cosα.'],
        ['Eng sodda trig. tenglamalar', 'sin x = a → x = (−1)ⁿarcsin(a)+πn', '|a| ≤ 1 bo‘lganda cheksiz ko‘p davriy yechimlar mavjud.', 'cos x = 0 → x = π/2 + πn.']
      ]},
      { id: 'alg-16', code: 'A16', name: 'Matritsalar, hosila va integral', branch: 'algebra', diff: 'Yuqori', core: [
        ['Matritsalar ustida amallar', 'A + B;  k·A;  Cᵢⱼ = ∑ aᵢₖbₖⱼ', 'Sonlar jadvali ko‘rinishidagi obyektlar — dasturlash va 3D grafikada asosiy.', '2×2 matritsalarni qo‘shish va ko‘paytirish.'],
        ['Determinant (2×2 va 3×3)', 'det = ad − bc', 'Matritsaning teskarilanuvchi ekanligi va hajm koeffitsiyentini ko‘rsatadi.', 'det[[3,2],[1,4]] = 12 − 2 = 10.'],
        ['Limit tushunchasi', 'lim(x→a) f(x) = L', 'x soni a ga cheksiz yaqinlashganda f(x) intiladigan qiymat.', 'lim(x→0) (sin x)/x = 1.'],
        ['Hosila ta’rifi', "f'(x) = lim(h→0) [f(x+h)−f(x)]/h", 'Funksiyaning o‘zgarish tezligi va urinma burchak koeffitsiyenti.', "y = x² da y' = 2x."],
        ['Daraja funksiyasi hosilasi', "(xⁿ)' = n·xⁿ⁻¹;  (c)' = 0", 'Eng asosiy differensiallash qoidasi; o‘zgarmas son hosilasi nol.', "(3x⁴ − 5x)' = 12x³ − 5."],
        ['Ko‘paytma va zanjir qoidasi', "(uv)' = u'v + uv';  f(g(x))' = f'(g)·g'", 'Murakkab funksiyalar hosilasini topish algoritmi.', "(sin 2x)' = 2 cos 2x."],
        ['Ekstremum va o‘sish/kamayish', "f'(x) = 0 → kritik nuqtalar", 'Hosila musbat joyda o‘suvchi, manfiy joyda kamayuvchi.', 'x²−4x: y′=2x−4=0 → x=2 min.'],
        ['Boshlang‘ich funksiya', "∫ xⁿ dx = xⁿ⁺¹/(n+1) + C  (n ≠ −1)", 'Differensiallashga teskari amal; doimiy C qo‘shiladi.', '∫ 3x² dx = x³ + C.'],
        ['Nyuton–Leybnits formulasi', '∫ₐᵇ f(x)dx = F(b) − F(a)', 'Aniq integral — grafik ostidagi egri chiziqli trapetsiya yuzasi.', '∫₀² x dx = 2²/2 − 0 = 2.'],
        ['Kompleks sonlar kirish', 'z = a + bi,  i² = −1', 'Haqiqiy sonlarda yechimi yo‘q x² + 1 = 0 tenglamani hal etuvchi kengayish.', '(2+i)(2−i) = 4 + 1 = 5.']
      ]}
    ];

    const GEOMETRY_SECTIONS = [
      { id: 'geo-1', code: 'G1', name: 'Boshlang‘ich tushunchalar va burchaklar', branch: 'geometriya', diff: "Boshlang'ich", core: [
        ['Nuqta, to‘g‘ri chiziq, tekislik', 'Ikki nuqtadan yagona to‘g‘ri chiziq o‘tadi', 'Geometriyaning ta’riflanmaydigan boshlang‘ich tushunchalari va aksiomalari.', 'Kesma AB, nur AB, to‘g‘ri chiziq AB.'],
        ['Kesma va uning uzunligi', 'AB = AC + CB  (C ∈ AB)', 'Kesma uzunligi doim musbat; o‘rta nuqta uni teng ikkiga bo‘ladi.', 'AC=4 sm, CB=6 sm → AB=10 sm.'],
        ['Burchak turlari', 'O‘tkir < 90°, to‘g‘ri = 90°, o‘tmas > 90°', 'Bir nuqtadan chiqqan ikki nur hosil qilgan shakl burchak deyiladi.', 'Yoyiq burchak 180°, to‘liq 360°.'],
        ['Qo‘shni burchaklar', 'α + β = 180°', 'Bir tomoni umumiy, qolgan ikki tomoni bir to‘g‘ri chiziq hosil qiluvchi burchaklar.', 'Agar α=65° bo‘lsa, β = 180°−65° = 115°.'],
        ['Vertikal burchaklar', 'α = β (doim teng)', 'Ikki to‘g‘ri chiziq kesishganda qarama-qarshi turgan burchaklar teng bo‘ladi.', 'α=40° bo‘lsa, vertikal burchagi ham 40°.'],
        ['Burchak bissektrisasi', 'α₁ = α₂ = α / 2', 'Burchak uchidan chiqib uni teng ikkiga bo‘luvchi nur.', '110° li burchak bissektrisasi 55° dan bo‘ladi.'],
        ['Perpendikulyar chiziqlar', 'a ⊥ b  ⟺  ∠ = 90°', 'Nuqtadan to‘g‘ri chiziqqacha bo‘lgan eng qisqa masofa perpendikulyar uzunligidir.', 'To‘rtburchak devor va pol perpendikulyar.'],
        ['Parallel to‘g‘ri chiziqlar', 'a ∥ b  ⟺  kesishmaydi', 'Bir tekislikda yotib hech qachon kesishmaydigan to‘g‘ri chiziqlar.', 'Temir yo‘l relslari parallel chiziqlarga misol.'],
        ['Kesuvchi burchaklari', 'Ichki almashinuvchi va mos burchaklar teng', 'Parallel chiziqlarni kesuvchi kesganda 8 ta burchakdan juft-juft tenglari chiqadi.', 'Bir tomonli ichki burchaklar yig‘indisi 180°.'],
        ['Ko‘pburchak perimetri', 'P = a₁ + a₂ + ... + aₙ', 'Shaklning barcha tashqi tomonlari uzunliklari yig‘indisi.', 'Tomonlari 3,4,5 sm → P = 12 sm.']
      ]},
      { id: 'geo-2', code: 'G2', name: 'Uchburchaklar', branch: 'geometriya', diff: "Boshlang'ich", core: [
        ['Ichki burchaklar yig‘indisi', 'α + β + γ = 180°', 'Har qanday uchburchakning ichki burchaklari yig‘indisi 180° ga teng.', '50° va 60° bo‘lsa, 3-burchak 70°.'],
        ['Tashqi burchak xossasi', 'θ = α + β', 'Tashqi burchak o‘ziga qo‘shni bo‘lmagan ikki ichki burchak yig‘indisiga teng.', 'Ichki 40° va 70° → tashqi 110°.'],
        ['Uchburchak tengsizligi', 'a + b > c  (har qanday 2 tomon)', 'Uchburchak yasalishi uchun istalgan ikki tomon yig‘indisi uchinchisidan katta bo‘lishi shart.', '2, 3, 6 dan uchburchak yasab bo‘lmaydi.'],
        ['Teng yonli uchburchak', 'AB = AC;  ∠B = ∠C', 'Ikki tomoni teng uchburchakda asosidagi burchaklar teng bo‘ladi.', 'Uchi 40° bo‘lsa, asos burchaklari 70° dan.'],
        ['Teng tomonli uchburchak', 'a=b=c; ∠=60°; h = a√3/2', 'Barcha tomonlari va burchaklari teng eng simmetrik uchburchak.', 'Yuzasi S = a²√3 / 4.'],
        ['Mediana va og‘irlik markazi', 'BO : OM = 2 : 1', 'Uchdan qarama-qarshi tomon o‘rtasiga tushirilgan kesma; 3 mediana bitta nuqtada kesishadi.', 'Mediana uchburchakni teng yuzali 2 qismga bo‘ladi.'],
        ['Bissektrisa xossasi', 'a / b = m / n', 'Bissektrisa qarama-qarshi tomonni yon tomonlarga proporsional bo‘ladi.', 'Yon tomonlar 6 va 8 → kesmalar 3:4 nisbatda.'],
        ['Balandlik va ortomarkaz', 'h ⊥ asos;  S = a·h / 2', 'Uchdan qarama-qarshi tomon yotgan to‘g‘ri chiziqqa tushirilgan perpendikulyar.', 'O‘tmas burchakli uchburchakda balandlik tashqariga tushadi.'],
        ['O‘rta chiziq', 'MN ∥ AC;  MN = AC / 2', 'Ikki tomon o‘rtalarini tutashtiruvchi kesma asosga parallel va uning yarmiga teng.', 'Asos 14 sm → o‘rta chiziq 7 sm.'],
        ['Tenglik alomatlari', 'TTT, TBT, BTB', 'Uchburchaklarning mos tomon va burchaklari bo‘yicha tengligini isbotlash.', 'Uchala tomoni teng bo‘lsa shakllar ustma-ust tushadi.']
      ]},
      { id: 'geo-3', code: 'G3', name: 'Pifagor va uchburchak yuzasi', branch: 'geometriya', diff: "O'rta", core: [
        ['Pifagor teoremasi', 'a² + b² = c²', 'To‘g‘ri burchakli uchburchakda katetlar kvadratlari yig‘indisi gipotenuza kvadratiga teng.', '3² + 4² = 5² (9 + 16 = 25).'],
        ['Pifagor uchliklari', '(3,4,5), (5,12,13), (8,15,17)', 'Tez hisoblash uchun eng mashhur butun sonli to‘g‘ri burchakli uchburchaklar.', '6, 8, 10 = 2·(3, 4, 5).'],
        ['30°-60°-90° uchburchak', 'a : a√3 : 2a', '30° qarshisidagi katet gipotenuzaning yarmiga teng.', 'Gipotenuza 10 sm → katetlar 5 va 5√3 sm.'],
        ['45°-45°-90° uchburchak', 'a : a : a√2', 'Teng yonli to‘g‘ri burchakli uchburchak — kvadratning yarmi.', 'Katet 6 sm → gipotenuza 6√2 sm.'],
        ['Gipotenuzaga tushgan balandlik', 'h = a·b / c;  h² = p·q', 'Proyeksiyalar p va q orqali balandlik tez topiladi.', 'p=4, q=9 → h = √36 = 6 sm.'],
        ['Asosiy yuza formulasi', 'S = (a · h) / 2', 'Tomon va shu tomonga tushirilgan balandlik ko‘paytmasining yarmi.', 'a=10, h=6 → S = 30 sm².'],
        ['Ikki tomon va burchak', 'S = ½ · a · b · sin γ', 'Burchak sinusi ma’lum bo‘lganda balandliksiz yuza topish.', 'a=6, b=8, γ=30° → S = 12 sm².'],
        ['Geron formulasi', 'S = √(p(p−a)(p−b)(p−c))', 'Uchala tomon berilganda (p = P/2 yarim perimetr) yuza formulasi.', '13,14,15 → p=21 → S = 84 sm².'],
        ['Ichki aylana radiusi', 'r = S / p', 'Uchburchakka ichki chizilgan aylana radiusini topish formulasi.', '3,4,5: S=6, p=6 → r = 1 sm.'],
        ['Tashqi aylana radiusi', 'R = abc / (4S)', 'To‘g‘ri burchakli uchburchakda tashqi aylana markazi gipotenuza o‘rtasida: R = c/2.', '3,4,5: R = 2,5 sm.']
      ]},
      { id: 'geo-4', code: 'G4', name: 'To‘rtburchaklar', branch: 'geometriya', diff: "O'rta", core: [
        ['Ichki burchaklar yig‘indisi', 'α + β + γ + δ = 360°', 'Har qanday qavariq to‘rtburchak 2 ta uchburchakka bo‘lingani uchun 360°.', 'Uch burchagi 90° bo‘lsa, to‘rtinchisi ham 90°.'],
        ['Parallelogramm xossalari', 'Qarama-qarshi tomon/burchaklar teng', 'Diagonallar kesishish nuqtasida teng ikkiga bo‘linadi.', 'S = a · h = a·b·sinα.'],
        ['To‘g‘ri to‘rtburchak', 'S = a·b; P = 2(a+b); d = √(a²+b²)', 'Barcha burchaklari 90°, diagonallari teng.', '6 va 8 sm: S=48, P=28, d=10 sm.'],
        ['Kvadrat', 'S = a² = d²/2; P = 4a; d = a√2', 'Ham to‘g‘ri to‘rtburchak, ham romb xossalariga ega ideal shakl.', 'a=5 sm → S=25, P=20, d=5√2.'],
        ['Romb', 'S = (d₁·d₂)/2 = a·h', 'Barcha tomonlari teng; diagonallari perpendikulyar va bissektrisa.', 'd₁=6, d₂=8 → S=24, tomon a=5.'],
        ['Trapetsiya va o‘rta chiziq', 'm = (a + b) / 2', 'Faqat ikki tomoni parallel bo‘lgan to‘rtburchak.', 'Asoslar 6 va 10 → o‘rta chiziq 8 sm.'],
        ['Trapetsiya yuzasi', 'S = (a + b)/2 · h = m · h', 'Asoslar o‘rta arifmetigini balandlikka ko‘paytirish.', 'a=5, b=9, h=4 → S = 28 sm².'],
        ['Teng yonli trapetsiya', 'Yon tomonlar va diagonallar teng', 'Asosidagi burchaklar teng bo‘ladi.', 'α=70° → yuqori burchak 110°.'],
        ['Ixtiyoriy to‘rtburchak yuzasi', 'S = ½ · d₁ · d₂ · sin φ', 'Diagonallar va ular orasidagi burchak orqali universal yuza.', 'd₁=8, d₂=10, φ=90° → S = 40.'],
        ['Tashqi va ichki to‘rtburchaklar', 'Ichki: α+γ=180°; Tashqi: a+c=b+d', 'Aylanaga ichki chizish va tashqi chizish shartlari.', 'Kvadratga ichki ham, tashqi ham chiziladi.']
      ]},
      { id: 'geo-5', code: 'G5', name: 'Ko‘pburchaklar', branch: 'geometriya', diff: "O'rta", core: [
        ['Ichki burchaklar yig‘indisi', 'Σ = 180° · (n − 2)', 'n-burchak (n−2) ta uchburchakka bo‘linadi.', 'Beshburchak: 180°·3 = 540°.'],
        ['Tashqi burchaklar yig‘indisi', 'Σ_tashqi = 360°', 'Har qanday qavariq ko‘pburchak uchun o‘zgarmas 360°.', 'Muntazam 6-burchak tashqi burchagi 60°.'],
        ['Diagonallar soni', 'D = n(n − 3) / 2', 'Har uchdan o‘zi va 2 qo‘shnisidan boshqa (n−3) uchga diagonal tortiladi.', 'Oltiburchak: 6·3/2 = 9 ta diagonal.'],
        ['Muntazam ko‘pburchak burchagi', 'α = 180°(n − 2) / n', 'Barcha tomon va burchaklari teng ko‘pburchak.', 'Muntazam 8-burchak: 135°.'],
        ['Muntazam oltiburchak', 'a = R;  S = 3a²√3 / 2', '6 ta teng tomonli uchburchakdan iborat.', 'a=4 sm → S = 24√3 sm².'],
        ['Ko‘pburchak yuzasi (apotema)', 'S = ½ · P · r', 'Perimetr va ichki aylana radiusi (apotema) ko‘paytmasining yarmi.', 'r = 5, P = 40 → S = 100.'],
        ['Markaziy burchak', 'φ = 360° / n', 'Tashqi aylana markazidan bir tomon ko‘rinadigan burchak.', 'Kvadrat: 90°, oltiburchak: 60°.'],
        ['Tashqi radius orqali tomon', 'aₙ = 2R · sin(180°/n)', 'Muntazam ko‘pburchak tomonini R orqali topish.', 'n=3: a=R√3; n=4: a=R√2; n=6: a=R.'],
        ['Ichki radius (apotema)', 'rₙ = R · cos(180°/n)', 'Markazdan tomongacha perpendikulyar masofa.', 'Oltiburchakda r = R√3/2.'],
        ['Parket qoplash (tesellyatsiya)', '360° ⋮ α', 'Tekislikni muntazam 3, 4 yoki 6 burchaklar bo‘shliqsiz qoplaydi.', 'Asalari uyasi — muntazam oltiburchak.']
      ]},
      { id: 'geo-6', code: 'G6', name: 'Aylana va doira', branch: 'geometriya', diff: "O'rta", core: [
        ['Radius, diametr, vatar', 'd = 2r;  vatar ≤ d', 'Markazdan o‘tuvchi eng uzun vatar diametrdir.', 'r=5 sm → d=10 sm.'],
        ['Aylana uzunligi', 'C = 2πr = πd', 'π ≈ 3,14159 — aylana uzunligining diametriga nisbati.', 'r=7 sm → C = 14π ≈ 43,98 sm.'],
        ['Doira yuzasi', 'S = πr²', 'Doira tekislikdan egallaydigan yuza.', 'r=5 sm → S = 25π ≈ 78,54 sm².'],
        ['Yoy uzunligi', 'L = (π · r · α) / 180°', 'Markaziy burchagi α ga teng yoy uzunligi.', 'r=6, α=60° → L = 2π sm.'],
        ['Sektor yuzasi', 'S_sek = (π · r² · α) / 360°', 'Tort bo‘lagiga o‘xshash doira qismining yuzasi.', 'r=6, α=90° → S = 9π sm².'],
        ['Markaziy va ichki burchak', 'α_ichki = α_markaziy / 2', 'Bir yoyga tayangan ichki burchak markaziysining yarmiga teng.', 'Diametrga tayangan burchak doim 90°.'],
        ['Urinma xossasi', 'Urinma ⊥ radius', 'Tashqi nuqtadan o‘tkazilgan ikki urinma kesmalari teng.', 'PA = PB; ∠OAP = 90°.'],
        ['Kesishuvchi vatarlar', 'AE · EB = CE · ED', 'Vatarlar kesishgan nuqtadan bo‘laklar ko‘paytmasi teng.', '3·8 = 4·x → x = 6.'],
        ['Urinma va kesuvchi', 'PT² = PA · PB', 'Urinma kvadrati kesuvchining tashqi va to‘liq qismi ko‘paytmasiga teng.', 'PA=4, PB=9 → PT = 6.'],
        ['Halqa yuzasi', 'S = π(R² − r²)', 'Bir markazli (konsentrik) ikki doira orasidagi yuza.', 'R=5, r=3 → S = 16π.']
      ]},
      { id: 'geo-7', code: 'G7', name: 'O‘xshashlik va trigonometriya', branch: 'geometriya', diff: "O'rta", core: [
        ['O‘xshash uchburchaklar', 'ΔABC ~ ΔA₁B₁C₁ (k koeff.)', 'Burchaklari teng, mos tomonlari k nisbatda proporsional shakllar.', 'P₁/P₂ = k;  S₁/S₂ = k².'],
        ['O‘xshashlik alomatlari', 'BB, TBT, TTT', 'Ikki burchagi teng bo‘lishi o‘xshashlik uchun yetarli.', 'Parallel chiziq kichik o‘xshash uchburchak kesadi.'],
        ['Fales teoremasi', 'a₁/a₂ = b₁/b₂', 'Parallel chiziqlar burchak tomonlarida proporsional kesmalar ajratadi.', 'O‘rta chiziq — Falesning xususiy holi.'],
        ['To‘g‘ri uchburchakda sin/cos', 'sin=q/g; cos=y/g; tg=q/y', 'O‘tkir burchak trigonometrik nisbatlari.', '3-4-5: sin=3/5, cos=4/5, tg=3/4.'],
        ['Jadval qiymatlari (30°,45°,60°)', 'sin: 1/2, √2/2, √3/2', 'Geometriya masalalarining 80% ida uchraydigan qiymatlar.', 'tg 45° = 1; cos 60° = 1/2.'],
        ['Sinuslar teoremasi', 'a/sinA = b/sinB = c/sinC = 2R', 'Tomon va qarshisidagi burchak bog‘lanishi.', 'Tashqi aylana radiusini tez topadi.'],
        ['Kosinuslar teoremasi', 'c² = a² + b² − 2ab·cosγ', 'Pifagor teoremasining ixtiyoriy uchburchak uchun umumlashmasi.', 'γ=90° da cos90°=0 → c²=a²+b².'],
        ['Uchburchak turini aniqlash', 'a²+b² vs c²', 'Katta bo‘lsa o‘tkir, teng bo‘lsa to‘g‘ri, kichik bo‘lsa o‘tmas.', '4, 5, 6: 16+25=41 > 36 → o‘tkir.'],
        ['Yuzalar nisbati', 'S₁ / S₂ = k²', 'Tomonlar 2 marta ortsa, yuza 4 marta ortadi.', 'k = 3 → S₁/S₂ = 9.'],
        ['Balandlik va soya masalalari', 'h = L · tg α', 'Amaliy o‘lchov: daraxt/bino balandligini soya orqali topish.', 'L=10 m, α=45° → h=10 m.']
      ]},
      { id: 'geo-8', code: 'G8', name: 'Vektorlar va koordinatalar', branch: 'geometriya', diff: 'Yuqori', core: [
        ['Dekart koordinatalari', 'M(x; y)', 'Tekislikdagi har bir nuqtaga (abssissa; ordinata) juftligi mos keladi.', 'I:(+,+), II:(−,+), III:(−,−), IV:(+,−).'],
        ['Ikki nuqta orasidagi masofa', 'd = √((x₂−x₁)² + (y₂−y₁)²)', 'Koordinatalar ayirmasi bo‘yicha Pifagor teoremasi.', '(0,0) va (3,4) → d = 5.'],
        ['Kesma o‘rtasi', 'M = ((x₁+x₂)/2 ; (y₁+y₂)/2)', 'Uchlar koordinatalarining o‘rta arifmetigi.', '(2,4) va (6,8) → (4,6).'],
        ['Vektor va uning uzunligi', 'AB = (x₂−x₁; y₂−y₁); |a|=√(x²+y²)', 'Yo‘nalish va uzunlikka ega kattalik.', 'a=(6,8) → |a| = 10.'],
        ['Vektorlarni qo‘shish va ayirish', 'a ± b = (x₁±x₂; y₁±y₂)', 'Uchburchak va parallelogramm qoidasi bilan qo‘shiladi.', '(1,3)+(2,−1) = (3,2).'],
        ['Skalyar ko‘paytma', 'a·b = x₁x₂ + y₁y₂ = |a||b|cosφ', 'Natijasi son bo‘lgan ko‘paytma; 0 bo‘lsa vektorlar perpendikulyar.', '(2,3)·(3,−2) = 6−6 = 0 → ⊥.'],
        ['Kollinearlik sharti', 'x₁/x₂ = y₁/y₂', 'Bir to‘g‘ri chiziqda yoki parallel chiziqlarda yotuvchi vektorlar.', '(2,4) va (3,6) kollinear.'],
        ['To‘g‘ri chiziq tenglamasi', 'y = kx + b  yoki  Ax+By+C=0', 'Parallel: k₁=k₂; perpendikulyar: k₁·k₂ = −1.', 'y=2x+1 ga ⊥: k = −1/2.'],
        ['Aylana tenglamasi', '(x − a)² + (y − b)² = R²', 'Markazi (a; b) va radiusi R bo‘lgan aylana.', 'x² + y² = 25 → R = 5.'],
        ['Geometrik almashtirishlar', 'Simmetriya, ko‘chirish, burish', 'Shakllar uzunligi va burchaklarini saqlovchi harakatlar.', '(x,y) → (x,−y) OX ga simmetriya.']
      ]},
      { id: 'geo-9', code: 'G9', name: 'Stereometriya: ko‘pyoqlar', branch: 'geometriya', diff: 'Yuqori', core: [
        ['Fazo aksiomalari', '3 nuqta → yagona tekislik', 'Bir chiziqda yotmagan 3 nuqtadan yagona tekislik o‘tadi.', 'Stol uch oyoqda qimirlamaydi.'],
        ['To‘g‘ri va ayqash chiziqlar', 'Kesishuvchi, parallel, ayqash', 'Bir tekislikda yotmaydigan kesishmas chiziqlar ayqash deyiladi.', 'Kubning qarama-qarshi qirralari.'],
        ['Kub', 'V = a³; S = 6a²; d = a√3', 'Barcha 6 yog‘i teng kvadrat bo‘lgan ideal ko‘pyoq.', 'a=3 → V=27, S=54, d=3√3.'],
        ['To‘g‘ri burchakli parallelepiped', 'V = abc; S = 2(ab+bc+ac)', 'Diagonal: d = √(a² + b² + c²).', '2×3×6 → V=36, d=7.'],
        ['Prizma', 'V = S_asos · h; S_yon = P_asos · h', 'Asoslari parallel va teng ko‘pburchaklar bo‘lgan ko‘pyoq.', 'To‘la sirt: S_yon + 2·S_asos.'],
        ['Piramida', 'V = ⅓ · S_asos · h', 'Bir asos va umumiy uchga birlashuvchi uchburchak yon yoqlardan iborat.', 'S_yon = ½ · P_asos · apotema.'],
        ['Kesik piramida', 'V = ⅓ h (S₁ + S₂ + √(S₁S₂))', 'Piramidani asosiga parallel tekislik bilan kesishdan olinadi.', 'Ikkita o‘xshash asosga ega.'],
        ['Eyler formulasi', 'U − Q + Y = 2', 'Qavariq ko‘pyoqlarda Uch − Qirra + Yoq doim 2 ga teng.', 'Kub: 8 − 12 + 6 = 2.'],
        ['Muntazam tetraedr', 'V = a³√2/12; S = a²√3', '4 ta teng tomonli uchburchakdan tuzilgan piramida.', 'Barcha qirralari teng.'],
        ['Uch perpendikulyar teoremasi', 'Proyeksiya ⊥ a ⟺ og‘ma ⊥ a', 'Fazoda perpendikulyarlikni isbotlashning eng muhim teoremasi.', 'Balandlik–og‘ma–proyeksiya uchligi.']
      ]},
      { id: 'geo-10', code: 'G10', name: 'Aylanish jismlari va hajmlar', branch: 'geometriya', diff: 'Yuqori', core: [
        ['Silindr hajmi va sirti', 'V = πr²h; S_yon = 2πrh', 'To‘g‘ri to‘rtburchakni tomoni atrofida aylantirishdan hosil bo‘ladi.', 'To‘la sirt: 2πr(r + h).'],
        ['Konus hajmi va sirti', 'V = ⅓πr²h; S_yon = πrl', 'Yasovchi l = √(r² + h²).', 'r=3, h=4 → l=5, V=12π.'],
        ['Kesik konus', 'V = ⅓πh(R² + Rr + r²)', 'To‘g‘ri burchakli trapetsiyani aylantirishdan hosil bo‘ladi.', 'S_yon = π(R + r)l.'],
        ['Shar va sfera', 'V = 4/3 πR³; S = 4πR²', 'Yarim doirani diametri atrofida aylantirishdan hosil bo‘ladi.', 'R=3 → V=36π, S=36π.'],
        ['Shar qismlari (segment)', 'V = πh²(R − h/3)', 'Tekislik sharni ikki segmentga ajratadi.', 'Segment sirti S = 2πRh.'],
        ['O‘xshash 3D jismlar', 'S₁/S₂ = k²;  V₁/V₂ = k³', 'Chiziqli o‘lcham 2 marta ortsa, hajm 8 marta ortadi.', 'k = 2 → V = 8 marta katta.'],
        ['Silindrning o‘q kesimi', 'S_kes = 2r · h', 'O‘qdan o‘tuvchi kesim to‘g‘ri to‘rtburchakdir.', 'Kvadrat kesimda h = 2r.'],
        ['Konusning o‘q kesimi', 'S_kes = r · h', 'O‘qdan o‘tuvchi kesim teng yonli uchburchakdir.', 'Qirra burchagi l va r orasida.'],
        ['Ichki/tashqi shar', 'Kubga ichki: r = a/2; tashqi: R = a√3/2', 'Ko‘pyoq va aylanish jismlarining kombinatsiyasi.', 'Qirra a=6 → ichki r=3.'],
        ['Amaliy hajm va zichlik', 'm = ρ · V', 'Rezervuar, quvur va konstruksiyalar massasini hisoblash.', '1 litr = 1 dm³ = 1000 sm³.']
      ]}
    ];

    const ASPECTS = [
      { key: 'base', suffix: 'Asosiy tushuncha', diffShift: 0, note: 'Mavzuning fundamental ta’rifi, mohiyati va boshlang‘ich qoidalari.' },
      { key: 'simple', suffix: 'Sodda tilda tushuntirish', diffShift: -1, note: 'Murakkab atamalarsiz, hayotiy misollar orqali tez tushunish.' },
      { key: 'formula', suffix: 'Formula va qoidalar', diffShift: 0, note: 'Yodlash oson bo‘lgan formulalar, shartlar va tezkor xulosalar.' },
      { key: 'methods', suffix: 'Yechish usullari', diffShift: 0, note: 'Masala va misollarni bosqichma-bosqich qulay usulda yechish.' },
      { key: 'apps', suffix: 'Amaliy qo‘llanilishi', diffShift: 1, note: 'Real hayot, fizika, IT va muhandislikdagi amaliy ahamiyati.' },
      { key: 'summary', suffix: 'Tez eslab qolish jadvali', diffShift: -1, note: 'Imtihon oldidan 1 daqiqada takrorlash uchun ixcham konspekt.' }
    ];

    const DIFF_ORDER = ["Boshlang'ich", "O'rta", "Yuqori"];
    const ALL_TOPICS = [];

    function buildCatalog() {
      ALL_TOPICS.length = 0;
      const allSections = [...ALGEBRA_SECTIONS, ...GEOMETRY_SECTIONS];
      allSections.forEach(sec => {
        const baseDiffIdx = DIFF_ORDER.indexOf(sec.diff);
        let idx = 1;
        sec.core.forEach(([title, formula, baseTheory, baseExample], coreIdx) => {
          ASPECTS.forEach((asp, aspIdx) => {
            const dIdx = Math.max(0, Math.min(2, baseDiffIdx + asp.diffShift));
            const diff = DIFF_ORDER[dIdx];
            const id = `${sec.id}-${idx}`;
            const code = `${sec.code}.${String(idx).padStart(2, '0')}`;
            ALL_TOPICS.push({
              id,
              code,
              sectionId: sec.id,
              sectionCode: sec.code,
              sectionName: sec.name,
              branch: sec.branch,
              diff,
              coreIdx,
              aspIdx,
              title: aspIdx === 0 ? title : `${title} — ${asp.suffix}`,
              baseTitle: title,
              formula,
              theory: `${baseTheory} ${asp.note}`,
              example: baseExample,
              checkQ: `"${title}" mavzusining to‘g‘ri formulasi yoki qoidasi qaysi?`,
              checkOpts: [formula, 'a + b = a · b', 'Natija doim 0 ga teng', 'Aniqlanmagan ifoda'],
              checkAns: 0
            });
            idx++;
          });
        });
      });
    }

    // ---------- HAND-CRAFTED DEEP CONTENT ----------
    const DEEP_HANDCRAFTED = {
      'Natural sonlar qatori': {
        origin: 'Insoniyat ilk bor chorva, hosil va buyumlarni sanash uchun 1, 2, 3... sonlarini o‘ylab topgan. Shu sababli ularga "natural" (tabiiy) sonlar nomi berilgan.',
        analogy: 'Natural sonlarni cheksiz zinapoya deb tasavvur qiling: birinchi pog‘ona 1, har keyingi pog‘ona oldingisidan aynan 1 ta yuqori va oxirgi pog‘ona yo‘q.',
        prereqs: ['Raqamlar (0–9)', 'Sanash ko‘nikmasi'],
        symbols: [['ℕ', 'Natural sonlar to‘plami: {1, 2, 3, ...}'], ['n ∈ ℕ', 'n soni natural son ekanini bildiradi'], ['n + 1', 'n dan keyingi eng yaqin natural son']],
        edgeCases: '0 (nol) sanashda boshlang‘ich yo‘qlikni bildiradi, shuning uchun maktab matematikasida 0 natural son emas. Manfiy sonlar va kasrlar ham ℕ ga kirmaydi.',
        proofTitle: 'Isbot: Eng katta natural son mavjud emasligi',
        proofSteps: [
          '1-qadam: Faraz qilaylik, N — eng katta natural son bo‘lsin.',
          '2-qadam: Unga 1 ni qo‘shib, M = N + 1 sonini tuzamiz.',
          '3-qadam: M ham natural son, lekin M > N bo‘lib chiqdi.',
          '4-qadam: Ziddiyat! Demak, eng katta natural son mavjud emas.'
        ],
        applications: 'Dasturlashda sikl hisoblagichlari, kalendar kunlari, tartib raqamlari va barcha hisob-kitob tizimlari natural sonlarga asoslangan.'
      },
      'Pifagor teoremasi': {
        origin: 'Qadimgi Misr va Bobilda yer o‘lchashda 3-4-5 nisbatli arqon bilan to‘g‘ri burchak yasalgan. Pifagor bu qonuniyatni umumiy teorema sifatida isbotlagan.',
        analogy: 'Kvadrat xonaning bir burchagidan qarama-qarshi burchagiga to‘g‘ri yurish (gipotenuza) devor bo‘ylab ikki tomonga yurishdan doim qisqaroq.',
        prereqs: ['Kvadrat daraja', 'Kvadrat ildiz', 'To‘g‘ri burchak (90°)'],
        symbols: [['a, b', 'To‘g‘ri burchakni hosil qiluvchi katetlar'], ['c', '90° qarshisidagi eng uzun tomon — gipotenuza'], ['c = √(a² + b²)', 'Gipotenuzani topish formulasi']],
        edgeCases: 'Formula FAQAT to‘g‘ri burchakli uchburchakda (∠ = 90°) to‘g‘ri ishlaydi! O‘tkir yoki o‘tmas burchakli uchburchakda kosinuslar teoremasi kerak.',
        proofTitle: 'Isbot: Katta kvadrat usuli (4 ta uchburchak)',
        proofSteps: [
          '1-qadam: Tomoni (a + b) bo‘lgan kvadrat ichiga 4 ta bir xil to‘g‘ri burchakli uchburchak joylaymiz.',
          '2-qadam: O‘rtada tomoni c bo‘lgan kvadrat qoladi: S = c² + 4·(ab/2) = c² + 2ab.',
          '3-qadam: Boshqa tomondan, katta kvadrat yuzasi S = (a + b)² = a² + 2ab + b².',
          '4-qadam: Tenglashtirib 2ab ni qisqartiramiz: a² + b² = c².'
        ],
        applications: 'GPS navigatsiya, arxitektura, ekran diagonallarini o‘lchash, kompyuter grafikasida ikki nuqta orasidagi masofani hisoblash.'
      },
      'EKUB tushunchasi': {
        origin: 'Qadimgi yunon olimi Evklid ikki kesmani umumiy eng katta o‘lchov bilan o‘lchash uchun EKUB algoritmini yaratgan.',
        analogy: 'Ikki xil uzunlikdagi tasmadan qoldiqsiz kesib olish mumkin bo‘lgan eng uzun bir xil bo‘lak — bu EKUB.',
        prereqs: ['Bo‘linish belgilari', 'Tub ko‘paytuvchilarga ajratish'],
        symbols: [['EKUB(a, b)', 'Eng katta umumiy bo‘luvchi'], ['a = b·q + r', 'Evklid bo‘lish qadami'], ['EKUB = 1', 'O‘zaro tub sonlar belgisi']],
        edgeCases: 'EKUB(a, b) har doim min(a, b) dan kichik yoki unga teng bo‘ladi. EKUB(a, a) = a.',
        proofTitle: 'Isbot: Evklid algoritmining to‘g‘riligi',
        proofSteps: [
          '1-qadam: a = b·q + r bo‘lsin.',
          '2-qadam: Agar d soni a va b ni bo‘lsa, u r = a − b·q ni ham bo‘ladi.',
          '3-qadam: Teskari: d soni b va r ni bo‘lsa, u a = b·q + r ni ham bo‘ladi.',
          '4-qadam: Demak, EKUB(a, b) = EKUB(b, r). Qoldiq 0 bo‘lganda javob chiqadi.'
        ],
        applications: 'Kasrlarni qisqartirish, kriptografiya (RSA shifrlash), teng bo‘laklarga taqsimlash masalalari.'
      }
    };

    function getDeepContent(t) {
      const custom = DEEP_HANDCRAFTED[t.baseTitle];
      if (custom) {
        return {
          ...custom,
          examples: buildWorkedExamples(t),
          traps: buildTraps(t)
        };
      }
      const isAlg = t.branch === 'algebra';
      return {
        origin: isAlg
          ? `"${t.baseTitle}" mavzusi "${t.sectionName}" bo‘limidagi asosiy algebraik g‘oyalarni umumlashtirish va hisob-kitoblarni tezlashtirish uchun kiritilgan.`
          : `"${t.baseTitle}" mavzusi "${t.sectionName}" bo‘limida shakllarning o‘lchamlari, burchaklari va o‘zaro joylashuvini aniq topish uchun yaratilgan.`,
        analogy: isAlg
          ? `Bu qoidani tayyor retsept deb tasavvur qiling: berilgan qiymatlarni "${t.formula}" shabloniga to‘g‘ri joylasangiz, natija doim aniq chiqadi.`
          : `Bu teoremani chizma kompasiga o‘xshating: har bir burchak va tomon o‘zaro bog‘langan, birini o‘zgartirsangiz qolganlari "${t.formula}" qoidasi bo‘yicha o‘zgaradi.`,
        prereqs: isAlg ? ['Arifmetik amallar tartibi', 'O‘zgaruvchi va formula tushunchasi'] : ['Asosiy geometrik shakllar', 'Uzunlik va burchak o‘lchash'],
        symbols: [
          [t.formula.split(';')[0].trim(), 'Mavzuning asosiy ifodasi yoki tengligi'],
          [t.sectionCode, `${t.sectionName} bo‘lim kodi`],
          [t.diff, 'Tavsiya etilgan murakkablik darajasi']
        ],
        edgeCases: `Formulani qo‘llashdan oldin maxraj nolga teng emasligi, ildiz osti nomanfiyligi va uzunlik/burchak musbatligi kabi chegaralarni tekshiring.`,
        proofTitle: 'Qadam-baqadam mantiqiy asoslash',
        proofSteps: [
          `1-qadam: Shartda berilgan kattaliklarni yozib olamiz va "${t.sectionName}" ga oid shartlarni tekshiramiz.`,
          `2-qadam: Asosiy ayniyatni qo‘llaymiz: ${t.formula}`,
          `3-qadam: Oraliq amallarni soddalashtirib, o‘xshash hadlarni ixchamlaymiz.`,
          `4-qadam: Hosil bo‘lgan javobni boshlang‘ich misolga qo‘yib tekshiramiz.`
        ],
        examples: buildWorkedExamples(t),
        traps: buildTraps(t),
        applications: isAlg
          ? 'Moliya hisob-kitoblari, dasturlash algoritmlari, fizika tenglamalari va DTM/olimpiada masalalarida keng qo‘llaniladi.'
          : 'Arxitektura, muhandislik loyihalari, 3D modellashtirish, dizayn va navigatsiya tizimlarida ishlatiladi.'
      };
    }

    function buildWorkedExamples(t) {
      return {
        easy: [`Boshlang‘ich holat: ${t.example}`, [`1) Formula: ${t.formula}`, '2) Berilgan qiymatlarni joylashtiramiz.', '3) Javob yuqoridagi misol bilan mos keladi.']],
        medium: [`"${t.baseTitle}" bo‘yicha 2 qadamli masala yechish algoritmi.`, ['1) Noma’lumni ajratamiz va aniqlanish shartini yozamiz.', `2) ${t.formula} ni qo‘llab soddalashtiramiz.`, '3) Natijani qisqartirib yoki birlikda yozamiz.']],
        hard: [`Imtihon / Olimpiada darajasi: "${t.sectionName}" doirasida kompleks qo‘llash.`, ['1) Shartni yordamchi belgilash orqali soddalashtiramiz.', `2) "${t.baseTitle}" qoidasini ikki marta yoki boshqa teorema bilan bog‘laymiz.`, '3) Chetki qiymatlar va qo‘shimcha shartlarni tekshirib yakunlaymiz.']]
      };
    }

    function buildTraps(t) {
      return [
        [`"${t.formula}" qoidasini aniqlanish shartini tekshirmasdan to‘g‘ridan-to‘g‘ri qo‘llash.`, 'Avval maxraj, ishora, burchak yoki chegara shartlarini yozib, keyin hisoblash.'],
        ['Hisob-kitobda minus ishorasini yoki qavsni unutish.', 'Har bir bosqichni alohida qatorga yozib, yakuniy javobni boshlang‘ich shartga qo‘yib tekshirish.']
      ];
    }
