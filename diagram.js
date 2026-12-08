'use strict';

// Shared part taxonomy: the drawing, its key and the catalogue use the same IDs.
const partTypes = [
  {id:'motor', ka:'ამძრავის ძრავა', en:'Drive motor', marker:[126,87], tip:[177,94], end:[205,102]},
  {id:'sheave', ka:'წამყვანი შკივი', en:'Traction sheave', marker:[314,64], tip:[284,74], end:[246,81]},
  {id:'ropes', ka:'საკიდი ბაგირები', en:'Suspension ropes', marker:[170,170], tip:[219,175], end:[222,170]},
  {id:'control-board', ka:'მართვის დაფა', en:'Control board', marker:[100,315], tip:[147,315], end:[147,315]},
  {id:'counterweight', ka:'საპირწონე', en:'Counterweight', marker:[397,215], tip:[344,221], end:[342,235]},
  {id:'guide-rails', ka:'მიმმართველი რელსები', en:'Guide rails', marker:[397,455], tip:[352,450], end:[352,455]},
  {id:'cabin-accessories', ka:'კაბინა და აქსესუარები', en:'Cabin & accessories', marker:[146,402], tip:[190,367], end:[192,365]},
  {id:'door-mechanism', ka:'კარის მექანიზმი', en:'Door mechanism', marker:[386,384], tip:[283,362], end:[285,361]},
  {id:'door-sensor', ka:'კარის სენსორი', en:'Door sensor', marker:[399,302], tip:[326,323], end:[325,325]},
  {id:'buffers', ka:'ბუფერები', en:'Buffers', marker:[148,520], tip:[232,498], end:[214,500]},
  {id:'limit-switch', ka:'უსაფრთხოების ჩამრთველი', en:'Safety limit switch'}
];
const diagramParts = partTypes.filter(part=>part.marker);
const partName = id => {
  const part=partTypes.find(part=>part.id===id);
  return part?t(part.ka,part.en):t('უცნობი ნაწილი','Unknown part');
};
const partCatalog = id => 'catalog?part='+encodeURIComponent(id);
const supplyLabel = p => p.voltage==='none'
  ?t('მექანიკური ნაწილი','Mechanical part')
  :p.voltage==='220'?'220 V · DEMO':p.voltage+' V DC';

// Each selectable body follows the actual physical part. Transparent strokes
// enlarge thin targets without laying a single hitbox over neighbouring parts.
const partVisuals = {
  'guide-rails': {
    art:'<path class="part-line structural" d="M139 64v425m18-415v424m204-405v410m-18-400v410"/>',
    hit:'<path d="M148 67v433M352 93v420" class="part-hit" stroke-width="24"/>',
    viewBox:'105 30 290 510'
  },
  ropes: {
    art:'<path class="part-line copper" d="M212 89v167m10-162v165m11-162v158m51-160v195m7-198v199m7-202v202"/>',
    hit:'<path d="M222 119v131m69-140v180" class="part-hit" stroke-width="26"/>',
    viewBox:'170 70 170 240'
  },
  counterweight: {
    art:'<path class="part-solid" d="m310 196 29-8 17 10v134l-30 8-16-10Z" fill="#b5c2c3" stroke="#627982"/><path class="part-line fine-line" d="m326 205 30-7m-30 7v135m-15-119 45-12m-45 39 45-12m-45 39 45-12m-45 39 45-12"/>',
    hit:'<path class="part-hit" d="m310 196 29-8 17 10v134l-30 8-16-10Z" stroke-width="10"/>',
    viewBox:'265 168 135 192'
  },
  'cabin-accessories': {
    art:'<path class="part-solid" d="m169 259 96-23 66 37v147l-99 27-63-38Z" fill="url(#finder-cabin-shade)" stroke="#22333d" stroke-width="1.4"/><path class="part-line structural" d="m169 259 63 38 99-24m-99 24v150"/><path class="part-solid" d="m181 287 34 20v79l-34-20Z" fill="#d5ded9" stroke="#819397"/><path class="part-line copper" d="m179 252 91-21 67 37"/><path class="part-line structural" d="m169 418 62 38 100-27"/>',
    hit:'', viewBox:'145 215 210 260'
  },
  'door-mechanism': {
    art:'<path class="part-solid" d="m241 314 79-22v117l-79 23Z" fill="#e8ece7" stroke="#22333d"/><path class="part-line" d="M279 303v119" stroke="#6c8189"/><path class="part-line fine-line" d="m245 319 30-8v106l-30 8Zm38-10 33-9v106l-33 9Z"/>',
    hit:'', viewBox:'208 274 145 176'
  },
  'door-sensor': {
    art:'<path class="part-solid" d="m322 298 4-1v109l-4 1Z" fill="#e09a5b" stroke="#b9753e"/>',
    hit:'<path class="part-hit" d="M324 298v109" stroke-width="18"/>',
    viewBox:'290 285 70 135'
  },
  'control-board': {
    art:'<path class="part-solid" d="m157 350-22-13v-52l22 12Z" fill="#22333d"/><path class="part-detail" d="m141 294 10 6v12l-10-6Z" fill="#e09a5b"/><circle cx="147" cy="322" r="2" fill="#e09a5b"/>',
    hit:'<path class="part-hit" d="m157 350-22-13v-52l22 12Z" stroke-width="8"/>',
    viewBox:'115 265 62 105'
  },
  buffers: {
    art:'<path class="part-solid" d="m203 484 12-3 9 6v35l-12 4-9-6Zm72-19 12-3 9 6v35l-12 4-9-6Z" fill="#d1935c" stroke="#a36939"/><path class="part-line structural" d="m199 490 28 15m-28-6 28 15m44-43 28 15m-28-6 28 15"/>',
    hit:'<path class="part-hit" d="M214 484v39m72-58v39" stroke-width="36"/>',
    viewBox:'175 440 145 110'
  },
  motor: {
    art:'<path class="part-solid" d="m152 69 58-12 48 25-59 15Z" fill="#c4d0cf" stroke="#71818a"/><path class="part-solid" d="m201 87 28 15 29-7v14l-29 7-28-15Z" fill="#536873" stroke="#22333d"/><path class="part-line" d="m206 77 24-16 28 12" stroke="#83949a" fill="none"/>',
    hit:'<path class="part-hit" d="m155 70 45 25 30 15 24-6" stroke-width="18"/>',
    viewBox:'130 35 150 110'
  },
  sheave: {
    art:'<ellipse class="part-solid" cx="230" cy="81" rx="30" ry="22" fill="#22333d"/><ellipse class="part-detail" cx="230" cy="81" rx="21" ry="15" fill="#e09a5b"/><ellipse cx="230" cy="81" rx="9" ry="6" fill="#22333d"/>',
    hit:'', viewBox:'182 33 96 96'
  }
};

