(function(){
'use strict';
const E=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const memory={
 seasons:['🌡 Погода','🌿 Растения','📅 Наблюдение через неделю'],
 food:['🌿 Трава','🦗 Кузнечик','🐸 Лягушка'],
 zones:['Тундра','Климат и растения','Тайга']
};
function plan(d,root){
 const atlas=window.NatureAtlas.presentation?.(d.atlas);
 const model=(['weather','earth','scale'].includes(d.id)?window.WorldVisualLab.presentation?.(d.id):null)||window.WorldObservation?.presentation(d.mini||d.id,atlas)||window.ClassroomMini.picture?.(d.mini)||window.WorldVisualLab.presentation?.(d.id)||atlas;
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
