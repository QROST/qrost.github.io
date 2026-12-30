const {test,expect} = require('@playwright/test');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
// CI checks the preview and simulates Pages without network access. Opt in to the classroom
// media tests in a checkout with the original, untracked tmp/class-media files.
const localMedia = process.env.AI_ART_LOCAL_MEDIA === '1';
const startURL = localMedia ? pathToFileURL(path.join(__dirname,'../index.html')).href : '/demos/ai-art-preso/index.html';

async function checkStill(card) {
  await expect(card.locator('video,.film-actions button')).toHaveCount(0);
  await expect(card.locator('.studio-still img')).toBeVisible();
  await expect(card.locator('.source-link')).toHaveAttribute('href','https://www.instagram.com/deephallucination/');
}

async function show(page, id) {
  const idx = await page.evaluate(key=>window.AI_ART_PRESO_DECK.slides.findIndex(s=>s.id===key), id);
  expect(idx).toBeGreaterThanOrEqual(0);
  await page.evaluate(n=>{ location.hash='s'+(n+1); },idx);
  await expect(page.locator('#slide-'+id)).toBeVisible();
}

test.beforeEach(async ({page})=>{
  await page.route(/^https?:/, route=>new URL(route.request().url()).hostname==='127.0.0.1'
    ? route.continue() : route.abort('internetdisconnected'));
  await page.goto(startURL);
});

test('both languages render all pages without remote media or missing artwork',async ({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',request=>errors.push(request.url()));
  await expect(page.locator('.cover-act-btn')).toHaveCount(7);
  await expect(page.locator('.cover-act-btn > span')).toHaveText(['02','11','20','26','33','42','44']);
  await page.keyboard.press('m');
  const count=await page.evaluate(()=>window.AI_ART_PRESO_DECK.slides.length);
  for(const lang of ['zh-CN','en']){
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.locator('article')).toHaveCount(count);
    await expect(page.locator('.slide-notes,.notes-problem')).toHaveCount(0);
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

test('the presentation opens in slides, ignores old notes and prints both languages',async({page})=>{
  await page.evaluate(()=>{
    localStorage.setItem('qrost-ai-art-preso-notes','true');
    localStorage.setItem('qrost-ai-art-preso-view','scroll');
  });
  await page.reload();
  await show(page,'huizao-comparison');
  await page.locator('article .era-tabs button').last().click();
  for(const label of ['打印','Print']){
    if(label==='Print')await page.locator('#lang-toggle').click();
    await expect(page.locator('body')).toHaveAttribute('data-view','deck');
    await expect(page.locator('#mode-toggle,#notes-toggle,.slide-notes')).toHaveCount(0);
    await expect(page.locator('.progress-meta span').last()).toHaveText('← / → · O · F');
    await expect(page.locator('#print-btn')).toHaveText(label);
    await page.keyboard.press('n');
    await page.keyboard.press('Shift+N');
    await expect(page.locator('.slide-notes,.notes-problem')).toHaveCount(0);
    await expect(page.locator('.studio-photos')).toBeVisible();
    await page.evaluate(()=>{
      window.print=()=>{
        window.dispatchEvent(new Event('beforeprint'));
        window.printState=[document.querySelectorAll('article').length,
          document.querySelectorAll('.slide-notes,.notes-problem').length,
          document.querySelectorAll('.studio-photos .exhibit-card').length];
        window.dispatchEvent(new Event('afterprint'));
      };
      window.printState=null;
    });
    await page.locator('#print-btn').click();
    await expect.poll(()=>page.evaluate(()=>window.printState),{timeout:15000}).toEqual([52,0,5]);
    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('.studio-photos')).toBeVisible();
    await expect(page).toHaveURL(/#s2$/);
    await expect(page.locator('#print-btn')).toBeEnabled();
  }
});

test('the slide index keeps focus on the active page and takes only one tab stop',async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  const dots=page.locator('#slide-dots .dot-btn');
  const current=page.locator('#slide-dots [aria-current="step"]');
  await expect(current).toBeVisible();
  await expect(page.locator('#slide-dots [tabindex="0"]')).toHaveCount(1);
  await dots.nth(1).press('Enter');
  await expect(page).toHaveURL(/#s2$/);
  await expect(current).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#s3$/);
  await expect(dots.nth(2)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(dots.nth(1)).toBeFocused();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(()=>document.activeElement.closest('#slide-dots')===null)).toBe(true);
});

test('the chapter menu and page turns connect optical flow, 3D reconstruction and diffusion',async ({page})=>{
  await page.locator('.cover-act-btn').nth(3).click();
  await expect(page.locator('#slide-photogrammetry-limit')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  const sequence = ['hall-frames','photogrammetry-limit','sam','capture-views','three-gen-3d',
    'splat','feedforward-3d','vqgan-clip-venice','energy-model'];
  for (const [i,id] of sequence.entries()) {
    if (i) await page.keyboard.press('ArrowRight');
    await expect(page.locator('#slide-'+id)).toBeVisible();
    await expect(page.locator('#slide-counter')).toHaveText((i+25)+' / 52');
  }
});

test('scrub, inspect a detail, dismiss overlays and filter the timeline',async ({page})=>{
  await page.locator('.cover-act-btn').last().click();
  await expect(page.locator('[data-film="deep-traffic"]')).toBeVisible();
  await show(page,'energy-model');
  const view=page.locator('#slide-energy-model');
  await view.locator('.era-tabs button').last().click();
  await view.locator('.sequence input').press('End');
  await expect(view.locator('.sequence-image img')).toHaveAttribute('src',/studio-wood-10.webp$/);
  await view.locator('.sequence-image .exhibit-zoom-btn').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/studio-wood-10.webp$/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox-dialog')).not.toBeVisible();
  await show(page,'relief-lens');
  const detail=page.locator('.lens-preview svg');
  const before=await detail.getAttribute('viewBox');
  await page.locator('.lens-rail input').first().press('ArrowLeft');
  await expect(detail).not.toHaveAttribute('viewBox',before);
  await show(page,'deep-hallucination-video');
  const film=page.locator('#slide-deep-hallucination-video video');
  if (localMedia) {
    await expect(film).toHaveJSProperty('paused',false);
    await film.evaluate(v=>v.pause());
  } else await checkStill(page.locator('[data-film=hallucination]'));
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

test('cAI preserves one horizontal strip with eight ordered labels outside the artwork',async({page})=>{
  await show(page,'cai-guo-qiang');
  for (const lang of ['zh-CN','en']) {
    if (lang==='en') await page.locator('#lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    await expect(page.locator('.story-shot img')).toHaveCount(1);
    await page.locator('.archive-diagram').click();
    const archive=page.locator('#lightbox-img');
    await expect(archive).toHaveAttribute('src',/cai-workflow\.webp$/);
    expect(await archive.evaluate(async img=>{
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    })).toEqual([1600,900]);
    await page.keyboard.press('Escape');
    await expect(page.locator('.slide-top-row a').filter({hasText:'Getty · WE ARE'})).toHaveAttribute('href','https://archive.pst.art/en/events/cai');
    await expect(page.locator('.story-title span')).toHaveText(['01','02','03','04','05','06','07','08']);
    await page.locator('.cai-story').evaluate(async story=>{
      const img=story.querySelector('.story-shot img');
      await img.decode();
      const box=img.getBoundingClientRect();
      const body=story.parentElement.getBoundingClientRect();
      if (img.naturalWidth!==900 || img.naturalHeight!==289 || Math.abs(box.height-box.width*289/900)>1)
        throw new Error('Incorrect image framing');
      const collection=story.querySelector('.cai-collection').getBoundingClientRect();
      const thumbs=Array.from(story.querySelectorAll('.cai-thumb img'));
      await Promise.all(thumbs.map(t=>t.decode()));
      if (thumbs.length!==18 || collection.right>=box.left || Math.abs(collection.top-box.top)>1 ||
          Math.abs(collection.bottom-box.bottom)>1 || Math.abs(collection.left+box.right-body.left-body.right)>2)
        throw new Error('Archive must align with and precede the intact image strip');
      const anchors=Array.from(story.querySelectorAll('li'),item=>
        parseFloat(item.style.getPropertyValue('--anchor'))/100*story.clientWidth+collection.left);
      if (anchors[0]<collection.left || anchors[0]>collection.right ||
          Math.abs(anchors[1]-box.left-box.width*59/900)>1)
        throw new Error('Steps 01 and 02 should point to the archive and the first four outputs');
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

test('cAI opens works and full studies, loops both published clips, then shows the screen',async({page})=>{
  await show(page,'cai-guo-qiang');
  const tabs=page.locator('.cai-wrap .era-tabs button');
  await page.locator('.cai-thumb').first().click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/cai-reference.webp/);
  await page.keyboard.press('Escape');
  await tabs.nth(1).click();
  await expect(page.locator('.cai-zoom img')).toHaveCount(4);
  await page.locator('.cai-zoom').nth(1).click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/cai-layer.webp/);
  await page.keyboard.press('Escape');
  await tabs.nth(2).click();
  const clips=page.locator('.cai-stage video');
  await expect(clips).toHaveCount(2);
  await expect.poll(()=>clips.evaluateAll(vs=>vs.every(v=>v.muted&&v.loop&&v.playsInline&&!v.paused&&v.currentTime>0))).toBe(true);
  expect(await clips.evaluateAll(vs=>vs.map(v=>Math.round(v.duration*10)))).toEqual([46,14]);
  await expect(page.locator('.cai-scene .cai-number')).toHaveText(['06','07','08']);
  expect(await page.locator('.cai-number').evaluateAll(([a,b])=>a.offsetTop>b.offsetTop)).toBe(true);
  await expect(clips.first()).toHaveAttribute('src',/cai-live\.mp4$/);
  const motion=await clips.first().elementHandle();
  await tabs.nth(3).click();
  expect(await motion.evaluate(v=>v.paused)).toBe(true);
  await expect(page.locator('.cai-zoom img')).toHaveAttribute('src',/cai-screen.webp/);
  await page.locator('#lang-toggle').click();
  await expect(tabs.last()).toHaveAttribute('aria-pressed','true');
});

const mapYears=['Pre',...Array.from({length:12},(_,i)=>String(i+2015))];
const mapYear=(scope,id)=>scope.locator('.path-years [data-era="'+id+'"]');

test('P49 plays all annual overlays without moving existing paths or adding future models',async({page})=>{
  await page.clock.install();
  await show(page,'multimodal-paths');
  const wrap=page.locator('.paths-wrap'),play=wrap.locator('.path-play');
  const years=wrap.locator('.path-years button');
  await expect(years).toHaveText(['2015前',...mapYears.slice(1)]);
  const graph=wrap.locator('.paths-frame svg');
  const snapshot=()=>graph.evaluate(svg=>Object.fromEntries([...svg.querySelectorAll('.path-edge')]
    .map(e=>[e.dataset.route,e.querySelector('.path-stroke').getAttribute('d')])));
  const final=await snapshot();
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed','true');
  const counts=[8,12,14,16,16,20,22,23,26,27,28,28];
  for(const [i,year] of mapYears.slice(1).entries()){
    if(i)await page.clock.fastForward(2005);
    await expect(graph).toHaveAttribute('data-year',year);
    await expect(graph.locator('.path-edge:not(.standard)')).toHaveCount(counts[i]);
    const count=await graph.locator('.path-edge').count();
    await expect(wrap.locator('.path-count')).toHaveText(count+' 条连接');
    await expect(wrap.locator('.path-inspector')).toBeHidden();
    const field=graph.locator('[data-node=field]');
    if(+year<2023)await expect(field).toHaveText(+year<2020?'':'NeRF');
    else{
      await expect(field).toHaveAttribute('aria-label','NeRF / 3DGS');
      await expect(field.locator('tspan')).toHaveText(['NeRF','3DGS']);
      const rows=await field.locator('tspan').evaluateAll(spans=>spans.map(el=>el.getBoundingClientRect().y));
      expect(rows[0]).toBeLessThan(rows[1]);
    }
    await expect(graph.locator('[data-node=dynamic]')).toHaveText(+year<2023?'':'4DGS');
    for(const [id,path] of Object.entries(await snapshot()))expect(path,id+' '+year).toBe(final[id]);
  }
  await expect(play).toHaveAttribute('aria-pressed','false');
  await play.click();
  await play.click();
  await page.clock.fastForward(3000);
  await expect(graph).toHaveAttribute('data-year','2015');
  await play.click();
  await years.filter({hasText:'2020'}).click();
  await expect(play).toHaveAttribute('aria-pressed','false');
  const image=graph.locator('[data-route=image-video]');
  await image.press('Enter');
  await years.filter({hasText:'2020'}).press('ArrowDown');
  await expect(graph).toHaveAttribute('data-year','2021');
  await expect(image).toHaveAttribute('aria-pressed','true');
  await expect(wrap.locator('.path-brief')).toContainText('沿用 2020');
  await graph.locator('[data-node=video]').press('Enter');
  await years.filter({hasText:'2022'}).click();
  await expect(graph.locator('[data-node=video]')).toHaveAttribute('aria-pressed','true');
});

test('P49 keeps controls in the corners of the full-height map and captions the examples',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await show(page,'multimodal-paths');
  const slide=page.locator('#slide-multimodal-paths');
  await expect(slide).toHaveAccessibleName('多模态转换图');
  const examples=slide.locator('.era-tabs button').last();
  for(const language of ['zh','en']){
    if(language==='en') await page.locator('#lang-toggle').click();
    await expect(slide.locator('.slide-title')).toBeVisible();
    await expect(slide.locator('.slide-lead')).toBeHidden();
    const bounds=await slide.evaluate(card=>{
      const size=selector=>card.querySelector(selector).getBoundingClientRect();
      const frame=card.getBoundingClientRect();
      const ports=Array.from(card.querySelectorAll('.path-port'),node=>node.getBoundingClientRect());
      const span=(max,min)=>Math.max(...ports.map(p=>p[max]))-Math.min(...ports.map(p=>p[min]));
      const corner=selector=>{
        const r=size(selector);
        return [r.left-frame.left,r.top-frame.top,frame.right-r.right,frame.bottom-r.bottom]
          .map((d,i)=>d/(i%2?frame.height:frame.width));
      };
      return {height:span('bottom','top')/frame.height,width:span('right','left')/frame.width,
        title:corner('.slide-title'),year:corner('.era-tabs button'),layer:corner('.paths-all'),
        info:corner('.path-count'),key:corner('.path-key')};
    });
    expect(Math.max(bounds.title[0],bounds.title[1],bounds.year[2],bounds.layer[0],
      bounds.info[1],bounds.info[2],bounds.key[2],bounds.key[3])).toBeLessThan(.04);
    await expect(slide.locator('.path-count')).toHaveText(language==='zh'?'49 条连接':'49 connections');
    const alignment=await slide.evaluate(card=>{
      const spread=(selector,edge)=>{
        const positions=Array.from(card.querySelectorAll(selector),node=>{
          const range=document.createRange();
          range.selectNodeContents(node);
          return range.getBoundingClientRect()[edge];
        });
        return Math.max(...positions)-Math.min(...positions);
      };
      const field=card.querySelector('[data-node=field] text').getBoundingClientRect();
      const rail=card.querySelector('.path-years button').getBoundingClientRect();
      const years=card.querySelector('.path-years').getBoundingClientRect();
      const legend=card.querySelector('.path-key').getBoundingClientRect();
      return {right:spread('.path-years button,.era-tabs > button,.path-count','right'),
        left:spread('.path-filters button:not(.paths-fit)','left'),padding:rail.left-field.right,
        relativeHeight:years.height/card.getBoundingClientRect().height,
        gap:legend.top-card.querySelector('.era-tabs > button:last-child').getBoundingClientRect().bottom};
    });
    expect(alignment.right).toBeLessThan(2);
    expect(alignment.left).toBeLessThan(2);
    expect(alignment.relativeHeight).toBeLessThan(.51);
    expect(alignment.gap).toBeGreaterThan(10);
    expect(alignment.padding).toBeGreaterThan(10);
    expect(bounds.year[1]).toBeLessThan(.15);
    expect(bounds.layer[1]).toBeGreaterThan(.7);
    expect(bounds.height).toBeGreaterThan(.78);
    expect(bounds.width).toBeGreaterThan(.74);
    await slide.locator('[data-route=image-video]').press('Enter');
    await expect(slide.locator('.path-products li')).toHaveCount(5);
    const info=await slide.locator('.path-inspector').boundingBox();
    const video=await slide.locator('[data-node=video] text').boundingBox();
    const field=await slide.locator('[data-node=field] text').boundingBox();
    expect(video.x+video.width).toBeLessThan(info.x);
    expect(info.y+info.height).toBeLessThan(field.y);
    await examples.click();
    await expect(slide.locator('.slide-lead')).toBeVisible();
    await examples.click();
    // The example button may have left the pointer on an arrow in the map.
    await page.mouse.move(1,1);
    await expect(slide.locator('.path-count')).toBeVisible();
  }
});

test('P49 Pre names only conventional operations and arrow pairs stay aligned',async({page,isMobile})=>{
  await show(page,'multimodal-paths');
  const view=page.locator('.paths-wrap');
  const svg=view.locator('.paths-frame svg');
  const tabs=view.locator('.era-tabs button');
  const arrow=id=>svg.locator('[data-route="'+id+'"]');
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    await tabs.last().click();
    await expect(view.locator('.two-up-grid')).toBeVisible();
    await tabs.first().click();
    await expect(svg).toHaveAttribute('data-year','Pre');
    const before=lang==='zh'?'2015前':'Previously';
    await expect(tabs.first()).toHaveText(before);
    await expect(svg).toHaveAccessibleName(new RegExp('^'+before+' · '));
    await expect(mapYear(view,'2015')).toHaveText('2015');
    await expect(tabs.last()).toBeHidden();
    await expect(view.locator('.path-key span:visible')).toHaveCount(2);
    await expect(view.locator('.path-key .mature')).toBeHidden();
    await expect(view.locator('.path-key .early')).toBeHidden();
    await expect(svg.locator('.path-edge.standard text')).toHaveCount(23);
    await expect(view.locator('.path-key .standard')).toHaveText(lang==='zh'?'一键转换':'One click');
    await expect(arrow('text-code')).toHaveCount(0);
    await expect(arrow('image-vector')).toHaveCount(0);
    for(const id of ['code-text','video-audio','video-image','vector-image']){
      await expect(arrow(id)).toHaveAttribute('data-via','false');
    }
    for(const id of ['video-cloud','mesh-image','image-video','code-audio']){
      await expect(arrow(id)).toHaveAttribute('data-via','true');
    }
    await expect(svg.locator('.path-edge:not(.standard),.path-more,[data-node=field] text,[data-node=dynamic] text')).toHaveCount(0);
    await expect(view.locator('.path-count')).toHaveText(lang==='zh'?'23 条连接':'23 connections');
    await expect(arrow('video-cloud')).toHaveText(lang==='zh'?'Agisoft PhotoScan · 摄影测量':'PhotoScan · Photogrammetry');
    if(isMobile){
      const top=(await svg.boundingBox()).y;
      await arrow('video-cloud').locator('text').tap();
      expect((await svg.boundingBox()).y).toBeCloseTo(top,0);
    }else await arrow('video-cloud').press('Enter');
    await expect(view.locator('.path-advice')).toContainText('Photogrammetry');
    await expect(view.locator('.path-inspector a')).toHaveAttribute('href',/agisoft\.com\/pdf\/photoscan/);
    await expect(arrow('mesh-nurbs')).toHaveText('MeshToNURB');
    await expect(arrow('cloud-mesh')).toHaveText(lang==='zh'?'泊松重建':'Poisson');
    await expect(arrow('code-audio')).toHaveText('Csound');
    await arrow('code-audio').press('Enter');
    await expect(view.locator('.path-advice')).toContainText(lang==='zh'?'振荡器':'oscillator');
    for(const era of mapYears){
      await mapYear(view,era).click();
      await expect(arrow('code-audio')).toHaveAttribute('aria-pressed','true');
      if(era!=='Pre')await expect(svg.locator('.standard text')).toHaveCount(0);
      const issues=await svg.evaluate(el=>{
        const errors=[];
        const nodes=[...el.querySelectorAll('.path-node')].map(n=>n.dataset.node);
        const strokes=new Map([...el.querySelectorAll('.path-edge')].map(g=>[
          g.dataset.route,g.querySelector('.path-stroke')
        ]));
        const at=(path,f)=>path.getPointAtLength(f*path.getTotalLength());
        for(const [id,path] of strokes){
          const [a,b]=id.split('-');
          const n=Math.abs(nodes.indexOf(a)-nodes.indexOf(b));
          const outer=n===1||n===nodes.length-1;
          const d=path.getAttribute('d');
          if(!d.includes(outer?'L':'A'))errors.push(id+' ring');
          const reverse=strokes.get(b+'-'+a);
          if(!reverse||a>b)continue;
          // The offset vectors must be normal to the path and equal in
          // length, including on arcs, where their direction rotates.
          for(const f of [0,.25,.5,.75,1]){
            const p=at(path,f),q=at(reverse,1-f),dx=p.x-q.x,dy=p.y-q.y;
            if(Math.abs(Math.hypot(dx,dy)-16)>.18)errors.push(id+' spacing');
            if(!f||f===1)continue;
            const lo=at(path,f-.02),hi=at(path,f+.02);
            const tx=hi.x-lo.x,ty=hi.y-lo.y;
            if(Math.abs(tx*dx+ty*dy)/Math.hypot(tx,ty)>.2)errors.push(id+' offset');
          }
        }
        return errors;
      });
      expect(issues).toEqual([]);
    }
    await arrow('code-audio').press('Escape');
    await expect(tabs.last()).toBeVisible();
  }
});

test('multimodal map keeps its nodes aligned across years, examples and languages',async({page})=>{
  await show(page,'multimodal-paths');
  const wrap=page.locator('.paths-wrap');
  const tabs=wrap.locator('.era-tabs button');
  const graph=wrap.locator('.paths-frame svg');
  const cards=wrap.locator('.two-up-grid .exhibit-card img');
  const years=[
    ['2018',32,'facade-original','facade-carving'],
    ['2023',47,'library-ink','library-glass'],
    ['2026',49,'astra-plan','astra-finish']
  ];
  let positions;
  for (const [i,[year,n,left,right]] of years.entries()) {
    await tabs.filter({hasText:year}).click();
    await expect(graph).toHaveAttribute('data-year',year);
    await expect(graph.locator('.path-stroke[marker-end]')).toHaveCount(n);
    expect(await graph.locator('.path-node').evaluateAll(nodes=>nodes.map(n=>n.dataset.node))).toEqual([
      'code','audio','text','image','video','dynamic','field','cloud','mesh','nurbs','vector'
    ]);
    await expect(graph.locator('[data-from=world],[data-to=world],[data-node=bim],[data-node=cad]')).toHaveCount(0);
    await expect(graph.locator('[data-node=vector]')).toHaveText('二维矢量');
    await expect(graph.locator('[data-node=nurbs]')).toHaveText('NURBS 几何');
    const ys=await graph.evaluate(svg=>['code','audio','text'].map(id=>
      svg.querySelector('[data-node="'+id+'"]').transform.baseVal.getItem(0).matrix.f));
    expect(ys[0]).toBeGreaterThan(ys[1]);
    expect(ys[1]).toBeGreaterThan(ys[2]);
    const distance=await graph.evaluate(svg=>{
      const pos=id=>svg.querySelector('[data-node="'+id+'"]').transform.baseVal.getItem(0).matrix;
      const dist=(a,b)=>Math.hypot(a.e-b.e,a.f-b.f);
      return ['nurbs','audio','mesh'].map(id=>dist(pos('vector'),pos(id)));
    });
    expect(distance[0]).toBeLessThan(Math.min(...distance.slice(1)));
    await expect(graph.locator('[data-from=image][data-to=video]')).toHaveCount(1);
    await expect(graph.locator('[data-mode=tool][data-from=text]')).toHaveCount(i===2?1:0);
    await expect(wrap.locator('.path-key .tool')).toBeVisible({visible:i===2});
    const current=await graph.locator('.path-node').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('transform')));
    if (!positions) positions=current;
    expect(current).toEqual(positions);
    if (await wrap.locator('.paths-fit').isVisible()) {
      const fits=()=>wrap.locator('.paths-frame').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
      expect(await fits()).toBe(true);
      await wrap.locator('.paths-fit').click();
      expect(await fits()).toBe(false);
      await wrap.locator('.paths-fit').click();
      expect(await fits()).toBe(true);
    }
    await tabs.last().click();
    await expect(cards).toHaveCount(2);
    expect(await cards.evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
      await img.decode();
      return img.src.split('/').pop();
    })))).toEqual([left+'.webp',right+'.webp']);
    await tabs.last().click();
    await expect(graph).toHaveAttribute('data-year',year);
  }
  await page.locator('#lang-toggle').click();
  await expect(graph).toHaveAttribute('data-year','2026');
  await expect(graph.locator('[marker-start]')).toHaveCount(0);
  await expect(graph).toContainText('Polygon mesh');
  await expect(graph).toContainText('2D vectors');
  await expect(graph).toContainText('NURBS geometry');
  await tabs.last().click();
  await expect(tabs.last()).toHaveText('Show map');
  await page.locator('#lang-toggle').click();
  await expect(cards.last()).toHaveAttribute('src',/astra-finish\.webp$/);
});

test('P49 keeps two placeholder dots and separates dynamic scenes from video and static splats',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await show(page,'multimodal-paths');
  const slide=page.locator('#slide-multimodal-paths');
  const graph=slide.locator('.paths-frame svg'),info=slide.locator('.path-inspector');
  const year=y=>mapYear(slide,y).click();
  const edge=id=>graph.locator('[data-route="'+id+'"]');
  const dynamic=graph.locator('[data-node=dynamic]');
  const points=()=>graph.locator('.path-node').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('transform')));
  const positions=await points();
  expect(positions).toHaveLength(11);
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    for(const id of ['Pre','2018']){
      await year(id);
      expect(await points()).toEqual(positions);
      for(const node of ['dynamic','field']){
        const dot=graph.locator('[data-node="'+node+'"]');
        await expect(dot.locator('.path-port')).toBeVisible();
        await expect(dot.locator('text')).toHaveCount(0);
        await expect(dot).toHaveAttribute('aria-hidden','true');
        await expect(dot).not.toHaveAttribute('tabindex','0');
        await expect(graph.locator('[data-from="'+node+'"],[data-to="'+node+'"]')).toHaveCount(0);
      }
    }
    await year('2023');
    await expect(dynamic).toHaveText('4DGS');
    await expect(edge('video-dynamic')).toHaveText('4D-GS');
    await expect(edge('image-dynamic')).toHaveText('DG4D');
    await expect(edge('field-dynamic')).toHaveCount(0);
    await expect(edge('dynamic-field')).toHaveAttribute('data-via','true');
    await edge('video-dynamic').press('Enter');
    await year('2026');
    await expect(edge('video-dynamic')).toHaveAttribute('aria-pressed','true');
    await expect(info).toContainText('TracksTo4DGS');
    await expect(info.locator('a').first()).toHaveAttribute('href','https://gracia.ai/4dgs');
    const panel=await info.boundingBox();
    const label=await edge('video-dynamic').locator('text').boundingBox();
    const title=await dynamic.locator('text').boundingBox();
    expect(label.x+label.width).toBeLessThan(panel.x);
    expect(panel.y+panel.height).toBeLessThan(title.y);
    await edge('video-dynamic').press('Escape');
    await dynamic.press('Enter');
    await expect(graph.locator('.path-edge.related')).toHaveCount(8);
    await expect(info).toContainText(lang==='zh'?'4 入 · 4 出':'4 in · 4 out');
    await expect(edge('image-dynamic')).toHaveText('TESLA');
    await expect(edge('image-dynamic')).toHaveAttribute('data-via','true');
    await expect(edge('text-dynamic')).toHaveText('4DHumanDiff');
    await expect(edge('field-dynamic')).toHaveText('Gaussians2Life');
    await expect(edge('dynamic-field')).toHaveAttribute('data-via','false');
    await edge('dynamic-field').press('Enter');
    await expect(info).toContainText('4DGS → 3DGS');
    await edge('audio-code').press('Enter');
    await expect(info.locator('a').first()).toHaveAttribute('href','https://openai.com/index/meet-skydive/');
    await edge('audio-code').press('Escape');
  }
});

