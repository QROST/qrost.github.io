const {test,expect} = require('@playwright/test');

async function show(page, id) {
  const idx = await page.evaluate(key=>window.AI_ART_PRESO_DECK.slides.findIndex(s=>s.id===key), id);
  expect(idx).toBeGreaterThanOrEqual(0);
  await page.evaluate(n=>{ location.hash='s'+(n+1); },idx);
  await expect(page.locator('#slide-'+id)).toBeVisible();
}

test.beforeEach(async ({page})=>{
  await page.route(/^https?:/, route=>new URL(route.request().url()).hostname==='127.0.0.1'
    ? route.continue() : route.abort('internetdisconnected'));
  await page.goto('/demos/ai-art-preso/index.html');
});

test('both languages render all pages without remote media or missing artwork',async ({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',request=>errors.push(request.url()));
  await expect(page.locator('.cover-act-btn')).toHaveCount(7);
  await page.locator('#mode-toggle').click();
  const count=await page.evaluate(()=>window.AI_ART_PRESO_DECK.slides.length);
  for(const lang of ['zh-CN','en']){
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.locator('article')).toHaveCount(count);
    await expect(page.locator('.slide-notes')).toHaveCount(count);
    const issues=await page.evaluate(async ()=>{
      const bad=[];
      const all=document.querySelectorAll('article img');
      await Promise.all(Array.from(all,async img=>{
        img.loading='eager';
        await img.decode().catch(()=>bad.push(img.src));
      }));
      for(const article of document.querySelectorAll('article')){
        const body=article.querySelector('.slide-body');
        if (!body.children.length || article.scrollWidth>article.clientWidth+2 ||
            body.scrollWidth>body.clientWidth+2 || body.scrollHeight>body.clientHeight+2) bad.push(article.id);
      }
      if(document.documentElement.scrollWidth>innerWidth+2) bad.push('horizontal overflow');
      return bad;
    });
    expect(issues).toEqual([]);
    await expect(page.locator('.media-fallback-card')).toHaveCount(0);
    if(lang==='zh-CN'){
      await page.locator('#theme-toggle').click();
      await page.locator('#lang-toggle').click();
    }
  }
  expect(errors).toEqual([]);
});

