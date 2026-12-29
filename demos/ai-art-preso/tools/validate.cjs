// Offline checks for bilingual data and assets. No raw lecture files are needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname,'..'));
global.window = {};
require('../assets/js/slides.js');
require('../assets/js/timeline.js');
require('../assets/js/lineage.js');
require('../assets/js/problems.js');
require('../assets/js/path-picks.js');
require('../assets/js/diagrams.js');
require('../assets/js/technology-index.js');
const {slides} = window.AI_ART_PRESO_DECK;
const linkedViews = new Set();
for (const pair of window.AI_ART_PRESO_DECK.comparisons) {
  assert.equal(pair.length,2);
  assert.notEqual(pair[0].id,pair[1].id);
  for (const {id,tab,label,short} of pair) {
    const key = id+'/'+(tab||'');
    assert.ok(!linkedViews.has(key),'Multiple comparison buttons on '+key);
    linkedViews.add(key);
    const slide = slides.find(item=>item.id===id);
    assert.ok(slide,'Missing slide '+id);
    for (const lang of ['zh','en']) {
      assert.ok(label[lang]?.trim() && short[lang]?.trim(),key+' missing '+lang+' label');
      if (slide.layout==='stage-switcher') assert.ok(slide[lang].tabs.some(item=>item.id===tab),key);
      else assert.equal(tab,undefined,key);
    }
  }
}
const {lanes,nodes} = window.AI_ART_PRESO_TIMELINE;
const diagrams = window.AI_ART_PRESO_DIAGRAMS;
const pathCredits=fs.readFileSync('CREDITS.md','utf8').split('## 第 49 页 · 多模态转换图')[1].split('## 第 51 页')[0];
const pathYears=['Pre',...Array.from({length:12},(_,i)=>String(i+2015))];
let prior=[];
for(const year of pathYears){
  const picks=(layer,lang='zh')=>window.AI_ART_PATH_PICKS(year,layer,lang);
  const edges=picks('all');
  for(const edge of prior){
    const current=edges.find(e=>e.id===edge.id);
    assert.ok(current,year+' lost '+edge.id);
    if(edge.since)assert.equal(current.since,edge.since);
  }
  for(const e of edges){
    assert.ok(['mature','early','standard'].includes(e.level),year+' '+e.id+' '+e.level);
    if(e.edition)assert.ok(+e.edition<=+year);
    if(e.level!=='standard')assert.ok(+e.since>=2015&&+e.since<=+e.edition);
    for(const url of e.refs){
      const arxiv=url.match(/arxiv\.org\/abs\/(\d\d)\d\d\./);
      if(arxiv)assert.ok(2000+Number(arxiv[1])<=+year,year+' '+e.id+' '+url);
    }
  }
  prior=edges;
  assert.deepEqual(edges,[...picks('media'),...picks('space')]);
  assert.equal(new Set(edges.map(e=>e.id)).size,edges.length);
  const tools=edges.filter(e=>e.mode==='tool');
  // An ordered pair identifies the one arrow for that direction, in every view.
  assert.deepEqual(edges.map(e=>e.id),edges.map(e=>e.a+'-'+e.b));
  assert.equal(edges.find(e=>e.id==='code-audio')?.level,'standard');
  assert.equal(edges.some(e=>e.id==='audio-code'),+year>=2020);
  assert.equal(edges.find(e=>e.id==='field-cloud')?.level,+year>=2020?'standard':undefined);
  const dynamic=edges.filter(e=>e.a==='dynamic'||e.b==='dynamic');
  const inputs=dynamic.filter(e=>e.b==='dynamic').map(e=>e.a).sort();
  const outputs=dynamic.filter(e=>e.a==='dynamic');
  assert.deepEqual(inputs,+year>=2024?['field','image','text','video']:year==='2023'?['image','text','video']:[]);
  assert.deepEqual(outputs.map(e=>e.b).sort(),inputs.length?['cloud','field','image','video']:[]);
  assert.ok(outputs.every(e=>e.level==='standard'));
  assert.equal(edges.find(e=>e.id==='dynamic-field')?.via,inputs.length?year!=='2026':undefined);
  if(year==='2026')assert.equal(edges.find(e=>e.id==='audio-code')?.label,'Skydive');
  if(year==='Pre'){
    assert.ok(edges.every(e=>e.level==='standard'&&e.label&&!e.choices.length));
    assert.ok(edges.every(e=>e.a!=='field'&&e.b!=='field'));
    assert.deepEqual(edges.filter(e=>!e.via).map(e=>e.id).sort(),[
      'code-text','mesh-cloud','mesh-nurbs','nurbs-mesh','text-audio','text-image',
      'text-vector','vector-image','video-audio','video-image'
    ]);
  }
  assert.deepEqual(tools.map(e=>e.b),year==='2026'?['nurbs']:[]);
  assert.ok(edges.every(edge=>!['cad','bim'].includes(edge.a)&&!['cad','bim'].includes(edge.b)));
  for(const id of ['code-vector','vector-image','vector-nurbs','nurbs-vector']){
    assert.equal(edges.find(edge=>edge.id===id)?.level,'standard');
  }
  assert.ok(edges.some(edge=>edge.id==='text-vector'));
  for(const id of ['text-code','image-vector']){
    assert.equal(edges.some(e=>e.id===id),+year>=(id==='text-code'?2016:2017));
  }
  assert.ok(tools.every(e=>e.via&&e.a==='text'));
  for(const [i,edge] of picks('all','en').entries()){
    const {task,choices,label,...choice}=edge,{task:zh,choices:cnChoices,label:cnLabel,...original}=edges[i];
    if(label!==cnLabel&&choices.length){
      assert.equal(label,choices[0].display);
      assert.equal(cnLabel,cnChoices[0].display);
    }
    assert.equal(choices.length,cnChoices.length);
    assert.equal(new Set(choices.map(c=>c.name)).size,choices.length);
    for(const [j,product] of choices.entries()){
      const localized=cnChoices[j];
      assert.ok(product.display&&localized.display&&product.use&&localized.use);
      assert.notEqual(product.use,localized.use);
      assert.equal(product.name,localized.name);
      assert.equal(product.url,localized.url);
      assert.ok(edge.refs.includes(product.url));
    }
    assert.deepEqual(choice,original);
    assert.ok(task&&zh&&task!==zh);
    if(edge.level==='standard'){
      assert.equal(!!label,year==='Pre');
      assert.equal(!!cnLabel,year==='Pre');
      assert.equal(choices.length,0);
      assert.equal(edge.refs.length,year==='Pre'?1:0);
      if(year==='Pre')assert.ok(pathCredits.includes(']('+edge.refs[0]+')'),edge.id);
      continue;
    }
    assert.ok(label&&cnLabel&&edge.full&&edge.refs.length>0);
    assert.equal(edge.refs.length,edge.kinds.length);
    for(const url of edge.refs){
      assert.equal(new URL(url).protocol,'https:');
      assert.ok(pathCredits.includes(']('+url+')'),year+' missing reference for '+edge.full);
    }
  }
}
// Check chapter boundaries and every page ID independently of the bilingual content.
const chapters = {
  seeing: 'cover huizao-comparison deepdream-2015 bricks-vs-seed sketch-rnn cnn-anatomy sciarc-nst-overview facade-study sciarc-nst-triptych relief-lens',
  generating: 'super-resolution-studio gan-studio gan-critique cyclegan-studios cyclegan-kinch unsupervised biggan-morph 3dgan-tower 3dgan-fabrication',
  studio: 'depth-human-vs-ai cave-views depth-cave-and-print aerial deep-hallucination-video hall-frames',
  space: 'photogrammetry-limit sam capture-views three-gen-3d splat feedforward-3d vqgan-clip-venice',
  language: 'energy-model latent-diffusion carved-rooms blocks stable-diffusion controlnet lora-studio multimodal-web cai-guo-qiang',
  film: 'masterpiece sora',
  world: 'deep-traffic world-model-def lingbot world-model-tracks astra-blender multimodal-paths problem-map tech-lineage timeline-appendix'
};
assert.deepEqual(slides.map(s => [s.act.id, s.id]),
  Object.entries(chapters).flatMap(([act, list]) => list.split(' ').map(id => [act, id])));