test('P49 keeps a selected task across years and swaps the model, advice and evidence',async({page})=>{
  await show(page,'multimodal-paths');
  const view=page.locator('.paths-wrap'),info=view.locator('.path-inspector');
  const arrow=(a,b)=>view.locator('[data-from="'+a+'"][data-to="'+b+'"]');
  const year=key=>view.locator('.era-tabs button').filter({hasText:key}).click();
  for(const lang of ['zh','en']) {
    if(lang==='en')await page.locator('#lang-toggle').click();
    await year('2018');
    const speech=view.locator('[data-route=text-audio]');
    await speech.press('Enter');
    for(const [y,label,src] of [['2018','Tacotron 2','research.google'],['2023','XTTS v2','huggingface.co'],['2026','Seed-TTS 3.0','volcengine.com']]){
      await year(y);
      await expect(speech).toHaveAttribute('aria-pressed','true');
      if(y!=='2018'){
        await expect(info.locator('strong')).toContainText(lang==='zh'?'声音':'Audio');
        await expect(info.locator('.path-products a').first()).toContainText(label);
      }else await expect(info.locator('strong')).toHaveText(label);
      await expect(info.locator('.path-advice')).toHaveText(await speech.getAttribute('data-task'));
      expect(await info.locator('a').first().getAttribute('href')).toContain(src);
    }
    await expect(info).toContainText('Suno');
    await year('2023');
    await expect(info).toContainText('MusicGen');
    await expect(arrow('audio','text')).toHaveText('Whisper v3');
    await year('2026');
    await arrow('image','video').press('Enter');
    await expect(info).toContainText('LingBot');
    await year('2018');
    await expect(info.locator('strong')).toHaveText('MD-GAN');
    await arrow('image','video').press('Escape');
    await expect(view.locator('svg.is-filtered')).toHaveCount(0);
    await expect(view.locator('[data-node=field]')).toHaveAttribute('aria-disabled','true');
    await expect(info.locator('a')).toHaveCount(0);
    await expect(arrow('text','video')).toHaveText('TGANs-C');
    await expect(arrow('image','video')).toHaveText('MD-GAN');
    await year('2023');
    await expect(arrow('image','video')).toHaveText('SVD-XT');
    await expect(arrow('video','field')).toHaveText('3DGS');
    await year('2026');
    await expect(arrow('text','image')).toHaveText('GPT Image 2.6 +2');
    await expect(arrow('video','cloud')).toHaveText('Pi4');
  }
});

test('P49 distinguishes AI maturity from conventional paths and links both parts of the map',async({page})=>{
  await show(page,'multimodal-paths');
  const wrap=page.locator('.paths-wrap');
  const graph=wrap.locator('svg');
  const route=(a,b)=>graph.locator('[data-from="'+a+'"][data-to="'+b+'"]');
  const inspector=wrap.locator('.path-inspector');
  const tabs=wrap.locator('.era-tabs button');
  for(const [i,stage] of ['early','early','mature'].entries()) {
    await tabs.filter({hasText:['2018','2023','2026'][i]}).click();
    await expect(route('text','image')).toHaveAttribute('data-level',stage);
    await expect(route('image','text')).toHaveText(['YOLOv3','RT-DETR','YOLO26'][i]);
    for(const [from,to] of [['video','image'],['code','vector'],['vector','nurbs'],['nurbs','vector'],['vector','image']]) {
      await expect(route(from,to)).toHaveAttribute('data-level','standard');
      await expect(route(from,to)).toHaveText('');
    }
    await expect(route('image','vector')).toHaveAttribute('data-level',stage);
    await expect(route('image','vector')).toHaveText(['笔画分割','Vectorizer.AI','Vectorizer Pro +2'][i]);
    if(i)await expect(route('text','vector')).toHaveText(i===1?'Firefly Vector':'Recraft +2');
    else await expect(route('text','vector')).toHaveAttribute('data-level','standard');
  }
  await expect(graph).not.toContainText(/BIM|CAD|Revit|CadQuery|Keyframes|RAFT|ZBrush/);
  await expect(graph.locator('ellipse')).toHaveCount(0);
  await expect(wrap.locator('.path-key span:visible')).toHaveText([
    '成熟','早期 / 发展中','常规转换','直接转换','需补充输入或步骤','AI 调用软件'
  ]);
  const weights=await wrap.evaluate(view=>['mature','early','standard'].map(level=>{
    const line=view.querySelector('.path-edge.'+level+' .path-stroke');
    const legend=view.querySelector('.path-key .'+level);
    return [parseFloat(getComputedStyle(line).strokeWidth),parseFloat(getComputedStyle(legend).getPropertyValue('--path-weight'))];
  }));
  for(const [stroke,key] of weights)expect(stroke).toBeCloseTo(key);
  const [mature,early,standard]=weights.map(([width])=>width);
  expect(mature).toBeGreaterThan(early);
  expect(early).toBeCloseTo(1.4);
  expect(early).toBeGreaterThan(standard);
  for(const dark of [false,true]){
    if(dark) await page.locator('#theme-toggle').click();
    const styles=await graph.evaluate(svg=>{
      const lines=[...svg.querySelectorAll('.path-stroke')].map(p=>getComputedStyle(p));
      const unique=prop=>[...new Set(lines.map(style=>style[prop]))].sort();
      const heads=[...svg.querySelectorAll('marker path')].map(p=>getComputedStyle(p).fill).sort();
      const colors=['mature','early','standard'].map(l=>getComputedStyle(svg.querySelector('.'+l+' .path-stroke')).stroke);
      return {colors,heads,strokes:unique('stroke'),patterns:unique('strokeDasharray')};
    });
    expect(styles.colors).toEqual(dark
      ? ['rgb(217, 240, 255)','rgb(118, 166, 235)','rgb(143, 147, 149)']
      : ['rgb(13, 49, 108)','rgb(61, 111, 184)','rgb(138, 141, 141)']);
    expect(styles.strokes).toEqual(styles.colors.slice().sort());
    expect(styles.heads).toEqual(styles.strokes);
    expect(styles.patterns).toEqual(['10px, 4px, 2px, 4px','7px, 5px','none']);
  }
  await route('video','image').press('Enter');
  await expect(inspector).toContainText('这一帧');
  await route('video','image').press('Escape');
  await route('image','text').locator('text').click();
  await expect(inspector).toContainText('类别名称');
  const clip=graph.locator('[data-route=image-video]');
  await expect(clip).toHaveText('HiDream O1 +4');
  await expect(route('text','video')).toHaveText('HiDream O1 +4');
  await route('text','video').press('Enter');
  await expect(inspector).toContainText('Genie 4');
  await expect(inspector.locator('.path-jump')).toContainText('P47');
  await clip.press('Enter');
  await expect(inspector).toContainText('LingBot');
  await expect(inspector.locator('.path-products a')).toHaveCount(5);
  await expect(inspector.locator('a').first()).toHaveAttribute('href',/hiharness\.ai\/docs\/hidream_o/);
  await expect(inspector.locator('a[href*="artificialanalysis.ai"]')).toHaveCount(1);
  await expect(route('code','audio')).toHaveAttribute('data-level','standard');
  await expect(route('audio','code')).toHaveAttribute('data-via','true');
  await route('audio','code').press('Space');
  await expect(inspector).toContainText('Skydive');
  await expect(inspector).toContainText('Typeless');
  await wrap.locator('.paths-space').click();
  await expect(graph).toHaveAttribute('data-layer','space');
  await expect(graph.locator('.path-edge')).toHaveCount(34);
  const viaRhino=route('text','nurbs');
  await expect(viaRhino).toHaveText('Rhino MCP');
  await expect(viaRhino).toHaveAttribute('data-mode','tool');
  const dashes=await viaRhino.locator('.path-stroke').evaluate(p=>getComputedStyle(p).strokeDasharray);
  expect(dashes.split(',')).toHaveLength(4);
  await viaRhino.press('Enter');
  await expect(inspector).toContainText('AI 调用软件');
  await expect(inspector).toContainText('控制点');
  await expect(inspector.locator('a')).toHaveCount(2);
  await expect(route('text','field')).toHaveText('Atlas +2');
  await expect(route('video','field')).toHaveText('Postshot +3');
  await expect(route('image','field')).toHaveText('SHARP +5');
  await expect(route('field','cloud')).toHaveAttribute('data-level','standard');
  await expect(route('field','cloud')).toHaveText('');
  await route('field','cloud').press('Enter');
  await expect(inspector).toContainText('高斯的中心');
  await expect(route('cloud','nurbs')).toHaveText('GeoDeep');
  for(const [input,label,example] of [['text','DVD +2','稀疏体素'],['image','MoGe-3 +2','三维坐标']]){
    const cloud=route(input,'cloud');
    await expect(cloud).toHaveText(label);
    await expect(cloud).toHaveAttribute('data-via','false');
    await cloud.press('Enter');
    await expect(inspector).toContainText(example);
    await expect(inspector).not.toContainText(/Tripo|Aholo|Open3D/);
  }
  await graph.locator('[data-node="image"]').click();
  await expect(route('image','mesh')).toHaveClass(/related/);
  await expect(route('image','field')).toHaveClass(/related/);
  await expect(inspector).toContainText('深度图');
  await graph.locator('[data-node=vector]').press('Enter');
  await expect(inspector).toContainText('4 入 · 2 出');
  await expect(graph.locator('.path-edge.related')).toHaveCount(6);
  await route('vector','nurbs').press('Space');
  await expect(inspector).toContainText('拉伸');
  await route('nurbs','vector').press('Space');
  await expect(inspector).toContainText('投影');
  await page.locator('#lang-toggle').click();
  await expect(graph).toHaveAttribute('data-year','2026');
  await expect(wrap.locator('.paths-space')).toHaveAttribute('aria-pressed','true');
  await tabs.filter({hasText:'2018'}).click();
  await expect(graph).toHaveAttribute('data-layer','space');
  await expect(route('image','mesh')).toHaveText('Pixel2Mesh');
  await expect(route('video','field')).toHaveCount(0);
  await expect(graph.locator('[data-mode=live],[data-mode=tool]')).toHaveCount(0);
  await expect(wrap.locator('.path-key .tool')).toBeHidden();
});

test('P49 compares products by task in 2026 without carrying them into earlier years',async({page,isMobile})=>{
  await show(page,'multimodal-paths');
  const view=page.locator('.paths-wrap');
  const graph=view.locator('.paths-frame svg');
  const inspector=view.locator('.path-inspector');
  const rows=inspector.locator('.path-products li');
  const arrow=id=>graph.locator('[data-route="'+id+'"]');
  const video=['HiDream-O1-Video-1.1','Seedance 2.6','MiniMax H3'];
  const mesh=['Tripo H3.5','Meshy 7.5','Hy3D 3.6','Aholo3D'];
  const code=['Qwen Code','GitHub Copilot','DeepSeek V4.1 Flash'];
  const routes=[
    ['text-code',['GPT-6.3 Astra','Gemini 4 Neon',...code],'GPT-6.3'],
    ['code-text',['Gemini 4 Neon','GPT-6.3 Astra',...code],'Gemini 4'],
    ['text-video',[...video,'Muse Video 2','Genie 4'],'HiDream O1'],
    ['image-video',[video[0],'Kling 4.5 Preview',video[1],video[2],'LingBot-World 2'],'HiDream O1'],
    ['text-mesh',mesh,'Tripo'],
    ['image-mesh',[mesh[0],'World Labs Martel',...mesh.slice(1)],'Tripo'],
    ['text-cloud',['DVD · Discrete Voxel Diffusion','XCube','Point-E'],'DVD'],
    ['image-cloud',['MoGe-3','OmniPoint','DVD · Discrete Voxel Diffusion'],'MoGe-3'],
    ['audio-text',['Whisper large-v3-turbo','Doubao Streaming ASR 2.0','Qwen-Audio-3.1-ASR-Flash'],'Whisper'],
    ['text-audio',['Doubao Seed-TTS 3.0','Suno v6.1','Qwen-Audio-3.1-TTS-Plus','Doubao Music'],'Seed-TTS · Suno'],
    ['audio-code',['OpenAI Skydive','Cursor Voice Chat','Typeless'],'Skydive'],
    ['video-audio',['Seed Audio 1.5','Omni2Sound'],'Seed Audio'],
    ['text-field',['World Labs Atlas','Aholo World','Tripo Image to Gaussian Splat'],'Atlas'],
    ['image-field',['Apple SHARP','World Labs Atlas','World Labs Martel','Tripo Image to Gaussian Splat','TripoSplat','Aholo World'],'SHARP'],
    ['video-dynamic',['Gracia','FreeTimeGS','TracksTo4DGS'],'Gracia'],
    ['video-field',['Postshot','Nerfstudio Nerfacto','Inria 3DGS','EcoSplat'],'Postshot'],
    ['text-vector',['Recraft V4 Vector','Adobe Illustrator','QuiverAI Arrow 2.5'],'Recraft'],
    ['image-vector',['Recraft Vectorizer Pro','Vectorizer.AI','QuiverAI Arrow 2.5'],'Vectorizer Pro'],
    ['text-image',['GPT Image 2.6 Sunburst','Gemini Nano Banana 3','Midjourney V9'],'GPT Image 2.6']
  ];
  for(const language of ['zh','en']){
    if(language==='en')await page.locator('#lang-toggle').click();
    if(isMobile)await expect(view.locator('.paths-frame')).toHaveClass(/show-all/);
    await expect(graph.locator('.path-more')).toHaveCount(routes.length);
    for(const [id,names,cn,en=cn] of routes){
      const edge=arrow(id);
      const count=names.length-(id==='text-audio'?2:1);
      await expect(edge).toHaveText((language==='zh'?cn:en)+' +'+count);
      await expect(edge.locator('.path-more')).toHaveText('+'+count);
      if(isMobile)await edge.press('Enter');
      else await edge.locator('text').click();
      await expect(rows).toHaveCount(names.length);
      expect(await rows.locator('a').evaluateAll(list=>list.map(a=>a.title))).toEqual(names);
      const destinations=(await edge.getAttribute('data-refs')).split(' ');
      for(const href of await rows.locator('a').evaluateAll(list=>list.map(a=>a.href)))expect(destinations).toContain(href);
      expect(await rows.evaluateAll(list=>list.every(row=>row.scrollWidth<=row.clientWidth+1))).toBe(true);
      if(id.endsWith('-video')){
        await expect(inspector).toContainText('HiDream O1');
        await expect(inspector).toContainText(id==='image-video'?'10':'30');
      }
      if(id.endsWith('-mesh'))await expect(inspector.locator('.path-jump')).toContainText(id==='text-mesh'?'P48':'P31');
    }
    await view.locator('.era-tabs button').filter({hasText:'2023'}).click();
    await expect(rows).toHaveCount(0);
    await expect(inspector.locator('strong')).toHaveText('DALL·E 3');
    await expect(graph.locator('.path-more')).toHaveCount(0);
    await view.locator('.era-tabs button').filter({hasText:'2026'}).click();
    await expect(rows).toHaveCount(3);
    await arrow('image-video').press('Enter');
    await expect(rows).toHaveCount(5);
    await expect(inspector).toContainText('LingBot');
  }
});

test('P49 keeps every arrow reachable where several paths meet',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await show(page,'multimodal-paths');
  const graph=page.locator('.paths-frame svg');
  const wrap=page.locator('.paths-wrap');
  for(const language of ['zh','en']) {
    if(language==='en')await page.locator('#lang-toggle').click();
    for(const year of mapYears)for(const layer of ['all','media','space']){
      if(layer==='all')await mapYear(wrap,year).click();
      await wrap.locator('.paths-'+layer).click();
      const n=await graph.locator('.path-edge').count();
      await expect(wrap.locator('.path-count')).toHaveText(n+(language==='zh'?' 条连接':' connections'));
      const blocked=await graph.evaluate(svg=>{
        const misses=[];
        for(const label of svg.querySelectorAll('.path-edge text')){
          const edge=label.closest('[data-route]'),box=label.getBoundingClientRect();
          const x=box.left+box.width/2,y=box.top+box.height/2;
          if(!edge.contains(document.elementFromPoint(x,y))||
             !edge.contains(document.elementFromPoint(Math.floor(x),Math.floor(y)))){
            misses.push(edge.dataset.route+' label');
          }
          // Slanted labels may share a bounding box. Check which route gets the click along the lettering.
          const matrix=label.getScreenCTM();
          for(let k=0;k<label.getNumberOfChars();k++){
            const a=label.getStartPositionOfChar(k),b=label.getEndPositionOfChar(k);
            const point=new DOMPoint((a.x+b.x)/2,(a.y+b.y)/2-4).matrixTransform(matrix);
            const hit=document.elementFromPoint(point.x,point.y)?.closest('[data-route]');
            if(hit&&hit!==edge)misses.push(edge.dataset.route+' under '+hit.dataset.route);
          }
        }
        for(const line of svg.querySelectorAll('.path-stroke')){
          const edge=line.parentNode;
          const length=line.getTotalLength(),matrix=line.getScreenCTM();
          let hits=0;
          // Individual crossings can belong to another route. Sample the full shaft.
          for(let i=1;i<36;i++){
            const point=line.getPointAtLength(length*i/36).matrixTransform(matrix);
            if(edge.contains(document.elementFromPoint(point.x,point.y)))hits++;
          }
          if(hits<7) misses.push(edge.dataset.from+' → '+edge.dataset.to);
        }
        return misses;
      });
      expect(blocked,language+' '+year+' '+layer).toEqual([]);
    }
  }
});

test('each task follows the arrow tangent and the map can isolate inputs and outputs',async({page})=>{
  await show(page,'multimodal-paths');
  const view=page.locator('.paths-wrap');
  const map=view.locator('svg');
  await expect(map).toHaveAttribute('data-year','2026');
  for (const lang of ['zh','en']) {
    if(lang==='en') await page.locator('#lang-toggle').click();
    for(const year of mapYears)for(const layer of ['all','space','media']){
      if(layer==='all')await mapYear(view,year).click();
      await view.locator('.paths-'+layer).click();
      const errors=await map.evaluate(svg=>{
        const labels=[];
        // The nodes retain the same elliptical layout without drawing its outline.
        for(const node of svg.querySelectorAll('.path-node')){
          const {e:x,f:y}=node.transform.baseVal.getItem(0).matrix;
          const radial=((x-608)/504)**2+((y-348)/293)**2;
          if(Math.abs(radial-1)>.0001) labels.push(node.dataset.node);
        }
        const shapes=new Set();
        const ring=[...svg.querySelectorAll('.path-node')].map(n=>n.dataset.node);
        for(const group of svg.querySelectorAll('.path-edge')) {
          const start=group.dataset.from,end=group.dataset.to;
          const line=group.querySelector('.path-stroke');
          const label=group.querySelector('text');
          const path=line.getAttribute('d'),id=start+' → '+end;
          const commands=path.match(/[MLHVCSQTAZ]/gi).join('');
          const distance=Math.abs(ring.indexOf(start)-ring.indexOf(end));
          const rim=distance===1||distance===ring.length-1;
          if(commands!==(rim?'ML':'MA'))labels.push(id+' wrong geometry');
          shapes.add(commands);
          if(path!==group.querySelector('.path-hit').getAttribute('d'))labels.push(id+' hit area');
          const tip=line.getPointAtLength(line.getTotalLength());
          const reverse=svg.querySelector('[data-from="'+end+'"][data-to="'+start+'"] .path-stroke');
          const separated=!reverse || Math.hypot(tip.x-reverse.getPointAtLength(0).x,tip.y-reverse.getPointAtLength(0).y)>6;
          if(!separated||!group.dataset.task||line.getAttribute('marker-end')!=='url(#mp-'+group.dataset.level+')') labels.push(id);
          const pattern=group.dataset.mode==='tool'?'10px, 4px, 2px, 4px':group.dataset.via==='true'?'7px, 5px':'none';
          if(getComputedStyle(line).strokeDasharray!==pattern)labels.push(id+' condition');
          if(group.dataset.level==='standard'){
            if(svg.dataset.year!=='Pre'){
              if(label||group.textContent.trim())labels.push(id+' has a conventional label');
              continue;
            }
          }else if(!group.dataset.refs.startsWith('https://'))labels.push(id+' missing source');
          if(!label?.textContent){labels.push(id+' missing AI label');continue;}
          const caption=label.querySelector('textPath');
          const guide=group.querySelector(caption.getAttribute('href'));
          const rev=label.getAttribute('text-anchor')==='start';
          const inset=parseFloat(caption.getAttribute('startOffset'));
          if((rev?inset:100-inset)>30)labels.push(id+' far from tip');
          for(const f of [0,.25,.5,.75,1]){
            const a=line.getPointAtLength(line.getTotalLength()*f);
            const b=guide.getPointAtLength(guide.getTotalLength()*(rev?1-f:f));
            if(Math.hypot(a.x-b.x,a.y-b.y)>.25)labels.push(id+' off arc');
          }
          const n=label.getNumberOfChars();
          if(!n||!label.getBBox().width||label.getExtentOfChar(n-1).height===0)labels.push(id+' clipped');
        }
        if(shapes.size!==2)labels.push('expected both lines and curves');
        return labels;
      });
      expect(errors).toEqual([]);
    }
  }
  await expect(map.locator('.path-edge')).toHaveCount(15);
  for(const name of ['Whisper','Seed-TTS','Suno','Seed Audio'])await expect(map).toContainText(name);
  await view.locator('[data-node="image"]').click();
  await expect(view.locator('[data-from="image"][data-to="text"]')).toHaveClass(/related/);
  await expect(view.locator('[data-from="text"][data-to="image"]')).toHaveClass(/related/);
  await view.locator('[data-route=image-video] text').click();
  await expect(view.locator('.path-inspector')).toContainText('LingBot');
  await expect(view.locator('.path-inspector .path-products a')).toHaveCount(5);
  await view.locator('.path-jump').click();
  await expect(page.locator('#slide-lingbot')).toBeVisible();
});