test('scrub, inspect a detail, dismiss overlays and filter the timeline',async ({page})=>{
  await page.locator('.cover-act-btn').last().click();
  await expect(page.locator('[data-film="genie3"]')).toBeVisible();
  await show(page,'lingbot');
  await page.locator('.era-tabs button').last().click();
  const view=page.locator('#slide-lingbot');
  await expect(view).toBeVisible();
  await view.locator('input').press('End');
  await expect(view.locator('.sequence-image img')).toHaveAttribute('src',/lingbot-6.webp$/);
  await view.locator('.exhibit-zoom-btn').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/lingbot-6.webp$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox-dialog')).not.toBeVisible();
  await show(page,'relief-lens');
  const detail=page.locator('.lens-preview svg');
  const before=await detail.getAttribute('viewBox');
  await page.locator('.lens-rail input').first().press('ArrowLeft');
  await expect(detail).not.toHaveAttribute('viewBox',before);
  await show(page,'deep-hallucination-video');
  await page.locator('.hero-overlay-stage .era-bar button').click();
  await expect(page.locator('.overlay-panel img')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.overlay-panel')).not.toBeVisible();
  await page.keyboard.press('End');
  await page.getByRole('searchbox').fill('LingBot');
  await expect(page.locator('.tl-node')).toHaveCount(2);
  await page.locator('.tl-toolbar button').last().click();
  await expect(page.locator('.tl-node')).toHaveCount(await page.evaluate(()=>AI_ART_PRESO_TIMELINE.nodes.length));
});

test('controls respond to input and preserve independent choices',async({page})=>{
  await show(page,'latent-diffusion');
  await expect(page.locator('[data-slot=diffusion-still] strong')).toHaveText('TEMP');
  await expect(page.locator('article canvas')).toHaveCount(0);
  await show(page,'sam');
  await expect(page.locator('article img').first()).toHaveAttribute('src',/recognition-munch/);
  await page.locator('.era-tabs button').last().click();
  await page.locator('.wipe input').press('Home');
  await expect(page.locator('.wipe-frame')).toHaveCSS('--cut','0%');
  await show(page,'multimodal-web');
  await page.locator('.era-tabs button').first().click();
  await expect(page.locator('.two-up-grid img').first()).toHaveAttribute('src',/facade-original/);
  await page.locator('.era-tabs button').last().click();
  await expect(page.locator('.two-up-grid img').last()).toHaveAttribute('src',/case-edit-title/);
  await show(page,'super-resolution-studio');
  const modes=page.locator('.sr-compare-stage .era-tabs button');
  await expect(modes).toHaveText(['原稿放大图','并排对照','交互拉帘对比','技术解释']);
  await expect(modes.first()).toHaveAttribute('aria-pressed','true');
  await modes.nth(1).click();
  await expect(page.locator('.sr-side-grid img')).toHaveCount(2);
  await modes.nth(2).click();
  await expect(page.locator('.sr-curtain-frame')).toBeVisible();
  await modes.nth(3).click();
  await expect(page.locator('article img')).toHaveAttribute('src',/archway/);
  await page.keyboard.press('o');
  await expect(page.locator('#outline-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#outline-dialog')).not.toBeVisible();
});

test('compare the same four convolution responses under three pooling rules',async({page})=>{
  await show(page,'cnn-anatomy');
  await page.locator('.era-tabs button').nth(1).click();
  const values=()=>page.locator('.feature-pair svg:last-child').allTextContents();
  const baseline=await values();
  expect(baseline[0]).toBe(baseline[1]);
  await page.locator('.feature-controls input').press('End');
  expect(await values()).toEqual(baseline);
  await page.locator('[data-change]').click();
  expect(await values()).not.toEqual(baseline);
  await page.locator('.era-tabs button').last().click();
  const part=key=>page.locator('[data-pool="'+key+'"]');
  await part('step').click();
  await expect(part('difference')).toContainText('130 − 10 = 120');
  for(const [rule,value] of [['max','120'],['min','0'],['avg','70']]){
    await part(rule).click();
    await expect(part('answer')).toHaveText(value);
  }
  await part('flip').click();
  await expect(part('answer')).toHaveText('70');
  await expect(part('response')).toHaveAttribute('aria-label',/右下 120/);
  await part('reset').click();
  await expect(part('answer')).toHaveText('?');
});

test('pending material stays visible in the outline, tabs and matched screens',async({page})=>{
  await page.locator('#outline-toggle').click();
  await expect(page.locator('.outline-name .temp-tag')).toHaveCount(12);
  await page.keyboard.press('Escape');
  await show(page,'depth-cave-and-print');
  await expect(page.locator('.gallery-grid img')).toHaveCount(3);
  await page.locator('.era-tabs button:has(.temp-tag)').click();
  await expect(page.locator('[data-slot=unreal-light] strong')).toHaveText('TEMP');
  await show(page,'photogrammetry-limit');
  await expect(page.locator('.stereo-marks circle')).toHaveCount(4);
  await show(page,'aerial');
  const sizes=await page.locator('.temp-panel').evaluateAll(panels=>panels.map(p=>[p.clientWidth,p.clientHeight]));
  expect(sizes).toHaveLength(2);
  expect(Math.abs(sizes[0][0]-sizes[1][0])).toBeLessThanOrEqual(1);
  expect(Math.abs(sizes[0][1]-sizes[1][1])).toBeLessThanOrEqual(1);
});

test('film posters work without media files and still selection survives tab changes', async({page})=>{
  await page.route('**/*.mp4',route=>route.abort());
  await show(page,'sora');
  const tabs=page.locator('.era-tabs button');
  await expect(page.locator('.film-stage video')).not.toHaveAttribute('src',/.+/);
  await page.locator('.film-poster').click();
  await expect(page.locator('.film-message')).toBeVisible();
  await expect(page.locator('.film-card .source-link')).toHaveAttribute('href',/openai.com/);
  await tabs.nth(1).click();
  await page.locator('.still-btn').nth(2).click();
  await tabs.last().click();
  await expect(page.locator('[data-slot=sora-studio]')).toBeVisible();
  await tabs.nth(1).click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-sora-3/);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-sora-3/);
});

