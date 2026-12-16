(function(){
'use strict';
const E=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const memory={
 seasons:['🌡 Погода','🌿 Растения','📅 Наблюдение через неделю'],
 food:['🌿 Трава','🦗 Кузнечик','🐸 Лягушка'],
 zones:['Тундра','Климат и растения','Тайга']
};
const tiltBoard={names:['Июнь','Декабрь'],render:i=>{
 const june=i===0,month=june?'Июнь':'Декабрь',earth=june?106:374,rayEnd=june?163:317,rayStart=june?213:267;
 const caption=june?'Северное полушарие наклонено к Солнцу: в России лето, в Австралии зима.':'Южное полушарие наклонено к Солнцу: в России зима, в Австралии лето.';
 return `<figure class="tilt-diagram"><svg viewBox="0 0 480 233" role="img" aria-label="${E(month)}. ${E(caption)} Ось Земли сохраняет направление.">
 <defs><marker id="tilt-ray-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0l8 4-8 4z" fill="#9a5d00"/></marker></defs>
 <circle cx="240" cy="114" r="24" fill="#f9bd43" stroke="#9a5d00" stroke-width="2"/><text x="240" y="76" text-anchor="middle" fill="#543600" font-size="17">Солнце</text>
 <path d="M${rayStart} 105H${rayEnd}M${rayStart} 122H${rayEnd}" fill="none" stroke="#9a5d00" stroke-width="3" marker-end="url(#tilt-ray-tip)"/>
 <circle cx="${earth}" cy="114" r="48" fill="#d5ecff" stroke="#1c5472" stroke-width="3"/>
 <path d="M${earth-41} 96l82 36" stroke="#28765e" stroke-width="3"/><path d="M${earth-29} 181l58-134" stroke="#18364e" stroke-width="3"/>
 <g font-size="16" font-weight="700" fill="#18364e" text-anchor="middle"><text x="${earth+30}" y="39">С</text><text x="${earth-30}" y="199">Ю</text><text x="${earth}" y="223">${month}</text></g>
 </svg><figcaption>${caption} Направление оси не меняется.</figcaption></figure>`;
}};
function plan(d,root){
 const atlas=window.NatureAtlas.presentation?.(d.atlas);
 const model=(d.mini==='tilt'?tiltBoard:null)||(['weather','earth','scale'].includes(d.id)?window.WorldVisualLab.presentation?.(d.id):null)||window.WorldObservation?.presentation(d.mini||d.id,atlas)||window.ClassroomMini.picture?.(d.mini)||window.WorldVisualLab.presentation?.(d.id)||atlas;
 const schem=memory[d.id]||d.steps;
 const baseQuestion=d.ask.replace(/\s*\(\d+ минут[а-я]*\.\)\s*$/i,'');
 const board=model||{names:[],render:()=>`<ol class="board-flow">${schem.map(s=>'<li>'+E(s)+'</li>').join('')}</ol>`};
 root.innerHTML=`<section class="board" aria-labelledby="board-question"><h1 id="board-question">${E(board.questions?.[0]||baseQuestion)}</h1><div class="board-figure" aria-live="polite">${board.render(0)}</div>${d.id==='weather'?window.WorldVisualLab.weatherPanel():''}<div class="board-controls">${board.names.map((x,i)=>`<button type="button" data-board-step="${i}" aria-pressed="${i===0}">${E(x)}</button>`).join('')}<a href="#${d.id}" id="board-back">К плану урока</a></div></section>`;
 [...root.querySelectorAll('[data-board-step]')].forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.boardStep);
  root.querySelector('#board-question').textContent=board.questions?.[i]||baseQuestion;
  root.querySelector('.board-figure').innerHTML=board.render(i);
  root.querySelectorAll('[data-board-step]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 });
 if(d.id==='weather')window.WorldVisualLab.bindWeather(root,root.querySelector('.board-figure'),t=>root.querySelectorAll('[data-board-step]').forEach((b,i)=>b.setAttribute('aria-pressed',String(t===[-5,0,5][i]))));
 root.querySelector('#board-back').href=location.pathname+'#'+d.id;
}
window.ClassroomBoard={plan};
})();