test('controls respond to input and preserve independent choices',async({page})=>{
  await show(page,'energy-model');
  await page.locator('.era-tabs button').last().click();
  await expect(page.locator('.still-btn')).toHaveCount(10);
  await page.locator('.still-btn').last().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src', /studio-wood-10/);
  await expect(page.locator('article canvas')).toHaveCount(0);
  await show(page,'sam');
  await expect(page.locator('article img').first()).toHaveAttribute('src',/recognition-munch/);
  await page.locator('.era-tabs button').last().click();
  await page.locator('.wipe input').press('Home');
  await expect(page.locator('.wipe-frame')).toHaveCSS('--cut','0%');
  await show(page,'multimodal-web');
  await page.locator('.era-tabs button').first().click();
  await expect(page.locator('[data-tab=texture] .gallery-grid img')).toHaveCount(3);
  await expect(page.locator('[data-tab=texture] img').nth(1)).toHaveAttribute('src',/sciarc-p30-style/);
  await page.locator('.era-tabs button').nth(1).click();
  await expect(page.locator('.knight-data img')).toHaveAttribute('src',/voxels-only/);
  await expect(page.locator('.knight-training img')).toHaveCount(6);
  await expect(page.locator('.knight-results img')).toHaveCount(5);
  await page.locator('.knight-training button').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/voxels-only/);
  await page.keyboard.press('Escape');
  await page.locator('.era-tabs button').last().click();
  await expect(page.locator('.two-up-grid img').last()).toHaveAttribute('src',/case-edit-title/);
  await show(page,'super-resolution-studio');
  const modes=page.locator('.sr-compare-stage .era-tabs button');
  await expect(modes).toHaveText(['超分对照','原理图解']);
  await expect(modes.first()).toHaveAttribute('aria-pressed','true');
  const plates=page.locator('.sr-study .exhibit-zoom-btn img');
  await expect(plates).toHaveCount(2);
  await expect(plates.first()).toHaveAttribute('src',/sciarc-sr-before/);
  await expect(plates.last()).toHaveAttribute('src',/sciarc-sr-after/);
  await expect(page.locator('.slide-kicker')).toContainText('2018');
  await expect(page.locator('article .slide-lead')).toContainText('细杆的边缘和阴影');
  const frame=page.locator('.sr-study .wipe-frame');
  const wipe=page.locator('.sr-study input[type=range]');
  await expect(frame).toHaveCSS('--cut','50%');
  await expect(frame).toHaveCSS('overflow','hidden');
  await expect(frame.locator('img').first()).toHaveAttribute('src',/sciarc-sr-after/);
  await expect(frame.locator('img').first()).not.toHaveCSS('transform','none');
  await expect(plates.last()).toHaveCSS('transform','none');
  await wipe.press('Home');
  await expect(frame).toHaveCSS('--cut','0%');
  await wipe.press('End');
  await expect(frame).toHaveCSS('--cut','100%');
  const {width,height}=await frame.boundingBox();
  await frame.click({position:{x:width*.3,y:height*.6}});
  await expect(wipe).toHaveValue('30');
  await expect(page.locator('.wipe-percent')).toHaveText('30%');
  await modes.last().click();
  const methods=page.locator('.sr-choices button');
  await expect(methods).toHaveCount(3);
  for(let i=0;i<3;i++){
    await methods.nth(i).click();
    await expect(methods.nth(i)).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.sr-crop')).toBeVisible();
  }
  await page.keyboard.press('o');
  await expect(page.locator('#outline-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#outline-dialog')).not.toBeVisible();
  await modes.first().click();
  await expect(wipe).toHaveValue('30');
  await page.locator('#lang-toggle').click();
  await expect(wipe).toHaveValue('30');
  for(const button of await page.locator('.sr-study .exhibit-zoom-btn').all()) {
    const source=await button.locator('img').evaluate(img=>img.currentSrc || img.src);
    await button.click();
    await expect(page.locator('#lightbox-img')).toHaveJSProperty('src',source);
    await page.keyboard.press('Escape');
  }
});

test('P11: practise drawing, count the bricks, and follow attention across the windows',async({page})=>{
  await show(page,'super-resolution-studio');
  const tabs=page.locator('.sr-compare-stage .era-tabs button');
  const methods=page.locator('.sr-choices button');
  const next=page.locator('.sr-action');
  const title=page.locator('article .slide-title');
  const original=await title.innerText();
  await tabs.last().click();
  const cubicTitle=await title.innerText();
  await methods.nth(1).click();
  await expect(title).toContainText('GAN');
  const bricks=page.locator('.sr-attempt .sr-stone');
  await expect(bricks).toHaveCount(0);
  await next.press('Enter');
  await expect(bricks).toHaveCount(5);
  await next.click();
  await expect(bricks).toHaveCount(7);
  await expect(page.locator('.sr-picture text')).toHaveCount(0);
  await next.click();
  await expect(page.locator('.sr-attempt text')).toHaveCount(7);
  await expect(page.locator('.sr-example text')).toHaveCount(9);
  await next.click();
  await expect(bricks).toHaveCount(0);
  await expect(page.locator('.sr-example text')).toHaveCount(0);
  await methods.nth(2).click();
  const focus=page.locator('.sr-hotspot');
  const source=page.locator('.sr-map g:has(.sr-flow) circle').first();
  const output=page.locator('.sr-output svg');
  await expect(source).toHaveAttribute('cx','150');
  const arch=await output.getAttribute('viewBox');
  await focus.last().click();
  await expect(source).toHaveAttribute('cx','750');
  await expect(focus.last()).toHaveAttribute('aria-pressed','true');
  await expect(output).not.toHaveAttribute('viewBox',arch);
  await next.press('Enter');
  await expect(source).toHaveAttribute('cx','150');
  await expect(output).toHaveAttribute('viewBox',arch);
  await methods.first().click();
  await expect(title).toHaveText(cubicTitle);
  const value=page.locator('.sr-readout svg');
  const before=await value.getAttribute('aria-label');
  await page.locator('.sr-crop').press('ArrowRight');
  await expect(value).not.toHaveAttribute('aria-label',before);
  await tabs.first().click();
  await expect(title).toHaveText(original);
});

test('compare brightness differences and choose the brightest square in each region',async({page})=>{
  await show(page,'cnn-anatomy');
  const tabs=page.locator('.era-tabs button');
  await expect(tabs).toHaveCount(4);
  for (const i of [0,1]){
    await tabs.nth(i).click();
    const hero=page.locator('article .exhibit-zoom-btn');
    await expect(hero.locator('img')).toHaveAttribute('src',i?/cnn-p22-pixels/:/cnn-p20-swan/);
    await expect(hero.locator('.plate-paper')).toHaveCount(1);
    if(page.viewportSize().width>900)expect(await hero.locator('img').evaluate(im=>{
      const rect=im.getBoundingClientRect();
      return Math.min(rect.width,rect.height*im.naturalWidth/im.naturalHeight)/im.closest('.slide-body').clientWidth;
    })).toBeGreaterThan(.85);
  }
  await tabs.nth(2).click();
  const values=()=>page.locator('.feature-pair svg:last-child').allTextContents();
  const baseline=await values();
  expect(baseline[0]).toBe(baseline[1]);
  await page.locator('.feature-controls input').press('End');
  expect(await values()).toEqual(baseline);
  await page.locator('[data-change]').click();
  expect(await values()).not.toEqual(baseline);
  await page.locator('.era-tabs button').last().click();
  const part=key=>page.locator('[data-pool="'+key+'"]');
  await expect(part('answer')).toHaveText('????');
  await page.locator('[data-pick="1"]').click();
  await expect(part('answer')).toHaveText('????');
  await page.locator('[data-pick="3"]').click();
  await expect(part('answer')).toHaveText('6???');
  await part('step').click();
  await expect(part('response')).toHaveText('4295');
  await part('max').click();
  await expect(part('answer')).toHaveText('6947');
  await part('flip').click();
  await expect(part('answer')).toHaveText('4769');
  await expect(part('answer')).toHaveAttribute('aria-label',/右下 9/);
  await part('reset').click();
  await expect(part('answer')).toHaveText('????');
});

test('studio media fills the outline, tabs and matched screens',async({page})=>{
  await page.locator('#outline-toggle').click();
  await expect(page.locator('.outline-name .temp-tag')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await show(page,'depth-cave-and-print');
  await expect(page.locator('[data-tab=maps] .exhibit-card')).toHaveCount(2);
  await expect(page.locator('article .era-tabs button')).toHaveCount(4);
  await page.locator('.era-tabs button').last().click();
  await expect(page.locator('[data-film=unreal-light] .source-link')).toHaveAttribute('href','https://www.instagram.com/deephallucination/');
  await show(page,'photogrammetry-limit');
  await expect(page.locator('.stereo-marks g')).toHaveCount(2);
  await expect(page.locator('.stereo-detail')).toHaveCount(2);
  await page.locator('.stereo-open').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/stereo-p64/);
  await page.keyboard.press('Escape');
  await show(page,'aerial');
  await page.setViewportSize({width:1280,height:720});
  const sizes=await page.locator('.paired-films .film-stage').evaluateAll(panels=>panels.map(p=>p.getBoundingClientRect().toJSON()));
  expect(sizes).toHaveLength(2);
  for(const size of sizes)expect(size.width/size.height).toBeCloseTo(16/9,2);
  for(const edge of ['width','top','bottom'])expect(Math.abs(sizes[0][edge]-sizes[1][edge])).toBeLessThan(1);
  await expect(page.locator('[data-film=aerial-treated] .film-poster img')).toHaveCSS('object-fit','fill');
  if (!localMedia) {
    const pair=page.locator('.paired-films .film-card');
    for (const i of [0,1]) await checkStill(pair.nth(i));
    return;
  }
  const videos=page.locator('.paired-films video');
  await expect.poll(()=>videos.evaluateAll(vs=>vs.every(v=>!v.paused && v.currentTime>.05))).toBe(true);
  await videos.first().evaluate(v=>{v.pause();v.currentTime=8;});
  await expect.poll(()=>videos.evaluateAll(vs=>vs.every(v=>v.paused && Math.abs(v.currentTime-8)<.1))).toBe(true);
  for(const view of [{width:1024,height:768},{width:390,height:844}]){
    await page.setViewportSize(view);
    const frames=await videos.evaluateAll(vs=>vs.map(v=>({
      width:v.clientWidth,height:v.clientHeight,aspect:v.videoWidth/v.videoHeight,fit:getComputedStyle(v).objectFit
    })));
    for(const [i,frame] of frames.entries()){
      expect(frame.aspect).toBeCloseTo(i===0?16/9:4/3,3);
      expect(frame.fit).toBe(i===0?'contain':'fill');
      expect(Math.abs(frame.height-frame.width*9/16)).toBeLessThan(1.5);
    }
    if(view.width>900) expect(Math.abs(frames[0].height-frames[1].height)).toBeLessThanOrEqual(1);
  }
});

// Exercise the deployed routing rules with the real deck and isolated media responses.
const pagesRoot='https://qrost.github.io/demos/ai-art-preso/';
const release='https://github.com/QROST/qrost.github.io/releases/download/ai-art-preso-2026.12.26/';
const testMovie=path.join(__dirname,'../assets/media/ruy-klein-turn.mp4');
async function openPages(page,{noBundled=false,noBili=false}={}) {
  await page.route(pagesRoot+'**',route=>{
    const name=new URL(route.request().url()).pathname.split('/ai-art-preso/')[1];
    if(!/^(index\.html|favicon\.svg|assets\/[a-z0-9./-]+)$/.test(name)||name.includes('..')) return route.abort();
    if(noBundled && name.startsWith('assets/media/')) return route.abort();
    return route.fulfill({path:path.join(__dirname,'..',name)});
  });
  await page.route('https://player.bilibili.com/**',r=>noBili ? r.abort('internetdisconnected')
    : r.fulfill({contentType:'text/html',body:'<title>Player</title>'}));
  await page.goto(pagesRoot+'index.html');
}

async function expectPart(card,bvid,part,cid,time) {
  const frame=card.locator('iframe.online-frame');
  await expect(frame).toBeVisible();
  const src=new URL(await frame.getAttribute('src'));
  expect(src.origin).toBe('https://player.bilibili.com');
  expect(Object.fromEntries(src.searchParams)).toMatchObject({
    bvid,page:String(part),cid:String(cid),muted:'1',autoplay:'1'
  });
  const link=new URL(await card.locator('.studio-sources a').getAttribute('href'));
  expect(link.pathname).toContain('/video/'+bvid);
  expect(link.searchParams.get('p') || '1').toBe(String(part));
  if (time!==undefined) {
    expect(src.searchParams.get('t')).toBe(String(time));
    expect(link.searchParams.get('t')).toBe(String(time));
  }
}

test.describe('Pages outside mainland China',()=>{
  test.use({timezoneId:'Europe/Paris'});

  test('keeps ZIP downloads out of the outline and switches to the right Bilibili part on failure, with MP4 retry',async({page})=>{
    const requested=[];
    let disconnect;
    const pending=new Promise(resolve=>{disconnect=resolve;});
    await page.route(release+'**',async route=>{
      requested.push(route.request().url());
      await pending;
      return route.abort('internetdisconnected');
    });
    await openPages(page);
    await page.locator('#outline-toggle').click();
    const outline=page.locator('#outline-body');
    await expect(outline).toBeVisible();
    await expect(outline.locator('.outline-mode-tabs button')).toHaveCount(2);
    await expect(outline.locator('a[href*=".zip"]')).toHaveCount(0);
    await expect(outline).not.toContainText(/离线包|Offline ZIP/i);
    await page.keyboard.press('Escape');
    expect(requested).toEqual([]);
    await show(page,'lora-studio');
    await page.locator('article .era-tabs button').nth(1).click();
    const card=page.locator('[data-film=library-lora]');
    const film=release+'library-lora.mp4';
    try {
      await expect(card.locator('video > source[type="video/mp4"]')).toHaveAttribute('src',film);
      await expect(card.locator('video')).not.toHaveAttribute('src');
      await expect(card.locator('.film-loading')).toBeVisible();
    } finally { disconnect(); }
    await expectPart(card,'BV1Ke2VznEBx',2,44813453947);
    await expect(card.locator('.film-loading')).toBeHidden();
    await expect(card.locator('.compare-results')).toBeHidden();
    await card.locator('.film-actions button').nth(2).click();
    await expectPart(card,'BV1Ke2VznEBx',2,44813453947,8);
    expect(requested).toEqual([film]);
    await card.locator('.studio-sources select').selectOption('mp4');
    await expect(card.locator('iframe')).toHaveCount(0);
    await expect(card.locator('.film-message a')).toHaveAttribute('href',film);
    await expect(card.locator('.film-message')).toBeVisible();
    await expect(card.locator('.film-poster')).toContainText('重试');
    await card.locator('.film-poster').click();
    await expect.poll(()=>requested.length).toBe(3);
    expect(requested).toEqual([film,film,film]);
    await expect(card.locator('video > source[type="video/mp4"]')).toHaveCount(1);
    await expect(card.locator('.film-message')).toBeVisible();
    await show(page,'masterpiece');
    await expect(page.locator('[data-film=coke].online-film')).toBeVisible();
    expect(requested).toHaveLength(3);
    await show(page,'deep-hallucination-video');
    const feature=page.locator('#slide-deep-hallucination-video');
    await expectPart(feature,'BV12e2VzJEjR',1,44813386609);
    await feature.locator('[data-film-id="hallucination-bts"]').click();
    await expectPart(feature,'BV1zm2Vz6EeZ',1,44813781917);
    expect(requested.slice(3)).toEqual([release+'hallucination.mp4',release+'hallucination-bts.mp4']);
    await show(page,'cover');
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('sustained buffering triggers fallback but a pause does not',async({page})=>{
    await page.clock.install();
    let unblock;
    const pending=new Promise(resolve=>{unblock=resolve;});
    await page.route(release+'**',async route=>{await pending;return route.abort();});
    try {
      await openPages(page);
      await show(page,'sora');
      const card=page.locator('[data-film="sora-wood"]'), video=card.locator('video');
      await expect(video).toHaveJSProperty('paused',false);
      await page.clock.fastForward(4000);
      await expect(card.locator('iframe')).toHaveCount(0);
      await video.evaluate(v=>v.pause());
      await page.clock.fastForward(10000);
      await expect(card.locator('iframe')).toHaveCount(0);
      await video.evaluate(v=>{v.play().catch(()=>{});v.dispatchEvent(new Event('waiting'));});
      await page.clock.fastForward(10000);
      await expectPart(card,'BV1me2VzJEaF',3,44813453807);
      await page.locator('.era-tabs button').nth(3).click();
      await expect(page.locator('iframe')).toHaveCount(0);
    } finally { unblock(); }
  });
});

test.describe('Pages with Shanghai time zone',()=>{
  test.use({timezoneId:'Asia/Shanghai'});

  test('prefers the studio part for a normal film and preserves native interactions for Veo and paired films',async({page})=>{
    const requested=[];
    await page.route(release+'**',r=>{
      requested.push(r.request().url());
      return r.fulfill({path:testMovie});
    });
    await openPages(page);
    await show(page,'sora');
    const card=page.locator('[data-film=sora-wood]');
    await expectPart(card,'BV1me2VzJEaF',3,44813453807);
    expect(requested).toEqual([]);
    await card.locator('.studio-sources select').selectOption('mp4');
    await expect.poll(()=>card.locator('video').evaluate(v=>!v.paused && v.currentTime>0)).toBe(true);
    await expect(card.locator('iframe')).toHaveCount(0);
    expect(requested[0]).toBe(release+'sora-wood.mp4');
    await page.locator('.era-tabs button').nth(2).click();
    await page.locator('.shelf-choices button').last().click();
    const last=page.locator('[data-film="veo-8"]');
    await expect.poll(()=>last.locator('video').evaluate(v=>!v.paused && v.currentTime>0)).toBe(true);
    await last.locator('.studio-sources select').selectOption('bili');
    await expectPart(last,'BV1Ke2VznEoV',8,44813455041);

    await show(page,'aerial');
    const pair=page.locator('.paired-films'), videos=pair.locator('video');
    const playing=()=>videos.evaluateAll(vs=>vs.filter(v=>!v.paused && v.currentTime>0).length);
    await expect.poll(playing).toBe(2);
    await pair.locator('.studio-sources select').first().selectOption('bili');
    await expect.poll(playing).toBe(0);
    await expectPart(pair.locator('[data-film=aerial-original]'),'BV12e2VzJExm',2,44813386739);
    await expectPart(pair.locator('[data-film=aerial-treated]'),'BV12e2VzJExm',1,44813387034);
    const [left,right]=await pair.locator('iframe').evaluateAll(items=>items.map(el=>{
      const {width,height}=el.getBoundingClientRect();
      return [width,height];
    }));
    expect(Math.abs(left[0]-right[0])).toBeLessThan(1);
    for(const [w,h] of [left,right])expect(w/h).toBeCloseTo(16/9,2);
    await pair.locator('.studio-sources select').first().selectOption('mp4');
    await expect.poll(playing).toBe(2);
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('an unreachable preferred player falls back to the release without looping',async({page})=>{
    let attempts=0;
    page.on('request',req=>{if(req.url().startsWith('https://player.bilibili.com/')) attempts++;});
    await page.route(release+'**',r=>r.fulfill({path:testMovie}));
    await openPages(page,{noBili:true});
    await show(page,'sora');
    const video=page.locator('[data-film=sora-wood] video');
    await expect.poll(()=>video.evaluate(v=>!v.paused && v.currentTime>0 ? v.currentSrc : '')).toBe(release+'sora-wood.mp4');
    expect(attempts).toBe(1);
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  const studyParts={
    'ganbreeder':['BV1MR25zRENu',1,44821250839],
    'ganbreeder-flow':['BV1MR25zRENu',2,44821251314],
    'energy-model':['BV1MR25zRE2Q',1,44821381695],
    'deep-traffic':['BV1MR25zREjE',1,44821319629],
    'ruy-klein-turn':['BV1T925zxEXB',1,44821381691]
  };

  test('Pages tries both MP4s before falling back to the correct study on Bilibili',async({page})=>{
    await page.route(release+'**',r=>r.abort());
    await openPages(page,{noBundled:true});
    await show(page,'biggan-morph');
    await page.locator('.stage-switcher-wrap > .era-bar .era-tabs button').nth(1).click();
    await expectPart(page.locator('[data-film=ganbreeder]'),...studyParts.ganbreeder);
    await page.locator('.era-tabs button').nth(2).click();
    await expectPart(page.locator('[data-film=ganbreeder-flow]'),...studyParts['ganbreeder-flow']);
    await expect(page.locator('article iframe')).toHaveCount(1);
    await show(page,'cover');
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('Pages offers each study on Bilibili and restores precise MP4 seeking on keyframe clicks',async({page})=>{
    for(const id of Object.keys(studyParts)) {
      // Chromium disables seeking if a server answers a byte-range request with 200.
      const file=path.join(__dirname,'../assets/media',id+'.mp4');
      await page.route(release+id+'.mp4',async r=>{
        const range=/^bytes=(\d+)-(\d*)$/.exec(r.request().headers().range || '');
        const headers={'Accept-Ranges':'bytes'};
        if(!range) return r.fulfill({path:file,headers});
        const bytes=await require('node:fs/promises').readFile(file);
        const start=Number(range[1]),end=Math.min(Number(range[2] || bytes.length-1),bytes.length-1);
        if(start>end) return r.fulfill({status:416,headers:{'Content-Range':'bytes */'+bytes.length}});
        headers['Content-Range']='bytes '+start+'-'+end+'/'+bytes.length;
        return r.fulfill({status:206,contentType:'video/mp4',headers,body:bytes.subarray(start,end+1)});
      });
    }
    await openPages(page,{noBundled:true});
    const check=async id=>{
      const card=page.locator('[data-film="'+id+'"]'),video=card.locator('video');
      await expect.poll(()=>video.evaluate(v=>!v.paused && v.currentTime>0 ? v.currentSrc : '')).toBe(release+id+'.mp4');
      expect(await video.locator('source[type="video/mp4"]').evaluateAll(items=>items.map(el=>el.src))).toEqual([
        pagesRoot+'assets/media/'+id+'.mp4', release+id+'.mp4'
      ]);
      await expect(card.locator('.film-message')).toBeHidden();
      await expect(card.locator('iframe')).toHaveCount(0);
      const picker=card.locator('.studio-sources select');
      await picker.selectOption('bili');
      await expectPart(card,...studyParts[id]);
      await expect(video).toBeHidden();
      await expect(video).toHaveJSProperty('paused',true);
      if(id==='ganbreeder' || id==='energy-model') return;
      await picker.selectOption('mp4');
      await expect(card.locator('iframe')).toHaveCount(0);
      await expect.poll(()=>video.evaluate(v=>!v.paused && v.currentTime>0)).toBe(true);
    };
    await show(page,'biggan-morph');
    await page.locator('.stage-switcher-wrap > .era-bar .era-tabs button').nth(1).click();
    await check('ganbreeder');
    await page.locator('.breeder-grid .key-tile').nth(2).click();
    await expect(page.locator('.thesis-breeder iframe')).toHaveCount(0);
    await expect(page.locator('.thesis-breeder .studio-sources select')).toHaveValue('mp4');
    await expect.poll(()=>page.locator('.thesis-breeder video').evaluate(v=>v.paused && !v.seeking ? v.currentTime : -1)).toBeCloseTo(1.55,3);
    await page.locator('.era-tabs button').nth(2).click();
    await check('ganbreeder-flow');
    await show(page,'energy-model');
    await check('energy-model');
    await page.locator('.energy-stills button').nth(1).click();
    await expect(page.locator('.thesis-energy iframe')).toHaveCount(0);
    await expect.poll(()=>page.locator('.thesis-energy video').evaluate(v=>v.paused && !v.seeking ? v.currentTime : -1)).toBeCloseTo(3.05,3);
    await show(page,'deep-traffic');
    await check('deep-traffic');
    await show(page,'vqgan-clip-venice');
    await page.locator('.era-tabs button').nth(1).click();
    await check('ruy-klein-turn');
  });
});

test('film posters work without media files and still selection survives tab changes', async({page})=>{
  await page.route('**/*.mp4',route=>route.abort());
  await show(page,'sora');
  const tabs=page.locator('.era-tabs button');
  await tabs.nth(3).click();
  await expect(page.locator('[data-film=sora] a.source-link')).toHaveAttribute('href',/openai.com/);
  await expect(page.locator('[data-film=sora] video')).toHaveCount(0);
  await tabs.nth(4).click();
  await page.locator('.still-btn').nth(2).click();
  await tabs.first().click();
  await expect(page.locator('[data-film=sora-wood] .film-poster')).toBeVisible();
  if (localMedia) {
    await expect(page.locator('[data-film=sora-wood] .film-message')).toBeVisible();
    await expect(page.locator('[data-film=sora-wood] .film-actions button')).toHaveCount(4);
  } else await checkStill(page.locator('[data-film=sora-wood]'));
  await tabs.nth(4).click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-sora-3/);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/motion-sora-3/);
});

test('the teacher uses a fresh blind comparison for every drawing',async({page})=>{
  await show(page,'gan-studio');
  const steps=page.locator('.story-wrap .era-tabs').first().locator('button');
  const student=page.locator('.critique-side').first(),teacher=page.locator('.critique-side').last();
  const examples=side=>side.locator('[data-example]:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.example));
  const choices=teacher.locator('.cat-choice');
  const pictures=()=>choices.evaluateAll(nodes=>nodes.map(n=>n.querySelector('svg').innerHTML));
  await expect.poll(()=>examples(student)).toEqual(['1','2','3']);
  await expect.poll(()=>examples(teacher)).toEqual(['4','5','6']);
  for(const [tab,letter] of [[1,'A'],[3,'B'],[5,'C']]){
    await steps.nth(tab).click();
    if(letter==='B') expect(await examples(student)).toEqual(['1','2','3']);
    const ids=await examples(teacher);
    const refs={A:['4','5','6'],B:['7','8','9'],C:['10','11','12']}[letter];
    expect([...ids].sort()).toEqual([...refs,letter]);
    await expect(choices.locator('span')).toHaveText(['?','?','?','?']);
    const before=await pictures();
    const guess=letter==='B'?'8':letter;
    await choices.nth(ids.indexOf(guess)).click();
    await expect(steps.nth(Math.min(5,tab+1))).toHaveAttribute('aria-pressed','true');
    await expect(choices.locator('span')).toHaveText(ids);
    await expect(teacher.locator('.is-answer')).toHaveAttribute('data-example',letter);
    await expect(teacher.locator('.is-picked')).toHaveAttribute('data-example',guess);
    expect(await pictures()).toEqual(before);
    if(letter==='A') await expect(teacher.locator('figcaption')).toContainText('前腿');
    if(letter==='C') await expect(teacher).toContainText('毕业');
  }
  await steps.nth(1).click();
  await page.locator('#lang-toggle').click();
  await expect(teacher.locator('.cat-board')).toHaveAttribute('aria-label','Test set 4, 5, 6 + A');
  await steps.nth(2).click();
  await expect(teacher.locator('.is-answer')).toHaveAttribute('data-example','A');
});

test('both CycleGAN critiques mix each translation with the three target test drawings',async({page})=>{
  await show(page,'cyclegan-studios');
  const steps=page.locator('.story-wrap .era-tabs').first().locator('button');
  await expect(page.locator('.cycle-judge .cycle-deck img')).toHaveCount(6);
  const choices=page.locator('.cycle-board:visible .cycle-print');
  const images=()=>choices.evaluateAll(nodes=>nodes.map(node=>node.querySelector('img').src.split('/').pop()));
  for(const [tab,letter,start,target] of [[1,'A','a','b'],[4,'B','b','a']]){
    for(let sample=0;sample<3;sample++){
      await steps.nth(tab).click();
      await page.locator('.cycle-picks button').nth(sample).click();
      await expect(choices.locator('span')).toHaveText(['?','?','?','?']);
      const before=await images();
      const work='cycle-'+start+'-train-fake-'+sample+'.webp';
      expect([...before].sort()).toEqual([work,...[0,1,2].map(i=>'cycle-'+target+'-real-'+i+'.webp')].sort());
      await choices.nth(before.indexOf(work)).click();
      await expect(steps.nth(tab+1)).toHaveAttribute('aria-pressed','true');
      expect(await images()).toEqual(before);
      await expect(choices.nth(before.indexOf(work))).toHaveText(letter);
      expect((await choices.locator('span').allTextContents()).sort()).toEqual(['4','5','6',letter]);
      await choices.nth(before.indexOf(work)).click();
      await expect(page.locator('#lightbox-img')).toHaveAttribute('src',new RegExp(work+'$'));
      await page.keyboard.press('Escape');
    }
  }
});

test('the two critics and generators stay in place on every overlay',async({page})=>{
  const ids=await page.evaluate(()=>AI_ART_PRESO_DECK.slides.map(s=>s.id));
  expect(ids.slice(9,20)).toEqual(['relief-lens','super-resolution-studio','gan-studio','gan-critique','cyclegan-studios','cyclegan-kinch','unsupervised','biggan-morph','3dgan-tower','3dgan-fabrication','depth-human-vs-ai']);
  const steps=page.locator('.story-wrap .era-tabs').first().locator('button');
  for(const [id,count,cast] of [['gan-studio',6,'.critique-picture'],['cyclegan-studios',9,'.cycle-role']]){
    await show(page,id);
    await expect(steps).toHaveCount(count);
    const corners=page.locator(cast);
    await expect(corners).toHaveCount(id==='gan-studio'?2:4);
    const positions=()=>corners.evaluateAll(items=>items.map(el=>{
      const r=el.getBoundingClientRect();
      return [r.x,r.y,r.width,r.height].map(Math.round);
    }));
    const initial=await positions();
    const first=await corners.first().elementHandle();
    for(let i=0;i<count;i++){
      await steps.nth(i).click();
      await expect(steps.nth(i)).toHaveAttribute('aria-pressed','true');
      expect(await first.evaluate(node=>node.isConnected)).toBe(true);
      expect(await positions()).toEqual(initial);
    }
  }
  const validation=page.locator('.cycle-picks button');
  await expect(validation).toHaveText(['04','05','06']);
  for(let i=0;i<3;i++){
    await validation.nth(i).click();
    const urls=await page.locator('.cycle-translation img').evaluateAll(images=>images.map(im=>im.src.split('/').pop()));
    expect(urls).toEqual(['a-real','a-fake','b-real','b-fake'].map(type=>'cycle-'+type+'-'+i+'.webp'));
  }
  await steps.first().click();
  const assignments=['猫 · 训练集','老虎 · 测试集','老虎 · 训练集','猫 · 测试集'];
  await expect(page.locator('.cycle-album strong')).toHaveText(assignments);
  await expect(page.locator('.cycle-role .cycle-assignment')).toHaveText(assignments);
  await expect(page.locator('.cycle-album .cycle-print span')).toHaveText(['1','2','3','4','5','6','1','2','3','4','5','6']);
  await expect(page.locator('.cycle-album img:visible')).toHaveCount(12);
  await steps.nth(7).click();
  await expect(validation).toHaveText(['01','02','03']);
  await expect(page.locator('.slide-lead')).toContainText('循环一致性');
  const frames=page.locator('.cycle-translation img');
  const picks=page.locator('.cycle-picks button');
  const urls=()=>frames.evaluateAll(images=>images.map(im=>im.src.split('/').pop().slice(0,-5)));
  for(let i=0;i<3;i++){
    await picks.nth(i).click();
    await steps.nth(3).click();
    expect(await urls()).toEqual(['set','train-fake','train-fake','train-rec'].map(type=>'cycle-a-'+type+'-'+i));
    await steps.nth(6).click();
    expect(await urls()).toEqual(['train-fake','train-rec','set','train-fake'].map(type=>'cycle-b-'+type+'-'+i));
  }
  await frames.nth(1).click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/cycle-b-train-rec-2/);
  await page.keyboard.press('Escape');
  await page.locator('#lang-toggle').click();
  await expect(steps.nth(6)).toHaveAttribute('aria-pressed','true');
  await expect(picks.last()).toHaveAttribute('aria-pressed','true');
});

test('P11 aligns the two originals with the wipe and stacks the wipe above them on phones',async({page})=>{
  await show(page,'super-resolution-studio');
  const images=page.locator('.sr-study .exhibit-zoom-btn img');
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    await expect(images).toHaveCount(2);
    await images.evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    for(const width of [1440,1024,920,390]){
      await page.setViewportSize({width,height:width===920?565:900});
      const [left,right]=await Promise.all([images.first().boundingBox(),images.last().boundingBox()]);
      const centre=await page.locator('.sr-study .wipe-frame').boundingBox();
      expect(centre.width/centre.height).toBeCloseTo(668/618,2);
      expect(left.x+left.width).toBeLessThanOrEqual(right.x);
      expect(right.x+right.width).toBeLessThanOrEqual(width+1);
      expect(Math.abs(left.y-right.y)).toBeLessThan(2);
      expect(Math.abs(left.width-right.width)).toBeLessThan(2);
      if(width>900){
        expect(left.x+left.width).toBeLessThan(centre.x);
        expect(centre.x+centre.width).toBeLessThan(right.x);
        expect(Math.abs(centre.y-left.y)).toBeLessThan(1);
        expect(Math.abs(centre.height-right.height)).toBeLessThan(1);
        expect(Math.abs(centre.width-left.width)).toBeLessThan(1);
        expect(left.width).toBeGreaterThan(width*.26);
      }else{
        expect(centre.y+centre.height).toBeLessThan(left.y);
        expect(left.width).toBeGreaterThan(width*.35);
      }
      if(width===1440){
        const [title,lead,tabs]=await Promise.all(['.slide-title','.slide-lead','.era-bar'].map(
          selector=>page.locator('article '+selector).boundingBox()));
        expect(lead.x).toBeGreaterThanOrEqual(title.x+title.width-1);
        expect(lead.y).toBeLessThan(title.y+title.height);
        expect(left.y).toBeGreaterThanOrEqual(tabs.y+tabs.height-1);
      }
    }
  }
});

test('Kinch switches only the dark gutters to paper, on stage and at 2×',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await show(page,'cyclegan-kinch');
  const paper=page.locator('article .kinch-paper'),zoom=page.locator('.lightbox-viewport .kinch-paper');
  for(const i of [0,1,2]){
    await page.locator('article .era-tabs button').nth(i).click();
    await page.locator('article .exhibit-zoom-btn img').evaluate(im=>im.decode());
    await expect(paper).toBeVisible();
    if(!localMedia){
      expect(await paper.evaluate((c,y)=>Array.from(c.getContext('2d').getImageData(y===0?0:680,y,1,1).data),
        i===2?0:i?375:400)).toEqual([255,255,255,255]);
    }
    await page.locator('#theme-toggle').click();
    await expect(paper).toBeHidden();
    await page.locator('#theme-toggle').click();
    await page.locator('article .exhibit-zoom-btn').click();
    await expect(zoom).toBeVisible();
    await page.locator('#lightbox-zoom').click();
    const [a,b]=await Promise.all([zoom.boundingBox(),page.locator('#lightbox-img').boundingBox()]);
    for(const key of ['x','y','width','height'])expect(Math.abs(a[key]-b[key])).toBeLessThan(2);
    await page.keyboard.press('Escape');
    await expect(zoom).toHaveCount(0);
  }
});

test('Kinch and depth plates use the full height beside their titles and tabs',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await show(page,'cyclegan-kinch');
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    for(let i=0;i<3;i++){
      await page.locator('article .era-tabs button').nth(i).click();
      const box=selector=>page.locator('article '+selector).first().boundingBox();
      const [title,lead,tabs,caption,img]=await Promise.all(
        ['.slide-title','.slide-lead','.era-bar','.placard','.exhibit-zoom-btn'].map(box));
      expect(img.height).toBeGreaterThan(710);
      expect(img.x+img.width).toBeLessThanOrEqual(title.x);
      expect(Math.abs(title.x-tabs.x)).toBeLessThan(1);
      expect(tabs.y).toBeGreaterThanOrEqual(lead.y+lead.height);
      expect(caption.y).toBeGreaterThanOrEqual(tabs.y+tabs.height-1);
    }
  }
});

test('connect patch size to one layer of memory',async({page})=>{
  await show(page,'biggan-morph');
  await expect(page.locator('.stage-switcher-wrap > .era-bar .era-tabs button').first()).toHaveAttribute('aria-pressed','true');
  for (const [i,size] of [128,256,512].entries()) {
    await page.locator('.size-copy button').nth(i).click();
    await expect(page.locator('.sample-window canvas')).toHaveAttribute('width',String(size));
    await expect(page.locator('.memory-number')).toContainText((4*4**i)+' MiB');
    await expect(page.locator('.memory-scale .filled')).toHaveCount(4**i);
  }
});

test('timber and DALL·E studies retain independent positions',async({page})=>{
  await show(page,'latent-diffusion');
  const tabs=page.locator('.era-tabs button');
  await expect(tabs).toHaveCount(3);
  for(const [i,count,last] of [[0,4,'lab-museum-4'],[1,6,'lab-court-6'],[2,6,'lab-loquat-6']]){
    await tabs.nth(i).click();
    await expect(page.locator('.still-btn')).toHaveCount(count);
    await page.locator('.sequence input').press('End');
    await expect(page.locator('.sequence-image img')).toHaveAttribute('src',new RegExp(last));
  }
  await tabs.first().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/lab-museum-4/);
  await show(page,'energy-model');
  await tabs.last().click();
  await page.locator('.sequence input').press('End');
  await tabs.first().click();
  await tabs.last().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/studio-wood-10/);
  await show(page,'stable-diffusion');
  await expect(page.locator('.two-up-grid img').first()).toHaveAttribute('src',/lab-block-sketch/);
  await tabs.nth(1).click();
  await expect(tabs).toHaveCount(2);
  if (localMedia) await expect(page.locator('[data-film=block-img2img] .film-actions button')).toHaveCount(3);
  else await checkStill(page.locator('[data-film=block-img2img]'));
  await expect(page.locator('article')).not.toContainText(/去噪强度|CFG|512-depth/);
  if (localMedia) await expect.poll(()=>page.locator('article video').evaluate(v=>v.duration)).toBeCloseTo(10.3,2);
  await show(page,'blocks');
  await expect(tabs).toHaveCount(2);
  await expect(page.locator('.garden-window img')).toHaveCount(13);
  const slider=page.locator('.garden-position');
  // Wait until the first ResizeObserver callback has placed the viewport.
  await expect(slider).toHaveAttribute('aria-valuetext','69%');
  await slider.press('Home');
  await expect(page.locator('.garden-marker')).toHaveCSS('left','0px');
  await slider.press('End');
  await expect(slider).toHaveValue('10000');
  await tabs.nth(1).click();
  await expect(page.locator('.gallery-grid img')).toHaveCount(3);
  await expect(page.locator('.gallery-grid')).not.toContainText(/重制|remake|2026/i);
  await tabs.first().click();
  await expect(slider).toHaveValue('10000');
});

