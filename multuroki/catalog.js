'use strict';
const form=document.querySelector('.filters');
const grade=document.querySelector('#grade'), topic=document.querySelector('#topic');
const cards=[...document.querySelectorAll('.catalog article')];
function filter(){
 let count=0;
 for(const card of cards){
  const show=(!grade.value||card.dataset.grades.split(' ').includes(grade.value))&&(!topic.value||card.dataset.topic===topic.value);
  card.hidden=!show; if(show) count++;
  else card.querySelector('video').pause();
 }
 document.querySelector('#found').textContent='Найдено: '+count;
 document.querySelector('#empty').hidden=count>0;
}
form.hidden=false;form.addEventListener('change',filter);form.addEventListener('reset',()=>setTimeout(filter,0));
form.addEventListener('submit',e=>e.preventDefault());
for(const d of document.querySelectorAll('.lesson'))d.addEventListener('toggle',()=>{if(!d.open)d.querySelector('video').pause()});
function anchor(){const card=cards.find(x=>'#'+x.id===location.hash);if(card){if(card.hidden){form.reset();grade.value='';topic.value='';filter()}card.querySelector('.lesson').open=true;}}
addEventListener('hashchange',anchor);filter();anchor();