const byId = new Map(slides.map(s => [s.id, s]));
const {problems,problemGroups,indexTopics} = window.AI_ART_PRESO_TIMELINE;
assert.equal(typeof window.AI_ART_PROBLEMS.mount,'function');
const {leaves} = window.AI_ART_PROBLEMS;
assert.equal(leaves.length,32);
assert.equal(slides.length,52);
for (const lang of ['zh','en']) {
  const cai=byId.get('cai-guo-qiang')[lang];
  assert.equal(cai.exhibit.src,'assets/img/works/cai-strip.webp');
  assert.equal(cai.archiveDiagram.src,'assets/img/works/cai-workflow.webp');
  assert.equal(cai.collection.length,18);
  assert.deepEqual(cai.tabs.map(t=>t.id),['process','layers','footage','screen']);
  for (const film of cai.tabs[2].exhibits) assert.ok(fs.existsSync('assets/media/'+film.clip+'.mp4'));
  assert.deepEqual(cai.steps.map(step=>step.position),[75,218,330,421,511,627,783,975]);
  assert.deepEqual(byId.get('multimodal-paths')[lang].eras.map(item=>item.year),pathYears);
}
for (const lang of ['zh','en']) {
  const {seed,birds} = byId.get('sketch-rnn')[lang];
  assert.deepEqual([seed,...birds].map(frame=>frame.src),
    Array.from({length:10},(_,i)=>'assets/img/works/sketch-bird-'+i+'.webp'));
}
for (const [page,id,tabs] of [
  [17,'biggan-morph',['memory','breeder','breeder']],
  [44,'deep-traffic',['traffic','driving','driving','driving']]
]) {
  assert.equal(slides[page-1].id,id);
  for (const lang of ['zh','en']) assert.deepEqual(slides[page-1][lang].tabs.map(t=>t.study),tabs);
}
for (const lang of ['zh','en']) {
  const timber=byId.get('energy-model')[lang].tabs;
  assert.deepEqual(timber.map(t=>t.id),['energy','diffusion','img2img','wood']);
  assert.equal(timber[1].exhibit.src,timber[3].frames[0].src);
  assert.deepEqual(timber[2].pictures,timber[3].frames);
  assert.equal(timber[3].frames.length,10);
  const levels=timber[2].noisePercent;
  assert.equal(levels.length,timber[2].pictures.length-1);
  assert.ok(levels.every(n=>Number.isInteger(n) && n>0 && n<100));
  assert.deepEqual(byId.get('latent-diffusion')[lang].tabs.map(t=>t.id),['museum','court','loquat']);
  const [,original,flow] = slides[16][lang].tabs;
  assert.equal(flow.exhibit.film,'ganbreeder-flow');
  assert.equal(original.exhibit.film,'ganbreeder');
  assert.equal(original.frameRate,10);
  assert.equal(original.keyframes.length,142);
  assert.equal(original.keyframes[0],0);
  assert.equal(original.keyframes.at(-1),995);
  assert.ok(original.keyframes.slice(1).every((n,i)=>[7,8].includes(n-original.keyframes[i])));
  assert.equal(original.sheets.length,Math.ceil(original.keyframes.length/original.perSheet));
  assert.equal(flow.pictures.length,23);
  assert.equal(flow.interval*flow.frameRate*flow.pictures.length,1104);
}
assert.equal(new Set(leaves.map(l=>l.id)).size,leaves.length);
for(const l of leaves){
  assert.ok(problems.some(p=>p.id===l.problem),'Leaf problem missing '+l.id);
  assert.ok(slides.some(s=>s.id===l.slide),'Leaf slide missing '+l.id);
  if(l.tab) for(const lang of ['zh','en']) assert.ok(byId.get(l.slide)[lang].tabs.some(tab=>tab.id===l.tab),l.id);
  assert.ok(['work','obs'].includes(l.kind) && l.pages && l.zh && l.en,'Invalid leaf '+l.id);
}
for(const p of problems) assert.ok(leaves.some(l=>l.problem===p.id),'No tree leaf for '+p.id);
assert.equal(problems.length,9);
assert.equal(new Set(problems.map(p=>p.id)).size,9);
assert.deepEqual(indexTopics.map(t=>t.id),[...problems.map(t=>t.id),'duplex']);
assert.ok(problemGroups.length===3 && problemGroups.every(g=>g.zh && g.en));
for(const p of problems){
  assert.ok(lanes.some(l=>l.id===p.lane) && problemGroups.some(g=>g.id===p.group) && p.posedYear,p.id);
  for(const lang of ['zh','en']) for(const key of ['short','question','posed','evolution',p.consistency?'consistencyNote':'bridge']) assert.ok(p[lang][key]?.trim(),p.id+' '+lang+' '+key);
}
assert.equal(problemGroups.find(g=>g.consistency).id,'spatiotemporal');
assert.ok(problems.filter(p=>p.consistency).every(p=>p.group==='spatiotemporal'));
for(const n of nodes){
  assert.ok(indexTopics.some(p=>p.id===n.problem) && ['origin','evolve'].includes(n.role),'Problem missing on '+n.id);
}
for(const p of indexTopics) assert.ok(nodes.some(n=>n.problem===p.id && n.role==='origin'),'No origin for '+p.id);
const framework = ['cover','problem-map','tech-lineage','timeline-appendix'];
for(const s of slides){
  if(framework.includes(s.id)) assert.ok(!s.problem,s.id);
  else {
    assert.ok(problems.some(p=>p.id===s.problem),'Problem missing on slide '+s.id);
    assert.ok(s.zh.problemNote?.trim() && s.en.problemNote?.trim(),'Problem note missing on '+s.id);
  }
}
const tree=window.AI_ART_LINEAGE;
const milestones=new Map(tree.points.map(p=>[p.id,p]));
assert.equal(milestones.size,tree.points.length);
assert.deepEqual(nodes.filter(n=>n.pages.includes(51)).map(n=>n.id).sort(),[...milestones.keys()].sort());
const {search,selections}=window.AI_ART_PRESO_TIMELINE;
const implementations=nodes.filter(n=>n.implementation);
for(const n of implementations){
  const code=n.implementation;
  assert.ok(milestones.has(n.id)&&n.year<=2024&&!n.release,n.id+' outside the early implementation selection');
  assert.ok(code.project&&code.license&&code.zh&&code.en&&['authors','independent','example'].includes(code.origin),n.id);
  assert.match(code.code,/^https:\/\/github\.com\/[^/]+\/[^/]+/);
}
for(const term of ['P51 开源实现','P51 open source']){
  assert.deepEqual(nodes.filter(search(term)).map(n=>n.id),implementations.map(n=>n.id));
}
for(const [id,origin] of [
  ['cnn-lenet','example'],['ebm-framework','example'],['gan','authors'],['cyclegan','authors'],
  ['transformer','authors'],['bert','authors'],['flownet','independent'],['dit-flow','independent'],
  ['3dgs','independent'],['nerf','authors'],['moshi','authors'],['v-jepa','example']
])assert.equal(nodes.find(n=>n.id===id).implementation.origin,origin,id);
for(const id of ['gpt3','sora','fast-video-style','freeze-omni','dust3r'])assert.ok(!nodes.find(n=>n.id===id).implementation,id);
const releases=nodes.filter(n=>n.release);
const {hasOpenResource,openLabel}=window.AI_ART_PRESO_TIMELINE;
const openIds=nodes.filter(hasOpenResource).map(n=>n.id);
assert.equal(openIds.length,89);
for(const term of ['开放资源',openLabel.zh,openLabel.en]){
  assert.deepEqual(nodes.filter(search('P51 '+term)).map(n=>n.id),openIds);
}
for(const n of releases){
  const r=n.release;
  assert.ok(milestones.has(n.id)&&n.year>=2025&&n.year<=2026,n.id+' outside P51 release selection');
  assert.ok(r.zh.trim()&&r.en.trim()&&r.code!==r.weights,n.id+' missing model license or distinct resources');
  for(const url of [r.code,r.weights,...(r.terms?[r.terms]:[])])assert.equal(new URL(url).protocol,'https:',n.id);
  if(r.notice)assert.ok(r.notice.zh.trim()&&r.notice.en.trim(),n.id+' missing translation');
}
for(const topic of indexTopics)assert.ok(releases.some(n=>n.problem===topic.id),'Missing open weights for '+topic.id);
for(const term of ['P51 开放权重','P51 open weights']){
  assert.deepEqual(nodes.filter(search(term)).map(n=>n.id),releases.map(n=>n.id));
}
for(const [id,term] of [['wan21','Wan2.1'],['minimax-h3','MiniMax H3'],['trellis-2','TRELLIS.2']]){
  assert.ok(releases.some(n=>n.id===id&&search('P51 '+term)(n)),'Missing '+term);
}
assert.deepEqual(tree.tasks.video.filter(id=>releases.some(n=>n.id===id)),['wan21','wan22','hyvideo15','ltx23','minimax-h3']);
// Check each new recommendation, including products behind the map's +N menus.
let expectedSelections=0;
for(const year of pathYears){
  for(const edge of window.AI_ART_PATH_PICKS(year,'all','en')){
    if(edge.level==='standard'||edge.edition!==year)continue;
    const options=edge.choices.length?edge.choices:[{name:edge.full,url:edge.refs[0]}];
    expectedSelections+=options.length;
    const group=selections.filter(s=>s.year===+year&&s.route===edge.id);
    assert.equal(group.length,options.length,year+' '+edge.id);
    for(const term of [edge.label,edge.full])assert.ok(group.some(search(term)),year+' missing '+term);
    for(const [i,option] of options.entries()){
      const s=group[i];
      assert.equal(s.name,option.name);
      assert.equal(s.url,option.url);
      assert.ok(lanes.some(l=>l.id===s.lane));
      assert.ok(!s.problem||problems.some(p=>p.id===s.problem));
      assert.ok(search('P49 '+option.name)(s),option.name);
      for(const lang of ['zh','en'])assert.ok(s[lang].route&&s[lang].use);
    }
  }
}
assert.equal(selections.length,expectedSelections);
const duplexIds=['moshi','freeze-omni','ellsa','personaplex','minicpm-o-45','gpt-live','skydive','gpt-live-12','skydive-neo'];
for(const term of ['全双工','full-duplex','full duplex']){
  assert.deepEqual(nodes.filter(search(term)).map(n=>n.id).sort(),[...duplexIds].sort(),term);
}
assert.ok(nodes.find(n=>n.id==='skydive').pages.includes(49));
assert.deepEqual(nodes.filter(search('P51 full duplex')).map(n=>n.id).sort(),[...duplexIds].sort());
assert.ok(nodes.find(n=>n.id==='skydive-neo').release.weights.endsWith('/Skywalker0410/Skydive-Neo'));
for(const label of ['CNN 1989','YOLO 2015','DeViSE 2013','VQGAN+CLIP 2021','FlowNet 2015','World Models 2018']){
  assert.ok(nodes.some(search('P50 '+label)),label);
}
for(const n of nodes.filter(n=>n.pages.includes(49))){
  const era=byId.get('multimodal-paths').zh.eras.find(item=>item.year===n.mapTarget.year);
  assert.ok(era&&(!n.mapTarget.example||era.pair?.length===2),'P49 missing target '+n.id);
}
for(const id of ['lora','lora-sd','nerf','3dgs','dalle-2','dreamfusion','instant-ngp','dust3r','gemini15','triposr','trellis',
  'gpt4o-gemini15','marble-atlas','gpt-63-astra','hidream-video-11','genie4','lingbot-world-2','atlas','tripo-h35','martel']){
  assert.ok(nodes.find(n=>n.id===id).pages.includes(49),'Missing P49 link for '+id);
}
for(const [term,expected] of [
  ['P49 lora',['lora','lora-sd']], ['P49 摄影 LoRA',['lora-sd']],['P51 SAM',['sam','sam2','sa2va','sam3','sam31']],
  ['P51 DiT',['dit-flow','sora','hunyuan3d-2','seedance-1','rae']], ['P11 SR',['srgan','swinir','art-sr']],
  ['P49 SR',['triposr','TripoSR']],['P51 开放权重',releases.map(n=>n.id)]
]) assert.deepEqual(nodes.concat(selections).filter(search(term)).map(n=>n.id||n.name).sort(),expected.sort(),term);
assert.ok(nodes.filter(n=>n.problem==='duplex').every(n=>n.lane==='sound'));
// Keep the film in Refik Anadol's gallery, outside the technical timeline.
for(const lang of ['zh','en']){
  assert.ok(byId.get('unsupervised')[lang].tabs.some(t=>t.exhibit?.title==='Large Nature Model'));
}
assert.ok(!nodes.concat(selections).some(search('Large Nature Model')));
for(const n of nodes)assert.ok(n.pages.every(p=>Number.isInteger(p)&&p>=1&&p<slides.length),n.id);
for(let page=1;page<slides.length;page++){
  const found=nodes.filter(search('P'+page));
  assert.ok(found.length&&found.every(n=>n.pages.includes(page)),'Page index P'+page);
}
for(const query of [
  'P05 RNN','P06 最大池化','P11 SwinIR','P11 ART','P15 补绘','P16 DCGAN','P17 GANbreeder',
  'P20 MegaDepth','P22 V-JEPA 2','P25 光流','P27 Mask R-CNN','P28 NeRF','P30 3DGS','P31 Tripo',
  'P32 VQGAN','P33 SDEdit','P36 Outpainting','P38 SD1.5','P39 LineArt','P40 Qwen-Image-Edit',
  'P41 cAI','P42 Stable Diffusion','P43 海螺','P43 Veo 3.1','P44 DQN','P44 DAVE-2','P44 MDN-RNN',
  'P46 LingBot 2','P47 Atlas','P48 Codex','P49 FunASR','P49 Paraformer','P49 NMS','P49 豆包音乐',
  'P50 VLM','P51 GPT-3.5','P51 Vicuna','P51 U-Net','P51 DeepSeek-R1','P51 SAM 3.1',
  'P51 BERT','P51 FFN','P51 FlowNet 2.0','P25 光流','P33 EBM','P33 NCSN','P51 EBM','P43 DiT',
  'P51 全双工交互','P51 动作驱动视频生成','P51 action-conditioned video','P51 Kling 4.0','P51 VGGT-Ω','P30 TracksTo4DGS','P51 HappyOyster 1.5'
])assert.ok(nodes.concat(selections).some(search(query)),'Missing index term '+query);
for(const p of tree.points){
  assert.ok(nodes.some(n=>n.id===p.id&&n.year===p.year&&n.url===p.url),'Timeline missing source for '+p.id);
  for(const label of [p.label].flat()){
    assert.ok(nodes.some(n=>n.id===p.id&&search('P51 '+label)(n)),'Missing P51 label '+label);
  }
  assert.ok(p.zh && p.en && p.label && new URL(p.url).protocol==='https:',p.id);
  assert.ok(lanes.some(l=>l.id===p.lane),p.id);
  assert.ok(tree.edges.some(e=>e.from===p.id||e.to===p.id),'Isolated point '+p.id);
}
// Two points in one month on one row straddle the tick. All other points sit on the tick.
const recentMonths=new Map(),rowsByMonth=new Map();
for(const p of tree.points.filter(p=>p.year>=2025)){
  assert.match(p.date,/^202[56]\.(0[1-9]|1[0-2])$/);
  const row=p.date+'@'+p.y;
  if(!rowsByMonth.has(row))rowsByMonth.set(row,[]);
  rowsByMonth.get(row).push(p);
}
for(const pair of rowsByMonth.values()){
  const date=pair[0].date;
  assert.ok(pair.length<=2,date+' crowding');
  if(pair.length===2)assert.equal(Math.abs(pair[0].x-pair[1].x),28,date+' same-month separation');
  const x=pair.reduce((sum,p)=>sum+p.x,0)/pair.length;
  if(recentMonths.has(date))assert.equal(x,recentMonths.get(date),date);
  recentMonths.set(date,x);
}
const firstMonth=recentMonths.get('2025.01'),pitch=recentMonths.get('2026.01')-recentMonths.get('2025.12');
assert.ok(pitch>0);
for(const [date,x] of recentMonths){
  const [year,month]=date.split('.').map(Number);
  assert.equal(x,firstMonth+pitch*((year-2025)*12+month-1),date);
}
const imageRecognition=['cnn-lenet','alexnet','vgg','vit','clip','siglip2','unet','sam','sam2','sa2va','sam3','sam31'];
const imageGeneration=['deepdream','nst','ffn-style','gan','srgan','cyclegan','biggan','lora-sd','controlnet-lora',
  'vae','ebm-framework','energy-model','ncsn','diffusion-2015','ddpm','ldm','stable-diffusion','dit-flow','rae',
  ...tree.tasks.image,'qwen-image-edit','qwen-layered','vqvae'];