test('P35 carved rooms lead to outpainting and P42 Masterpiece leads to the P43 four-shot Sora reel',async({page})=>{
  await show(page,'carved-rooms');
  const tabs=page.locator('.era-tabs button');
  await expect(tabs).toHaveCount(0);
  await expect(page.locator('.still-btn')).toHaveCount(9);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-blocks')).toBeVisible();
  await show(page,'masterpiece');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-sora')).toBeVisible();
  await expect(page).toHaveURL(/#s43$/);
  const reel=page.locator('[data-film=sora-wood]');
  if (!localMedia) return checkStill(reel);
  await expect(reel.locator('.film-actions button')).toHaveCount(4);
  await expect.poll(()=>reel.locator('video').evaluate(v=>v.currentTime>0 && !v.paused)).toBe(true);
});

test('inspect the concert hall and review the Blender model',async({page})=>{
  await show(page,'lora-studio');
  await page.locator('.era-tabs button').last().click();
  await page.locator('.sequence input').press('End');
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/lab-recital-4/);
  await show(page,'masterpiece');
  const paintings=page.locator('.film-actions button');
  await expect(paintings).toHaveCount(6);
  await expect(page.locator('.ai-cue')).toHaveCount(2);
  await expect(page.locator('.ai-cue').last()).toContainText('特哈达 - 自然邂逅');
  for(const lang of ['zh','en']) {
    if(lang==='en')await page.locator('#lang-toggle').click();
    expect(await paintings.evaluateAll(items=>items.every(item=>item.textContent.includes(' - ') &&
      Math.abs(item.getBoundingClientRect().top-items[0].getBoundingClientRect().top)<2))).toBe(true);
  }
  await page.locator('#lang-toggle').click();
  await show(page,'capture-views');
  for (let i=0;i<3;i++) {
    await page.locator('.era-tabs button').nth(i).click();
    await expect(page.locator('.diagram-svg')).toBeVisible();
  }
  const views=page.locator('.capture-triptych [data-view]');
  const orbit=page.locator('.capture-ring [data-angle]');
  await expect(orbit).toHaveCount(15);
  const trio=await views.evaluateAll(frames=>frames.map(el=>({
    id:el.dataset.view,angle:Number(el.dataset.angle),x:el.getBoundingClientRect().x
  })));
  expect(trio.map(f=>f.id)).toEqual(['A','C','B']);
  expect(trio[0].angle).toBeLessThan(trio[1].angle);
  expect(trio[1].angle).toBeLessThan(trio[2].angle);
  expect(trio[0].x).toBeLessThan(trio[1].x);
  expect(trio[1].x).toBeLessThan(trio[2].x);
  for (const {angle} of trio) await expect(page.locator('.capture-ring [data-angle="'+angle+'"]')).toHaveCount(1);
  await show(page,'astra-blender');
  await page.locator('.studio-step').last().click();
  await expect(page.locator('.studio-preview img')).toHaveAttribute('src',/astra-finish/);
  await page.locator('.studio-return').click();
  await expect(page.locator('.studio-preview img')).toHaveAttribute('src',/astra-model/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-multimodal-paths .diagram-svg')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-problem-map .pm-problem')).toHaveCount(9);
  await expect(page.locator('#slide-problem-map .pm-leaf')).toHaveCount(32);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-tech-lineage .lineage-view')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.tl-list')).toBeVisible();
});

test('rules and learning is a single pair of images with no extra tab',async({page})=>{
  await show(page,'bricks-vs-seed');
  await expect(page.locator('article .era-tabs,.colour-panel')).toHaveCount(0);
  const photos=page.locator('.two-up-grid img');
  await expect(photos).toHaveCount(2);
  await expect(photos.first()).toHaveAttribute('src',/brick.webp/);
  await expect(photos.last()).toHaveAttribute('src',/sprout.webp/);
});

test('registered façade, bottom aligned relief and a fixed zoom centre',async({page})=>{
  for (const [width,height] of [[1440,900],[1024,768],[390,844]]) {
    await page.setViewportSize({width,height});
    await show(page,'sciarc-nst-overview');
    const centre=page.locator('.fixed-centre');
    await page.locator('.era-tabs button').first().click();
    const first=await centre.boundingBox();
    expect(first.width).toBeGreaterThan(100);
    await page.locator('.era-tabs button').last().click();
    expect(await centre.boundingBox()).toEqual(first);
  }
  await page.setViewportSize({width:1440,height:900});
  await show(page,'sciarc-nst-triptych');
  await page.locator('.era-tabs button').last().click();
  const bottoms=await page.locator('.triptych-stage .placard').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().top));
  expect(Math.max(...bottoms)-Math.min(...bottoms)).toBeLessThan(1);
  await show(page,'relief-lens');
  const zoom=page.locator('.lens-rail input');
  await expect(zoom).toHaveCount(1);
  for (const [key,size] of [['Home',675],['End',168.75]]) {
    await zoom.press(key);
    const crop=page.locator('.lens-preview svg');
    const raw=await crop.getAttribute('viewBox');
    const [x,y,w,h]=raw.split(' ').map(Number);
    expect([x+w/2,y+h/2,w,h]).toEqual([545,600,size,size]);
    await page.locator('.lens-stage > svg').click({position:{x:34,y:52}});
    await expect(crop).toHaveAttribute('viewBox',raw);
  }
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
  const play=page.locator('.digit-play'),range=page.locator('.draft-desk input');
  await expect(play).toHaveAttribute('aria-pressed','true');
  await expect(range).toHaveAttribute('max','24');
  await play.scrollIntoViewIfNeeded();
  await expect.poll(()=>range.inputValue()).not.toBe('0');
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed','false');
  await range.press('Home');
  await range.press('ArrowRight');
  await expect(page.locator('.digit-crop img')).toHaveAttribute('src',/dcgan-02/);
  await play.click();
  await range.press('End');
  await expect(play).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('.digit-crop img')).toHaveAttribute('src',/draft-5/);
  await expect(page.locator('.draft-count')).toContainText('25 / 25');
});

test('Refik tabs preview all six works offline until Play, then allow switching sources',async({page,isMobile})=>{
  const requests=[];
  await page.route(/^https?:/,route=>{
    const host=new URL(route.request().url()).hostname;
    if(host==='127.0.0.1')return route.continue();
    requests.push(host);
    return route.fulfill({contentType:'text/html',body:'<title>Player</title>'});
  });
  await show(page,'unsupervised');
  const tabs=page.locator('article .era-tabs button');
  const frame=page.locator('.online-frame');
  await expect(tabs).toHaveCount(7);
  await expect(page.locator('.image-process .process-arrow')).toHaveText('DCGAN');
  const photos=page.locator('.image-process img');
  await expect(photos).toHaveCount(2);
  if(!isMobile){
    const [a,b]=await photos.evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{
      await img.decode();
      return img.getBoundingClientRect().toJSON();
    })));
    expect(a.right).toBeLessThan(b.left);
    expect(Math.abs(a.height-b.height)).toBeLessThan(1);
    expect(Math.abs(a.top-b.top)).toBeLessThan(1);
  }
  expect(requests).toEqual([]);
  const titles=[
    ['218573298','BV1LK4y1e7Ad'],['308057695','BV1Zt4y1i76Q'],['450313024','BV1US4y127HA'],
    ['446693797','BV1xX4y1G7Ur'],['856306786','BV1Rz421k7mM'],['951497345','BV1Kw4m1i7dx']
  ];
  const picker=page.locator('.online-picker');
  const poster=page.locator('.online-film .film-poster');
  for(const i of titles.keys()){
    const tab=tabs.nth(i+1);
    await expect(tab).toHaveAccessibleName(/^查看 /);
    await tab.click();
    await expect(poster).toBeVisible();
    await picker.selectOption('bili');
    await picker.selectOption('auto');
    await expect(frame).toHaveCount(0);
    await expect(page.locator('.online-film .film-message')).toBeHidden();
  }
  expect(requests).toEqual([]);
  for(const [i,[vimeo,bili]] of titles.entries()){
    await tabs.nth(i+1).click();
    await expect(page.locator('.online-film')).toHaveCount(1);
    await expect(page.locator('.online-film .placard-meta')).toHaveText('Refik Anadol Studio');
    await picker.selectOption('vimeo');
    await expect(frame).toHaveCount(0);
    await poster.click();
    await expect(frame).toHaveAttribute('src',new RegExp('video/'+vimeo+'[?]'));
    await expect(frame).not.toHaveAttribute('src',/loop=1/);
    await picker.selectOption('bili');
    await expect(frame).toHaveAttribute('src',new RegExp('bvid='+bili));
    const src=new URL(await frame.getAttribute('src'));
    const link=new URL(await page.locator('.online-film a[href*="bilibili"]').getAttribute('href'));
    expect(link.pathname).toContain(bili);
    if(!i){
      expect(src.searchParams.get('page')).toBe('24');
      expect(src.searchParams.get('cid')).toBe('231220905');
      expect(link.searchParams.get('p')).toBe('24');
    }
    if(i===1)for(const url of [src,link])expect(url.searchParams.get('t')).toBe('584');
  }
  await tabs.first().click();
  await expect(frame).toHaveCount(0);
});

test('compare camera positions and tower elevations',async({page,isMobile})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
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
  await expect(wide).toHaveAttribute('src',/photogram-fail/);
  await expect(page.locator('.cloud-toggle')).toHaveText('看示意图');
  await page.locator('.cloud-toggle').click();
  await expect(wide).toHaveAttribute('src',/cloud-detail/);
  await expect(page.locator('[data-tab="views"] .placard').last()).toContainText('AI 重绘示意');
  await page.locator('.cloud-toggle').click();
  await expect(wide).toHaveAttribute('src',/photogram-fail/);
  await wide.click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/photogram-fail/);
  await page.keyboard.press('Escape');
  await show(page,'3dgan-fabrication');
  await expect(page.locator('.era-tabs')).toHaveCount(0);
  const elevations=page.locator(localMedia ? '.two-up-grid video' : '.two-up-grid .studio-still img');
  await expect(elevations).toHaveCount(2);
  if (!isMobile) {
    const heights=await elevations.evaluateAll(imgs=>imgs.map(im=>im.clientHeight));
    expect(Math.abs(heights[0]-heights[1])).toBeLessThan(2);
  }
});

test('inspect the four LineArt pairs and studio LoRA training',async({page})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
  await show(page,'controlnet');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.first()).toContainText('ControlNet 原理');
  await expect(page.locator('[data-guidance-overlay]')).toBeVisible();
  await expect(page.locator('.guidance-overlay')).toHaveCount(2);
  await expect(page.locator('.guidance-step').nth(1).locator('img')).toHaveAttribute('src',/library-ink/);
  const plateBounds=await page.locator('.guidance-visual').evaluateAll(nodes=>nodes.map(node=>{
    const r=node.getBoundingClientRect();
    return [Math.round(r.width),Math.round(r.height),Math.round(r.top)];
  }));
  expect(plateBounds).toHaveLength(3);
  const stacked=await page.evaluate(()=>matchMedia('(max-width:760px)').matches);
  for (let i=1;i<plateBounds.length;i++) {
    expect(plateBounds[i].slice(0,2)).toEqual(plateBounds[0].slice(0,2));
    if (stacked) expect(plateBounds[i][2]).toBeGreaterThan(plateBounds[i-1][2]+plateBounds[i-1][1]);
    else expect(plateBounds[i][2]).toBe(plateBounds[0][2]);
  }
  expect(plateBounds[0][0]/plateBounds[0][1]).toBeCloseTo(.75,2);
  await tabs.nth(1).click();
  const pairs=page.locator('.line-choices button');
  for (const [i,n] of ['oak','glass','bronze','stone'].entries()){
    await pairs.nth(i).click();
    const frame=page.locator('.wipe-frame.is-portrait');
    await expect(frame.locator('img').last()).toHaveAttribute('src',/library-model/);
    await expect(frame.locator('img').first()).toHaveAttribute('src',new RegExp('library-'+n));
    await expect(frame).toHaveCSS('--cut','48%');
    await page.locator('.wipe input').press(i===0?'End':'Home');
  }
  await pairs.first().click();
  await expect(page.locator('.wipe-frame')).toHaveCSS('--cut','100%');
  await tabs.first().click();
  await page.locator('[data-guidance-overlay]').click();
  await expect(page.locator('[data-guidance-overlay]')).toHaveAttribute('aria-pressed','true');
  await tabs.last().click();
  if (localMedia) await expect(page.locator('[data-film=library-lineart] .film-actions button')).toHaveCount(4);
  else await checkStill(page.locator('[data-film=library-lineart]'));
  await show(page,'lora-studio');
  await expect(tabs).toHaveText(['01 · LoRA 原理','02 · 室内试验','03 · 轴测线稿','04 · 音乐厅']);
  await expect(page.locator('.slide-lead')).toContainText('在本地训练');
  await page.locator('[data-guidance-example="3"]').click();
  await expect(page.locator('.guidance-credit a')).toContainText('Wpcpey');
  await expect(page.locator('.guidance-credit a')).toHaveAttribute('href',/commons.wikimedia.org.*Kansai/);
  await expect(page.locator('.guidance-caption')).toContainText('连桥');
  await page.locator('[data-guidance-detail]').click();
  await expect(page.locator('[data-guidance-detail]')).toHaveAttribute('aria-pressed','true');
  await tabs.nth(1).click();
  if (localMedia) await expect(page.locator('[data-film=library-lora] .film-actions button')).toHaveText([/金属/,/玻璃/,/浅木/,/石材/]);
  else await checkStill(page.locator('[data-film=library-lora]'));
  await expect(page.locator('article')).not.toContainText(/中庭|楼梯/);
  if (localMedia) await expect.poll(()=>page.locator('article video').evaluate(v=>v.duration)).toBeCloseTo(16,2);
});

