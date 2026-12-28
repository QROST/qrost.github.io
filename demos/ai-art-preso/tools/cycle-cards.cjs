// Regenerate the 36 classroom illustrations with node tools/cycle-cards.cjs.
// Each trip out and back shares one pose. The cat and tiger albums are unpaired.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const ink = '#202d39', ivory = '#fff4dc';
const poses = [
  { // Sitting
    face:[196,100], tail:'M111 264C42 291 33 260 49 216Q52 194 31 194',
    body:'M107 273C62 229 102 146 162 145L219 129Q239 162 226 217L236 257Q258 260 254 274Z',
    legs:'M179 271H105M178 271Q175 255 144 257M144 257C178 203 137 192 116 211M196 197L201 257Q220 258 216 273',
    belly:'M163 151L222 143Q213 179 196 203Q176 182 163 151',
    marks:'M76 201Q121 187 142 211Q115 205 85 229ZM85 176Q135 159 168 186Q140 181 84 205ZM101 147Q147 135 171 165L104 157ZM81 240Q100 226 119 232L91 251ZM208 174L253 155L240 176ZM210 194L243 183L241 197ZM201 232L218 241L201 245ZM231 215L212 220L237 226Z'
  },
  { // Walking
    face:[244,142], tail:'M86 170C27 151 52 84 26 72',
    body:'M78 158C128 131 148 158 209 128L259 144Q267 198 224 211L195 208Q146 212 116 202L82 211Q59 190 78 158Z',
    feet:'M89 185L53 246L28 257Q25 274 72 269L117 196M106 193L118 267L159 267Q158 253 140 251L137 193M188 187L182 272H223Q224 259 205 255L214 192M213 193L257 266H296Q298 250 269 249L237 183',
    belly:'M118 176Q164 201 230 160L242 189L221 216L121 212Z',
    marks:'M67 148L97 191L83 137ZM89 130L115 187L109 125ZM116 122L142 173L133 133ZM150 135L163 190L169 133ZM177 133L182 170L199 125ZM205 116L206 166L226 115ZM225 180L252 163L253 189Z'
  },
  { // Resting
    face:[222,206], tail:'M92 251Q42 276 26 244Q11 218 37 205',
    body:'M59 258Q50 189 117 181Q166 177 186 197L244 194L253 242Q298 241 298 259L262 268L88 274Q64 274 59 258Z',
    legs:'M67 261Q111 205 146 248L164 262H96M184 240Q192 266 220 268L270 267Q274 254 249 254H223',
    belly:'M165 216Q204 252 265 222V267L199 278Z',
    marks:'M41 215Q90 198 113 235L48 218ZM58 180L110 218L77 174ZM89 169L124 222L113 166ZM129 159L137 218L155 165ZM158 167L163 222L185 180ZM240 235L252 268L256 237Z'
  }
];
const training = [[0,1,2],[1,2,0]], test = [[2,0,1],[0,1,2]];
const cats = ['#4c525a','#737981','#33373d','#65686c','#313336','#80858b'];
const tigers = ['#f1912c','#e67a1e','#f19634','#ed8b27','#ef9438','#e67c29'];
function card(from,type,i) {
  const held = ['real','fake','rec'].includes(type);
  const translated = type.endsWith('fake'), back = type.endsWith('rec');
  const sample = i+(held?3:0);
  const pose = (held?test:training)[from][i], p=poses[pose];
  const flip = [false,true,false,true,false,true][sample] !== !!from;
  // One new training example per round. Change ears first, then the coat and
  // scale, finally the face, legs and tail. The test set uses the last round.
  const earsOnly = type==='train-fake' && i===0;
  const halfway = type==='train-fake' && i===1;
  const tiger = translated && !earsOnly && !halfway ? !from : !!from;
  const stripedBack = halfway ? !tiger : tiger;
  const colour = tiger?tigers[sample]:cats[sample];
  const backColour = tiger?cats[sample]:tigers[sample];
  const size = halfway ? .79 : tiger ? .96 : .61;
  const pointed = earsOnly?tiger:!tiger;
  const earColour = earsOnly ? backColour : pointed?colour:ink;
  const chest = tiger ? ivory : '#fafafa';
  const tail = back ? p.tail.replace(/ [0-9]+$/,pose===0?' 226':pose===1?' 106':' 177') : p.tail;
  const [x,y]=p.face;
  const ears=pointed?'M-46 2L-50 -54L-17 -29H17L50 -54L46 1Z':
    'M-43 -4C-78 -32 -45 -67 -20 -29H20C45 -67 78 -32 43 -4Z';
  const face=tiger?'M-48 10Q-55 -40 0 -40T48 10Q44 47 0 46T-48 10':
    'M-43 -9Q0 -57 43 -9Q52 38 0 41Q-52 38 -43 -9';
  const mask=back?'translate(4 2)':'';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 320 320">
    <rect width="320" height="320" fill="#f7efdb"/>
    <path stroke="#d7cdb7" stroke-width="2" d="M0 73H320M0 123H320M0 173H320M0 223H320"/>
    <path stroke="#b6aa8b" stroke-width="3" d="M0 273H320M8 73h16M8 123h16M8 173h16M8 223h16"/>
    <ellipse cx="165" cy="276" rx="${size*139}" ry="9" fill="#ded2b9"/>
    <g transform="translate(160 273) scale(${flip?-size:size} ${size}) translate(-160 -273)" stroke-linecap="round" stroke-linejoin="round">
      <path d="${tail}" fill="none" stroke="${colour}" stroke-width="18"/>
      ${tiger?`<path d="${tail}" stroke="${ink}" stroke-width="18" stroke-linecap="butt" fill="none" stroke-dasharray="10 13"/>`:''}
      ${p.feet?`<path d="${p.feet}" fill="${colour}" stroke="${ink}" stroke-width="3"/>`:''}
      <defs><clipPath id="coat"><path d="${p.body}"/></clipPath></defs>
      <path d="${p.body}" fill="${halfway?backColour:colour}"/>
      <g clip-path="url(#coat)">
        <path d="${p.belly}" fill="${chest}"/>
        ${stripedBack?`<path d="${p.marks}" fill="${ink}" transform="${mask}"/>`:''}
      </g>
      ${p.legs?`<path d="${p.legs}" stroke="${stripedBack?ink:chest}" stroke-width="3.5" fill="none"/>`:''}
      <g transform="translate(${x} ${y}) rotate(${[0,-5,6,8,-3,3][sample]+(back?7:0)}) scale(${tiger?1:1.06})">
        <path d="${ears}" fill="${earColour}"/>
        <path d="${pointed?'M-40 -30L-24 -19L-40 -10ZM40 -30L24 -19L40 -10Z':'M-51 -31L-39 -19L-32 -33ZM51 -31L39 -19L32 -33Z'}" fill="#eeb299"/>
        <path d="${face}" fill="${colour}"/>
        ${tiger?`<path fill="${ink}" d="M-26 -35L-10 -14L-15 -39L0 -40L-1 -13L9 -39L18 -37L13 -16L29 -33Q0 -44 -26 -35M-49 -14L-29 -6L-48 -3ZM49 -14L29 -6L48 -3ZM-47 4L-26 12L-45 16ZM47 4L26 12L45 16ZM-41 20L-25 23L-33 32ZM41 20L25 23L33 32Z"/>`:''}
        <path d="M-28 0Q-17 -10 -8 0M8 0Q19 -10 28 0" stroke="${tiger?ink:chest}" stroke-width="5" fill="none"/>
        <path fill="${chest}" d="M0 12C-32 4 -35 41 0 37C35 41 32 4 0 12"/>
        <path fill="${ink}" d="M-8 11Q0 7 8 11L0 19Z"/>
        <path stroke="${ink}" stroke-width="2.5" fill="none" d="M0 17q-1 10-11 8M0 17q1 10 11 8M-16 17l-32 -4m32 10-34 6M16 17l32 -4M16 23l34 6"/>
      </g>
    </g>
  </svg>`;
}
async function build(){
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const dir = path.join(__dirname,'../assets/img/works');
    for (const from of [0,1]) for (const type of ['set','real','train-fake','train-rec','fake','rec']) for (let i=0;i<3;i++) {
      const name = 'cycle-'+(from?'b':'a')+'-'+type+'-'+i+'.webp';
      const encoded = await page.evaluate(async svg=>{
        const image = new Image();
        image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 512;
        canvas.getContext('2d').drawImage(image,0,0);
        return canvas.toDataURL('image/webp',.80).split(',')[1];
      },card(from,type,i));
      fs.writeFileSync(path.join(dir,name),Buffer.from(encoded,'base64'));
    }
  } finally { await browser.close(); }
}
build().catch(error=>{console.error(error);process.exitCode=1;});