function elevatorFinder(){
  const label=t('ლიფტის ნაწილების ინტერაქტიული სქემა','Interactive elevator parts diagram');
  const openLabel=t('გაფილტრული კატალოგის ნახვა','View filtered catalogue');
  const number=id=>String(diagramParts.findIndex(part=>part.id===id)+1).padStart(2,'0');
  const partLink=(id,content,marker=false)=>`<a class="diagram-part${marker?' diagram-marker':''}" data-diagram-part="${id}" href="#/${partCatalog(id)}" ${marker?'tabindex="-1" aria-hidden="true"':`aria-label="${partName(id)} — ${openLabel}" aria-describedby="diagram-instructions"`}>${content}</a>`;
  return `<section class="diagram-shell elevator-finder" aria-label="${label}">
    <div class="diagram-heading"><span>${t('იპოვე სქემაზე','FIND IT ON THE DIAGRAM')}</span><span>${diagramParts.length} ${t('ნაწილი','PARTS')}</span></div>
    <p id="diagram-instructions" class="diagram-instructions">${t('მიუთითე ნაწილზე სახელის სანახავად. დააკლიკე კატალოგში გადასასვლელად.','Hover to identify a part. Select it to explore the catalogue.')}</p>
    <div class="diagram-stage">
      <svg class="elevator-diagram" viewBox="0 0 520 590" role="group" aria-label="${label}">
        <defs><linearGradient id="finder-cabin-shade" x1="0" x2="1"><stop stop-color="#d9e0dd"/><stop offset="1" stop-color="#bac7c7"/></linearGradient></defs>
        <g transform="translate(24 2)">
          <g class="diagram-context" aria-hidden="true"><path d="m125 55 152-29 104 55v421l-156 43-100-58Z" class="shaft-line"/><path d="m125 55 100 56 156-30M225 111v434M277 26v421l104 55M125 487l152-40" class="shaft-line"/><path d="m125 153 100 55 156-34m-256 80 100 57 156-38m-256 81 100 59 156-41" class="fine-line"/><path d="m122 510 103 60 163-46M113 55l-19 3v427l20-4M94 59l5 6m-5 420 5-9" class="fine-line"/></g>
          ${Object.entries(partVisuals).map(([id,{art,hit}])=>partLink(id,hit+`<g class="part-art">${art}</g>`)).join('')}
          ${diagramParts.map(({id,marker:[x,y],end:[ex,ey]})=>partLink(id,`<path class="diagram-leader" d="M${x} ${y} ${ex} ${ey}"/><circle class="marker-hit" cx="${x}" cy="${y}" r="22"/><circle class="marker-disc" cx="${x}" cy="${y}" r="13"/><text class="marker-number" x="${x}" y="${y}" dy=".35em" text-anchor="middle">${number(id)}</text>`,true)).join('')}
        </g>
      </svg>
      <div id="elevator-part-tooltip" class="diagram-tooltip" role="tooltip" hidden><span class="tooltip-index"></span><div><strong></strong><span class="tooltip-hint">${openLabel}</span></div></div>
      <span class="diagram-concept">${t('საილუსტრაციო სქემა','CONCEPTUAL DIAGRAM')}</span>
    </div>
    <details class="diagram-key"><summary>${t('ყველა ნაწილის ჩამონათვალი','Browse all parts')}<span class="key-toggle" aria-hidden="true">+</span></summary><nav class="diagram-key-list" aria-label="${t('ნაწილები სქემაზე','Parts in the diagram')}">${diagramParts.map(({id})=>`<a href="#/${partCatalog(id)}" data-diagram-part="${id}"><span>${number(id)}</span>${partName(id)}</a>`).join('')}</nav></details>
  </section>`;
}