const spatialGeneration=['3d-gan',...tree.tasks.mesh,'marble-atlas','atlas','martel'];
const spatialReconstruction=['photo-tour','colmap','nerf','instant-ngp','dust3r','vggt','da3-base','vggt-omega',
  '3dgs','anysplat','sharp','4dgt','tracks-4dgs'];
for(const [branch,ids] of [
  ['recognition-2d',imageRecognition],['generation-2d',imageGeneration],
  ['generation-3d',spatialGeneration],['reconstruction-3d',spatialReconstruction]
]){
  assert.deepEqual(tree.points.filter(p=>p.visualTopic?.id===branch).map(p=>p.id).sort(),[...ids].sort());
}
for(const [terms,ids] of [
  [['二维识别','2D recognition'],imageRecognition],[['二维生成','2D generation'],imageGeneration],
  [['三维生成','3D generation'],spatialGeneration],[['三维重建','3D reconstruction'],spatialReconstruction],
  [['视频与运动','Video & motion'],['flownet','flownet-2','video-style','fast-video-style',...tree.tasks.video]]
]){
  for(const term of terms)assert.deepEqual(nodes.filter(search('P51 '+term)).map(n=>n.id).sort(),[...ids].sort(),term);
}
assert.equal(tree.edges.length,149);
assert.equal(tree.edges.filter(e=>e.secondary).length,14);
assert.equal(tree.selectionLinks.length,11);
const relations=[...tree.edges,...tree.selectionLinks];
const outgoing=new Map(tree.points.map(p=>[p.id,new Set()]));
assert.equal(new Set(relations.map(e=>e.from+'→'+e.to)).size,relations.length,'Duplicate P51 link');
for(const e of relations){
  const a=milestones.get(e.from), b=milestones.get(e.to);
  assert.ok(a && b && a.x<b.x && (a.year<b.year ||
    (a.year===b.year && /^\d{4}\.\d{2}$/.test(a.date) && /^\d{4}\.\d{2}$/.test(b.date) &&
      (a.date<b.date || (a.date===b.date&&a.year>=2025&&e.capability&&a.y===b.y)))),
    'Invalid chronological connection '+e.from+' to '+e.to);
}
// Walk the rendered graph in reverse time. No displayed link may have
// another path of any length, and each detail reference must still be reachable.
for(const {from,to} of tree.edges)outgoing.get(from).add(to);
const descendants=new Map();
for(const {id} of [...tree.points].sort((a,b)=>b.x-a.x)){
  const direct=outgoing.get(id);
  const all=new Set(direct);
  for(const child of direct)for(const next of descendants.get(child)){
    assert.ok(!direct.has(next),'Redundant P51 link '+id+' → '+next+' via '+child);
    all.add(next);
  }
  descendants.set(id,all);
}
for(const {from,to} of tree.selectionLinks){
  assert.ok(descendants.get(from).has(to),'Lost P51 path '+from+' → '+to);
}
for(const id of ['frameboy','martel']){
  assert.ok(tree.edges.some(e=>e.from==='atlas' && e.to===id && !e.capability && !e.related),id);
}
for(const [from,to,kind] of [
  ['transformer','bert','series'],['bert','vit','related'],['vit','clip','related'],['transformer','gpt1','series'],
  ['3dgs','anysplat','related'],['anysplat','sharp','capability'],
  ['nst','ffn-style','series'],['flownet','flownet-2','series'],['flownet-2','fast-video-style','related'],
  ['ffn-style','fast-video-style','related'],['video-style','fast-video-style','series'],
  ['fast-video-style','sora','capability'],['dit-flow','sora','related'],
  ['ebm-framework','energy-model','series'],['energy-model','ncsn','capability'],['ncsn','ddpm','related'],
  ['unet','ddpm','related'],['diffusion-2015','ddpm','series'],['o3','codex-agent','related'],['sam2','sa2va','related'],['sa2va','sam3','capability'],['sam3','sam31','series'],
  ['sora','sora-2','series'],['sora-2','veo-3-1','capability'],['seedance-1','wan22','capability'],
  ['vggt','da3-base','capability'],['da3-base','vggt-omega','capability'],['vggt-omega','tracks-4dgs','related'],['4dgt','tracks-4dgs','capability'],
  ['lingbot-happyoyster','lingbot-world-2','series'],['happyoyster','oyster15','series'],
  ['genie3','sima2','related'],['cosmos-1-3','cosmos3','series'],
  ['moshi','freeze-omni','capability'],['skydive','skydive-neo','capability'],
  ['matrix-game-2','matrix-game-3','series'],['matrix-game-3','matrix-game-4','series'],
  ['freeze-omni','personaplex','capability'],['personaplex','gpt-live','capability'],['gpt-live','gpt-live-12','series'],
  ['ellsa','minicpm-o-45','capability'],['minicpm-o-45','skydive','capability'],['minicpm-o-45','gpt-live-12','capability'],
  ['dit-flow','seedance-1','related'],['seedance-1','seedance-2','series'],
  ['dit-flow','hunyuan3d-2','related'],['hunyuan3d-2','trellis-2','capability'],['trellis-2','meshy-75','capability'],
  ['meshy-75','tripo-h35','capability'],['seedance-2','ltx23','capability'],['ltx23','minimax-h3','capability'],
  ['minimax-h3','kling4','capability'],['qwen3-vl','minimax-h3','related'],
  ['clip','siglip2','capability'],['dit-flow','rae','related'],
  ['kling4','hidream-video-11','capability'],['gpt4o-gemini15','gpt-image-native','series'],
  ['stable-diffusion','qwen-image-edit','capability']
]){
  const link=relations.find(e=>e.from===from&&e.to===to);
  assert.ok(link,'Missing P51 connection '+from+' to '+to);
  assert.equal(link.capability?'capability':link.related?'related':'series',kind,from+' to '+to);
}
for(const [task,row] of Object.entries(tree.tasks)){
  assert.equal(new Set(row.map(id=>milestones.get(id).y)).size,1,'Shared P51 row for '+task);
  for(const [i,to] of row.entries())if(i){
    assert.ok(tree.edges.some(e=>e.from===row[i-1]&&e.to===to&&e.capability&&!e.secondary),'Missing task comparison '+to);
  }
}
const rowY=id=>milestones.get(id).y;
const visualRows=['sam31','kling4','gpt-image-native','qwen-image-edit','rae','vggt','4dgt','3dgs','meshy-75','atlas'];
for(const [i,id] of visualRows.entries())if(i){
  assert.ok(rowY(visualRows[i-1])<rowY(id),'P51 row order: '+visualRows[i-1]+' above '+id);
}
assert.equal(rowY('fast-video-style'),rowY('kling4'));
assert.equal(rowY('sharp'),rowY('3dgs'));
for(const [key,ids] of Object.entries({
  multimodal:['gpt4v','gemini','gpt4o-gemini15','gemini4-neon','gpt-63-astra'],
  mesh:['triposr','hunyuan3d-2','meshy-75','tripo-h35'],
  video:['sora','sora-2','veo-3-1','seedance-2','kling4','hidream-video-11'],
  action:['genie3','matrix-game-2','matrix-game-3','lingbot-world-2','dreamer4','cosmos3','happyoyster','frameboy','oyster15'],
  program:['matrix-game-4','hidream-a1']
}))for(const id of ids)assert.ok(tree.tasks[key].includes(id),key+' missing '+id);
for(const term of ['P51 动作驱动视频生成','P51 action-conditioned video generation']){
  assert.deepEqual(nodes.filter(search(term)).map(n=>n.id).sort(),[...tree.tasks.action].sort());
}
assert.equal(milestones.get('gpt-63-astra').label,'GPT-6.3 Astra');
assert.ok(tree.points.every(p=>!/blender/i.test([p.label,p.zh,p.en].join(' '))));
const studioFilms = ["aerial-original","aerial-treated","banana","block-img2img","capture","das-turn","fashion-maze","gaussian","library-lora","hailuo-scale","hallucination","hallucination-bts","happy-oyster","nerf-view","sora-wood","library-lineart","tower-assembly","tower-model","unreal-light","veo-1","veo-2","veo-3","veo-4","veo-5","veo-6","veo-7","veo-8"];
const legacyPosters = {
  'ruy-klein-turn':'venice-vqgan-banana',
  'ganbreeder-flow':'ganbreeder-1',
  'unreal-light':'sciarc-p53-ue4-fire','aerial-original':'aerial-source',
  'aerial-treated':'aerial-paint',hallucination:'hall-room',
  'refik-2017':'refik-2017','refik-2018':'refik-wdch','refik-2019':'refik-2019',
  'refik-2020':'refik-nature-dreams','refik-2022':'motion-gallery-unsupervised','refik-2024':'refik-nature'
};
const works = 'assets/img/works/';
const files = new Set(fs.readdirSync(works).filter(n=>n.endsWith('.webp')).map(n=>works+n));
const detail = 'assets/img/detail/';
const details = new Set(fs.readdirSync(detail).filter(n=>n.endsWith('.webp')).map(n=>detail+n));
const used = new Set();
const ids = new Set(slides.map(slide=>slide.id));
assert.equal(ids.size,slides.length);
assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length);
assert.equal(new Set(slides.map(s=>s.act.id)).size,7);
function mediaManifest(lang) {
  const films = [], slots = [];
  function visit(item) {
    if (!item || typeof item !== 'object') return;
    if (item.slot) {
      assert.ok(item.title && !item.film);
      slots.push(item.slot);
    }
    if (item.film) {
      assert.equal(item.src, works+(legacyPosters[item.film] || 'film-'+item.film)+'.webp');
      if (studioFilms.includes(item.film)) {
        assert.equal(item.sourceUrl,'https://www.instagram.com/deephallucination/');
        assert.equal(item.linkLabel,'@deephallucination');
      }
      const localTurn=item.film==='ruy-klein-turn' && fs.existsSync('assets/media/ruy-klein-turn.mp4');
      assert.ok(item.title && (item.sourceUrl || localTurn) && item.cues.every(c=>c.time>=0 && c.label));
      films.push(item.film);
    }
    if (item.frames) assert.ok(item.frames[item.start]?.src);
    if (item.filmLabels) {
      assert.equal(item.filmLabels.length,item.exhibits.length,'Each film version needs a label');
      assert.ok(item.filmLabels.every(label=>label.trim()) && item.exhibits.every(ex=>ex.film));
    }
    if (item.tabs) assert.equal(new Set(item.tabs.map(t=>t.id)).size,item.tabs.length);
    if (item.autoAdvance) {
      assert.ok(item.autoAdvance.length>1);
      assert.equal(new Set(item.autoAdvance).size,item.autoAdvance.length);
      for (const id of item.autoAdvance) {
        const movie=item.tabs.find(tab=>tab.id===id)?.exhibit;
        assert.ok(movie?.film && movie.sourceUrl==='https://www.instagram.com/deephallucination/',
          'Only studio films can advance between tabs: '+id);
      }
    }
    Object.values(item).forEach(visit);
  }
  slides.forEach(slide=>visit(slide[lang]));
  assert.equal(new Set(slots).size,slots.length);
  return {films:films.sort(),slots};
}
const manifest = mediaManifest('zh');
assert.deepEqual(manifest,mediaManifest('en'),'Mismatched media in translation');
assert.deepEqual(manifest.films,[...studioFilms,'ganbreeder','ganbreeder-flow','ruy-klein-turn','energy-model','deep-traffic','atlas','coke','genie3','genie4','sora','refik-2017','refik-2018','refik-2019','refik-2020','refik-2022','refik-2024'].sort());
assert.deepEqual(manifest.slots,[]);
const html = fs.readFileSync('index.html','utf8');
assert.deepEqual(html.match(/data-films="([^"]+)"/)[1].split(" "),studioFilms);
assert.ok(html.includes('01 / '+slides.length+'<') && html.includes('max="'+slides.length+'"'), 'Update the HTML fallback count');

