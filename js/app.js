/* Элементы визуальной среды для Ташкента — генерация графики системы.
   Вся плоская графика (знак, районы, знаки, стикеры, форма, таблички)
   рисуется кодом в SVG: так она остаётся резкой на любом экране. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const svg = (w, h, inner, cls = '') =>
    `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" class="${cls}" role="img">${inner}</svg>`;

  /* ---------- Восьмиконечная звезда (гирих) ----------
     Мотив с панджары и майолики — база всей системы.
     Соотношение 0.7654 не подобрано на глаз: это ровно тот внутренний радиус,
     который даёт пересечение двух квадратов, повёрнутых друг к другу на 45°
     (апофема / cos 22,5°). Поэтому построение на схеме — настоящее. */
  const SQ2 = (1 / Math.SQRT2) / Math.cos(Math.PI / 8);
  function starPts(cx, cy, R, ratio = SQ2, n = 8, rot = -Math.PI / 8) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? R * ratio : R;
      const a = rot + (i * Math.PI) / n;
      p.push(`${(cx + r * Math.sin(a)).toFixed(2)},${(cy - r * Math.cos(a)).toFixed(2)}`);
    }
    return p.join(' ');
  }
  const star = (cx, cy, R, fill, extra = '') =>
    `<polygon points="${starPts(cx, cy, R)}" fill="${fill}" ${extra}/>`;

  /* Один из двух порождающих квадратов: его углы — это 4 из 8 лучей звезды */
  function squarePts(cx, cy, R, k = 0) {
    return [0, 1, 2, 3]
      .map((i) => {
        const a = -Math.PI / 8 + ((2 * i + k) * Math.PI) / 4;
        return `${(cx + R * Math.sin(a)).toFixed(2)},${(cy - R * Math.cos(a)).toFixed(2)}`;
      })
      .join(' ');
  }

  /* ---------- Логотип ---------- */
  function logoLockup(color = '#0e9aab', text = '#101013') {
    return svg(
      880, 200,
      `${star(100, 100, 84, color)}
       <polygon points="${starPts(100, 100, 38)}" fill="#fff"/>
       ${star(100, 100, 20, color)}
       <text x="222" y="106" font-family="Inter,Helvetica,Arial,sans-serif" font-size="86"
             font-weight="700" letter-spacing="-2" fill="${text}">ТОШКЕНТ</text>
       <text x="226" y="152" font-family="Inter,Helvetica,Arial,sans-serif" font-size="25"
             font-weight="500" letter-spacing="10.5" fill="${color}">TOSHKENT SHAHRI</text>`
    );
  }

  /* ---------- Бейдж-шеврон (на форму, борта, таблички) ---------- */
  function badge(label, sub, bg = '#0e9aab', fg = '#fff') {
    /* Ширина считается по длине надписи: «ОБОДОНЛАШТИРИШ» и «АВАРИЯ»
       в одну фиксированную коробку не помещаются одновременно. */
    const h = 132, k = 26, fs = 32;
    const textW = Math.max(label.length * fs * 0.70, (sub || '').length * 13.5);
    const w = Math.round(Math.max(360, 118 + textW + 82));   // +82 — воздух до скосов шеврона
    const cx = (96 + (w - 24)) / 2;
    return svg(
      w, h,
      `<path d="M${k} 6 H${w - k} L${w - 6} ${h / 2} L${w - k} ${h - 6} H${k} L6 ${h / 2} Z" fill="${bg}"/>
       ${star(48, h / 2, 25, fg)}
       <text x="${cx}" y="${sub ? h / 2 - 1 : h / 2 + 11}" text-anchor="middle"
             font-family="Inter,Helvetica,Arial,sans-serif" font-size="${fs}" font-weight="700"
             letter-spacing="1" fill="${fg}">${label}</text>
       ${sub ? `<text x="${cx}" y="${h / 2 + 30}" text-anchor="middle"
             font-family="Inter,Helvetica,Arial,sans-serif" font-size="16" font-weight="500"
             letter-spacing="3.6" fill="${fg}" opacity=".85">${sub}</text>` : ''}`
    );
  }

  /* ---------- 12 районов ---------- */
  const DISTRICTS = [
    ['Олмазор', 'Olmazor', '#0e9aab'], ['Бектемир', 'Bektemir', '#146f8c'],
    ['Миробод', 'Mirobod', '#12406e'], ['Мирзо Улуғбек', 'Mirzo Ulugbek', '#5b54a6'],
    ['Сергели', 'Sergeli', '#8e4ba0'], ['Учтепа', 'Uchtepa', '#c43f72'],
    ['Чилонзор', 'Chilonzor', '#d9453f'], ['Шайхонтоҳур', 'Shayxontohur', '#e4703a'],
    ['Юнусобод', 'Yunusobod', '#f5b01a'], ['Яккасарой', 'Yakkasaroy', '#9aa61e'],
    ['Яшнобод', 'Yashnobod', '#3e8e4b'], ['Янгиҳаёт', 'Yangihayot', '#12897a'],
  ];

  function districtMark(color, i) {
    /* у каждого района своя «прошивка» центра — как узор на панджаре */
    const centers = [
      star(60, 60, 22, '#fff'),
      `<circle cx="60" cy="60" r="19" fill="#fff"/>`,
      `<rect x="43" y="43" width="34" height="34" fill="#fff"/>`,
      `<rect x="43" y="43" width="34" height="34" fill="#fff" transform="rotate(45 60 60)"/>`,
      `<polygon points="60,38 79,71 41,71" fill="#fff"/>`,
      `<polygon points="60,82 79,49 41,49" fill="#fff"/>`,
      `<polygon points="${starPts(60, 60, 22, 0.5, 6, 0)}" fill="#fff"/>`,
      `<circle cx="60" cy="60" r="19" fill="none" stroke="#fff" stroke-width="8"/>`,
      `<rect x="45" y="45" width="30" height="30" rx="15" fill="none" stroke="#fff" stroke-width="8"/>`,
      `<polygon points="${starPts(60, 60, 22, 0.62, 4, 0)}" fill="#fff"/>`,
      `<rect x="46" y="52" width="28" height="16" fill="#fff"/><rect x="52" y="46" width="16" height="28" fill="#fff"/>`,
      `<polygon points="${starPts(60, 60, 23, 0.45, 12, 0)}" fill="#fff"/>`,
    ];
    return svg(120, 120, `${star(60, 60, 58, color)}${centers[i % centers.length]}`);
  }

  /* ---------- Одежда: плоские развёртки ---------- */
  const HIVIS = '#d7dde0', STRIPE = '#b9c2c7';

  function jacket(bg, accent) {
    return svg(300, 380,
      `<path d="M96 40 L150 62 L204 40 L252 62 Q268 70 268 92 L268 150 L232 160 L232 330 Q232 344 218 344 L82 344 Q68 344 68 330 L68 160 L32 150 L32 92 Q32 70 48 62 Z" fill="${bg}"/>
       <path d="M96 40 L150 62 L204 40 L188 40 Q150 78 112 40 Z" fill="${accent}" opacity=".55"/>
       <rect x="68" y="196" width="164" height="20" fill="${HIVIS}"/>
       <rect x="68" y="222" width="164" height="10" fill="${STRIPE}"/>
       <rect x="32" y="112" width="36" height="18" fill="${HIVIS}"/>
       <rect x="232" y="112" width="36" height="18" fill="${HIVIS}"/>
       <rect x="146" y="62" width="8" height="282" fill="${accent}" opacity=".6"/>
       <rect x="84" y="258" width="56" height="42" rx="4" fill="${accent}" opacity=".45"/>
       <rect x="160" y="258" width="56" height="42" rx="4" fill="${accent}" opacity=".45"/>
       ${star(108, 116, 17, '#fff')}`
    );
  }

  function vest(bg) {
    return svg(300, 380,
      `<path d="M104 66 L150 88 L196 66 L236 84 Q248 90 248 108 L248 300 Q248 314 234 314 L66 314 Q52 314 52 300 L52 108 Q52 90 64 84 Z" fill="${bg}"/>
       <rect x="52" y="164" width="196" height="22" fill="${HIVIS}"/>
       <rect x="52" y="196" width="196" height="12" fill="${STRIPE}"/>
       <rect x="52" y="240" width="196" height="22" fill="${HIVIS}"/>
       <path d="M150 88 L150 314" stroke="${bg}" stroke-width="0" />
       <rect x="146" y="88" width="8" height="226" fill="#fff" opacity=".55"/>
       ${star(104, 122, 18, '#fff')}`
    );
  }

  function tee(bg) {
    return svg(300, 380,
      `<path d="M104 62 L150 82 L196 62 L246 84 Q258 90 254 106 L240 152 L214 144 L214 320 Q214 332 202 332 L98 332 Q86 332 86 320 L86 144 L60 152 L46 106 Q42 90 54 84 Z" fill="${bg}"/>
       <path d="M104 62 Q150 104 196 62 L182 62 Q150 90 118 62 Z" fill="#fff" opacity=".28"/>`
    );
  }

  function coverall(bg, accent) {
    return svg(300, 380,
      `<path d="M100 40 L150 58 L200 40 L246 60 Q260 68 260 88 L260 142 L228 152 L228 200 L142 200 L142 352 L92 352 L92 200 L72 200 L72 152 L40 142 L40 88 Q40 68 54 60 Z" fill="${bg}"/>
       <path d="M158 200 L158 352 L208 352 L208 200 Z" fill="${bg}"/>
       <rect x="72" y="164" width="156" height="18" fill="${HIVIS}"/>
       <rect x="92" y="262" width="50" height="16" fill="${HIVIS}"/>
       <rect x="158" y="262" width="50" height="16" fill="${HIVIS}"/>
       <rect x="40" y="104" width="32" height="16" fill="${HIVIS}"/>
       <rect x="228" y="104" width="32" height="16" fill="${HIVIS}"/>
       <rect x="146" y="58" width="8" height="142" fill="${accent}" opacity=".6"/>
       ${star(106, 110, 17, '#fff')}`
    );
  }

  /* ---------- Стикеры на технику ---------- */
  const STICKERS = [
    ['Сув', 'Полив', '#0e9aab'], ['Тозалаш', 'Уборка', '#3e8e4b'],
    ['Чиқинди', 'Вывоз мусора', '#146f8c'], ['Буташ', 'Обрезка', '#9aa61e'],
    ['Йўл', 'Ремонт дорог', '#e4703a'], ['Авария', 'Аварийная', '#d9453f'],
  ];

  function sticker(uz, ru, color) {
    return svg(240, 240,
      `<circle cx="120" cy="120" r="118" fill="${color}"/>
       <circle cx="120" cy="120" r="104" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>
       ${star(120, 84, 34, '#fff')}
       <text x="120" y="152" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="27" font-weight="700" letter-spacing=".5" fill="#fff">${uz.toUpperCase()}</text>
       <text x="120" y="180" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="16" font-weight="500" letter-spacing="1.6" fill="#fff" opacity=".82">${ru}</text>
       <text x="120" y="212" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="13" font-weight="600" letter-spacing="3.4" fill="#fff" opacity=".6">ТОШКЕНТ</text>`
    );
  }

  /* ---------- Знаки ---------- */
  const PICTO = {
    dig: `<path d="M28 74 L60 32 L92 74 Z" fill="#101013"/><rect x="24" y="74" width="72" height="7" fill="#101013"/>
          <path d="M52 30 l16 -14 6 7 -16 14 z" fill="#101013"/>`,
    arrowL: `<path d="M86 40 H44 V26 L18 50 L44 74 V60 H86 Z" fill="#101013"/>`,
    arrowR: `<path d="M34 40 H76 V26 L102 50 L76 74 V60 H34 Z" fill="#101013"/>`,
    excl: `<path d="M60 20 L100 84 H20 Z" fill="#101013"/><rect x="55" y="40" width="10" height="24" fill="#ffd21e"/>
           <circle cx="60" cy="73" r="5.5" fill="#ffd21e"/>`,
    water: `<path d="M18 66 q14 -12 28 0 t28 0 t28 0" stroke="#101013" stroke-width="8" fill="none" stroke-linecap="round"/>
            <path d="M18 82 q14 -12 28 0 t28 0 t28 0" stroke="#101013" stroke-width="8" fill="none" stroke-linecap="round"/>
            <path d="M60 14 q16 22 16 32 a16 16 0 0 1 -32 0 q0 -10 16 -32 z" fill="#101013"/>`,
    branch: `<path d="M60 12 v58" stroke="#101013" stroke-width="7" stroke-linecap="round"/>
             <path d="M60 30 q-22 -6 -30 -22 M60 44 q22 -6 30 -22 M60 58 q-20 -4 -26 -16" stroke="#101013"
                   stroke-width="6" fill="none" stroke-linecap="round"/>
             <path d="M40 84 l12 -10 8 12 10 -14 10 12" stroke="#101013" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    slip: `<path d="M40 86 q22 -16 44 -4" stroke="#101013" stroke-width="7" fill="none" stroke-linecap="round"/>
           <circle cx="70" cy="26" r="9" fill="#101013"/>
           <path d="M70 36 l-14 22 M70 40 l16 14 M56 58 l-16 12 M56 58 l14 16" stroke="#101013" stroke-width="7"
                 fill="none" stroke-linecap="round"/>`,
    spray: `<circle cx="40" cy="60" r="16" fill="#101013"/><rect x="40" y="52" width="26" height="16" fill="#101013"/>
            <path d="M70 44 l24 -10 M72 60 h26 M70 76 l24 10" stroke="#101013" stroke-width="7" stroke-linecap="round"/>`,
    car: `<path d="M22 66 l8 -22 q2 -6 9 -6 h42 q7 0 9 6 l8 22 v14 q0 4 -4 4 h-8 q-4 0 -4 -4 v-4 H38 v4 q0 4 -4 4 h-8 q-4 0 -4 -4 z" fill="#101013"/>
          <rect x="34" y="46" width="52" height="14" fill="#ffd21e" opacity=".001"/>`,
    dump: `<path d="M34 40 h52 l-7 46 q-1 6 -7 6 H48 q-6 0 -7 -6 z" fill="#101013"/>
           <rect x="28" y="28" width="64" height="9" rx="4" fill="#101013"/>
           <path d="M60 12 v10 M48 18 l6 6 M72 18 l-6 6" stroke="#101013" stroke-width="6" stroke-linecap="round"/>`,
    ped: `<circle cx="60" cy="24" r="10" fill="#101013"/>
          <path d="M60 34 v30 M60 44 l-16 10 M60 44 l16 10 M60 64 l-12 24 M60 64 l12 24" stroke="#101013"
                stroke-width="8" fill="none" stroke-linecap="round"/>`,
  };

  const SIGNS = [
    ['warn', 'dig', 'Ведутся<tspan>ремонтные работы</tspan>', 'Taʼmirlash ishlari'],
    ['warn', 'arrowL', 'Обход слева', 'Chapdan aylaning'],
    ['warn', 'water', 'Осторожно,<tspan>арык</tspan>', 'Ehtiyot boʻling, ariq'],
    ['warn', 'branch', 'Возможно<tspan>падение веток</tspan>', 'Shox tushishi mumkin'],
    ['warn', 'slip', 'Скользко<tspan>после полива</tspan>', 'Sugʻorishdan keyin sirpanchiq'],
    ['warn', 'spray', 'Идёт полив', 'Sugʻorish ishlari'],
    ['warn', 'excl', 'Опасная зона', 'Xavfli hudud'],
    ['warn', 'arrowR', 'Обход справа', 'Oʻngdan aylaning'],
    ['stop', 'car', 'Не парковать', 'Toʻxtatish taqiqlanadi'],
    ['stop', 'dump', 'Не сливать<tspan>в арык</tspan>', 'Ariqqa toʻkish taqiqlanadi'],
    ['stop', 'ped', 'Проход закрыт', 'Oʻtish yopiq'],
    ['stop', 'branch', 'Не ломать<tspan>ветки</tspan>', 'Shoxlarni sindirmang'],
  ];

  function sign(kind, picto, ru, uz) {
    const isWarn = kind === 'warn';
    const bg = isWarn ? '#ffd21e' : '#fff';
    const fg = '#101013';
    /* треугольник для предупреждения, круг с перечёркиванием для запрета */
    const shell = isWarn
      ? `<path d="M120 34 L206 176 H34 Z" fill="#101013"/>
         <path d="M120 58 L186 166 H54 Z" fill="#ffd21e"/>
         <g transform="translate(60,66) scale(.98)">${PICTO[picto]}</g>`
      : `<circle cx="120" cy="106" r="76" fill="#e11d2e"/>
         <circle cx="120" cy="106" r="57" fill="#fff"/>
         <g transform="translate(60,52) scale(.96)">${PICTO[picto]}</g>
         <rect x="112" y="24" width="16" height="164" rx="8" fill="#e11d2e" transform="rotate(45 120 106)"/>`;

    const lines = ru.split('<tspan>');
    const body = lines
      .map((l, i) => `<tspan x="120" dy="${i ? 27 : 0}">${l.replace('</tspan>', '')}</tspan>`)
      .join('');

    /* Высота 370, а не 340: при двух строках подпись наезжала на плашку с логотипом.
       Плашка центрируется по ширине и стоит на фиксированном отступе от низа. */
    const H = 370, LW = 360 * 0.42, LH = 132 * 0.42;
    const lx = ((240 - LW) / 2).toFixed(1), ly = (H - LH - 15).toFixed(1);
    return svg(240, H,
      `<rect x="2" y="2" width="236" height="${H - 4}" rx="18" fill="${bg}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
       ${shell}
       <text x="120" y="222" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="23" font-weight="700" fill="${fg}">${body}</text>
       <text x="120" y="${222 + (lines.length - 1) * 27 + 30}" text-anchor="middle"
             font-family="Inter,Helvetica,Arial,sans-serif" font-size="14" font-weight="500"
             fill="${fg}" opacity=".62">${uz}</text>
       <g transform="translate(${lx},${ly}) scale(.42)">
         <path d="M26 6 H334 L360 66 L334 126 H26 L0 66 Z" fill="#101013"/>
         ${star(46, 66, 24, bg)}
         <text x="205" y="82" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
               font-size="44" font-weight="700" letter-spacing="2" fill="${bg}">ТОШКЕНТ</text>
       </g>`
    );
  }

  /* ---------- Объявления ---------- */
  function leaflet(title, uz, lines, color) {
    const rows = lines
      .map((l, i) => `<rect x="46" y="${232 + i * 26}" width="${l}" height="9" rx="4.5" fill="#101013" opacity=".26"/>`)
      .join('');
    return svg(340, 480,
      `<rect width="340" height="480" rx="6" fill="#fff"/>
       <rect width="340" height="126" rx="6" fill="${color}"/>
       <rect y="110" width="340" height="16" fill="${color}"/>
       <g transform="translate(40,34) scale(.42)">
         ${star(40, 40, 38, '#fff')}
         <text x="102" y="56" font-family="Inter,Helvetica,Arial,sans-serif" font-size="46"
               font-weight="700" letter-spacing="1" fill="#fff">ТОШКЕНТ</text>
       </g>
       <text x="46" y="182" font-family="Inter,Helvetica,Arial,sans-serif" font-size="27"
             font-weight="700" fill="#101013">${title}</text>
       <text x="46" y="208" font-family="Inter,Helvetica,Arial,sans-serif" font-size="15"
             font-weight="500" fill="${color}">${uz}</text>
       ${rows}
       <rect x="46" y="404" width="120" height="34" rx="17" fill="${color}"/>
       <text x="106" y="426" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="14" font-weight="600" fill="#fff">1000 · 1090</text>`
    );
  }

  const CELLS_SQ = [
    [0, 0, 2, 2, '#0e9aab'], [2, 0, 2, 1, '#f0f0f0'], [2, 1, 1, 1, '#f0f0f0'],
    [3, 1, 1, 2, '#12406e'], [0, 2, 1, 1, '#f0f0f0'], [1, 2, 2, 1, '#f0f0f0'],
    [0, 3, 2, 1, '#f5b01a'], [2, 3, 2, 1, '#f0f0f0'],
  ];
  /* та же сетка, разложенная на широкую доску во дворе (6 колонок) */
  const CELLS_WIDE = [
    [0, 0, 2, 2, '#0e9aab'], [2, 0, 2, 1, '#f0f0f0'], [4, 0, 2, 2, '#12406e'],
    [2, 1, 1, 1, '#f0f0f0'], [3, 1, 1, 2, '#f5b01a'], [0, 2, 1, 1, '#f0f0f0'],
    [1, 2, 2, 1, '#f0f0f0'], [4, 2, 2, 1, '#f0f0f0'],
  ];

  function standGrid(cols = 4, rows = 4, cells = CELLS_SQ) {
    /* модульная сетка большого стенда во дворе */
    const u = 132, g = 10;
    const body = cells
      .map(([x, y, w, h, c]) => {
        const px = 16 + x * (u + g), py = 16 + y * (u + g);
        const pw = w * u + (w - 1) * g, ph = h * u + (h - 1) * g;
        const dark = c !== '#f0f0f0';
        const bars = Array.from({ length: Math.min(3, h * 2) }, (_, i) =>
          `<rect x="${px + 16}" y="${py + 42 + i * 18}" width="${pw - 32 - i * 14}" height="7" rx="3.5"
                 fill="${dark ? '#fff' : '#101013'}" opacity="${dark ? '.6' : '.25'}"/>`).join('');
        return `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="7" fill="${c}"/>
                <rect x="${px + 16}" y="${py + 18}" width="${Math.min(pw - 32, 74)}" height="11" rx="5.5"
                      fill="${dark ? '#fff' : '#101013'}" opacity="${dark ? '.9' : '.5'}"/>${bars}`;
      })
      .join('');
    return svg(cols * u + (cols - 1) * g + 32, rows * u + (rows - 1) * g + 32,
      `<rect width="100%" height="100%" rx="12" fill="#fff"/>${body}`);
  }

  /* Вертикальная табличка подъезда — под узкие простенки у входа */
  function plateTall(n, flats, color) {
    return svg(300, 520,
      `<rect width="300" height="520" rx="14" fill="${color}"/>
       ${star(150, 92, 52, '#fff')}
       <text x="150" y="240" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="126" font-weight="700" fill="#fff">${n}</text>
       <text x="150" y="278" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="21" font-weight="500" letter-spacing="3" fill="#fff" opacity=".85">ПОДЪЕЗД</text>
       <text x="150" y="306" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="21" font-weight="500" letter-spacing="3" fill="#fff" opacity=".85">KIRISH</text>
       <rect x="0" y="344" width="300" height="176" fill="rgba(0,0,0,.24)"/>
       <text x="150" y="382" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="15" font-weight="500" letter-spacing="1.6" fill="#fff" opacity=".78">КВАРТИРЫ · XONADONLAR</text>
       <text x="150" y="428" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="40" font-weight="700" fill="#fff">${flats}</text>
       <text x="150" y="482" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="16" font-weight="600" letter-spacing="4" fill="#fff" opacity=".6">ТОШКЕНТ</text>`
    );
  }

  /* ---------- Навигация ---------- */
  function plateEntrance(n, flats, color) {
    return svg(520, 260,
      `<rect width="520" height="260" rx="16" fill="${color}"/>
       ${star(76, 92, 42, '#fff')}
       <text x="146" y="86" font-family="Inter,Helvetica,Arial,sans-serif" font-size="72"
             font-weight="700" fill="#fff">${n}</text>
       <text x="146" y="122" font-family="Inter,Helvetica,Arial,sans-serif" font-size="21"
             font-weight="500" letter-spacing="2" fill="#fff" opacity=".85">ПОДЪЕЗД · KIRISH</text>
       <rect x="0" y="164" width="520" height="96" rx="0" fill="rgba(0,0,0,.22)"/>
       <text x="34" y="200" font-family="Inter,Helvetica,Arial,sans-serif" font-size="17"
             font-weight="500" letter-spacing="1.5" fill="#fff" opacity=".8">КВАРТИРЫ · XONADONLAR</text>
       <text x="34" y="238" font-family="Inter,Helvetica,Arial,sans-serif" font-size="30"
             font-weight="700" fill="#fff">${flats}</text>`
    );
  }

  function plateFloor(n, color) {
    return svg(520, 260,
      `<rect width="520" height="260" rx="16" fill="#fff" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
       <rect x="0" y="0" width="150" height="260" rx="16" fill="${color}"/>
       <rect x="120" y="0" width="30" height="260" fill="${color}"/>
       <text x="75" y="158" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="104" font-weight="700" fill="#fff">${n}</text>
       <text x="190" y="112" font-family="Inter,Helvetica,Arial,sans-serif" font-size="38"
             font-weight="700" fill="#101013">ЭТАЖ</text>
       <text x="190" y="156" font-family="Inter,Helvetica,Arial,sans-serif" font-size="30"
             font-weight="500" fill="${color}">QAVAT</text>
       <g transform="translate(190,182) scale(.34)">
         ${star(30, 30, 28, color)}
         <text x="84" y="46" font-family="Inter,Helvetica,Arial,sans-serif" font-size="40"
               font-weight="600" letter-spacing="2" fill="#101013" opacity=".55">ТОШКЕНТ</text>
       </g>`
    );
  }

  function plateMahalla(name, uz, color) {
    return svg(520, 260,
      `<rect width="520" height="260" rx="16" fill="#101013"/>
       <rect x="0" y="0" width="520" height="10" fill="${color}"/>
       ${star(72, 106, 40, color)}
       <text x="140" y="96" font-family="Inter,Helvetica,Arial,sans-serif" font-size="20"
             font-weight="500" letter-spacing="4" fill="${color}">МАҲАЛЛА · MAHALLA</text>
       <text x="140" y="146" font-family="Inter,Helvetica,Arial,sans-serif" font-size="42"
             font-weight="700" fill="#fff">${name}</text>
       <text x="140" y="180" font-family="Inter,Helvetica,Arial,sans-serif" font-size="20"
             font-weight="500" fill="#fff" opacity=".55">${uz}</text>
       <rect x="140" y="204" width="340" height="2" fill="#fff" opacity=".18"/>
       <text x="140" y="234" font-family="Inter,Helvetica,Arial,sans-serif" font-size="16"
             font-weight="500" letter-spacing="1.5" fill="#fff" opacity=".5">ЮНУСОБОД · YUNUSOBOD</text>`
    );
  }

  /* Печать на спину футболки: фраза + знак, белым по бирюзе */
  function tshirtArt(l1, l2, uz) {
    return svg(760, 420,
      `<text x="380" y="96" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="76" font-weight="700" letter-spacing="-1" fill="#fff">${l1}</text>
       <text x="380" y="180" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="76" font-weight="700" letter-spacing="-1" fill="#fff">${l2}</text>
       <text x="380" y="234" text-anchor="middle" font-family="Inter,Helvetica,Arial,sans-serif"
             font-size="34" font-weight="500" letter-spacing="1" fill="#fff" opacity=".92">${uz}</text>
       <g transform="translate(232,282)">
         ${star(44, 44, 42, '#fff')}
         <text x="112" y="60" font-family="Inter,Helvetica,Arial,sans-serif" font-size="48"
               font-weight="700" letter-spacing="2" fill="#fff">ТОШКЕНТ</text>
       </g>`
    );
  }

  /* ---------- Сборка страницы ---------- */
  function render() {
    $('#logo-main').innerHTML = logoLockup('#0e9aab', '#101013');

    $('#constr').innerHTML = [
      [svg(240, 240,
        `<polygon points="${squarePts(120, 120, 86, 0)}" fill="none" stroke="#101013" stroke-width="3"/>
         <polygon points="${squarePts(120, 120, 86, 1)}" fill="none" stroke="#101013" stroke-width="3"/>`),
        'Два квадрата'],
      [svg(240, 240,
        `<polygon points="${squarePts(120, 120, 86, 0)}" fill="#0e9aab" opacity=".55"/>
         <polygon points="${squarePts(120, 120, 86, 1)}" fill="#0e9aab" opacity=".55"/>`),
        'Наложение'],
      [svg(240, 240,
        `${star(120, 120, 86, '#0e9aab')}<polygon points="${starPts(120, 120, 40)}" fill="#fff"/>
         ${star(120, 120, 21, '#0e9aab')}`),
        'Знак Ташкента'],
    ].map(([s, c]) => `<figure>${s}<figcaption>${c}</figcaption></figure>`).join('');

    $('#districts').innerHTML = DISTRICTS.map(([ru, uz, c], i) =>
      `<div class="d">${districtMark(c, i)}<b>${ru}</b><span>${uz}</span></div>`).join('');

    $('#uniform').innerHTML = [
      [jacket('#0e9aab', '#0a7382'), 'Куртка · Ободонлаштириш'],
      [vest('#0e9aab'), 'Жилет · Сув хизмати'],
      [coverall('#12406e', '#0d2f52'), 'Комбинезон · Йўл'],
      [tee('#0e9aab'), 'Футболка · мерч'],
    ].map(([s, c]) => `<figure>${s}<figcaption>${c}</figcaption></figure>`).join('');

    $('#badges').innerHTML = [
      badge('ОБОДОНЛАШТИРИШ', 'BLAGOUSTROYSTVO', '#0e9aab'),
      badge('СУВ ХИЗМАТИ', 'ARYK · POLIV', '#146f8c'),
      badge('ЙЎЛ ТАЪМИРИ', 'REMONT DOROG', '#e4703a'),
      badge('АВАРИЯ', '24 / 7', '#d9453f'),
    ].join('');

    $('#stickers').innerHTML = STICKERS.map(([uz, ru, c]) => sticker(uz, ru, c)).join('');

    $('#signs').innerHTML = SIGNS.map(([k, p, ru, uz]) => sign(k, p, ru, uz)).join('');

    $('#notes').innerHTML = [
      leaflet('Отключение воды', 'Suv oʻchiriladi', [232, 208, 240, 186, 220, 160], '#0e9aab'),
      leaflet('Обрезка деревьев', 'Daraxtlar butaladi', [214, 236, 190, 228, 172], '#9aa61e'),
      leaflet('Просим убрать<tspan>автомобиль</tspan>'.replace('<tspan>', ' '), 'Avtomobilni olib qoʻying',
        [240, 196, 226, 178], '#d9453f'),
    ].join('');

    $('#stand').innerHTML = standGrid();

    $('#plates').innerHTML = [
      [plateEntrance(3, '№ 42 — 63', '#0e9aab'), 'Подъезд, плоская печать'],
      [plateFloor(7, '#12406e'), 'Этаж, световой короб'],
      [plateMahalla('Чорсу', 'Chorsu', '#f5b01a'), 'Маҳалла, металл'],
      [plateEntrance(1, '№ 1 — 21', '#8e4ba0'), 'Подъезд, другой район'],
    ].map(([s, c]) => `<figure>${s}<figcaption>${c}</figcaption></figure>`).join('');

    /* Варианты под конкретные поверхности на фотографиях: их не показываем,
       из них собираются макеты (широкая доска во дворе, узкий простенок, спина). */
    const only = $('#assets-only');
    if (only) {
      only.innerHTML =
        `<div id="a-standwide">${standGrid(6, 3, CELLS_WIDE)}</div>` +
        `<div id="a-platetall">${plateTall(3, '№ 42 — 63', '#0e9aab')}</div>` +
        `<div id="a-tshirt">${tshirtArt('Поливаю', 'ваш двор', 'Hovlingizni sugʻoraman')}</div>` +
        // На спине куртки: подстрочник нечитаем — строка одна; и цвет кобальтовый,
        // потому что бирюза по бирюзе не читается вовсе.
        `<div id="a-badgeback">${badge('ОБОДОНЛАШТИРИШ', '', '#12406e')}</div>`;
    }
  }

  /* ---------- Появление блоков и шапка ---------- */
  function motion() {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.rv').forEach((e) => io.observe(e));

    const bar = $('.topbar'), hero = $('.hero');
    const onScroll = () => bar.classList.toggle('solid', window.scrollY > hero.offsetHeight - 90);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  render();
  motion();
})();