test('keep the cycle visible and connect patch size to one layer of memory',async({page})=>{
  await show(page,'cyclegan-studios');
  const steps = page.locator('.era-tabs').first().locator('button');
  for (let i=0;i<4;i++) {
    await steps.nth(i).click();
    await expect(page.locator('.cycle-role')).toHaveCount(4);
  }
  await expect(page.locator('.diagram-svg')).toContainText('循环一致性');
  await show(page,'biggan-morph');
  for (const [i,size] of [128,256,512].entries()) {
    await page.locator('.size-copy button').nth(i).click();
    await expect(page.locator('.sample-window canvas')).toHaveAttribute('width',String(size));
    await expect(page.locator('.memory-number')).toContainText((4*4**i)+' MiB');
    await expect(page.locator('.memory-scale .filled')).toHaveCount(4**i);
  }
});

test('cAI preserves one horizontal strip with eight ordered labels outside the artwork',async({page})=>{
  await show(page,'cai-guo-qiang');
  for (const lang of ['zh-CN','en']) {
    if (lang==='en') await page.locator('#lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.locator('.story-shot img')).toHaveCount(1);
    await expect(page.locator('.story-title span')).toHaveText(['01','02','03','04','05','06','07','08']);
    await page.locator('.cai-story').evaluate(async story=>{
      const img=story.querySelector('img');
      await img.decode();
      const box=img.getBoundingClientRect();
      const body=story.parentElement.getBoundingClientRect();
      if (img.naturalWidth!==900 || img.naturalHeight!==289 || Math.abs(box.height-box.width*289/900)>1)
        throw new Error('Incorrect image framing');
      if (Math.abs(box.left+box.right-body.left-body.right)>2 || Math.abs(box.top+box.bottom-body.top-body.bottom)>2)
        throw new Error('Strip is not centered');
      const labels=Array.from(story.querySelectorAll('li'),li=>li.getBoundingClientRect());
      labels.forEach((r,i)=>{
        if ((i%2 ? r.top<box.bottom-1 : r.bottom>box.top+1) || (i>1 && labels[i-2].right>r.left) ||
            r.left<body.left-1 || r.right>body.right+1 || r.top<body.top-1 || r.bottom>body.bottom+1)
          throw new Error('Misplaced cAI label '+(i+1));
      });
    });
  }
  await page.locator('.story-shot').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/cai-strip\.webp$/);
  await page.keyboard.press('Escape');
});

test('vary LoRA strength and review the Blender model',async({page})=>{
  await show(page,'lora-studio');
  await page.locator('.era-tabs button').nth(3).click();
  await page.locator('.sequence input').press('End');
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/flower-100/);
  await show(page,'masterpiece');
  await expect(page.locator('.film-actions button')).toHaveCount(15);
  await expect(page.locator('.ai-cue')).toHaveCount(3);
  await expect(page.locator('.ai-cue').last()).toContainText('01:19.4');
  await show(page,'splat');
  for (let i=0;i<3;i++) {
    await page.locator('.era-tabs button').nth(i).click();
    await expect(page.locator('.diagram-svg')).toBeVisible();
  }
  await show(page,'astra-blender');
  await page.locator('.studio-step').last().click();
  await expect(page.locator('.studio-preview img')).toHaveAttribute('src',/astra-finish/);
  await page.locator('.studio-return').click();
  await expect(page.locator('.studio-preview img')).toHaveAttribute('src',/astra-model/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.tl-list')).toBeVisible();
});

test('a white duck separates two tied rules without training on the black swan',async({page})=>{
  await show(page,'bricks-vs-seed');
  await page.getByRole('button',{name:'认天鹅',exact:true}).click();
  const scores=page.locator('.bird-scores tbody td');
  const testBird=page.locator('.bird-test img');
  await expect(testBird).toHaveAttribute('src',/bird-swan-black.webp$/);
  await expect(page.locator('.bird-strip img:visible')).toHaveCount(4);
  await expect(scores).toHaveText(['4 / 4','鸭子','4 / 4','天鹅']);
  await expect(page.locator('.bird-scores .selected')).toHaveCount(0);
  await page.getByRole('button',{name:'加入白鸭'}).press('Enter');
  await expect(page.locator('.bird-strip img:visible')).toHaveCount(5);
  await expect(page.locator('.bird-strip img[src$="bird-swan-black.webp"]')).toHaveCount(0);
  await expect(scores).toHaveText(['4 / 5','鸭子','5 / 5','天鹅']);
  await expect(page.locator('.bird-scores .selected')).toContainText('颈长');
  await page.locator('#lang-toggle').click();
  await expect(scores).toHaveText(['4 / 5','Duck','5 / 5','Swan']);
  await page.getByRole('button',{name:'Remove white duck'}).click();
  await expect(scores).toHaveText(['4 / 4','Duck','4 / 4','Swan']);
  await expect(testBird).toHaveAttribute('src',/bird-swan-black.webp$/);
});