function check(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const [key,value] of Object.entries(obj)) {
    if (['src','demoImage','background','centre'].includes(key)) {
      assert.ok(files.has(value), 'Missing or non-local image '+value);
      used.add(value);
    }
    if (key==='detailSrc'||key==='screenSrc') {
      assert.ok(details.has(value),'Missing detail plate '+value);
      used.add(value);
    }
    if (key==='cycle') {
      assert.equal(value.length,2);
      for(const side of value) {
        assert.equal(side.length,6);
        for(const set of side) {
          assert.equal(set.length,3);
          for(const src of set) {
            assert.ok(files.has(src),'Missing CycleGAN example '+src);
            used.add(src);
          }
        }
      }
    }
    if (key==='panorama') {
      assert.equal(value.length,13);
      value.forEach((src,i)=>{
        assert.equal(src,works+'courtyard-'+String(i+1).padStart(2,'0')+'.webp');
        assert.ok(files.has(src),'Missing panorama panel '+src);
        used.add(src);
      });
    }
    if (key==='diagram') assert.equal(typeof diagrams[value],'function', 'Missing diagram '+value);
    if (value && (key==='sourceUrl'||key==='url')) assert.equal(new URL(value).protocol,'https:');
    if (key==='internal') assert.ok(ids.has(obj.id),'Broken internal link '+obj.id);
    check(value);
  }
}
for (const slide of slides) {
  check(slide);
  for (const lang of ['zh','en']) {
    const c = slide[lang];
    assert.ok(!Object.hasOwn(c,'notes'),slide.id+' '+lang+' must not contain speaker notes');
    for (const key of ['title','lead','kicker']) assert.ok(c[key]?.trim(),slide.id+' '+lang+' '+key);
    if (slide.layout==='sequence') assert.ok(c.frames.length>=2 && c.frames[c.start]?.src);
    if (slide.stepCount) assert.equal(c.stepLabels.length,slide.stepCount);
  }
  for (const key of ['tabs','cases','frames','exhibits']) assert.equal(slide.zh[key]?.length,slide.en[key]?.length);
}
for (const file of [...files,...details]) {
  assert.ok(used.has(file),'Unreferenced plate '+file);
  const buffer = fs.readFileSync(file);
  assert.equal(buffer.toString('ascii',0,4),'RIFF');
  assert.equal(buffer.toString('ascii',8,12),'WEBP');
  assert.equal(buffer.readUInt32LE(4)+8,buffer.length,'Truncated image '+file);
}
for (const [i,n] of nodes.entries()) {
  assert.ok(lanes.some(l=>l.id===n.lane) && n.year>=1989 && n.year<=2026 && (!i||nodes[i-1].year<=n.year),n.id);
  assert.equal(new URL(n.url).protocol,'https:');
  for (const lang of ['zh','en']) for (const k of ['name','summary','delta']) assert.ok(n[lang][k]?.trim(),n.id);
}
const summary = [slides.length+' 页',files.size+' 张',nodes.length+' 个节点',selections.length+' 个选例'];
const readme = fs.readFileSync('README.md','utf8');
for (const value of summary) assert.ok(readme.includes(value),'Update README for '+value);
console.log(summary.join(' · '));
