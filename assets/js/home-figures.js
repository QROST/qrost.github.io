/* The index plates are small, original illustrations. No atlas data or network fetches. */
(() => {
  const links = [...document.querySelectorAll('[data-plate]')];
  const art = document.getElementById('drawing');
  if (!art || !links.length) return;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const group = (transform, content, attrs = '') => '<g transform="' + transform + '" ' + attrs + '>' + content + '</g>';
  const path = (d, attrs = '') => '<path d="' + d + '" ' + attrs + '/>';
  const ring = (x, y, r, attrs = '') => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + attrs + '/>';
  const turn = (n, shape) => repeat(n, i => group('rotate(' + 360 * i / n + ')', shape));
  const accent = 'stroke="var(--accent)"';
  const paper = 'fill="var(--sheet)"';
  const hatch = 'fill="url(#etch)"';
  const fill = 'fill="var(--accent)" stroke="var(--accent)"';
  const guides = 'stroke="var(--sub)" opacity=".55" stroke-dasharray="5 3 1 3" stroke-width=".7"';
  const centered = content => group('translate(210 165)', content);
  const wheel = (x, y, r) => group('translate(' + x + ' ' + y + ') scale(' + r / 100 + ')',
    ring(0, 0, 100, hatch) + ring(0, 0, 84, paper) + ring(0, 0, 79) +
    turn(32, path('M-12 0 0-79 12 0', 'stroke-width=".7"')) + ring(0, 0, 16, paper) + ring(0, 0, 11, fill));
  const frames = () => {
    // Axonometric cuts through a barrel vault. The wall and void share the same spring line.
    const vault = 'M-92 112V-18A92 92 0 0 1 92-18V112H68V-18A68 68 0 0 0-68-18V112Z';
    return group('translate(33 43) scale(.84)', path('M27 229 206 307 398 219M27 229 218 141 398 219M206 307V164 M218 141V22', guides) +
      repeat(11, i => {
        const x = 294 - i * 17;
        const y = 95 + i * 7.6;
        const cut = i === 7;
        const wall = path(vault, cut ? fill : paper) +
          path('M-92-18H-68 M68-18H92' + (i === 10 ? ' M0-110V-86 M-79-64l21 12 M79-64 58-52 M-46-98l12 21 M46-98 34-77' : '')) +
          (i === 10 ? path(vault, hatch) : '');
        return group('matrix(.92 .41 0 .93 ' + x + ' ' + y + ')', wall, cut ? accent : '');
      }) + path('M37 262 209 184 M231 327 383 258', guides));
  };
  const homes = () => {
    const house = path('M0 0v-53l24-38 24 38V0Z', paper) + path('M48 0l43-36v-53L48-53Z', hatch) +
      path('M91-89 67-127 24-91 48-53Z', paper) + path('M20 0V-29H33V0 M8-58h8v9H8Z');
    return repeat(12, i => {
      const row = Math.floor(i / 4), col = i % 4;
      return group('matrix(.81 .34 0 .81 ' + (140 + col * 50 - row * 43) + ' ' + (150 + col * 21 + row * 29) + ')',
        house + (i === 6 ? path('M91-89 67-127 24-91 48-53Z', fill) : ''));
    });
  };
  const rim = () => centered(path('M-167 0H167 M0-146V146', guides) + wheel(0, 0, 118) +
    ring(0, 0, 129, guides) + turn(8, path('M0-135V-122', accent)) +
    turn(5, ring(0, -35, 5, paper)) + ring(0, 0, 44));
  const coupe = () => path('M17 226H403 M29 177H391 M28 109H392 M102 77V254 M316 77V254', guides) +
    path('M29 200 38 174Q55 155 118 149L163 114Q186 95 231 103L307 139Q355 139 380 158L389 197 373 204H43Z', hatch) +
    path('M29 200Q70 100 151 181Q202 217 260 177Q319 118 387 188L383 204H29Z', paper) +
    path('M129 148 168 117Q180 109 197 109L194 147Z M204 109Q226 107 233 110L291 143 204 147Z', fill) +
    path('M201 149V194 M142 150V177 M231 192 251 147 M37 178H57M350 169H385 M159 154H174') +
    wheel(102, 193, 36) + wheel(316, 193, 36);
  const gear = () => centered(path('M-164 0H164 M0-152V152', guides) +
    ring(0, 0, 141, guides) + ring(0, 0, 110, hatch) + ring(0, 0, 88, paper) +
    turn(24, path('M-10-109 -8-127H8L10-109', hatch)) +
    turn(8, ring(0, 65, 14, paper)) + ring(0, 0, 36, fill) + ring(0, 0, 24, paper));
  const molecules = () => {
    const hex = path('M-42 0 -21-36.4H21L42 0 21 36.4H-21Z') + ring(0, 0, 21, accent);
    return group('translate(182 165) scale(.78)', hex + turn(3, path('M42 0H72 M68-4H41') +
      group('translate(114 0)', hex + path('M42 0H77') + ring(80, 0, 5, fill))));
  };
  const towers = () => repeat(5, i => {
    const height = [110, 180, 236, 192, 102][i];
    return group('translate(' + (57 + i * 55) + ' ' + (229 + i * 15) + ')',
      path('M0 0v-' + height + 'l42-17 42 17v' + height + 'l-42 17Z', paper) +
      path('M42 17v-' + height + 'l42-17v' + height + 'Z', i === 2 ? fill : hatch) +
      repeat(Math.floor(height / 11), j => path('M0 -' + j * 11 + 'l42 17')));
  });
  const abyss = neon => centered(repeat(42, i => {
    const angle = i * 4.27;
    const attrs = i % 5 === 0 ? accent : 'stroke-width=".72"';
    return group('rotate(' + angle + ')', neon ?
      path('M0-125C162-120-162 120 0 125C162 120-162-120 0-125Z', attrs) :
      '<ellipse rx="' + (30 + i * 1.5) + '" ry="129" ' + attrs + '/>');
  }));
  const cat = (x, y, main) => group('translate(' + x + ' ' + y + ')',
    path('M-38 23Q-46 7-36-10L-33-40 -9-26Q0-28 9-26L33-40 36-10Q46 7 38 23Q0 55-38 23Z', main ? fill : paper) +
    group('translate(0 0)', path('M-10 0q-8-8-16 0 M10 0q8-8 16 0 M-4 8H4L0 12Z M0 12q-5 10-10 3M0 12q5 10 10 3 M-22 11l-29-5 M-22 15l-30 4 M22 11l29-5 M22 15l30 4'),
      main ? 'stroke="var(--sheet)"' : ''));
  const cats = () => repeat(9, i => cat(92 + i % 3 * 118, 68 + Math.floor(i / 3) * 96, i === 4));
  const chase = () => cat(108, 191, true) + path('M151 194 C352 312 162 72 300 128', guides) +
    group('translate(311 116) rotate(-12)', path('M0 0V67L19 52L31 77 42 71 30 46 56 43Z', hatch));
  const plates = {
    'architecture-history': frames, 'china-housing': homes, 'china-auto': rim,
    'pebble-beach-2027': coupe, 'china-industrial-software': gear,
    'pharm-companies': molecules, 'wfoe-china': towers,
    'visual-page': () => abyss(false), 'neon-abyss': () => abyss(true),
    'shelter-cats': cats, 'cat-and-mouse': chase,
  };
  let current = -1;
  const redraw = index => {
    const link = links[index];
    const draw = plates[link.dataset.plate];
    if (!draw || current === index) return;
    current = index;
    art.innerHTML = '<defs><pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">' +
      '<rect width="4" height="4" fill="var(--sheet)" stroke="none"/><path d="M0 0V4" stroke-width=".85"/></pattern></defs>' + draw();
    document.getElementById('plate-id').textContent = String(index + 1).padStart(2, '0') + ' / ' + links.length;
    document.getElementById('plate-label').textContent = link.querySelector('h3').textContent;
  };
  links.forEach((link, index) => {
    link.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') redraw(index); });
    link.addEventListener('focus', () => redraw(index));
  });
  new MutationObserver(() => {
    document.getElementById('plate-label').textContent = links[current].querySelector('h3').textContent;
  }).observe(document.documentElement, { attributeFilter: ['lang'] });
  function showSection() {
    const first = links.findIndex(item => '#' + item.closest('section').id === location.hash);
    redraw(first < 0 ? 0 : first);
  }
  window.addEventListener('hashchange', showSection);
  showSection();
})();
