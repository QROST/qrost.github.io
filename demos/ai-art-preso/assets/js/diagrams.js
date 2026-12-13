(function () {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function arrowMarker(id, color, orient) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="' + (orient || 'auto') + '"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="' + color + '"/></marker>';
  }

  function thermostatVsMl(lang) {
    var isEn = lang === 'en';
    var title = isEn
      ? 'Rule-based refrigerator thermostat vs. habit-learning ML ice maker'
      : '冰箱恒温器（规则自动化）vs 习惯预测制冰（机器学习）';
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 840 356" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('thermo-arr-a', 'var(--ink)') + arrowMarker('thermo-arr-b', 'var(--accent)') + '</defs>',
      '  <line x1="420" y1="18" x2="420" y2="338" stroke="var(--line)" stroke-width="1"/>',
      '  <text x="208" y="34" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'RULE-BASED THERMOSTAT' : '传统冰箱 · 规则触发') + '</text>',
      '  <g transform="translate(170,62)">',
      '    <polygon points="0,12 -30,4 -30,162 0,154" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.4"/>',
      '    <rect x="0" y="0" width="96" height="156" rx="6" fill="var(--surface-elevated)" stroke="var(--ink)" stroke-width="1.6"/>',
      '    <line x1="0" y1="54" x2="96" y2="54" stroke="var(--line)" stroke-width="1.4"/>',
      '    <circle cx="48" cy="28" r="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>',
      '    <rect x="24" y="74" width="40" height="12" rx="2" fill="var(--surface)" stroke="var(--line)"/>',
      '    <rect x="24" y="100" width="40" height="12" rx="2" fill="var(--surface)" stroke="var(--line)"/>',
      '    <rect x="24" y="126" width="40" height="14" rx="2" fill="var(--surface)" stroke="var(--line)"/>',
      '    <circle cx="78" cy="100" r="10" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.3"/>',
      '    <text x="78" y="103.5" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="var(--accent)">°C</text>',
      '  </g>',
      '  <rect x="16" y="82" width="118" height="44" rx="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.2"/>',
      '  <text x="75" y="101" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'Door open' : '门开了') + '</text>',
      '  <text x="75" y="117" text-anchor="middle" font-size="10" fill="var(--accent)">' + esc(isEn ? '→ Light on' : '→ 自动亮灯') + '</text>',
      '  <path d="M 134 104 L 146 104" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#thermo-arr-a)"/>',
      '  <rect x="286" y="140" width="120" height="44" rx="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.2"/>',
      '  <text x="346" y="159" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'Temp > 4°C' : '温度偏高') + '</text>',
      '  <text x="346" y="175" text-anchor="middle" font-size="10" fill="var(--accent)">' + esc(isEn ? '→ Cooler on' : '→ 启动制冷') + '</text>',
      '  <path d="M 286 162 L 268 162" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#thermo-arr-a)"/>',
      '  <text x="208" y="256" text-anchor="middle" font-size="11.5" fill="var(--muted)">' + esc(isEn ? 'Fixed sensor → fixed switch, zero memory' : '固定传感器触发固定开关，不会举一反三') + '</text>',
      '  <text x="208" y="294" text-anchor="middle" font-size="12" font-weight="600" font-style="italic" fill="var(--ink)">' + esc(isEn ? 'Directly Logical · Rule-based · Explicit · Rigid' : '直接逻辑 · 规则驱动 · 显式 · 严格可重复') + '</text>',
      '  <text x="208" y="320" text-anchor="middle" font-size="11" fill="var(--muted)">' + esc(isEn ? 'Good-Old-Fashioned Automation' : '经典自动化控制') + '</text>',
      '  <text x="630" y="34" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--accent)">' + esc(isEn ? 'HABIT-PREDICTING ML FRIDGE' : '机器学习冰箱 · 习惯预测') + '</text>',
      '  <g transform="translate(466,62)">',
      '    <rect x="0" y="0" width="96" height="156" rx="6" fill="var(--surface-elevated)" stroke="var(--accent)" stroke-width="1.8"/>',
      '    <rect x="16" y="18" width="64" height="42" rx="4" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.2"/>',
      '    <polyline points="22,52 34,48 44,50 54,32 64,26 74,46" fill="none" stroke="var(--lane-time)" stroke-width="2"/>',
      '    <text x="48" y="76" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="700" fill="var(--accent)">7–8 PM PEAK</text>',
      '    <rect x="26" y="96" width="18" height="18" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/>',
      '    <rect x="52" y="96" width="18" height="18" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/>',
      '    <rect x="26" y="122" width="18" height="18" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/>',
      '    <rect x="52" y="122" width="18" height="18" rx="3" fill="var(--accent-soft)" stroke="var(--accent)"/>',
      '  </g>',
      '  <rect x="596" y="76" width="218" height="48" rx="5" fill="var(--surface)" stroke="var(--lane-time)" stroke-width="1.3"/>',
      '  <text x="705" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'Data: drinks at 7–8pm recently' : '数据：近一周每晚 7–8 点喝冷饮') + '</text>',
      '  <text x="705" y="113" text-anchor="middle" font-size="10" fill="var(--muted)">' + esc(isEn ? 'Learned from past week behavior' : '从历史记录归纳概率习惯') + '</text>',
      '  <path d="M 596 100 L 568 100" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#thermo-arr-b)"/>',
      '  <rect x="596" y="148" width="218" height="48" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>',
      '  <text x="705" y="168" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">' + esc(isEn ? 'Make ice at 7pm automatically' : '晚上 7 点提前自动制冰') + '</text>',
      '  <text x="705" y="185" text-anchor="middle" font-size="10" fill="var(--ink)">' + esc(isEn ? 'Even before you open the door' : '不用你写规则，也不等你开口') + '</text>',
      '  <path d="M 596 172 L 568 172" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#thermo-arr-b)"/>',
      '  <text x="630" y="256" text-anchor="middle" font-size="11.5" fill="var(--muted)">' + esc(isEn ? 'Infers probable future need from past patterns' : '从历史分布推断未来需求并提前响应') + '</text>',
      '  <text x="630" y="294" text-anchor="middle" font-size="12" font-weight="600" font-style="italic" fill="var(--accent)">' + esc(isEn ? 'Data-driven · Probabilistic · Adaptable' : '数据驱动 · 概率分布 · 自适应') + '</text>',
      '  <text x="630" y="320" text-anchor="middle" font-size="11" fill="var(--muted)">' + esc(isEn ? 'Machine Learning — Focus of this lecture' : '机器学习 —— 本场演讲的主角') + '</text>',
      '</svg>'
    ].join('\n');
  }

  function opticalFlowBridge(lang) {
    var title = lang === 'en'
      ? 'Style Transfer (Virtual) anchored by Optical Flow (Reality)'
      : 'Deep Hallucination：风格迁移（虚）与光流估计（实）的时间锚定';
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('flow-arr', 'var(--lane-time)') + '</defs>',
      '  <rect x="28" y="34" width="150" height="96" rx="6" fill="var(--surface-elevated)" stroke="var(--lane-generation)" stroke-width="1.8"/>',
      '  <text x="103" y="86" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(lang === 'en' ? 'Frame t (Stylized)' : '第 t 帧（风格化）') + '</text>',
      '  <rect x="462" y="34" width="150" height="96" rx="6" fill="var(--surface-elevated)" stroke="var(--lane-time)" stroke-width="1.8"/>',
      '  <text x="537" y="86" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(lang === 'en' ? 'Frame t+1 (Warped)' : '第 t+1 帧（光流对齐）') + '</text>',
      '  <line x1="192" y1="62" x2="446" y2="62" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <line x1="192" y1="84" x2="446" y2="80" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <line x1="192" y1="106" x2="446" y2="98" stroke="var(--lane-time)" stroke-width="2" marker-end="url(#flow-arr)"/>',
      '  <text x="320" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">' + esc(lang === 'en' ? 'Optical Flow Field (FlowNet)' : '像素运动矢量场 (FlowNet)') + '</text>',
      '  <text x="320" y="176" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--muted)">' + esc('Style Transfer → Virtual   |   Optical Flow → Reality') + '</text>',
      '</svg>'
    ].join('\n');
  }

  function ganCritique(lang, step) {
    var s = typeof step === 'number' ? Math.max(0, Math.min(4, step)) : 4;
    var isEn = lang === 'en';
    var title = isEn
      ? 'GAN explained as Student vs. Critics critique progression (Step ' + (s + 1) + ')'
      : 'GAN 原理分步图解：交作业的学生 vs 评图老师 (步骤 ' + (s + 1) + ')';

    var studyLabel = [
      '',
      isEn ? 'Attempt 1: Blank Box' : '第 1 次交图：极简线框',
      isEn ? 'Attempt 2: Rough Facade Collage' : '第 2 次交图：立面拼贴草稿',
      isEn ? 'Attempt 3: Sculptural Massing' : '第 3 次交图：完成度达标',
      isEn ? 'Generator G(z) → Synthetic Sample' : '生成器 G(z) → 生成样本'
    ][s];

    var criticReply = [
      isEn ? 'Ready for Studio Critique — Critics hold real architecture precedents' : '等待交图评图 —— 评图老师手握真实建筑参照集',
      isEn ? 'Critics: “Not quite architecture yet.”' : '评图老师：“这还远不够格。”',
      isEn ? 'Critics: “Making progress. Not there yet.”' : '评图老师：“有进步，但还差一点。”',
      isEn ? 'Critics: “Approved! Here is your degree.”' : '评图老师：“足够以假乱真，准予毕业！”',
      isEn ? 'Adversarial Minimax Loop: Generator ↔ Discriminator' : '对抗博弈闭环：生成器 G ↔ 判别器 D'
    ][s];

    var leftRole = s === 4 ? (isEn ? 'Generator' : '生成器 (Generator)') : (isEn ? 'Student' : '交图学生 (Student)');
    var rightRole = s === 4 ? (isEn ? 'Discriminator' : '判别器 (Discriminator)') : (isEn ? 'Critics' : '评图老师 (Critics)');

    var workIcon = '';
    if (s === 1) {
      workIcon = '<rect x="118" y="34" width="60" height="44" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.8"/>'
        + '<text x="148" y="60" text-anchor="middle" font-size="14" font-weight="700" fill="var(--crimson)">✗</text>';
    } else if (s === 2) {
      workIcon = '<g><rect x="116" y="32" width="64" height="46" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>'
        + '<line x1="130" y1="32" x2="130" y2="78" stroke="var(--accent)" stroke-width="1.2"/>'
        + '<line x1="148" y1="32" x2="148" y2="78" stroke="var(--accent)" stroke-width="1.2"/>'
        + '<line x1="166" y1="32" x2="166" y2="78" stroke="var(--accent)" stroke-width="1.2"/>'
        + '<line x1="116" y1="54" x2="180" y2="54" stroke="var(--accent)" stroke-width="1.2"/></g>';
    } else if (s >= 3) {
      workIcon = '<g><polygon points="112,78 128,34 148,42 168,28 186,78" fill="var(--accent)" opacity="0.88"/>'
        + '<circle cx="186" cy="34" r="10" fill="var(--lane-spatial)"/>'
        + '<text x="186" y="38" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">✓</text></g>';
    }

    var refStrip = [
      '<rect x="616" y="30" width="52" height="154" rx="4" fill="var(--surface-elevated)" stroke="var(--line)"/>',
      '<text x="642" y="22" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)">' + esc(isEn ? 'Real Refs' : '真实参照') + '</text>',
      '<g stroke="var(--ink)" stroke-width="1.1" fill="var(--surface)">',
      '  <rect x="624" y="38" width="36" height="28"/><line x1="632" y1="38" x2="632" y2="66"/><line x1="642" y1="38" x2="642" y2="66"/><line x1="652" y1="38" x2="652" y2="66"/>',
      '  <rect x="624" y="74" width="36" height="28"/><rect x="629" y="79" width="10" height="8"/><rect x="645" y="79" width="10" height="8"/><rect x="629" y="91" width="10" height="8"/><rect x="645" y="91" width="10" height="8"/>',
      '  <path d="M 624 138 L 624 120 A 18 14 0 0 1 660 120 L 660 138 Z"/>',
      '  <polygon points="624,174 630,146 654,146 660,174"/>',
      '</g>'
    ].join('\n  ');

    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 700 260" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('gan-arr-a', 'var(--accent)') + arrowMarker('gan-arr-m', 'var(--muted)') + '</defs>',
      '  <g stroke="var(--ink)" stroke-width="2" fill="none">',
      '    <circle cx="82" cy="108" r="14"/>',
      '    <path d="M 62 158 C 62 132, 102 132, 102 158"/>',
      '    <line x1="124" y1="84" x2="164" y2="164"/><line x1="156" y1="84" x2="116" y2="164"/>',
      '  </g>',
      workIcon,
      '  <text x="122" y="190" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(leftRole) + '</text>',
      '  <g stroke="var(--ink)" stroke-width="2" fill="none">',
      '    <circle cx="482" cy="108" r="12"/><path d="M 465 154 C 465 134, 499 134, 499 154"/>',
      '    <circle cx="522" cy="108" r="12"/><path d="M 505 154 C 505 134, 539 134, 539 154"/>',
      '    <circle cx="562" cy="108" r="12"/><path d="M 545 154 C 545 134, 579 134, 579 154"/>',
      '  </g>',
      '  <text x="522" y="190" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(rightRole) + '</text>',
      refStrip,
      s >= 1 ? '<path d="M 204 112 C 276 76, 368 76, 444 112" fill="none" stroke="var(--accent)" stroke-width="2.2" marker-end="url(#gan-arr-a)"/>' : '',
      s >= 1 ? '<path d="M 444 148 C 368 184, 276 184, 204 148" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#gan-arr-m)"/>' : '',
      studyLabel ? '<text x="324" y="72" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--accent)">' + esc(studyLabel) + '</text>' : '',
      '  <text x="342" y="232" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(criticReply) + '</text>',
      '</svg>'
    ].join('\n');
  }

  function cycleganStudios(lang, step) {
    var s = typeof step === 'number' ? Math.max(0, Math.min(3, step)) : 3;
    var isEn = lang === 'en';
    var title = isEn
      ? 'CycleGAN 2x2 Dual Critique Studios step-through (Step ' + (s + 1) + ')'
      : 'CycleGAN 2×2 双评图室循环一致性分步图解 (步骤 ' + (s + 1) + ')';

    var caption = [
      isEn ? 'Step 1: Two separate 2×2 studios—Horse Studio & Zebra Studio (unpaired)' : '第 1 步：两间互不配对的 2×2 评图室（马工作室 & 斑马工作室）',
      isEn ? 'Step 2: Horse Student paints a Zebra → Zebra Critics: “Good enough Zebra!”' : '第 2 步：马学生画成斑马 → 斑马老师：“够像斑马了！”',
      isEn ? 'Step 3: Zebra Student paints it back → Horse′ → Horse Critics check similarity' : '第 3 步：再由斑马学生画回“马′”→ 马评图室核对构图是否跑偏',
      isEn ? 'Step 4: Cycle Consistency Loop minimizes |Horse′ − Original Horse|' : '第 4 步：循环一致性闭环 |马′ − 原马| → 尽量保留姿势'
    ][s];

    if (s === 3) {
      return [
        '<svg class="diagram-svg" role="img" viewBox="0 0 700 268" xmlns="http://www.w3.org/2000/svg">',
        '  <title>' + esc(title) + '</title>',
        '  <defs>' + arrowMarker('cyc-arr-a', 'var(--accent)') + arrowMarker('cyc-arr-s', 'var(--lane-spatial)') + '</defs>',
        '  <circle cx="350" cy="112" r="82" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>',
        '  <rect x="64" y="78" width="160" height="68" rx="8" fill="var(--surface-elevated)" stroke="var(--lane-generation)" stroke-width="2"/>',
        '  <text x="144" y="106" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'Original Horse' : '原图 · 马 (X)') + '</text>',
        '  <text x="144" y="128" text-anchor="middle" font-size="11" fill="var(--muted)">' + esc(isEn ? 'GAN Horse Studio' : '马 · 评图域') + '</text>',
        '  <rect x="476" y="78" width="160" height="68" rx="8" fill="var(--surface-elevated)" stroke="var(--lane-spatial)" stroke-width="2"/>',
        '  <text x="556" y="106" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">' + esc(isEn ? 'Fake Zebra (Ŷ)' : '生成 · 斑马 (Ŷ)') + '</text>',
        '  <text x="556" y="128" text-anchor="middle" font-size="11" fill="var(--muted)">' + esc(isEn ? 'GAN Zebra Studio' : '斑马 · 评图域') + '</text>',
        '  <path d="M 228 92 C 300 44, 400 44, 470 92" fill="none" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#cyc-arr-a)"/>',
        '  <text x="350" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">' + esc('G: Horse → Zebra') + '</text>',
        '  <path d="M 470 134 C 400 182, 300 182, 228 134" fill="none" stroke="var(--lane-spatial)" stroke-width="2.4" marker-end="url(#cyc-arr-s)"/>',
        '  <text x="350" y="182" text-anchor="middle" font-size="12" font-weight="700" fill="var(--lane-spatial)">' + esc('F: Zebra → Horse′') + '</text>',
        '  <rect x="190" y="196" width="320" height="28" rx="14" fill="var(--accent-soft)" stroke="var(--accent)"/>',
        '  <text x="350" y="214" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">' + esc(isEn ? 'Minimize |Horse′ − Horse| (Cycle Loss)' : '最小化差异 |马′ − 原马| (Cycle Loss)') + '</text>',
        '  <text x="350" y="250" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(caption) + '</text>',
        '</svg>'
      ].join('\n');
    }

    var horseStud = isEn ? 'Horse Student' : '马 · 学生';
    var horseCrit = isEn ? 'Horse Critics' : '马 · 评图老师';
    var zebraStud = isEn ? 'Zebra Student' : '斑马 · 学生';
    var zebraCrit = isEn ? 'Zebra Critics' : '斑马 · 评图老师';

    var activeCross = '';
    if (s === 1) {
      activeCross = '<path d="M 218 82 C 310 120, 390 140, 472 172" fill="none" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#cyc-arr-a)"/>'
        + '<rect x="278" y="110" width="144" height="24" rx="12" fill="var(--surface)" stroke="var(--accent)"/>'
        + '<text x="350" y="126" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">' + esc(isEn ? '“Good enough Zebra!”' : '“够像斑马了！”') + '</text>';
    } else if (s === 2) {
      activeCross = '<path d="M 218 172 C 310 138, 390 116, 472 82" fill="none" stroke="var(--lane-spatial)" stroke-width="2.4" marker-end="url(#cyc-arr-s)"/>'
        + '<rect x="256" y="110" width="188" height="24" rx="12" fill="var(--surface)" stroke="var(--lane-spatial)"/>'
        + '<text x="350" y="126" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--lane-spatial)">' + esc(isEn ? '“Close enough to Horse!”' : '“构图和原马一致！”') + '</text>';
    }

    var horseIcon = function (x, y) {
      return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="var(--lane-generation)" opacity="0.18"/>'
        + '<path d="M ' + (x - 5) + ' ' + (y + 5) + ' L ' + (x - 3) + ' ' + (y - 3) + ' L ' + (x + 2) + ' ' + (y - 5) + ' L ' + (x + 6) + ' ' + (y - 1) + ' L ' + (x + 3) + ' ' + (y + 2) + ' L ' + (x + 3) + ' ' + (y + 6) + ' Z" fill="var(--lane-generation)"/>';
    };
    var zebraIcon = function (x, y) {
      return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="var(--lane-spatial)" opacity="0.18"/>'
        + '<line x1="' + (x - 5) + '" y1="' + (y - 4) + '" x2="' + (x + 5) + '" y2="' + (y - 4) + '" stroke="var(--lane-spatial)" stroke-width="2"/>'
        + '<line x1="' + (x - 5) + '" y1="' + y + '" x2="' + (x + 5) + '" y2="' + y + '" stroke="var(--lane-spatial)" stroke-width="2"/>'
        + '<line x1="' + (x - 5) + '" y1="' + (y + 4) + '" x2="' + (x + 5) + '" y2="' + (y + 4) + '" stroke="var(--lane-spatial)" stroke-width="2"/>';
    };
    var criticDots = function (x, y) {
      return '<circle cx="' + (x - 10) + '" cy="' + y + '" r="3.5" fill="none" stroke="var(--muted)" stroke-width="1.4"/>'
        + '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="none" stroke="var(--muted)" stroke-width="1.4"/>'
        + '<circle cx="' + (x + 10) + '" cy="' + y + '" r="3.5" fill="none" stroke="var(--muted)" stroke-width="1.4"/>';
    };

    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 700 268" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('cyc-arr-a', 'var(--accent)') + arrowMarker('cyc-arr-s', 'var(--lane-spatial)') + '</defs>',
      '  <rect x="64" y="34" width="166" height="58" rx="6" fill="var(--surface-elevated)" stroke="' + (s === 1 ? 'var(--accent)' : 'var(--line)') + '" stroke-width="' + (s === 1 ? '2' : '1.4') + '"/>',
      '  ' + horseIcon(86, 63),
      '  <text x="158" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(horseStud) + '</text>',
      '  <rect x="470" y="34" width="166" height="58" rx="6" fill="var(--surface-elevated)" stroke="' + (s === 2 ? 'var(--lane-spatial)' : 'var(--line)') + '" stroke-width="' + (s === 2 ? '2' : '1.4') + '"/>',
      '  ' + horseIcon(492, 56) + criticDots(492, 78),
      '  <text x="566" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(horseCrit) + '</text>',
      '  <rect x="64" y="148" width="166" height="58" rx="6" fill="var(--surface-elevated)" stroke="' + (s === 2 ? 'var(--lane-spatial)' : 'var(--line)') + '" stroke-width="' + (s === 2 ? '2' : '1.4') + '"/>',
      '  ' + zebraIcon(86, 177),
      '  <text x="158" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(zebraStud) + '</text>',
      '  <rect x="470" y="148" width="166" height="58" rx="6" fill="var(--surface-elevated)" stroke="' + (s === 1 ? 'var(--accent)' : 'var(--line)') + '" stroke-width="' + (s === 1 ? '2' : '1.4') + '"/>',
      '  ' + zebraIcon(492, 170) + criticDots(492, 192),
      '  <text x="566" y="182" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(zebraCrit) + '</text>',
      '  <line x1="234" y1="63" x2="464" y2="63" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="3 3"/>',
      '  <line x1="234" y1="177" x2="464" y2="177" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="3 3"/>',
      activeCross,
      '  <text x="350" y="246" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">' + esc(caption) + '</text>',
      '</svg>'
    ].join('\n');
  }

  function clipEmbedding(lang) {
    var en = lang === 'en';
    var title = en ? 'How CLIP compares a prompt with an image' : 'CLIP 怎样判断描述和画面是否相配？';
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      '  <defs>' + arrowMarker('clip-text', 'var(--lane-language)') + arrowMarker('clip-image', 'var(--lane-perception)') + '</defs>',
      '  <g font-size="18" font-weight="600" fill="var(--ink)">',
      '    <text x="28" y="60">' + (en ? '“A pop art banana sculpture”' : '“一座波普风格的香蕉雕塑”') + '</text>',
      '    <text x="28" y="128">' + (en ? 'A study made with VQGAN' : 'VQGAN 生成的方案图') + '</text>',
      '    <path d="M 320 145 L 492 38" stroke="var(--lane-language)" stroke-width="3" marker-end="url(#clip-text)"/>',
      '    <path d="M 320 145 L 521 102" stroke="var(--lane-perception)" stroke-width="3" marker-end="url(#clip-image)"/>',
      '    <circle cx="320" cy="145" r="5" fill="var(--ink)"/>',
      '    <text x="510" y="44" fill="var(--lane-language)">' + (en ? 'Text' : '文字') + '</text>',
      '    <text x="540" y="108" fill="var(--lane-perception)">' + (en ? 'Image' : '图像') + '</text>',
      '  </g>',
      '  <text x="320" y="194" text-anchor="middle" font-size="17" fill="var(--accent)">' +
        (en ? 'CLIP gives a closer match when the arrows point in similar directions.' : '两个箭头的方向越接近，CLIP 给出的图文匹配分数越高。') + '</text>',
      '</svg>'
    ].join('\n');
  }

  function threeGen3d(lang) {
    var title = lang === 'en'
      ? 'Photogrammetry vs. NeRF vs. 3D Gaussian Splatting'
      : '三种空间表示：摄影测量 vs NeRF vs 3DGS';
    var cols = lang === 'en'
      ? [
          { tag: '01 · EXPLICIT MESH', h: 'Photogrammetry', sub: 'SfM + MVS', note: 'Slow matching, fails on reflections' },
          { tag: '02 · IMPLICIT FIELD', h: 'NeRF / Instant-NGP', sub: 'MLP + Raymarching', note: 'Continuous light field, heavy sampling' },
          { tag: '03 · EXPLICIT SPLAT', h: '3DGS (2023+)', sub: '3D Gaussians + Raster', note: 'Renders novel views in real time' }
        ]
      : [
          { tag: '01 · 显式网格', h: '摄影测量 (SfM/MVS)', sub: '点云 → 三角网格', note: '依赖纹理特征，反光纯色易穿帮' },
          { tag: '02 · 隐式神经场', h: 'NeRF / Instant-NGP', sub: '辐射场体渲染', note: '光影连续真实，但难直接进 CAD 编辑' },
          { tag: '03 · 显式高斯', h: '3DGS (2023+)', sub: '三维高斯 + 光栅化', note: '将高斯投影到新的视点' }
        ];
    return [
      '<svg class="diagram-svg" role="img" viewBox="0 0 840 148" xmlns="http://www.w3.org/2000/svg">',
      '  <title>' + esc(title) + '</title>',
      cols.map(function (c, i) {
        var x = 14 + i * 276;
        return [
          '<rect x="' + x + '" y="10" width="260" height="128" rx="6" fill="var(--surface-elevated)" stroke="var(--line)"/>',
          '<text x="' + (x + 16) + '" y="34" font-size="11" font-weight="700" fill="var(--lane-spatial)">' + esc(c.tag) + '</text>',
          '<text x="' + (x + 16) + '" y="62" font-size="16.5" font-weight="700" fill="var(--ink)">' + esc(c.h) + '</text>',
          '<text x="' + (x + 16) + '" y="86" font-size="12.5" font-weight="600" fill="var(--accent)">' + esc(c.sub) + '</text>',
          '<text x="' + (x + 16) + '" y="118" font-size="11.5" fill="var(--muted)">' + esc(c.note) + '</text>'
        ].join('');
      }).join('\n'),
      '</svg>'
    ].join('\n');
  }

  window.AI_ART_PRESO_DIAGRAMS = {
    'thermostat-vs-ml': thermostatVsMl,
    'optical-flow-bridge': opticalFlowBridge,
    'gan-critique': ganCritique,
    'cyclegan-studios': cycleganStudios,
    'clip-embedding': clipEmbedding,
    'three-gen-3d': threeGen3d,
  };
})();