test('spot the generated eight and follow the training stills',async({page})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
  await show(page,'gan-critique');
  const choices=page.locator('.digit-choice');
  await expect(choices).toHaveCount(4);
  await choices.first().click();
  await expect(choices.nth(2)).toHaveClass(/forged/);
  await expect(page.locator('.digit-answer')).toContainText('手写');
  await page.locator('.digit-rail button').click();
  await choices.nth(2).click();
  await expect(page.locator('.digit-answer')).toContainText('猜中了');
  await tabs.nth(1).click();
  await page.locator('.draft-desk input').press('End');
  await expect(page.locator('.digit-crop img')).toHaveAttribute('src',/draft-5/);
  await expect(page.locator('.draft-count')).toContainText('25 / 25');
});

test('compare five installations, camera positions and tower elevations',async({page,isMobile})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
  await show(page,'unsupervised');
  await expect(tabs).toHaveCount(3);
  await tabs.last().click();
  await expect(page.locator('[data-tab="works"] img')).toHaveCount(5);
  await expect(page.locator('[data-tab="works"] a[href*="vimeo"]')).toHaveCount(2);
  await show(page,'photogrammetry-limit');
  await expect(tabs).toHaveCount(4);
  await tabs.nth(1).click();
  await page.locator('.pawn-study input').press('End');
  await expect(page.locator('.pawn-study output')).toContainText('9');
  await expect(page.locator('.pawn-frame [stroke-dasharray]')).toHaveCount(9);
  await page.locator('.pawn-study input').press('Home');
  await expect(page.locator('.pawn-frame svg')).toHaveCount(1);
  await expect(page.locator('.pawn-frame [stroke-dasharray]')).toHaveCount(2);
  await tabs.nth(2).click();
  await expect(page.locator('.apple-marks circle')).toHaveCount(3);
  await tabs.nth(3).click();
  const wide=page.locator('[data-tab="views"] img').last();
  await expect(wide).toHaveAttribute('src',/cloud-detail/);
  await page.locator('.cloud-toggle').click();
  await expect(wide).toHaveAttribute('src',/photogram-fail/);
  await wide.click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/photogram-fail/);
  await page.keyboard.press('Escape');
  await show(page,'3dgan-fabrication');
  const elevations=page.locator('[data-tab="faces"] img');
  await expect(elevations).toHaveCount(2);
  if (!isMobile) {
    const heights=await elevations.evaluateAll(imgs=>imgs.map(im=>im.clientHeight));
    expect(Math.abs(heights[0]-heights[1])).toBeLessThan(2);
  }
});

test('try the paper LoRA and inspect the two original film details',async({page})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
  await show(page,'lora-studio');
  await expect(page.locator('.paper-grid img')).toHaveCount(12);
  await page.locator('.paper-thumb').nth(7).click();
  await expect(page.locator('#lightbox-meta')).toContainText('图注示例');
  await page.keyboard.press('Escape');
  await tabs.nth(1).click();
  await expect(page.locator('[data-tab="train"] img')).toHaveCount(3);
  await tabs.nth(2).click();
  await expect(page.locator('.paper-output img')).toHaveAttribute('src',/no-lora/);
  await page.locator('.paper-panel button').last().click();
  await expect(page.locator('.paper-output img')).toHaveAttribute('src',/600-steps/);
  await show(page,'sora');
  await tabs.nth(1).click();
  await expect(page.locator('.detail-mark')).toBeVisible();
  await page.locator('.detail-toggle').click();
  await expect(page.locator('.detail-mark')).not.toBeVisible();
  await tabs.nth(2).click();
  await expect(page.locator('.detail-mark')).toHaveCount(2);
  await tabs.nth(0).click();
  await expect(page.locator('.detail-toggle')).toHaveCount(0);
  await show(page,'lingbot');
  await tabs.nth(1).click();
  await page.locator('.sequence-rail input').press('End');
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/bay-6/);
  await tabs.last().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-lingbot-6/);
});
