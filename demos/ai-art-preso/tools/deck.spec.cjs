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
  await page.locator('.diffusion-controls button').first().click();
  await expect(page.locator('.diffusion-canvas')).toHaveCSS('opacity','1');
  await page.locator('.diffusion-controls button').nth(4).click();
  await expect(page.locator('.diffusion-canvas')).toHaveCSS('opacity','0');
  await show(page,'sam');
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
  await expect(page.locator('.outline-name .temp-tag')).toHaveCount(9);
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
  await show(page,'wan');
  const tabs=page.locator('.era-tabs button');
  await expect(page.locator('.film-stage video')).not.toHaveAttribute('src',/.+/);
  await page.locator('.film-poster').click();
  await expect(page.locator('.film-message')).toBeVisible();
  await expect(page.locator('.film-card .source-link')).toHaveAttribute('href',/openai.com/);
  await tabs.last().click();
  await page.locator('.still-btn').nth(2).click();
  await tabs.nth(1).click();
  await expect(page.locator('[data-film=wan]')).toBeVisible();
  await tabs.last().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-wan-3/);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-wan-3/);
});