let diagramHideTimer;
function hideDiagramPart(finder){
  clearTimeout(diagramHideTimer);
  if(!finder)return;
  finder.querySelectorAll('[data-diagram-part]').forEach(node=>node.classList.remove('is-active'));
  finder.classList.remove('has-active-part');
  delete finder.dataset.activePart;
  finder.querySelector('.diagram-tooltip').hidden=true;
}
function positionDiagramTooltip(finder,part){
  const stage=finder.querySelector('.diagram-stage');
  const svg=stage.querySelector('svg');
  const tooltip=stage.querySelector('.diagram-tooltip');
  const matrix=svg.getScreenCTM();
  if(!matrix)return;
  const point=svg.createSVGPoint();
  point.x=part.tip[0]+24;point.y=part.tip[1]+2;
  const target=point.matrixTransform(matrix),bounds=stage.getBoundingClientRect();
  const width=tooltip.offsetWidth,height=tooltip.offsetHeight;
  const left=Math.max(8,Math.min(target.x-bounds.left-width/2,bounds.width-width-8));
  let top=target.y-bounds.top-height-26;
  if(top<8)top=target.y-bounds.top+30;
  top=Math.max(8,Math.min(top,bounds.height-height-8));
  tooltip.style.left=left+'px';tooltip.style.top=top+'px';
}
function showDiagramPart(node){
  clearTimeout(diagramHideTimer);
  const finder=node.closest('.elevator-finder');
  const part=diagramParts.find(part=>part.id===node.dataset.diagramPart);
  if(!finder||!part)return;
  finder.dataset.activePart=part.id;
  finder.classList.add('has-active-part');
  finder.querySelectorAll('[data-diagram-part]').forEach(el=>el.classList.toggle('is-active',el.dataset.diagramPart===part.id));
  const tooltip=finder.querySelector('.diagram-tooltip');
  tooltip.querySelector('strong').textContent=partName(part.id);
  tooltip.querySelector('.tooltip-index').textContent=String(diagramParts.indexOf(part)+1).padStart(2,'0');
  tooltip.hidden=false;
  positionDiagramTooltip(finder,part);
}
document.addEventListener('pointerover',event=>{
  if(event.pointerType==='touch')return;
  const node=event.target.closest('[data-diagram-part]');
  if(node)showDiagramPart(node);
  else if(event.target.closest('.diagram-tooltip'))clearTimeout(diagramHideTimer);
});
document.addEventListener('pointerout',event=>{
  if(event.pointerType==='touch')return;
  const finder=event.target.closest('.elevator-finder');
  if(!finder||!event.target.closest('[data-diagram-part],.diagram-tooltip'))return;
  const next=event.relatedTarget;
  if(next instanceof Element&&finder.contains(next)&&next.closest('[data-diagram-part],.diagram-tooltip'))return;
  diagramHideTimer=setTimeout(()=>{
    const focused=finder.querySelector('[data-diagram-part]:focus-visible');
    if(focused)showDiagramPart(focused);else hideDiagramPart(finder);
  },120);
});
document.addEventListener('focusin',event=>{
  const node=event.target.closest('[data-diagram-part]');
  if(node)showDiagramPart(node);
});
document.addEventListener('focusout',event=>{
  const finder=event.target.closest('.elevator-finder');
  if(finder&&!event.relatedTarget?.closest('[data-diagram-part]'))hideDiagramPart(finder);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')hideDiagramPart(document.querySelector('.elevator-finder'));
});
window.addEventListener('resize',()=>{
  const finder=document.querySelector('.elevator-finder.has-active-part');
  if(finder){const part=diagramParts.find(part=>part.id===finder.dataset.activePart);if(part)positionDiagramTooltip(finder,part)}
});