test('P39 shows model, line art and the LoRA result and keeps one playback clock',async({page})=>{
  await show(page,'lora-studio');
  const tabs=page.locator('article .era-tabs').first().locator('button');
  await tabs.nth(1).click();
  const film=page.locator('[data-film="library-lora"]');
  const media=film.locator('video');
  const panels=film.locator('.comparison-labels span:visible');
  const zoom=film.locator('.compare-results');
  await expect(page.locator('article .slide-title')).toContainText('绘造社的轴测图');
  await expect(panels).toHaveText(['模型原照','LineArt 线稿','自训绘图 LoRA']);
  if (localMedia) await expect.poll(()=>media.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.loop,v.muted,v.paused])).toEqual([1168,512,16,true,true,false]);
  await expect.poll(()=>film.locator('.film-poster img').evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]})).toEqual([1168,512]);
  if (localMedia) for (const i of [1,2,3,0]) {
    await film.locator('.film-actions button').nth(i).click();
    await expect.poll(()=>media.evaluate((v,t)=>!v.seeking && v.currentTime>=t-.05 && v.currentTime<t+2,4*i)).toBe(true);
  }
  await film.locator('.film-detail').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/das-training-details/);
  await expect.poll(()=>page.locator('#lightbox-img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(1000);
  await page.keyboard.press('Escape');
  if (localMedia) await expect(media).toHaveJSProperty('paused',false);
  const clock=localMedia ? await media.evaluate(v=>{v.pause();return v.currentTime;}) : null;
  for(const [width,height] of [[1440,900],[920,565],[390,844]]) {
    await page.setViewportSize({width,height});
    for(const [w,n] of [[1168,3],[384,1]]) {
      await expect(panels).toHaveCount(n);
      await expect(zoom).toHaveText(n===3?'单看结果':'显示三张图');
      if(n===1) await expect(panels).toHaveText('自训绘图 LoRA');
      const box=await film.locator('.film-stage').boundingBox();
      expect(Math.abs(box.width-box.height*(w/512))).toBeLessThan(1);
      const cols=await panels.evaluateAll(items=>items.map(el=>el.getBoundingClientRect().left));
      for(const [i,x] of cols.entries())expect(Math.abs(x-box.x-i*box.width*392/w)).toBeLessThan(1);
      await expect(localMedia ? media : film.locator('.studio-still img')).toHaveCSS('object-fit',n===3?'contain':'cover');
      await zoom.click();
      if (localMedia) expect(await media.evaluate(v=>v.currentTime)).toBeCloseTo(clock,2);
    }
  }
  await page.setViewportSize({width:1440,height:900});
  if (localMedia) {
    const playing=await media.elementHandle();
    await film.locator('.film-actions button').first().click();
    await expect.poll(()=>playing.evaluate(v=>v.paused)).toBe(false);
    await tabs.nth(2).click();
    await expect.poll(()=>playing.evaluate(v=>v.paused)).toBe(true);
  } else await tabs.nth(2).click();
  const drawings=page.locator('[data-tab="reading-cutaway"] .gallery-grid img');
  await expect(drawings).toHaveCount(3);
  await expect.poll(()=>drawings.evaluateAll(ims=>ims.map(im=>[im.naturalWidth,im.naturalHeight]))).toEqual([[512,512],[512,512],[512,512]]);
  for(const [n,id] of ['lines','base','drawing'].entries())await expect(drawings.nth(n)).toHaveAttribute('src',new RegExp('reading-'+id+'\\.webp$'));
  for(const width of [1440,920]){
    await page.setViewportSize({width,height:Math.round(width*.625)});
    const ys=await drawings.evaluateAll(ims=>ims.map(im=>im.getBoundingClientRect().top));
    expect(Math.max(...ys)-Math.min(...ys)).toBeLessThan(1);
  }
  await expect(tabs.last()).toContainText('音乐厅');
});

test('inspect original film details and link to the project video',async({page})=>{
  const tabs=page.locator('.stage-switcher-wrap > .era-bar > .era-tabs > button');
  await show(page,'sora');
  await tabs.nth(4).click();
  await expect(page.locator('.detail-mark')).toBeVisible();
  await page.locator('.detail-toggle').click();
  await expect(page.locator('.detail-mark')).not.toBeVisible();
  await tabs.nth(5).click();
  await expect(page.locator('.detail-mark')).toHaveCount(2);
  await tabs.nth(0).click();
  await expect(page.locator('.detail-toggle')).toHaveCount(0);
  await show(page,'lingbot');
  const view=page.locator('#slide-lingbot');
  const projectURL='https://www.youtube.com/watch?v=bJLEk9lvp_w';
  await expect(view.locator('header a[href="'+projectURL+'"]')).toBeVisible();
  await expect(view.locator('.era-tabs,.sequence')).toHaveCount(0);
  await expect(view.locator('[data-film]')).toHaveCount(1);
  const film=view.locator('[data-film=fashion-maze]');
  if (localMedia) {
    await expect(film.locator('.film-actions button')).toHaveCount(4);
    await expect(film.locator('.source-link')).toHaveAttribute('href','https://www.instagram.com/deephallucination/');
  } else {
    await expect(film.locator('.film-play')).toBeVisible();
    await expect(film.locator('.source-link')).toHaveAttribute('href',projectURL);
  }
});

test('studio studies keep their own views, angles and portfolio links',async ({page})=>{
  await show(page,'three-gen-3d');
  await page.locator('.era-tabs button').nth(1).click();
  await page.locator('.angle-actions button').nth(2).click();
  await expect(page.locator('.exhibit-zoom-btn img')).toHaveAttribute('src',/nerf-capture-3/);
  await show(page,'feedforward-3d');
  const tabs=page.locator('.era-tabs button');
  await expect(page.locator('[data-film=das-turn] .source-link')).toHaveAttribute('href','https://www.instagram.com/deephallucination/');
  await tabs.nth(1).click();
  await page.locator('.still-btn').last().click();
  await tabs.last().click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/chair-input/);
  await tabs.nth(1).click();
  await expect(page.locator('.sequence-image img')).toHaveAttribute('src',/das-view-4/);
});

test('compare aligned burger images and inspect the fabrication close-up',async({page})=>{
  const tabs=page.locator('article .era-tabs button');
  await show(page,'depth-human-vs-ai');
  await expect(tabs.first()).toContainText('汉堡');
  await expect(tabs.nth(1)).toContainText('工匠');
  await expect(tabs.last()).toContainText('深度预测');
  const frame=page.locator('.depth-study .wipe-frame');
  const box=await frame.boundingBox();
  expect(box.width/box.height).toBeCloseTo(4/5,2);
  await expect(frame.locator('img').first()).toHaveAttribute('src',/burger-depth/);
  await expect(frame.locator('img').last()).toHaveAttribute('src',/burger-photo/);
  const slider=page.locator('.depth-study input[type=range]');
  await slider.press('Home');
  await expect(slider).toHaveValue('0');
  await slider.press('End');
  await expect(slider).toHaveValue('100');
  await frame.click({position:{x:box.width/3,y:box.height/2}});
  expect(Number(await slider.inputValue())).toBeCloseTo(33,0);
  await tabs.last().click();
  await tabs.first().click();
  await expect(slider).toHaveValue('33');
  for (const [i,source] of [/burger-photo/,/burger-depth/].entries()) {
    await page.locator('.depth-study .exhibit-zoom-btn').nth(i).click();
    await expect(page.locator('#lightbox-img')).toHaveAttribute('src',source);
    await page.keyboard.press('Escape');
  }
  await show(page,'3dgan-fabrication');
  await page.locator('.film-detail').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/3dgan-robot-arm/);
});

test('studio films lead both video studies and navigation switches the active film',async({page})=>{
  const tabs=page.locator('article .era-tabs button');
  const film=page.locator('article [data-film]');
  await show(page,'sora');
  await expect(film).toHaveAttribute('data-film','sora-wood');
  if (localMedia) await expect(film.locator('.film-actions button')).toHaveCount(4);
  else await checkStill(film);
  await tabs.nth(1).click();
  await expect(film).toHaveAttribute('data-film','hailuo-scale');
  const stops=page.locator('button.portrait-stop');
  await expect(stops).toHaveCount(3);
  await stops.nth(1).click();
  if (localMedia) await expect.poll(()=>film.locator('video').evaluate(v=>v.currentTime)).toBeGreaterThan(2.7);
  else {
    await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/scale-still-2/);
    await page.keyboard.press('Escape');
  }
  await tabs.nth(2).click();
  const choices=page.locator('.shelf-choices button');
  await expect(choices).toHaveCount(8);
  for(let i=0;i<8;i++){
    await choices.nth(i).click();
    await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');
    await expect(film).toHaveAttribute('data-film','veo-'+(i+1));
    if (localMedia) await expect(film.locator('video')).toHaveJSProperty('paused',false);
    else await checkStill(film);
  }
  await page.locator('#lang-toggle').click();
  await expect(film).toHaveAttribute('data-film','veo-8');
  if (localMedia) for(const i of [1,2]){
    await expect.poll(()=>film.locator('video').evaluate(v=>v.currentTime)).toBeGreaterThan(0);
    await film.locator('video').evaluate(v=>v.currentTime=v.duration-.15);
    await expect(film).toHaveAttribute('data-film','veo-'+i);
  }
  await show(page,'world-model-tracks');
  await expect(film).toHaveAttribute('data-film','happy-oyster');
  if (localMedia) await expect(film.locator('.film-actions button')).toHaveCount(3);
  else await checkStill(film);
  await tabs.nth(1).click();
  await expect(film).toHaveAttribute('data-film','genie4');
  await tabs.nth(2).click();
  await expect(film).toHaveAttribute('data-film','atlas');
});

test('cave views use a full-width header and large uncropped studies',async({page})=>{
  await show(page,'cave-views');
  const title=page.locator('article .slide-header');
  const body=page.locator('article .slide-body');
  const image=body.locator('.sequence-image img');
  for(const view of [{width:1440,height:900},{width:1024,height:768}]){
    await page.setViewportSize(view);
    const top=await title.boundingBox();
    const box=await body.boundingBox();
    expect(top.y+top.height).toBeLessThanOrEqual(box.y);
    for(const [idx,id] of ['front','shell','side'].entries()){
      await body.locator('.still-btn').nth(idx).click();
      await expect(image).toHaveAttribute('src',new RegExp('cave-'+id));
      const width=await image.evaluate(async im=>{
        await im.decode();
        return Math.min(im.clientWidth,im.clientHeight*im.naturalWidth/im.naturalHeight);
      });
      expect(width/box.width).toBeGreaterThan(.66);
    }
  }
  await image.click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/cave-side/);
});

test('DAS plates, native aspect ratios and magnified panning',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await show(page,'huizao-comparison');
  const works=page.locator('[data-tab=studio] .exhibit-card');
  await expect(works).toHaveCount(3);
  await expect(works.first().locator('img')).toHaveAttribute('src',/zhang-yonghe/);
  await expect(works.last().locator('img')).toHaveAttribute('src',/wudaoying/);
  const photo=works.nth(1).locator('img');
  await expect(photo).toHaveAttribute('src',/das-yuan-center\.webp$/);
  await expect(photo).toHaveAttribute('alt','快手元中心总部设计');
  await expect(photo).toHaveCSS('filter','none');
  await works.nth(1).locator('.exhibit-zoom-btn').click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/das-yuan-center\.webp$/);
  await expect(page.locator('#lightbox-img')).toHaveCSS('filter','none');
  await page.keyboard.press('Escape');
  const tabs=page.locator('article .era-tabs button');
  await expect(tabs).toHaveCount(4);
  await tabs.last().click();
  await expect(page.locator('.studio-process strong')).toHaveText(['CNN 风格迁移','学生读图','做成实体模型']);
  await expect(page.locator('.studio-photos img')).toHaveCount(5);
  await expect(page.locator('.studio-photos .placard-title')).toHaveText(['《京师全图》','《喵王寺》','《故宫新府》','《盘梯馆》','《金刚舫》']);
  await tabs.nth(2).click();
  await expect(page.locator('.wipe-frame img').last()).toHaveAttribute('src',/xinchang-satellite/);
  await expect(page.locator('.wipe-frame img').first()).toHaveAttribute('src',/xinchang-test/);
  await page.locator('.wipe input').press('Home');
  await expect(page.locator('.wipe-frame')).toHaveCSS('--cut','0%');
  await page.locator('article .era-tabs button').nth(1).click();
  const strips=page.locator('[data-tab=months] .exhibit-zoom-btn');
  await expect(strips).toHaveCount(2);
  const a=await strips.first().boundingBox(),b=await strips.last().boundingBox();
  expect(b.y).toBeGreaterThanOrEqual(a.y+a.height-1);
  await strips.last().click();
  const art=page.locator('#lightbox-img'),toggle=page.locator('#lightbox-zoom');
  await expect(art).toHaveAttribute('src',/huizao-p07/);
  await art.evaluate(im=>im.decode());
  // The dialog fits the decoded image in its load handler.
  await expect.poll(async()=>(await art.boundingBox()).width).toBeGreaterThan(b.width);
  const original=await art.boundingBox();
  await art.click();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  expect((await art.boundingBox()).width).toBeCloseTo(original.width*2,0);
  const scrollX=()=>art.evaluate(im=>im.parentNode.scrollLeft);
  const x=await scrollX();
  const frame=await art.locator('..').boundingBox();
  const cx=frame.x+frame.width/2,cy=frame.y+frame.height/2;
  await page.mouse.move(cx,cy);
  await page.mouse.down();
  await page.mouse.move(cx-130,cy,{steps:4});
  await page.mouse.up();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  expect(await scrollX()).toBeGreaterThan(x+100);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('Escape');
  await strips.first().click();
  await expect(art).toHaveAttribute('src',/huizao-p05/);
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  expect(await scrollX()).toBe(0);
});

test('P02 shows the full map with four models and loads full-resolution plates on demand',async({page})=>{
  const heavy=[];
  page.on('request',r=>{if(/detail\/syracuse-(map|temple|palace|stairs|metal)\.webp/.test(r.url()))heavy.push(r.url());});
  await show(page,'huizao-comparison');
  await page.locator('article .era-tabs button').nth(3).click();
  const cards=page.locator('.studio-photos .exhibit-card');
  const size=page.viewportSize();
  for (const lang of ['zh','en']) {
    if(lang==='en')await page.locator('#lang-toggle').click();
    for(const [width,height] of [[1366,768],[920,565],[390,844]]){
      await page.setViewportSize({width,height});
      const boxes=await cards.evaluateAll(async figures=>{
        const imgs=figures.map(fig=>fig.querySelector('img'));
        await Promise.all(imgs.map(im=>im.decode()));
        return imgs.map(im=>im.getBoundingClientRect().toJSON());
      });
      const [map,a,b,c,d]=boxes;
      expect(Math.abs(map.width-map.height)).toBeLessThan(1);
      expect(map.width).toBeGreaterThan(a.width);
      if(width>900){
        expect(a.left).toBeGreaterThanOrEqual(map.right);
        expect(Math.abs(a.top-map.top)).toBeLessThan(1);
        expect(Math.abs(c.bottom-map.bottom)).toBeLessThan(1);
      } else expect(a.top).toBeGreaterThanOrEqual(map.bottom);
      for (const [left,right] of [[a,b],[c,d]]) {
        expect(right.left).toBeGreaterThan(left.right);
        expect(Math.abs(right.top-left.top)).toBeLessThan(1);
        expect(Math.abs(left.width-left.height*1.5)).toBeLessThan(1);
      }
    }
  }
  expect(heavy).toEqual([]);
  await page.setViewportSize(size);
  const art=page.locator('#lightbox-img'), pixels=page.locator('#lightbox-pixels');
  for (const [i,name] of ['map','temple','palace','stairs','metal'].entries()) {
    await cards.nth(i).locator('button').click();
    await expect(art).toHaveAttribute('src','assets/img/detail/syracuse-'+name+'.webp');
    expect(await art.evaluate(async im=>{await im.decode();return [im.naturalWidth,im.naturalHeight];})).toEqual(i?[2000,1334]:[5300,5300]);
    if(i===0){
      await pixels.click();
      expect(await art.evaluate(im=>im.offsetWidth)).toBe(5300);
      expect(await art.evaluate(im=>im.parentElement.scrollLeft)).toBeGreaterThan(0);
      await page.locator('#lightbox-zoom').click();
      await expect(pixels).toHaveAttribute('aria-pressed','false');
    }else await expect(pixels).toBeHidden();
    await page.keyboard.press('Escape');
  }
});

test('large front-page images and technical captions stay in a single row',async({page})=>{
  await page.setViewportSize({width:1024,height:768});
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    for(const key of ['huizao-comparison','cnn-anatomy','deepdream-2015','sciarc-nst-triptych','relief-lens','super-resolution-studio','unsupervised','lora-studio','sora']){
      await show(page,key);
      const check=await page.locator('article .slide-header').evaluate(h=>{
        const t=h.querySelector('.slide-title'),lead=h.querySelector('.slide-lead');
        return lead.getBoundingClientRect().left>t.getBoundingClientRect().right &&
          [t,lead].every(x=>x.clientHeight<parseFloat(getComputedStyle(x).lineHeight)*1.1);
      });
      expect(check,key+' '+lang).toBe(true);
      if(key==='deepdream-2015'){
        const controls=page.locator('article .still-btn');
        await expect(controls).toHaveCount(2);
        const main=page.locator('article .sequence-image img');
        for(let i=0;i<2;i++){
          await controls.nth(i).click();
          await expect(main).toHaveAttribute('src',await controls.nth(i).locator('img').getAttribute('src'));
          expect(await main.evaluate(async im=>{
            await im.decode();
            return Math.min(im.clientWidth,im.clientHeight*im.naturalWidth/im.naturalHeight)/im.closest('.slide-body').clientWidth;
          })).toBeGreaterThan(.70);
        }
      }
    }
  }
});

test('online players request nothing on entry and switch sources after interaction',async({page})=>{
  const seen=[];
  await page.route(/^https?:/,async route=>{
    const request=route.request(), url=new URL(request.url());
    if (url.hostname==='127.0.0.1') return route.continue();
    seen.push([url.hostname,request.method()]);
    if (url.hostname==='cdn.openai.com') return route.abort('internetdisconnected');
    return route.fulfill({contentType:'text/html',body:'<title>Player</title>'});
  });
  await show(page,'masterpiece');
  const source=page.locator('.online-picker');
  const frame=page.locator('iframe.online-frame');
  const cue=page.locator('.ai-cue').first();
  expect(seen).toEqual([]);
  await source.selectOption('mux');
  await expect(frame).toHaveCount(0);
  expect(seen).toEqual([]);
  await cue.click();
  await expect(frame).toHaveAttribute('src',/player\.mux\.com.*start-time=56/);
  await source.selectOption('bili');
  await expect(frame).toHaveAttribute('src',/player\.bilibili\.com.*BV1dk4y187k5.*t=56/);
  await show(page,'sora');
  await expect(frame).toHaveCount(0);
  await page.locator('.era-tabs button').nth(3).click();
  await expect(page.locator('.online-film video, .online-film iframe')).toHaveCount(0);
  expect(seen.some(([host])=>host==='cdn.openai.com')).toBe(false);
  await page.locator('.online-film .film-poster').click();
  await expect(frame).toHaveAttribute('src',/BV1vZ42127sb/);
  await page.locator('.era-tabs button').first().click();
  await expect(frame).toHaveCount(0);
  await show(page,'world-model-def');
  await expect(page.locator('article video')).toHaveCount(0);
  expect(seen.some(([host])=>host==='storage.googleapis.com')).toBe(false);
  await expect(page.locator('.film-actions button')).toHaveCount(4);
  await page.locator('.film-actions button').last().click();
  await expect.poll(()=>seen.some(r=>r[0]==='storage.googleapis.com')).toBe(true);
  await expect(page.locator('.film-message')).toBeVisible();
  await expect(page.locator('.online-film .source-link')).toHaveAttribute('href',/deepmind.google/);
  await show(page,'world-model-tracks');
  for(const id of ['genie4','atlas']){
    await page.locator('article .era-tabs button').nth(id==='genie4'?1:2).click();
    const card=page.locator('.online-film[data-film="'+id+'"]');
    await expect(card.locator('.film-poster')).toBeVisible();
    await expect(card.locator('video,iframe')).toHaveCount(0);
    await expect(card.locator('.film-message')).toBeHidden();
  }
});

test('auto selection checks the player host and can recover from an unreachable first choice',async({browser})=>{
  for (const [timezoneId,failFirst,want,film='coke'] of [
    ['Asia/Shanghai',false,'player.bilibili.com'],
    ['Europe/Paris',false,'www.youtube-nocookie.com'],
    ['Europe/Paris',true,'player.mux.com'],
    ['Asia/Shanghai',false,'player.bilibili.com','refik-2019'],
    ['Asia/Shanghai',true,'player.vimeo.com','refik-2019'],
    ['Europe/Paris',false,'player.vimeo.com','refik-2019'],
    ['Europe/Paris',true,'player.bilibili.com','refik-2019']
  ]) {
    const page=await browser.newPage({timezoneId});
    try {
      const requests=[];
      await page.route('**/*',route=>{
        const req=route.request();
        if(req.url()==='https://deck.test/')return route.fulfill({contentType:'text/html',body:'<figure></figure>'});
        const host=new URL(req.url()).hostname;
        requests.push([host,req.method()]);
        if(failFirst && requests.length===1)return route.abort();
        return route.fulfill({contentType:'text/html',body:'<title>Player</title>'});
      });
      await page.goto('https://deck.test/');
      await page.addScriptTag({path:require('node:path').join(__dirname,'../assets/js/online.js')});
      await page.evaluate(film=>window.AI_ART_ONLINE.mount(document.querySelector('figure'),{
        film,title:film,src:'data:,',sourceUrl:film==='coke'?'https://www.youtube.com/watch?v=VGa1imApfdg':'https://player.vimeo.com/video/450313024'
      },false,()=>{}),film);
      expect(requests).toEqual([]);
      await page.locator('.film-poster').click();
      await expect(page.locator('iframe')).toHaveCount(1);
      expect(new URL(await page.locator('iframe').getAttribute('src')).hostname).toBe(want);
      expect(requests.some(([host,method])=>host===want && method==='HEAD')).toBe(true);
    } finally {await page.close();}
  }
});

