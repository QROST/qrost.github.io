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
  await expect(page.locator('.cover-act-btn')).toHaveCount(6);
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
  await page.locator('.cover-act-btn').nth(4).click();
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
  await expect(page.locator('.diagram-svg')).toBeVisible();
  await show(page,'world-model-def');
  const action=page.locator('.room button');
  for (const remember of [true,false]){
    if(!remember) await action.nth(2).click();
    await action.first().click();
    await action.nth(1).click();
    await expect(action.first()).toBeDisabled();
    await action.nth(1).click();
    await expect(page.locator('.room image')).toHaveAttribute('href',remember?/hall-room/:/facade-stone/);
  }
  await show(page,'artist-sovereignty');
  const modes=page.locator('.lens-wrap > .era-tabs button');
  // Compare is available before either draft has been edited.
  await modes.nth(2).click();
  const cuts=await page.locator('.lens-preview svg').evaluateAll(svgs=>svgs.map(svg=>{
    const {x,y,width,height}=svg.viewBox.baseVal;
    const rect=svg.getBoundingClientRect();
    return x>=0 && y>=0 && x+width<=1078 && y+height<=1350 &&
      rect.width>0 && Math.abs(rect.height - rect.width*height/width)<1;
  }));
  expect(cuts).toEqual([true,true]);
  await modes.nth(1).click();
  await page.locator('.lens-rail input').first().press('Home');
  await modes.nth(2).click();
  await expect(page.locator('.lens-preview:visible')).toHaveCount(2);
  await expect(page.locator('.lens-preview svg').first()).not.toHaveAttribute('viewBox',await page.locator('.lens-preview svg').last().getAttribute('viewBox'));
  await page.keyboard.press('o');
  await expect(page.locator('#outline-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#outline-dialog')).not.toBeVisible();
});
