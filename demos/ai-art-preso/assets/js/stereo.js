(function () {
  'use strict';

  // Native 1360 × 795 plate. At y=600 the grid centres are x=593 and
  // x=1156. The right edges of the blue leg are at x=589 and x=1141.
  // Keep the grid fixed in both crops so the space next to the leg changes.
  const eyes = [{ key: 'L', x: 593 }, { key: 'R', x: 1156 }];
  const y = 600;

  function node(tag, cls, text) {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function svg(tag, attrs) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  }

  function markers() {
    const overlay = svg('svg', { class: 'stereo-marks', viewBox: '0 0 1360 795', 'aria-hidden': 'true' });
    for (const { key, x } of eyes) {
      const g = svg('g', { transform: 'translate(' + x + ' ' + y + ')' });
      const label = svg('text', { x: -44, y: -44, 'text-anchor': 'middle', dy: '.34em' });
      label.textContent = key;
      g.append(
        svg('circle', { r: 49, fill: 'none', stroke: '#171717', 'stroke-width': 11 }),
        svg('circle', { r: 49, fill: 'none', stroke: '#ffe55c', 'stroke-width': 6 }),
        svg('rect', { x: -69, y: -69, width: 50, height: 50, rx: 8, fill: '#ffe55c' }),
        label
      );
      overlay.appendChild(g);
    }
    return overlay;
  }

  function detail(src, eye, en) {
    const left = eye.key === 'L';
    const who = left ? (en ? 'Left eye' : '左眼') : (en ? 'Right eye' : '右眼');
    const what = left ? (en ? 'Leg meets grid line' : '蓝腿贴着网格线')
                      : (en ? 'Gap beside the leg' : '中间露出一道缝');
    const fig = node('figure', 'stereo-detail');
    const crop = svg('svg', {
      viewBox: [eye.x - 74, y - 57, 130, 114].join(' '),
      preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true'
    });
    crop.append(
      svg('image', { href: src, width: 1360, height: 795 }),
      // Both pointers stay outside the leg, the grid and the gap.
      svg('path', { d: 'M-39 -3.1 L-33 0 L-39 3.1 Z M15 -3.1 L9 0 L15 3.1 Z',
        transform: 'translate(' + eye.x + ' ' + y + ')',
        fill: '#ffe55c', stroke: '#181818', 'stroke-width': .65, 'stroke-linejoin': 'round' })
    );
    const caption = node('figcaption', 'stereo-caption');
    const key = node('span', 'stereo-key', eye.key);
    key.setAttribute('aria-hidden', 'true');
    caption.append(key, node('strong', 'stereo-eye', who), node('span', 'stereo-difference', what));
    fig.append(crop, caption);
    return fig;
  }

  function mount(host, exhibit, en, onZoom) {
    const study = node('div', 'stereo-study');
    const fig = node('figure', 'stereo-overview');
    const button = node('button', 'stereo-open');
    button.type = 'button';
    const hint = en ? 'Enlarge original' : '放大原图';
    button.setAttribute('aria-label', [exhibit.title, hint].filter(Boolean).join(' · '));
    const photo = node('img', 'stereo-photo');
    photo.src = exhibit.src;
    photo.alt = en ? 'The circles mark the same blue leg in the two views.'
                   : '两个圆圈标出左眼和右眼画面里的同一条蓝腿。';
    button.append(photo, markers(), node('span', 'zoom-hint', hint));
    button.addEventListener('click', () => onZoom());
    const intro = node('figcaption', 'stereo-caption');
    intro.appendChild(node('strong', 'stereo-title', exhibit.title));
    if (exhibit.meta) intro.appendChild(node('span', 'stereo-credit', exhibit.meta));
    fig.append(button, intro);
    study.append(fig, ...eyes.map(eye => detail(exhibit.src, eye, en)));
    host.appendChild(study);
  }

  window.AI_ART_STEREO = { mount };
})();