test('the garden comparison goes straight to Atlas and back to the same crop',async({page})=>{
  await show(page,'blocks');
  const jump=page.locator('.case-jump');
  const tabs=page.locator('.era-tabs button');
  await expect(jump).toHaveAccessibleName(/P47.*Atlas/);
  await tabs.nth(1).click();
  await expect(jump).toHaveCount(0);
  await tabs.first().click();
  await page.locator('.garden-bar button').last().click();
  await expect(page.locator('.garden-position')).toHaveValue('10000');
  await jump.press('Enter');
  await expect(page).toHaveURL(/#s47$/);
  await expect(page.locator('#slide-world-model-tracks [data-tab="atlas"]')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(jump).toBeFocused();
  await expect(jump).toHaveAccessibleName(/P36.*2D/);
  await jump.click();
  await expect(page).toHaveURL(/#s36$/);
  await expect(page.locator('.garden-position')).toHaveValue('10000');
  await page.locator('#lang-toggle').click();
  await page.keyboard.press('m');
  await page.locator('#slide-world-model-tracks .era-tabs button').first().click();
  await expect(page.locator('#slide-world-model-tracks .case-jump')).toHaveCount(0);
  await page.locator('#slide-blocks .case-jump').click();
  await expect(page.locator('#slide-world-model-tracks [data-tab="atlas"]')).toBeInViewport();
  await page.locator('#slide-world-model-tracks .case-jump').click();
  await expect(page.locator('#slide-blocks .garden-position')).toBeInViewport();
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.case-jump:visible')).toHaveCount(0);
});

test('each comparison opens just its paired example without moving the media',async({page})=>{
  const pairs = await page.evaluate(()=>window.AI_ART_PRESO_DECK.comparisons);
  expect(pairs).toHaveLength(7);
  const jump=page.locator('.case-jump');
  for (const [source,target] of pairs) {
    await show(page,source.id);
    if (source.tab) {
      const i=await page.evaluate(({id,tab})=>window.AI_ART_PRESO_DECK.slides.find(s=>s.id===id).zh.tabs.findIndex(t=>t.id===tab),source);
      await page.locator('.era-tabs button').nth(i).click();
    }
    for (const end of [target,source]) {
      await expect(jump).toBeVisible();
      await expect(jump).toHaveAccessibleName(new RegExp(end.label.zh));
      const unchanged=await jump.evaluate(button=>{
        const media=document.querySelector('article .stage-hero-wrap,article:not(:has(.stage-hero-wrap)) .slide-body');
        const slot=document.querySelector('.case-slot');
        const rect=()=>{const {x,y,width,height}=media.getBoundingClientRect();return [x,y,width,height]};
        const before=rect();
        slot.hidden=true;
        const after=rect();
        slot.hidden=false;
        const r=button.getBoundingClientRect();
        return before.every((v,i)=>Math.abs(v-after[i])<1) && r.left>=0 && r.right<=innerWidth+1;
      });
      expect(unchanged,end.id).toBe(true);
      await jump.click();
      const selector='#slide-'+end.id+(end.tab?' [data-tab="'+end.tab+'"]':'');
      await expect(page.locator(selector)).toBeVisible();
    }
  }
});

test('the garden opens at the path and both ends remain reachable by dragging',async({page})=>{
  await show(page,'blocks');
  const image=page.locator('.garden-window'),bar=page.locator('.garden-bar button');
  const centre=()=>page.locator('.garden-position').getAttribute('aria-valuetext');
  await expect.poll(centre).toBe('69%');
  const bounds=await image.boundingBox();
  await page.mouse.move(bounds.x+180,bounds.y+40);
  await page.mouse.down();
  await page.mouse.move(bounds.x+490,bounds.y+40,{steps:8});
  await page.mouse.up();
  expect(parseInt(await centre())).toBeLessThan(69);
  for(const i of [0,2]) {
    await bar.nth(i).click();
    const edges=await image.evaluate(el=>{
      const strip=el.firstElementChild,box=el.getBoundingClientRect();
      return [strip.firstElementChild.getBoundingClientRect().left-box.left,strip.lastElementChild.getBoundingClientRect().right-box.right];
    });
    expect(Math.abs(edges[i/2])).toBeLessThan(1);
  }
  await bar.nth(1).click();
  await expect.poll(centre).toBe('69%');
});

test('P32 keeps the still on tab 1 and both films running across tabs 2 and 3',async({page,isMobile})=>{
  await show(page,'vqgan-clip-venice');
  const tabs=page.locator('article .era-tabs button');
  const frames=page.locator('article .clip-step figure:visible > :first-child');
  const film=page.locator('article [data-film=banana]');
  const still=page.locator('.clip-step:last-child .exhibit-zoom-btn img');
  const turn=page.locator('.clip-step:last-child [data-film="ruy-klein-turn"] video');
  const notes=page.locator('.clip-note');
  await expect(tabs).toHaveCount(3);
  await expect(page.locator('.clip-step figure:visible')).toHaveCount(2);
  await expect(still).toBeVisible();
  await expect(still).toHaveAttribute('src',/venice-vqgan-banana.webp$/);
  await expect(turn).toBeHidden();
  await expect(turn).not.toHaveAttribute('src',/.+/);
  if(!isMobile){
    const a=await frames.first().boundingBox(),b=await frames.last().boundingBox();
    expect(Math.abs(a.height-b.height)).toBeLessThan(1);
    expect(Math.abs(a.y-b.y)).toBeLessThan(1);
  }
  const card=await film.elementHandle();
  const video=film.locator('video');
  if(localMedia){
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
    await video.evaluate(v=>{v.currentTime=9;});
    await expect.poll(()=>video.evaluate(v=>!v.seeking && v.currentTime>=9 && v.playbackRate===1)).toBe(true);
  }
  const shapes=()=>frames.evaluateAll(items=>items.map(el=>el.getBoundingClientRect().toJSON()));
  await tabs.nth(1).click();
  await expect(still).toBeHidden();
  await expect(turn).toBeVisible();
  await expect.poll(()=>turn.evaluate(v=>!v.paused && v.currentTime>0)).toBe(true);
  expect(await turn.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.playbackRate,v.loop,v.muted])).toEqual([320,180,10,1,true,true]);
  if(localMedia){
    await expect.poll(()=>video.evaluate(v=>!v.seeking && v.playbackRate===.5 && v.currentTime<1)).toBe(true);
    await video.evaluate(v=>{v.currentTime=v.duration/4-.25;});
    await expect.poll(()=>video.evaluate(v=>!v.seeking && v.currentTime>0 && v.currentTime<1)).toBe(true);
    await video.evaluate(v=>{v.currentTime=3;});
    await expect.poll(()=>video.evaluate(v=>!v.seeking && v.currentTime>=3)).toBe(true);
  }
  await expect(page.locator('.clip-step figure:visible')).toHaveCount(4);
  await expect(notes.first()).toBeHidden();
  await expect(frames.first().locator('img')).toHaveAttribute('src',/warhol-banana/);
  await expect(frames.nth(2).locator('img')).toHaveAttribute('src',/banana-final/);
  const boxes=await shapes();
  for(const rect of boxes)expect(Math.abs(rect.width-rect.height)).toBeLessThan(1);
  const model=await turn.elementHandle();
  await turn.evaluate(v=>{v.currentTime=5;});
  await expect.poll(()=>model.evaluate(v=>!v.seeking && v.currentTime>5)).toBe(true);
  await tabs.last().click();
  expect(await model.evaluate(v=>v.isConnected && !v.paused && v.currentTime>=5)).toBe(true);
  await expect(page.locator('.clip-note:visible')).toHaveCount(4);
  await expect(notes.nth(1)).toContainText('CLIP');
  expect(await shapes()).toEqual(boxes);
  expect(await card.evaluate(node=>node.isConnected)).toBe(true);
  if(localMedia)expect(await video.evaluate(v=>!v.paused && v.currentTime>=3 && v.playbackRate===.5)).toBe(true);
  await turn.evaluate(v=>{v.currentTime=9.8;});
  await expect.poll(()=>turn.evaluate(v=>!v.paused && v.currentTime<1)).toBe(true);
  await frames.nth(2).click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/banana-final/);
  await page.keyboard.press('Escape');
  await tabs.first().click();
  await expect(still).toBeVisible();
  await expect(turn).toBeHidden();
  await expect.poll(()=>turn.evaluate(v=>v.paused)).toBe(true);
  expect(await card.evaluate(node=>node.isConnected)).toBe(true);
  if(localMedia){
    await video.evaluate(v=>{v.currentTime=9;});
    await expect.poll(()=>video.evaluate(v=>!v.seeking && v.currentTime>9 && v.playbackRate===1)).toBe(true);
  }
});

test('the moving cat belongs to the 3DGS failure example',async({page})=>{
  await show(page,'three-gen-3d');
  await expect(page.locator('article .era-tabs button')).toHaveCount(2);
  await expect(page.locator('[data-tab=points] img').first()).toHaveAttribute('src',/verginese-leica/);
  await expect(page.locator('[data-tab=points] img').last()).toHaveAttribute('src',/verginese-photoscan/);
  await show(page,'splat');
  await page.locator('article .era-tabs button').last().click();
  await expect(page.locator('[data-film=gaussian]')).toBeVisible();
  await expect(page.locator('.slide-lead')).toContainText('猫一直在动');
});

test('local videos start muted, repeat together and stop after navigation',async({page})=>{
  await show(page,'3dgan-fabrication');
  if (!localMedia) {
    const requests=[];
    page.on('request',r=>{if(r.url().includes('/tmp/class-media/'))requests.push(r.url());});
    for (const film of ['tower-assembly','tower-model']) await checkStill(page.locator('[data-film="'+film+'"]'));
    await page.keyboard.press('m');
    await page.locator('#slide-sora').scrollIntoViewIfNeeded();
    // Only bundled films have video elements in the preview, including the hidden P32 model.
    await expect(page.locator('article iframe')).toHaveCount(0);
    expect(await page.locator('article video').evaluateAll(videos=>videos.map(v=>v.dataset.url))).toEqual([
      'assets/media/ruy-klein-turn.mp4','assets/media/energy-model.mp4','assets/media/deep-traffic.mp4'
    ]);
    expect(requests).toEqual([]);
    return;
  }
  const both=page.locator('.two-up-grid video');
  await expect.poll(()=>both.evaluateAll(arr=>arr.length===2 && arr.every(v=>v.muted && v.loop && !v.paused && v.currentTime>.1))).toBe(true);
  const videos=await both.elementHandles();
  await both.first().evaluate(v=>v.currentTime=v.duration-.12);
  await expect.poll(()=>both.first().evaluate(v=>v.currentTime)).toBeLessThan(1);
  await expect(both.last()).toHaveJSProperty('paused',false);
  await show(page,'cover');
  for(const video of videos)expect(await video.evaluate(v=>v.paused)).toBe(true);
  await page.keyboard.press('m');
  await expect(page.locator('.slide-card video[src], .slide-card video source[src]')).toHaveCount(0);
  // In the narrow scroll layout earlier lazy images change the target's Y offset.
  const pair=page.locator('#slide-3dgan-fabrication .two-up-grid');
  await pair.evaluate(async grid=>{
    const above=Array.from(document.images).filter(im=>im.compareDocumentPosition(grid)&Node.DOCUMENT_POSITION_FOLLOWING);
    await Promise.all(above.map(im=>{im.loading='eager';return im.decode();}));
    grid.scrollIntoView({block:'center',behavior:'instant'});
  });
  await expect(pair.locator('video').first()).toBeInViewport();
  await expect(pair.locator('video').last()).toBeInViewport();
  await expect.poll(()=>page.locator('#slide-3dgan-fabrication video').evaluateAll(arr=>arr.filter(x=>!x.paused).length)).toBe(2);
  await page.locator('#slide-cover').scrollIntoViewIfNeeded();
  await expect.poll(()=>page.locator('article video').evaluateAll(arr=>arr.filter(x=>!x.paused).length)).toBe(0);
});

test('resolution cycles up and down and can be paused',async({page})=>{
  await show(page,'biggan-morph');
  await expect(page.locator('.stage-switcher-wrap > .era-bar .era-tabs button').first()).toHaveAttribute('aria-pressed','true');
  const sample=page.locator('.sample-window canvas');
  for(const n of [128,256,512,256,128]) await expect(sample).toHaveAttribute('width',String(n),{timeout:4500});
  await page.locator('.resolution-play').click();
  await expect(page.locator('.resolution-play')).toHaveAttribute('aria-pressed','false');
  await page.locator('.size-copy .era-tabs button').nth(1).click();
  await page.waitForTimeout(2000);
  await expect(sample).toHaveAttribute('width','256');
});

test('only timber and bedrooms auto-reverse and manual selection holds the image',async({page})=>{
  // Exercise both reversals in real order with a shorter interval.
  await page.evaluate(()=>{
    const repeat=window.setInterval.bind(window);
    window.setInterval=(fn,ms,...args)=>repeat(fn,ms===1800?80:ms,...args);
  });
  for(const [id,n] of [['energy-model',10],['carved-rooms',9]]){
    await show(page,id);
    if(id==='energy-model')await page.locator('.era-tabs button').last().click();
    const auto=page.locator('.sequence-play');
    const slider=page.locator('.sequence input');
    await expect(auto).toHaveAttribute('aria-pressed','true');
    await slider.press('Home');
    await page.locator('.still-btn').first().click();
    await expect(auto).toHaveAttribute('aria-pressed','false');
    const queue=await page.evaluate(count=>new Promise(resolve=>{
      const input=document.querySelector('.sequence input');
      const button=document.querySelector('.sequence-play');
      const frames=[Number(input.value)];
      const observer=new MutationObserver(()=>{
        frames.push(Number(input.value));
        if(frames.length===2*count){
          button.click();
          observer.disconnect();
          resolve(frames);
        }
      });
      observer.observe(document.querySelector('.sequence-image img'),{attributes:true,attributeFilter:['src']});
      button.click();
    }),n);
    const order=Array.from({length:n},(_,i)=>i);
    expect(queue).toEqual([...order,...order.slice(0,-1).reverse(),1]);
    await auto.click();
    await slider.press('End');
    await expect(auto).toHaveAttribute('aria-pressed','false');
    await page.waitForTimeout(210);
    await expect(slider).toHaveValue(String(n-1));
    if(id==='energy-model'){
      await page.locator('.era-tabs button').nth(1).click();
      await expect(auto).toHaveCount(0);
    }
  }
});

test('comparison plates use the same image bounds and start captions at the picture edge',async({page})=>{
  for (const size of [[1440,900],[1024,768]]) {
    await page.setViewportSize({width:size[0],height:size[1]});
    for (const [id,tabs] of [['multimodal-web',[0,2,3]],['sciarc-nst-triptych',[0,1]],['3dgan-tower',[null]],['depth-cave-and-print',[0]],['three-gen-3d',[0]],['stable-diffusion',[0]]]) {
      await show(page,id);
      for(const tab of tabs){
        if(tab!==null) await page.locator('.era-tabs button').nth(tab).click();
        const rows=await page.locator('article .exhibit-card').evaluateAll(async figs=>Promise.all(figs.map(async fig=>{
          const im=fig.querySelector('img');
          await im.decode();
          const r=im.getBoundingClientRect(), ratio=im.naturalWidth/im.naturalHeight;
          const h=Math.min(r.height,r.width/ratio), w=h*ratio;
          const label=fig.querySelector('.placard').getBoundingClientRect();
          return {top:r.y+(r.height-h)/2,bottom:r.y+(r.height+h)/2,left:r.x+(r.width-w)/2,caption:label.x};
        })));
        const key=id+' '+tab+' at '+size[0];
        for(const item of rows)expect(Math.abs(item.caption-item.left),key).toBeLessThan(1.5);
        if(rows.length===2){
          for(const edge of ['top','bottom'])expect(Math.abs(rows[0][edge]-rows[1][edge]),key).toBeLessThan(1.5);
        }else{
          const [large,top,bottom]=id==='multimodal-web'?[rows[2],rows[0],rows[1]]:rows;
          expect(Math.abs(top.left-bottom.left),key).toBeLessThan(1.5);
          expect(Math.abs(large.top-top.top),key).toBeLessThan(1.5);
          expect(Math.abs(large.bottom-bottom.bottom),key).toBeLessThan(1.5);
        }
      }
    }
  }
});

test('P51 traces predecessors, branches and technology inputs before the P52 appendix',async({page})=>{
  await show(page,'multimodal-paths');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-problem-map')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  const chart=page.locator('#slide-tech-lineage');
  await expect(chart).toBeVisible();
  await expect(page.locator('#slide-counter')).toHaveText('51 / 52');
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    const nodes=chart.locator('[data-point]');
    await expect(nodes).toHaveCount(134);
    // A horizontal SVG path can have zero bounding-box height even when painted.
    const visibleRoutes=()=>chart.locator('.lineage-route').evaluateAll(groups=>groups.filter(g=>{
      const stroke=g.querySelector('.lineage-stroke');
      return getComputedStyle(g).display!=='none' && +getComputedStyle(g).opacity>0 &&
        getComputedStyle(stroke).stroke!=='none' && stroke.getScreenCTM() && stroke.getTotalLength()>0;
    }).length);
    expect(await visibleRoutes()).toBe(149);
    await expect(chart.locator('.lineage-route.secondary')).toHaveCount(14);
    await expect(chart.locator('.lineage-key span')).toHaveText(lang==='zh'?['延续','借用','同类任务']:['Lineage','Reuse','Similar tasks']);
    const link=chart.locator('[data-from="atlas"][data-to="frameboy"]');
    const style=()=>link.evaluate(g=>[+getComputedStyle(g).opacity,parseFloat(getComputedStyle(g.querySelector('.lineage-stroke')).strokeWidth)]);
    const [opacity,width]=await style();
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);
    await chart.locator('[data-point="atlas"]').click();
    await expect(link).toHaveClass(/direct/);
    const [highlight,weight]=await style();
    expect(highlight).toBe(1);
    expect(weight).toBeGreaterThan(width);
    await expect(chart.locator('[data-from="gan"][data-to="srgan"]')).toHaveClass(/faint/);
    await chart.locator('.lineage-reset').click();
    expect(await style()).toEqual([opacity,width]);
    expect(await visibleRoutes()).toBe(149);
    for(const [id,peer,name] of [['genie3','genie4','Genie 4'],['sora-2','sora','Sora'],['seedance-1','dit-flow','DiT']]){
      await chart.locator('[data-point="'+id+'"]').click();
      await expect(chart.locator('[data-point="'+peer+'"]')).toHaveClass(/lineage-peer/);
      await expect(chart.locator('.lineage-detail')).toContainText(name);
      await expect(chart.locator('.lineage-route')).toHaveCount(149);
      await chart.locator('.lineage-reset').click();
      await expect(chart.locator('.lineage-peer,.lineage-reference')).toHaveCount(0);
    }
    for (const id of ['bert','flownet','flownet-2','ffn-style','fast-video-style','ebm-framework','energy-model','ncsn','gpt1','gpt2','gpt3','chatgpt','gpt4v','gpt4o-gemini15','gpt-63-astra','chatgpt-flamingo','llava','gemini','project-astra',
      'deepseek-r1','o3','codex-agent','nano-pro','qwen-layered','images-2','sam3','sam31','wan22','sora-2','kling4',
      'vggt','vggt-omega','4dgt','tracks-4dgs','cosmos3','sima2','lingbot-world-2','oyster15',
      'matrix-game-2','matrix-game-3','freeze-omni','skydive-neo','moshi','personaplex','ellsa','minicpm-o-45','gpt-live','gpt-live-12','skydive',
      'gpt-image-native','qwen-image-edit','seedance-1','seedance-2','veo-3-1','meshy-75','hunyuan3d-2',
      'marble-atlas','atlas','martel','frameboy','triposr','tripo-h35','hidream-video-11','hidream-a1'])
      await expect(chart.locator('[data-point="'+id+'"]')).toHaveCount(1);
    await expect(chart.locator('.lineage-month')).toHaveCount(24);
    await expect(chart.locator('[data-point="gpt-63-astra"] text')).toHaveText('GPT-6.3 Astra');
    for(const [from,to] of [['clip','llava'],['gemini','project-astra']])
      await expect(chart.locator('.lineage-route.related[data-from="'+from+'"][data-to="'+to+'"]')).toHaveCount(1);
    await expect(chart.locator('.lineage-route.capability[data-from="llava"][data-to="gpt4o-gemini15"]')).toHaveCount(1);
    await expect(chart.locator('.lineage-year').first()).toHaveText('1989');
    await expect(chart.locator('.lineage-year').last()).toHaveText('2026');
    const problems=await chart.evaluate(root=>{
      const misses=[], $=s=>root.querySelector(s);
      const bounds=el=>el.getBoundingClientRect();
      const labels=Array.from(root.querySelectorAll('svg text'));
      for(const [i,a] of labels.entries()){
        const A=bounds(a);
        for(const b of labels.slice(i+1)){
          const B=bounds(b);
          if(Math.min(A.right,B.right)>Math.max(A.left,B.left)+1 &&
             Math.min(A.bottom,B.bottom)>Math.max(A.top,B.top)+1)
            misses.push([a.textContent,b.textContent]);
        }
      }
      for(const g of root.querySelectorAll('[data-point]')){
        const circle=g.querySelector('circle');
        circle.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
        const b=bounds(circle);
        const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        if(!hit||hit.closest('[data-point]')!==g)misses.push('hit '+g.dataset.point);
        g.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        const point=AI_ART_LINEAGE.points.find(x=>x.id===g.dataset.point);
        if($('.lineage-source').href!==point.url || !$('.lineage-detail').textContent.includes(point.year))misses.push('source '+g.dataset.point);
        if(bounds(root.querySelectorAll('.lineage-year')[16]).bottom>bounds(root).bottom+1)misses.push('clip '+g.dataset.point);
        $('.lineage-reset').click();
      }
      return misses;
    });
    expect(problems).toEqual([]);
    const pick=key=>chart.locator('[data-point="'+key+'"]');
    const range=chart.locator('.lineage-range');
    await range.selectOption('roots');
    await expect(pick('bert')).toBeVisible();
    await expect(pick('meshy-75')).toBeHidden();
    await pick('bert').click();
    for(const id of ['transformer','vit'])await expect(pick(id)).not.toHaveClass(/faint/);
    await expect(chart.locator('.lineage-detail')).toContainText('2018.10');
    await pick('flownet').click();
    for(const id of ['flownet-2','fast-video-style','dit-flow','sora'])await expect(pick(id)).not.toHaveClass(/faint/);
    await pick('energy-model').click();
    for(const id of ['ncsn','ddpm','dit-flow'])await expect(pick(id)).not.toHaveClass(/faint/);
    for(const [view,visible,hidden] of [['media','sam31','oyster15'],['space','oyster15','sam31']]){
      await range.selectOption(view);
      await expect(pick(visible)).toBeVisible();
      await expect(pick(hidden)).toBeHidden();
      await expect(pick(hidden)).toHaveAttribute('tabindex','-1');
      await expect(pick('sora-2')).toBeVisible();
      for(const id of ['kling4','gpt-image-native','qwen-image-edit'])await expect(pick(id)).toBeVisible();
      for(const id of ['3dgs','meshy-75','tripo-h35','atlas'])await expect(pick(id)).toBeVisible({visible:view==='space'});
      await expect(chart.locator('.lineage-month')).toHaveCount(24);
      await pick(visible).click();
      await expect(chart.locator('.lineage-detail')).toContainText('2026');
    }
    await chart.locator('.lineage-reset').click();
    await expect(range).toHaveValue('all');
    await chart.locator('.lineage-open').click();
    await expect(chart.locator('[data-point]:not(.faint)')).toHaveCount(89);
    await expect(chart.locator('.lineage-point.with-open')).toHaveCount(89);
    for(const id of ['gan','minimax-h3'])await expect(pick(id)).toHaveClass(/with-open/);
    await expect(pick('sora')).toHaveClass(/faint/);
    await range.selectOption('roots');
    await pick('gan').click();
    await expect(chart.locator('.lineage-repo')).toHaveAttribute('href','https://github.com/goodfeli/adversarial');
    await expect(chart.locator('.lineage-repo')).toContainText('BSD-3-Clause');
    await expect(chart.locator('.lineage-checkpoint')).toBeHidden();
    await range.selectOption('all');
    await expect(chart.locator('.lineage-open')).toHaveAttribute('aria-pressed','true');
    await expect(chart.locator('.lineage-repo')).toBeHidden();
    await expect(pick('minimax-h3')).not.toHaveClass(/faint/);
    await expect(pick('kling4')).toHaveClass(/faint/);
    await pick('minimax-h3').click();
    await expect(chart.locator('.lineage-checkpoint')).toHaveAttribute('href','https://huggingface.co/MiniMaxAI/MiniMax-H3');
    await chart.locator('.lineage-reset').click();
    await pick('gan').click();
    for(const k of ['3d-gan','cyclegan','biggan','srgan'])await expect(pick(k)).not.toHaveClass(/faint/);
    await expect(pick('ddpm')).toHaveClass(/faint/);
    await pick('dit-flow').focus();
    await page.keyboard.press('Enter');
    for(const k of ['ddpm','ldm','transformer','sora'])await expect(pick(k)).not.toHaveClass(/faint/);
    await page.keyboard.press('Escape');
    await expect(chart.locator('.faint')).toHaveCount(0);
    await pick('seedance-2').click();
    for(const id of ['seedance-1','dit-flow','hidream-video-11'])await expect(pick(id)).not.toHaveClass(/faint/);
    await pick('meshy-75').click();
    for(const id of ['hunyuan3d-2','tripo-h35'])await expect(pick(id)).not.toHaveClass(/faint/);
    await expect(chart.locator('.lineage-source')).toHaveAttribute('href','https://www.meshy.ai/blog/meshy-7-5-launch');
    await pick('3dgs').click();
    await expect(pick('colmap')).not.toHaveClass(/faint/);
    await expect(pick('nerf')).toHaveClass(/faint/);
    await pick('atlas').click();
    for(const k of ['marble-atlas','frameboy','martel'])await expect(pick(k)).not.toHaveClass(/faint/);
    await expect(pick('tripo-h35')).toHaveClass(/faint/);
    await pick('martel').click();
    await expect(chart.locator('.lineage-source')).toHaveAttribute('href','https://worldlabs.ai/blog/martel');
    await expect(chart.locator('.lineage-detail')).toContainText('2026.12');
    await chart.locator('.lineage-reset').click();
  }
  await page.setViewportSize({width:2300,height:990});
  for(const view of ['roots','media','space','all']){
    await chart.locator('.lineage-range').selectOption(view);
    await expect.poll(()=>chart.locator('.lineage-view svg').evaluate(svg=>{
      const axis=svg.querySelector('path.lineage-tick').getBoundingClientRect();
      const dot=svg.querySelector('[tabindex="0"] .lineage-circle').getBoundingClientRect();
      return axis.width>innerWidth*.9 && Math.abs(dot.width-dot.height)<.1;
    })).toBe(true);
  }
  await page.setViewportSize({width:390,height:844});
  expect(await chart.locator('.lineage-view').evaluate(e=>e.scrollWidth>e.clientWidth&&document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await chart.locator('[data-point="genie4"]').click();
  await expect(chart.locator('.lineage-detail')).toContainText('2026');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#slide-timeline-appendix')).toBeVisible();
  await expect(page.locator('.tl-node')).toHaveCount(await page.evaluate(()=>AI_ART_PRESO_TIMELINE.nodes.length));
  for (const [term,name] of [['dalle2','DALL·E 2'],['vjepa2','V-JEPA 2'],['Photo Tourism','Photo Tourism'],['colmap','COLMAP'],['vgg','VGG']]) {
    await page.getByRole('searchbox').fill(term);
    await expect(page.locator('.tl-list')).toContainText(name);
  }
});

test('dialogs freeze running films, keep manual pauses and respect the skip link',async({page})=>{
  await show(page,'lora-studio');
  await page.locator('article .era-tabs button').nth(1).click();
  const film=page.locator('[data-film="library-lora"]');
  if (!localMedia) {
    await film.locator('.studio-still').click();
    await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/film-library-lora/);
    await page.keyboard.press('Escape');
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#deck-main')).toBeFocused();
    await expect(page).toHaveURL(/#s39$/);
    return;
  }
  const video=film.locator('video');
  await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
  await film.locator('.film-detail').click();
  await expect(video).toHaveJSProperty('paused',true);
  await page.keyboard.press('Escape');
  await expect(video).toHaveJSProperty('paused',false);
  const frozen=await video.evaluate(v=>{v.pause();return v.currentTime});
  await page.click('#outline-toggle');
  await expect(video).toHaveJSProperty('paused',true);
  await page.click('#outline-close');
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#deck-main')).toBeFocused();
  await expect(page).toHaveURL(/#s39$/);
  await expect(video).toHaveJSProperty('paused',true);
  expect(await video.evaluate(v=>v.currentTime)).toBeCloseTo(frozen,2);
});

test('scroll view keeps the visible chapter, page and language in sync',async({page})=>{
  await page.keyboard.press('m');
  const article=page.locator('#slide-lora-studio');
  await article.evaluate(el=>el.scrollIntoView({block:'center'}));
  await expect(page).toHaveURL(/#s39$/);
  await page.keyboard.press('o');
  await expect(page.locator('.outline-item-btn[aria-current] .outline-index')).toHaveText('39');
  await page.keyboard.press('Escape');
  await page.locator('#lang-toggle').evaluate(b=>b.click());
  const visibleRatio=await article.evaluate(el=>Math.min(1,innerHeight/el.getBoundingClientRect().height));
  await expect(article).toBeInViewport({ratio:.8*visibleRatio});
  await expect(page).toHaveURL(/#s39$/);
  await page.keyboard.press('m');
  await expect(page.locator('article')).toHaveCount(1);
  await expect(article).toBeVisible();
  await expect(page).toHaveURL(/#s39$/);
  expect(await page.evaluate(()=>scrollY)).toBe(0);
});

test('online players are removed when scrolled away and stay off on return',async({page})=>{
  await page.route(/^https?:/,r=>new URL(r.request().url()).hostname==='127.0.0.1' ? r.continue() : r.fulfill({contentType:'text/html',body:'<title>Player</title>'}));
  await show(page,'masterpiece');
  await page.keyboard.press('m');
  const film=page.locator('#slide-masterpiece');
  await film.locator('.online-picker').selectOption('mux');
  await expect(film.locator('iframe')).toHaveCount(0);
  await film.locator('.film-poster').click();
  await expect(film.locator('iframe')).toHaveCount(1);
  await page.locator('#slide-cover').evaluate(el=>el.scrollIntoView());
  await expect(film.locator('iframe')).toHaveCount(0);
  await film.evaluate(el=>el.scrollIntoView());
  await expect(film.locator('.film-poster')).toBeVisible();
  await expect(film.locator('iframe')).toHaveCount(0);
});

test('P24 switches between the film and the making-of cut without overlapping players',async({page})=>{
  await show(page,'deep-hallucination-video');
  const slide=page.locator('#slide-deep-hallucination-video');
  const versions=slide.locator('.film-versions button');
  const card=slide.locator('.film-card');
  const video=slide.locator('video');
  async function selected(id){
    await expect(versions.filter({visible:true})).toHaveCount(2);
    await expect(slide.locator('.film-versions [aria-pressed=true]')).toHaveAttribute('data-film-id',id);
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute('data-film',id);
    if (!localMedia) return checkStill(card);
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute('src','tmp/class-media/'+id+'.mp4');
    await expect.poll(()=>video.evaluate(v=>v.muted && v.loop && !v.paused && v.currentTime>0)).toBe(true);
  }
  async function switchTo(id){
    const old=localMedia && await video.elementHandle();
    await slide.locator('[data-film-id="'+id+'"]').click();
    await selected(id);
    if (old) expect(await old.evaluate(v=>v.paused && !v.hasAttribute('src') && !v.querySelector('source[src]'))).toBe(true);
  }
  await selected('hallucination');
  await expect(versions).toHaveText(['正片','幕前幕后']);
  await switchTo('hallucination-bts');
  await expect(card.locator('.film-poster img')).toHaveAttribute('src',/film-hallucination-bts\.webp$/);
  if (localMedia) {
    // The desktop player hides the cue bar during unobstructed playback.
    await video.evaluate(v=>v.pause());
    await card.locator('.film-actions button').filter({hasText:'05:48'}).click();
    await expect.poll(()=>video.evaluate(v=>!v.paused && !v.seeking && Math.abs(v.currentTime-348)<2)).toBe(true);
    await video.evaluate(v=>v.pause());
  }
  await slide.locator('.era-bar button').click();
  await expect(slide.locator('.overlay-panel')).toBeVisible();
  if (localMedia) await expect(video).toHaveJSProperty('paused',true);
  await page.keyboard.press('Escape');
  await expect(slide.locator('.overlay-panel')).toBeHidden();
  await page.locator('#lang-toggle').click();
  await selected('hallucination-bts');
  await expect(versions).toHaveText(['Film','Behind the scenes']);
  await show(page,'hall-frames');
  await show(page,'deep-hallucination-video');
  await selected('hallucination-bts');
  await switchTo('hallucination');
});

test('P24 explains the doorway motion with P25 stills and preserves manual pauses',async({page})=>{
  for (const [width,height] of [[1280,720],[375,812]]) {
    await page.setViewportSize({width,height});
    await show(page,'deep-hallucination-video');
    const video=page.locator('article video');
    if (localMedia) {
      await expect(video).toHaveJSProperty('paused',false);
      await video.evaluate(v=>v.pause());
    } else await checkStill(page.locator('[data-film=hallucination]'));
    await page.locator('.hero-overlay-stage .era-bar button').click();
    const panel=page.locator('.overlay-panel');
    await expect(panel).toBeVisible();
    expect(await panel.locator('svg image').evaluateAll(items=>items.map(i=>i.getAttribute('href').split('/').pop()))).toEqual(['deep-hallucination-flow.webp','hall-last.webp']);
    expect(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)).toBe(true);
    await panel.locator('.archive-diagram').click();
    await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/photogram-p75/);
    await page.keyboard.press('Escape');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).not.toBeVisible();
    if (localMedia) await expect(video).toHaveJSProperty('paused',true);
    await show(page,'hall-frames');
    await expect(page.locator('article .sequence-image .placard-meta')).toContainText('2019');
  }
});

test('P31 keeps Tripo and the illustration square and aligns their captions',async({page})=>{
  await show(page,'feedforward-3d');
  for (const [width,height] of [[1440,900],[1280,720],[1024,600]]) {
    await page.setViewportSize({width,height});
    const boxes=await page.locator('article .exhibit-zoom-btn,article .film-stage').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(2);
    for(const box of boxes)expect(Math.abs(box.width-box.height)).toBeLessThan(1);
    expect(boxes[0].y).toBeCloseTo(boxes[1].y,1);
    expect(boxes[0].height).toBeCloseTo(boxes[1].height,1);
    const caps=await page.locator('article .placard').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
    expect(caps[0].y).toBeCloseTo(caps[1].y,1);
    for (let i=0;i<2;i++)expect(caps[i].x).toBeCloseTo(boxes[i].x,1);
  }
});

test('small English screens wrap the tree legend and allow horizontal panning inside the chart',async({page})=>{
  await show(page,'tech-lineage');
  await page.click('#lang-toggle');
  for(const width of [320,375,390]) {
    await page.setViewportSize({width,height:812});
    const chart=page.locator('.lineage-view');
    expect(await chart.evaluate(e=>e.scrollWidth>e.clientWidth&&document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(e.closest('.deck-stage')).touchAction==='auto')).toBe(true);
    await chart.locator('[data-point=genie4]').click();
    await expect(page.locator('.lineage-detail')).toContainText('2026');
    await page.locator('.lineage-reset').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test('P50 filters cases in place and opens the numbered slide for each leaf',async({page,isMobile})=>{
  await show(page,'problem-map');
  const tree=page.locator('#slide-problem-map');
  const work=tree.locator('.pm-key-work'),obs=tree.locator('.pm-key-obs');
  const lit=tree.locator('.pm-leaf:not(.faint)');
  const leaves=tree.locator('.pm-leaf');
  const geometry=()=>leaves.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-leaf')+' '+n.querySelector('.pm-hit').getAttribute('y')));
  const before=await geometry();
  await expect(tree.locator('.pm-key button')).toHaveText(['工作室作品','课堂观察']);
  if(isMobile) await work.tap();
  else await work.press('Space');
  await expect(work).toHaveAttribute('aria-pressed','true');
  await expect(obs).toHaveAttribute('aria-pressed','false');
  await expect(tree.locator('.pm-leaf-work:not(.faint)')).toHaveCount(18);
  await expect(tree.locator('.pm-leaf-obs.faint')).toHaveCount(14);
  await expect(tree.locator('.pm-leaf-edge.active')).toHaveCount(18);
  await page.locator('#lang-toggle').click();
  await expect(tree.locator('.pm-key button')).toHaveText(['Studio work','Observation']);
  await expect(work).toHaveAttribute('aria-pressed','true');
  await obs.press('Enter');
  await expect(tree.locator('.pm-leaf-obs:not(.faint)')).toHaveCount(14);
  await expect(tree.locator('.pm-leaf-work.faint')).toHaveCount(18);
  await expect(tree.locator('.pm-leaf-edge.active')).toHaveCount(14);
  expect(await geometry()).toEqual(before);
  await tree.locator('.pm-problem[data-problem="video"]').click();
  await expect(lit).toHaveCount(1);
  await expect(lit).toHaveAttribute('data-leaf','l-tokyo');
  await work.click();
  await expect(lit).toHaveCount(2);
  await expect(lit.locator('.pm-leaf-page')).toHaveText(['P23–25','P43']);
  await work.click();
  await expect(lit).toHaveCount(3);
  await tree.locator('.pm-reset').click();
  await expect(tree.locator('.faint')).toHaveCount(0);
  await work.click();
  await tree.locator('.pm-problem[data-problem="recognition"]').click();
  await expect(work).toHaveAttribute('aria-pressed','false');
  await expect(lit).toHaveCount(2);
  await obs.click();
  await obs.press('Escape');
  await expect(tree.locator('.faint')).toHaveCount(0);
  await expect(tree.locator('.pm-reset')).toHaveAttribute('aria-pressed','true');

  // Exercise all 32 real click handlers with a navigation recorder so this
  // check does not mount dozens of unrelated videos or interrupt playback.
  const result=await tree.evaluate(root=>{
    const slides=window.AI_ART_PRESO_DECK.slides;
    const box=document.createElement('div'),covered=new Set(),bad=[];
    let target;
    window.AI_ART_PROBLEMS.mount(box,true,{
      slides,timeline:window.AI_ART_PRESO_TIMELINE,onGoSlide:i=>{target=i;}
    });
    const cases=root.querySelectorAll('.pm-leaf');
    for(const leaf of cases){
      const label=leaf.querySelector('.pm-leaf-page').textContent.trim();
      const pages=label.slice(1).split(',').flatMap(range=>{
        const [start,end=start]=range.split('–').map(Number);
        return Array.from({length:end-start+1},(_,i)=>start+i);
      });
      pages.forEach(n=>covered.add(n));
      target=null;
      const id=leaf.dataset.leaf;
      box.querySelector('.pm-leaf[data-leaf="'+id+'"]').dispatchEvent(new MouseEvent('click'));
      const open=box.querySelector('.pm-action');
      open.click();
      if(slides[target]?.id!==leaf.dataset.slide || !pages.includes(target+1) ||
         !open.textContent.includes('P'+String(target+1).padStart(2,'0'))) bad.push([id,label,target]);
      const destinations=[target+1];
      for (const extra of box.querySelectorAll('.pm-action[data-page]')) {
        extra.click();
        if(extra.textContent!=='P'+String(target+1).padStart(2,'0'))bad.push([id,label,target]);
        destinations.push(target+1);
      }
      if(destinations.sort((a,b)=>a-b).join()!==pages.join())bad.push([label,destinations]);
    }
    return {count:cases.length,covered:[...covered].sort((a,b)=>a-b),bad};
  });
  expect(result).toEqual({count:32,covered:Array.from({length:48},(_,i)=>i+2),bad:[]});
  for (const [leaf,tab] of [['l-syracuse','syracuse'],['l-xinchang','full'],['l-tokyo','film'],['l-veo','work']]) {
    await tree.locator('.pm-leaf[data-leaf="'+leaf+'"]').click();
    await tree.locator('.pm-action').first().click();
    await expect(page.locator('article [data-tab="'+tab+'"]')).toBeVisible();
    await show(page,'problem-map');
  }
});

test('P50 draws a left-to-right tree of problems, studio works and observations',async({page})=>{
  await show(page,'problem-map');
  const tree=page.locator('#slide-problem-map');
  await expect(page.locator('#slide-counter')).toHaveText('50 / 52');
  for(const lang of ['zh','en']){
    if(lang==='en')await page.locator('#lang-toggle').click();
    await page.setViewportSize({width:1440,height:900});
    await expect(tree.locator('.pm-domain')).toHaveCount(3);
    await expect(tree.locator('.pm-problem')).toHaveCount(9);
    await expect(tree.locator('.pm-leaf')).toHaveCount(32);
    await expect(tree.locator('.pm-band-title')).toContainText(lang==='zh'?'不变性与等变性':'invariance');
    const issues=await tree.evaluate(root=>{
      const misses=[],bounds=el=>el.getBoundingClientRect();
      const texts=Array.from(root.querySelectorAll('svg text'));
      for(const [i,a] of texts.entries()){
        const A=bounds(a);
        for(const b of texts.slice(i+1)){
          const B=bounds(b);
          if(Math.min(A.right,B.right)>Math.max(A.left,B.left)+1 &&
             Math.min(A.bottom,B.bottom)>Math.max(A.top,B.top)+1)
            misses.push(['overlap',a.textContent,b.textContent]);
        }
      }
      const domX=bounds(root.querySelector('.pm-dom-title')).left;
      const probX=bounds(root.querySelector('.pm-prob-label')).left;
      const evoX=bounds(root.querySelector('.pm-evo')).left;
      const leafX=bounds(root.querySelector('.pm-leaf-label')).left;
      if(!(domX<probX && probX<evoX && evoX<leafX)) misses.push(['order',domX,probX,evoX,leafX]);
      const bodyBox=bounds(root.querySelector('.slide-body'));
      for(const g of root.querySelectorAll('.pm-problem,.pm-leaf')){
        const shape=g.querySelector('circle,polygon');
        shape.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
        const b=bounds(shape);
        const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        if(!hit||hit.closest('.pm-node')!==g) misses.push(['hit',g.dataset.problem||g.dataset.leaf]);
        if(b.bottom>bodyBox.bottom+2) misses.push(['clip',g.dataset.problem||g.dataset.leaf]);
      }
      return misses;
    });
    expect(issues,lang).toEqual([]);
  }
  await page.locator('#lang-toggle').click();
  await page.setViewportSize({width:1440,height:900});
  await tree.locator('.pm-problem[data-problem="video"]').click();
  await expect(tree.locator('.pm-problem[data-problem="video"]')).toHaveAttribute('aria-pressed','true');
  await expect(tree.locator('.pm-leaf[data-leaf="l-hall"]')).not.toHaveClass(/faint/);
  await expect(tree.locator('.pm-leaf[data-leaf="l-sam"]')).toHaveClass(/faint/);
  await expect(tree.locator('.pm-detail')).toContainText('不变性与等变性');
  await tree.getByRole('button',{name:/在技术谱系查看/}).click();
  const chart=page.locator('#slide-tech-lineage');
  await expect(chart).toBeVisible();
  await expect(chart.locator('.lineage-problem-select')).toHaveValue('video');
  await show(page,'problem-map');
  await tree.getByRole('button',{name:/在年表筛选/}).click();
  await expect(page.locator('#slide-timeline-appendix')).toBeVisible();
  await expect(page.locator('.tl-node')).toHaveCount(20);
  await show(page,'problem-map');
  await tree.locator('.pm-leaf[data-leaf="l-hall"]').click();
  await expect(tree.locator('.pm-detail')).toContainText('Deep Hallucination');
  await expect(tree.locator('.pm-kind-tag')).toHaveText('工作室作品');
  await tree.getByRole('button',{name:/打开 P24/}).click();
  await expect(page.locator('#slide-deep-hallucination-video')).toBeVisible();
  await show(page,'problem-map');
  await tree.locator('.pm-leaf[data-leaf="l-hall"]').focus();
  await page.keyboard.press('Escape');
  await expect(tree.locator('.faint')).toHaveCount(0);
  await tree.locator('.pm-problem[data-problem="control"]').click();
  await tree.locator('.pm-reset').click();
  await expect(tree.locator('.faint')).toHaveCount(0);
  await page.locator('#lang-toggle').click();
  for(const width of [390,320]){
    await page.setViewportSize({width,height:812});
    const ok=await tree.locator('.pm-view').evaluate(e=>e.scrollWidth>e.clientWidth&&document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(e.closest('.deck-stage')).touchAction==='auto');
    expect(ok,'mobile '+width).toBe(true);
  }
});

test('narrow outline keeps keyboard focus and explains an empty result',async({page})=>{
  await page.setViewportSize({width:320,height:640});
  const outline=page.locator('#outline-body');
  const modes=outline.locator('.outline-mode-tabs button');
  const search=outline.locator('.outline-search');
  const feedback=outline.getByRole('status');
  for(const english of [false,true]){
    if(english)await page.locator('#lang-toggle').click();
    await page.keyboard.press('o');
    await expect(outline).toBeVisible();
    const mode=english?modes.first():modes.last();
    await mode.focus();
    await page.keyboard.press('Enter');
    await expect(mode).toBeFocused();
    await expect(mode).toHaveAttribute('aria-pressed','true');
    if(english)await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(search).toBeFocused();
    expect(await outline.locator('.outline-list').evaluateAll(nodes=>
      nodes.every(list=>list.scrollWidth<=list.clientWidth+1))).toBe(true);
    await search.fill('no-such-lecture');
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText(english?'No matching slides':'没有找到');
    await search.fill('P08');
    await expect(feedback).toHaveText(english?'1 matching slide':'找到 1 页');
    await expect(outline.locator('.outline-index')).toHaveText(['08']);
    await page.locator('#outline-close').click();
  }
});

test('outline search prioritizes page numbers over dates in both grouping modes',async({page})=>{
  const search=page.locator('.outline-search');
  const matches=page.locator('.outline-item-btn .outline-index');
  await page.locator('#outline-toggle').click();
  await search.fill('20');
  await expect(matches).toHaveText(['20']);
  await search.press('Enter');
  await expect(page).toHaveURL(/#s20$/);
  await page.locator('#outline-toggle').click();
  await expect(search).toHaveValue('');
  await search.fill('GAN');
  await expect(matches).toContainText(['12','13','14']);
  await page.locator('.outline-mode-tabs button').last().click();
  await expect(search).toHaveValue('GAN');
  await search.fill('2019');
  await expect(matches).toContainText(['05']);
  await search.fill('P05');
  await expect(matches).toHaveText(['05']);
  await search.press('Enter');
  await expect(page).toHaveURL(/#s5$/);
});

test('headers name their problem and the outline can group by problem',async({page})=>{
  await show(page,'sora');
  const pill=page.locator('#slide-sora .problem-pill');
  await expect(pill).toHaveText('问题 · 视频生成');
  await pill.click();
  await expect(page.locator('#slide-problem-map')).toBeVisible();
  await expect(page.locator('#slide-problem-map .pm-problem[data-problem="video"]')).toHaveAttribute('aria-pressed','true');
  await page.keyboard.press('o');
  const modes=page.locator('.outline-mode-tabs button');
  const titles=page.locator('.outline-act-title');
  await expect(modes.first()).toHaveAttribute('aria-pressed','true');
  await expect(titles).toHaveCount(7);
  await expect(titles).toHaveText([
    '01 · 图像与观看','02 · 生成图像','03 · 深度与影像','04 · 三维重建',
    '05 · 图文与扩散','06 · 生成视频','07 · 世界模型'
  ]);
  await modes.last().click();
  await expect(titles).toHaveCount(10);
  await expect(titles.nth(7)).toContainText('视频生成');
  await modes.first().click();
  await expect(titles).toHaveCount(7);
});

test('P51 filters the lineage chart by problem',async({page})=>{
  await show(page,'tech-lineage');
  const chart=page.locator('#slide-tech-lineage');
  const select=chart.locator('.lineage-problem-select');
  const faint=key=>expect(chart.locator('[data-point="'+key+'"]'));
  const route=(a,b)=>chart.locator('[data-from="'+a+'"][data-to="'+b+'"]');
  const colors=await chart.evaluate(root=>{
    const color=id=>getComputedStyle(root.querySelector('[data-point="'+id+'"] .lineage-circle')).stroke;
    const tag=lane=>getComputedStyle(root.querySelector('.lineage-tag[data-lane="'+lane+'"] text')).fill;
    return [[tag('perception'),color('vit'),color('clip'),color('sam'),color('unet')],
      [tag('generation'),color('deepdream'),color('nst'),color('gan'),color('ddpm'),color('controlnet-lora')],
      [tag('time'),color('flownet'),color('sora')],[tag('spatial'),color('nerf'),color('3dgs')],
      [tag('synthesis'),color('3d-gan'),color('tripo-h35'),color('atlas')]];
  });
  for(const row of colors)expect(new Set(row).size).toBe(1);
  expect(new Set(colors.map(row=>row[0])).size).toBe(5);
  await expect(chart.locator('.lineage-tag[data-lane="perception"]:visible')).toHaveText('二维识别');
  await expect(chart.locator('.lineage-tag[data-lane="generation"]:visible')).toHaveText('二维生成');
  await expect(chart.locator('.lineage-tag[data-lane="time"]')).toHaveText('视频与运动');
  await expect(chart.locator('.lineage-tag').filter({hasText:/图像识别与风格|对抗生成|扩散与控制|三维高斯/})).toHaveCount(0);
  await select.selectOption('recognition');
  await faint('bert').not.toHaveClass(/faint/);
  await expect(route('transformer','vit')).toHaveCount(0);
  await expect(route('transformer','bert')).toHaveClass(/active/);
  await expect(route('bert','vit')).toHaveClass(/active/);
  await chart.locator('[data-point="transformer"]').click();
  await expect(route('transformer','clip')).toHaveCount(0);
  await expect(route('transformer','bert')).toHaveClass(/direct/);
  await expect(route('bert','vit')).toHaveClass(/active/);
  await expect(route('vit','clip')).toHaveClass(/active/);
  await select.selectOption('duplex');
  await expect(chart.locator('[data-point]:not(.faint)')).toHaveCount(9);
  await faint('skydive').not.toHaveClass(/faint/);
  await chart.locator('[data-point="skydive"]').click();
  await expect(chart.locator('.lineage-source')).toHaveAttribute('href','https://openai.com/index/meet-skydive/');
  await expect(chart.locator('.lineage-detail')).toContainText('再往左一点');
  await select.selectOption('video');
  await faint('sora').not.toHaveClass(/faint/);
  await faint('gan').toHaveClass(/faint/);
  await expect(chart.locator('.lineage-detail')).toContainText('视频生成');
  await chart.locator('[data-point="sora"]').click();
  await expect(select).toHaveValue('all');
  await expect(chart.locator('.lineage-role-tag')).toContainText('问题提出 · 视频生成');
  await select.selectOption('image-to-text');
  await faint('clip').not.toHaveClass(/faint/);
  await faint('transformer').not.toHaveClass(/faint/);
  await faint('gan').toHaveClass(/faint/);
  await select.focus();
  await page.keyboard.press('Escape');
  await expect(select).toHaveValue('all');
  await expect(chart.locator('.faint')).toHaveCount(0);
  await chart.locator('.lineage-range').selectOption('media');
  await expect(chart.locator('.lineage-tag[data-lane="perception"]:visible')).toHaveText('二维识别');
  await expect(chart.locator('.lineage-tag[data-lane="generation"]:visible')).toHaveText('二维生成');
  await select.selectOption('world');
  for(const id of ['atlas','martel','frameboy','hidream-a1','matrix-game-2','matrix-game-3']){
    await faint(id).toBeVisible();
    await faint(id).not.toHaveClass(/faint/);
  }
  await faint('hidream-video-11').toHaveClass(/faint/);
  for(const [group,n,example,other,label] of [
    ['recognition-2d',12,'vit','nst','二维识别'],['generation-2d',28,'cyclegan','3d-gan','二维生成'],
    ['reconstruction-3d',13,'3dgs','tripo-h35','三维重建'],['generation-3d',9,'atlas','nerf','三维生成']
  ]){
    await select.selectOption(group);
    await expect(chart.locator('[data-point]:not(.faint)')).toHaveCount(n);
    await faint(example).not.toHaveClass(/faint/);
    await faint(other).toHaveClass(/faint/);
    await chart.locator('[data-point="'+example+'"]').click();
    await expect(chart.locator('.lineage-role-tag')).toContainText(label);
  }
  await select.selectOption('depth-3d');
  for(const id of ['triposr','tripo-h35','atlas','martel'])await faint(id).not.toHaveClass(/faint/);
  await chart.locator('.lineage-range').selectOption('space');
  await select.selectOption('image-to-text');
  await faint('astra-blender').toBeVisible();
  await faint('astra-blender').not.toHaveClass(/faint/);
  await select.selectOption('text-to-image');
  await faint('nano-3').not.toHaveClass(/faint/);
  await chart.locator('.lineage-reset').click();
  await expect(select).toHaveValue('all');
  await expect(chart.locator('.faint')).toHaveCount(0);
});

test('P52 filters the timeline by problem, origin and consistency',async({page})=>{
  await show(page,'timeline-appendix');
  const toolbar=page.locator('.tl-toolbar');
  const nodes=page.locator('.tl-node');
  await toolbar.locator('.tl-open').click();
  await expect(nodes).toHaveCount(89);
  await expect(nodes.locator('.tl-implementation')).toHaveCount(49);
  await expect(nodes.locator('.tl-release:not(.tl-implementation)')).toHaveCount(40);
  await expect(page.locator('[data-technology="3dgs"] .tl-implementation a')).toHaveAttribute('href','https://github.com/nerfstudio-project/gsplat');
  await expect(toolbar.locator('.tl-open')).toHaveAttribute('aria-pressed','true');
  await toolbar.locator('button').last().click();
  await toolbar.locator('select').first().selectOption('duplex');
  await expect(nodes).toHaveCount(9);
  await page.getByRole('searchbox').fill('P51 full duplex');
  await expect(nodes).toHaveCount(9);
  await expect(nodes.filter({hasText:'Skydive'})).toHaveCount(2);
  await toolbar.locator('.tl-open').click();
  await expect(nodes).toHaveCount(5);
  await expect(page.locator('[data-technology="skydive-neo"] .tl-release')).toContainText('CC0');
  await toolbar.locator('button').last().click();
  await toolbar.locator('select').first().selectOption('video');
  await expect(nodes).toHaveCount(20);
  await toolbar.locator('.tl-open').click();
  await expect(nodes).toHaveCount(8);
  await expect(nodes.filter({hasText:'MiniMax H3'}).locator('.tl-release')).toContainText('地区限制');
  await toolbar.locator('.tl-open').click();
  await toolbar.getByRole('button',{name:'只看问题提出'}).click();
  await expect(nodes).toHaveCount(4);
  await expect(nodes.first().locator('.is-origin')).toBeVisible();
  await page.getByRole('searchbox').fill('flownet');
  await expect(nodes).toHaveCount(1);
  await toolbar.locator('button').last().click();
  await expect(nodes).toHaveCount(await page.evaluate(()=>AI_ART_PRESO_TIMELINE.nodes.length));
  for(const label of ['Project Astra','GPT-6 Astra','GPT-6.3 Astra','LLaVA','Tripo H3.5','HiDream-O1-Video-1.1','Martel']) {
    await page.getByRole('searchbox').fill(label);
    await expect(nodes.filter({hasText:label})).toHaveCount(1);
  }
  const consistent=await page.evaluate(()=>AI_ART_PRESO_TIMELINE.nodes.filter(n=>n.consistency).length);
  await page.getByRole('searchbox').fill('invariance');
  await expect(nodes).toHaveCount(consistent);
  await page.getByRole('searchbox').fill('多图一致性');
  await expect(nodes).toHaveCount(consistent);
});

test('P52 opens the correct example, year or lineage point',async({page})=>{
  const search=page.getByRole('searchbox');
  const link=(key,label)=>page.locator('[data-technology="'+key+'"] .tl-page').filter({hasText:label});
  await show(page,'timeline-appendix');
  await search.fill('P49 LoRA');
  await expect(page.locator('.tl-node')).toHaveCount(2);
  await expect(page.locator('.tl-pick')).toHaveCount(0);
  await link('lora-sd','P49').click();
  await expect(page.locator('[data-era="2023"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#slide-multimodal-paths .two-up-grid')).toBeVisible();
  await show(page,'timeline-appendix');
  await search.fill('P49 Atlas');
  await link('atlas','P49').click();
  await expect(page.locator('.paths-frame svg')).toHaveAttribute('data-year','2026');
  await show(page,'timeline-appendix');
  await search.fill('P51 MiniMax H3');
  await link('minimax-h3','P51').click();
  const selected=page.locator('[data-point="minimax-h3"]');
  await expect(selected).toHaveAttribute('aria-pressed','true');
  await expect(selected).toBeInViewport();
  await page.locator('#lang-toggle').click();
  await expect(selected).toHaveAttribute('aria-pressed','true');
});

test('P52 indexes related pages and all annual map options, and opens the right year',async({page})=>{
  await show(page,'timeline-appendix');
  const search=page.getByRole('searchbox');
  const list=page.locator('.tl-list');
  await expect(list.locator('.tl-picks')).toHaveCount(12);
  await expect(list.locator('.tl-pick')).toHaveCount(await page.evaluate(()=>AI_ART_PRESO_TIMELINE.selections.length));
  for(const [term,n] of [['二维识别',12],['二维生成',28],['三维重建',13],['三维生成',9],['视频与运动',16]]){
    await search.fill('P51 '+term);
    await expect(list.locator('.tl-node')).toHaveCount(n);
  }
  await search.fill('P51 动作驱动视频生成');
  await expect(list.locator('.tl-node')).toHaveCount(13);
  await search.fill('P51 FFN');
  await expect(list.locator('.tl-node')).toHaveCount(3);
  await search.fill('P11 SwinIR');
  await expect(list.locator('.tl-node')).toHaveCount(1);
  await expect(list.locator('.tl-page').filter({hasText:'P11'})).toBeVisible();
  await search.fill('P49 豆包音乐');
  await expect(list.locator('.tl-pick')).toHaveCount(1);
  await expect(list.getByRole('link',{name:/Doubao Music/})).toBeVisible();
  await search.fill('P49 Paraformer');
  await expect(list.getByRole('link',{name:/Paraformer/})).toHaveAttribute('href','https://arxiv.org/abs/2305.11013');
  await list.locator('.tl-picks .tl-page').click();
  await expect(page.locator('.paths-frame svg')).toHaveAttribute('data-year','2023');
});

test('P05 switches ink and paper with the system and the theme button, including the lightbox',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await show(page,'sketch-rnn');
  const board=page.locator('.bird-board');
  const layer=board.locator('.bird-layer:visible');
  const thumbs=page.locator('.bird-grid img');
  const theme=page.locator('#theme-toggle');
  const zoom=page.locator('#lightbox-img');
  await expect(thumbs).toHaveCount(9);
  await thumbs.first().click();
  async function checkDrawing(light){
    const filter=light?'invert(1)':'none';
    await expect(board.locator('.bird-seed')).toHaveCSS('filter',filter);
    await expect(layer).toHaveCSS('filter',filter);
    await expect(layer).toHaveCSS('mix-blend-mode',light?'darken':'lighten');
    await expect(board).toHaveCSS('background-color',light?'rgb(251, 250, 246)':'rgb(30, 29, 26)');
    expect(await thumbs.evaluateAll(imgs=>imgs.map(img=>getComputedStyle(img).filter))).toEqual(Array(9).fill(filter));
  }
  await checkDrawing(true);
  await theme.click();
  await checkDrawing(false);
  await theme.click();
  await checkDrawing(true);
  await board.click();
  await expect(zoom).toHaveAttribute('src',/sketch-bird-1\.webp$/);
  await expect(zoom).toHaveCSS('filter','invert(1)');
  await page.emulateMedia({colorScheme:'dark'});
  await expect(zoom).toHaveCSS('filter','none');
  await page.keyboard.press('Escape');
  await checkDrawing(false);
  await page.emulateMedia({colorScheme:'light'});
  await checkDrawing(true);
});

test('Sketch-RNN holds the seed for an extra second and overlays all nine drawings',async({page})=>{
  await page.clock.install();
  await show(page,'sketch-rnn');
  const board=page.locator('.bird-board');
  const first=page.locator('article .era-tabs button').first();
  const toggle=page.locator('.bird-play');
  const nine=page.locator('.bird-grid button');
  const layer=board.locator('.bird-layer:visible');
  await expect(nine).toHaveCount(9);
  await expect(board.locator('.bird-seed')).toHaveAttribute('src',/sketch-bird-0.webp$/);
  await expect(layer).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  const rect=await board.locator('.bird-seed').boundingBox();
  await page.clock.fastForward(2100);
  await expect(layer).toHaveCount(0);
  await page.clock.fastForward(750);
  for(let i=0;i<9;i++){
    await expect(nine.nth(i)).toHaveAttribute('aria-pressed','true');
    await expect(layer).toHaveCount(1);
    expect(await layer.boundingBox()).toEqual(rect);
    await expect(layer).toHaveAttribute('src','assets/img/works/sketch-bird-'+(i+1)+'.webp');
    await page.clock.fastForward(1800);
  }
  await expect(layer).toHaveCount(0);
  await nine.last().click();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await page.clock.fastForward(4000);
  await expect(layer).toHaveAttribute('src',/sketch-bird-9.webp$/);
  await board.click();
  await expect(page.locator('#lightbox-img')).toHaveAttribute('src',/sketch-bird-9.webp$/);
  await page.keyboard.press('Escape');
  await first.click();
  await expect(layer).toHaveCount(0);
  await toggle.click();
  await page.clock.fastForward(2850);
  await expect(nine.first()).toHaveAttribute('aria-pressed','true');
});

test('short studio studies advance only within their own group on real playback end',async({page})=>{
  const groups=[['biggan-morph','ganbreeder','ganbreeder-flow']];
  if(localMedia) groups.push(['splat','capture','gaussian'],['sora','sora-wood','hailuo-scale']);
  for(const [id,first,second] of groups){
    await show(page,id);
    if(id==='biggan-morph')await page.locator('article .stage-switcher-wrap > .era-bar button').nth(1).click();
    const active=page.locator('article .film-card:visible');
    for(const [from,to] of [[first,second],[second,first]]){
      await expect(active).toHaveAttribute('data-film',from);
      const video=active.locator('video');
      await expect.poll(()=>video.evaluate(v=>v.muted&&!v.loop&&!v.paused&&v.currentTime>0)).toBe(true);
      await video.evaluate(v=>{
        v.pause();
        // The local HTTP preview may not have buffered the last GOP yet.
        // On a server without byte ranges, play through instead of assuming a seek worked.
        v.playbackRate=16;
        if(v.seekable.length && v.seekable.end(0)>v.duration-.25)v.currentTime=v.duration-.25;
      });
      await expect.poll(()=>video.evaluate(v=>!v.seeking&&v.paused)).toBe(true);
      await expect(active).toHaveAttribute('data-film',from);
      await video.evaluate(v=>v.play());
      await expect(active).toHaveAttribute('data-film',to,{timeout:12000});
      await expect(page.locator('article iframe,.online-film')).toHaveCount(0);
    }
  }
});

test('P17 keeps the tabs and square media in place across all three views',async({page})=>{
  await show(page,'biggan-morph');
  const tabs=page.locator('#slide-biggan-morph .era-bar .era-tabs button');
  for(const lang of ['zh','en']){
    if(lang==='en') await page.locator('#lang-toggle').click();
    for(const [width,height] of [[1440,900],[920,565],[768,1024],[390,844]]){
      await page.setViewportSize({width,height});
      let reference;
      for(const i of [0,1,2,0]){
        await tabs.nth(i).evaluate(button=>button.click());
        const {rects,overflow}=await page.locator('#slide-biggan-morph').evaluate(article=>{
          const rects=['.slide-title','.era-bar .era-tabs','.sample-window canvas,.film-stage','.size-copy,.breeder-grid'].map(sel=>{
            const box=article.querySelector(sel).getBoundingClientRect();
            return [box.left,box.top+scrollY,box.width,box.height];
          });
          const side=article.querySelector('.size-copy');
          return {rects,overflow:side && side.scrollHeight>side.clientHeight+2};
        });
        expect(overflow).toBeFalsy();
        expect(rects[2][2]).toBeGreaterThan(150);
        expect(Math.abs(rects[2][2]-rects[2][3])).toBeLessThan(1);
        reference ||= rects;
        for(const [j,rect] of rects.entries()){
          if(j===3 && width<=900) continue;
          for(const [k,value] of rect.entries()){
            expect(Math.abs(value-reference[j][k]),[lang,width,i,j,k].join('/')).toBeLessThan(1);
          }
        }
      }
    }
  }
});

test('P17 follows all six groups of keyframes from the first GANbreeder film',async({page})=>{
  await show(page,'biggan-morph');
  const film=page.locator('.thesis-breeder video');
  const slides=page.locator('.stage-switcher-wrap > .era-bar .era-tabs button');
  await expect(slides).toHaveText(['分辨率与显存','变化太大的像素流动','关键帧相近的像素流动']);
  await slides.nth(1).click();
  await expect(film).toHaveAttribute('data-url','assets/media/ganbreeder.mp4');
  await expect.poll(()=>film.evaluate(v=>v.duration)).toBe(100);
  await expect(film).toHaveJSProperty('muted',true);
  await expect(film).toHaveJSProperty('loop',false);
  await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  const keys=page.locator('.breeder-grid .key-tile');
  const chosen=page.locator('.key-tile[aria-pressed="true"]');
  const range=page.locator('.key-range');
  await expect(range).toHaveText('001–024 / 142');
  await expect(keys).toHaveCount(24);
  await keys.nth(2).click();
  await expect(chosen).toHaveAttribute('data-frame','15');
  await expect.poll(()=>film.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?v.currentTime:-1)).toBeCloseTo(1.55,3);
  const previous=page.locator('.key-pages button').first();
  const next=page.locator('.key-pages button').last();
  for (const n of [170,339,508,678,847]) {
    await next.click();
    await expect(chosen).toHaveAttribute('data-frame',String(n));
    await expect.poll(()=>film.evaluate(v=>v.paused&&!v.seeking?v.currentTime:-1)).toBeCloseTo((n+.5)/10,3);
  }
  await expect(range).toHaveText('121–142 / 142');
  await expect(keys).toHaveCount(22);
  await keys.last().click();
  await expect(chosen).toHaveAttribute('data-frame','995');
  await next.click();
  await expect(chosen).toHaveAttribute('data-frame','0');
  await previous.click();
  await expect(range).toHaveText('121–142 / 142');
  await film.evaluate(v=>{v.currentTime=16.85;});
  await expect(chosen).toHaveAttribute('data-frame','163');
  await film.evaluate(v=>v.play());
  await expect(chosen).toHaveAttribute('data-frame','170');
  await expect(range).toHaveText('025–048 / 142');
  await slides.nth(2).click();
  await expect(page.locator('.key-pages')).toHaveCount(0);
  await expect(page.locator('.key-tile')).toHaveCount(0);
});

test('P17 GANbreeder flow pauses on the seventh image and switches back to the original film',async({page})=>{
  await show(page,'biggan-morph');
  const tabs=page.locator('.stage-switcher-wrap > .era-bar .era-tabs button');
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).click();
  await expect(page.locator('.stage-hero-wrap')).toHaveAttribute('data-tab','flow');
  await expect(page.locator('.thesis-breeder video')).toHaveCount(1);
  const flow=page.locator('.thesis-breeder [data-film="ganbreeder-flow"] video');
  await expect(flow).toHaveAttribute('data-url','assets/media/ganbreeder-flow.mp4');
  await expect.poll(()=>flow.evaluate(v=>[v.duration,v.muted,v.loop,v.paused])).toEqual([46,true,false,false]);
  await expect.poll(()=>flow.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  const images=page.locator('.breeder-grid button');
  await expect(images).toHaveCount(23);
  await images.nth(6).click();
  // Each image lasts two seconds. Seek to the centre of its first frame at 24 fps.
  await expect.poll(()=>flow.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?v.currentTime:-1)).toBeCloseTo(12+0.5/24,3);
  await expect(images.nth(6)).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.breeder-grid button[aria-pressed="true"]')).toHaveCount(1);
  await flow.evaluate(v=>{v.currentTime=44.2;});
  await expect(images.last()).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.flow-grid .breeder-credit')).toHaveText('23 → 01');
  await tabs.nth(1).click();
  await expect(flow).toHaveCount(0);
  const original=page.locator('.thesis-breeder [data-film="ganbreeder"] video');
  await expect(original).toHaveAttribute('data-url','assets/media/ganbreeder.mp4');
  await expect.poll(()=>original.evaluate(v=>[v.duration,v.paused])).toEqual([100,false]);
  await expect.poll(()=>original.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
});

test('EBM sampling, noise controls and the driving studies work without remote assets',async({page})=>{
  const tabs=page.locator('article .stage-switcher-wrap > .era-bar .era-tabs button');
  const movie=page.locator('article .thesis-study video');
  const pausedAt=async second=>{
    await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2?Math.floor(v.currentTime*10):-1)).toBe(Math.round(second*10));
  };
  await show(page,'energy-model');
  await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  const stops=page.locator('.energy-stills button');
  await expect(stops).toHaveCount(3);
  await stops.last().click();
  await pausedAt(9);
  await stops.first().click();
  await pausedAt(0);
  await expect(tabs).toHaveCount(4);
  await tabs.nth(1).click();
  const slider=page.locator('.noise-rail input');
  await expect(movie).toHaveCount(0);
  await expect(page.locator('.noise-pair img')).toHaveAttribute('src',/studio-wood-01.webp$/);
  const steps=page.locator('.noise-pair figure');
  const checkStages=async()=>{
    const boxes=await steps.evaluateAll(items=>items.map(item=>item.firstElementChild.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(3);
    for(const [i,box] of boxes.entries()){
      expect(Math.abs(box.width-box.height)).toBeLessThan(1);
      expect(Math.abs(box.width-boxes[0].width)).toBeLessThan(1);
      if(i)expect(box.x).toBeGreaterThan(boxes[i-1].right);
    }
  };
  await checkStages();
  await expect(steps.first().locator('canvas')).toHaveAttribute('aria-label','随机噪声');
  await expect(steps.last().locator('img')).toHaveAttribute('src',/studio-wood-01.webp$/);
  await expect.poll(()=>slider.evaluate(s=>Number(s.value))).toBeGreaterThan(0);
  await slider.press('End');
  await expect(page.locator('.noise-pair output')).toContainText('100%');
  await expect(page.locator('.noise-toggle')).toHaveAttribute('aria-pressed','false');
  await slider.press('Home');
  await expect(page.locator('.noise-pair output')).toHaveText('去噪示意 0%');
  await tabs.nth(2).click();
  const overlays=[35,39,36,80,76,44,75,47,51];
  await checkStages();
  const next=page.locator('.timber-next');
  const first=steps.first().locator('img'),last=steps.last().locator('img');
  await expect(first).toHaveAttribute('src',/studio-wood-01.webp$/);
  for(let i=2;i<=10;i++){
    const dest='assets/img/works/studio-wood-'+String(i).padStart(2,'0')+'.webp';
    await expect(last).toHaveAttribute('src',dest);
    await expect(page.locator('.noise-pair output')).toHaveText('加噪 '+overlays[i-2]+'%（示意）');
    // The grain is grayscale. The red/blue difference retains just the
    // unmasked fraction of the input image. Only read pixels on HTTP.
    if(!localMedia){
      const measured=await page.locator('.noise-pair').evaluate(async row=>{
        const original=row.querySelector('img');
        await original.decode();
        await new Promise(resolve=>requestAnimationFrame(resolve));
        const canvas=row.querySelector('canvas');
        const check=document.createElement('canvas');
        check.width=check.height=canvas.width;
        const ctx=check.getContext('2d');
        ctx.drawImage(original,0,0);
        function chroma(c){
          const {data}=c.getImageData(0,0,canvas.width,canvas.height);
          let total=0;
          for(let k=0;k<data.length;k+=4)total+=Math.abs(data[k]-data[k+2]);
          return total;
        }
        return 100*(1-chroma(canvas.getContext('2d'))/chroma(ctx));
      });
      expect(Math.abs(measured-overlays[i-2])).toBeLessThan(1);
    }
    if(i<10){
      await next.click();
      await expect(first).toHaveAttribute('src',dest);
    }
  }
  await page.locator('.noise-rail button').first().click();
  await expect(first).toHaveAttribute('src',/studio-wood-08.webp$/);
  await expect(page.locator('.noise-pair output')).toHaveText('加噪 47%（示意）');
  await slider.press('End');
  await next.click();
  await expect(tabs.last()).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.still-btn')).toHaveCount(10);
  await show(page,'deep-traffic');
  await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  await expect(tabs).toHaveCount(4);
  for (const [i,assets] of [[1,['grid']],[2,['road']],[3,['track','dream']]]) {
    await tabs.nth(i).click();
    await expect(page.locator('.drive-steps li')).toHaveCount(3);
    const tiles=page.locator('.drive-media .thesis-tile');
    await expect(tiles).toHaveCount(assets.length);
    for (const [j,name] of assets.entries()) {
      await tiles.nth(j).click();
      await expect(page.locator('#lightbox-img')).toHaveAttribute('src','assets/img/works/traffic-'+name+'.webp');
      await page.keyboard.press('Escape');
    }
  }
  await tabs.first().click();
  await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
});

test('P08, P21, P25, P26 and P29 align the visible image edges after frame and angle changes',async({page})=>{
  // Measure the painted area of a contained image, excluding any empty mat.
  async function aligned(selector,count){
    const boxes=await page.locator(selector).evaluateAll(nodes=>Promise.all(nodes.map(async node=>{
      if(node instanceof HTMLImageElement)await node.decode();
      const r=node.getBoundingClientRect();
      const height=node.naturalWidth ? Math.min(r.height,r.width*node.naturalHeight/node.naturalWidth) : r.height;
      return {top:r.top+(r.height-height)/2,bottom:r.bottom-(r.height-height)/2};
    })));
    expect(boxes,selector).toHaveLength(count);
    expect(boxes[0].bottom-boxes[0].top,selector).toBeGreaterThan(100);
    expect(Math.abs(boxes[0].top-boxes[1].top),selector).toBeLessThan(1);
    expect(Math.abs(boxes[0].bottom-boxes.at(-1).bottom),selector).toBeLessThan(1);
  }
  const tabs=page.locator('article .era-tabs button');
  for(const [width,height] of [[1440,900],[920,565]]){
    await page.setViewportSize({width,height});
    if(width===920)await page.locator('#lang-toggle').click();
    for(const id of ['facade-study','cave-views','hall-frames']){
      await show(page,id);
      for(const i of [0,1,2]){
        await page.locator('.still-btn').nth(i).click();
        await aligned('.sequence-image img,.still-btn img',4);
        if(id==='facade-study'){
          const gaps=await page.locator('#slide-facade-study').evaluate(root=>{
            const r=selector=>root.querySelector(selector).getBoundingClientRect();
            const images=Array.from(root.querySelectorAll('.sequence img'));
            return {
              mats:images.map(img=>Math.abs(img.height-img.width*img.naturalHeight/img.naturalWidth)),
              above:r('.sequence-image img').top-r('.slide-header').bottom,
              below:r('.slide-body').bottom-r('.sequence-rail').bottom
            };
          });
          expect(Math.max(...gaps.mats)).toBeLessThan(1);
          expect(gaps.above).toBeGreaterThanOrEqual(0);
          expect(gaps.above).toBeLessThan(20);
          expect(Math.abs(gaps.below)).toBeLessThan(10);
        }
      }
    }
    await show(page,'photogrammetry-limit');
    await tabs.first().click();
    await aligned('.stereo-photo,.stereo-detail > svg',3);
    await tabs.nth(2).click();
    await aligned('.apple-study img,.apple-patch svg',4);
    await tabs.last().click();
    await aligned('[data-tab=views] .exhibit-zoom-btn img',2);
    await page.locator('.cloud-toggle').click();
    await aligned('[data-tab=views] .exhibit-zoom-btn img',2);
    await show(page,'three-gen-3d');
    await tabs.last().click();
    for(const i of [0,3]){
      await page.locator('.angle-actions button').nth(i).click();
      await aligned('[data-tab=nerf] .exhibit-zoom-btn img,[data-tab=nerf] .film-stage',2);
      const r=await page.locator('.film-stage').boundingBox();
      expect(Math.abs(r.width-r.height)).toBeLessThan(1);
    }
  }
});

test('P30 keeps the full slide height for both portrait films and the controls at the side',async({page})=>{
  await show(page,'splat');
  for(const [width,height] of [[1440,900],[920,565]]){
    await page.setViewportSize({width,height});
    if(width===920)await page.locator('#lang-toggle').click();
    for(const [index,aspect] of [690/1024,18/25].entries()){
      await page.locator('article .era-tabs button').nth(index).click();
      const [heading,body,film,tabs,caption]=await Promise.all(
        ['.slide-header','.slide-body','.film-stage','.era-bar','.placard'].map(s=>page.locator('article '+s).boundingBox()));
      expect(film.width/film.height).toBeCloseTo(aspect,2);
      expect(Math.abs(film.height-body.height)).toBeLessThan(1);
      expect(heading.x+heading.width).toBeLessThan(film.x);
      expect(film.x+film.width).toBeLessThan(tabs.x);
      expect(tabs.y+tabs.height).toBeLessThan(caption.y);
    }
  }
});

test('P06 and P20 adapt only the teaching plates, including 2× zoom. P28 adapts the sparse cloud',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  const theme=page.locator('#theme-toggle');
  for(const [key,tab,dark] of [['cnn-anatomy',0,true],['cnn-anatomy',1,true],['depth-human-vs-ai',2,false]]) {
    await show(page,key);
    await page.locator('article .era-tabs button').nth(tab).click();
    const plate=page.locator('article canvas.plate-paper');
    await expect(plate).toHaveAttribute('data-for-scheme',dark?'dark':'light');
    await expect(plate).toBeVisible({visible:!dark});
    await theme.click();
    await expect(plate).toBeVisible({visible:dark});
    if(!dark)await theme.click();
    await page.locator('article .exhibit-zoom-btn').click();
    await page.locator('#lightbox-zoom').click();
    const overlay=page.locator('.lightbox-viewport canvas.plate-paper');
    await expect(overlay).toBeVisible();
    const [a,b]=await Promise.all([overlay.boundingBox(),page.locator('#lightbox-img').boundingBox()]);
    for(const axis of ['x','y','width','height']) expect(Math.abs(a[axis]-b[axis])).toBeLessThan(2);
    await page.keyboard.press('Escape');
    if(dark)await theme.click();
  }
  await show(page,'capture-views');
  await page.locator('article .era-tabs button').nth(2).click();
  const bg=()=>page.locator('.capture-ring .cloud-ground').evaluate(el=>getComputedStyle(el).fill);
  const day=await bg();
  await theme.click();
  expect(await bg()).not.toBe(day);
});

test('P11 puts all three actions in the same place and keeps sampling interactive',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await show(page,'super-resolution-studio');
  await page.locator('.sr-compare-stage .era-tabs button').last().click();
  for(const lang of ['zh','en']){
    if(lang==='en') await page.locator('#lang-toggle').click();
    const actions=[];
    for(let i=0;i<3;i++){
      await page.locator('.sr-choices button').nth(i).click();
      const action=page.locator('.sr-action');
      await expect(action).toBeVisible();
      actions.push(await action.boundingBox());
      if(!i){
        await expect(action).toHaveText(lang==='zh'?'查看插值放大':'Show bicubic');
        await action.click();
        await expect(action).toHaveText(lang==='zh'?'查看原像素':'Show pixels');
      }
    }
    for (const rect of actions.slice(1)){
      expect(Math.abs(rect.x-actions[0].x)).toBeLessThan(2);
      expect(Math.abs(rect.y-actions[0].y)).toBeLessThan(2);
    }
  }
});

test('P20 keeps all three burger views inside their columns',async({page})=>{
  await show(page,'depth-human-vs-ai');
  for(const width of [1440,1024,920]){
    await page.setViewportSize({width,height:width===920?565:900});
    const [a,b,c]=await page.locator('.depth-study .exhibit-zoom-btn img, .depth-study .wipe-frame').evaluateAll(
      items=>items.map(i=>i.getBoundingClientRect().toJSON()));
    expect(a.right).toBeLessThan(b.left);
    expect(b.right).toBeLessThan(c.left);
    for(const frame of [a,b,c]){
      expect(Math.abs(frame.top-b.top)).toBeLessThan(1);
      expect(Math.abs(frame.bottom-b.bottom)).toBeLessThan(1);
      expect(frame.width/frame.height).toBeCloseTo(.8,2);
    }
  }
});
