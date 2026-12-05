/* Local spaced practice. No recording, account, requests, or background timer. */
(function(){
'use strict';
const key='spotlight-food-practice-v1';
const words=['burgers','chips','apples','bananas','sandwiches','chocolate','eggs'];
const pad=x=>String(x).padStart(2,'0');
function day(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function load(){
 try{
  const x=JSON.parse(localStorage.getItem(key)||'{}');
  const pending={};
  for(const w of words)if(/^\d{4}-\d{2}-\d{2}$/.test(x?.pending?.[w]||''))pending[w]=x.pending[w];
  const last=x?.last;
  return {pending,last:last&&typeof last.total==='number'&&Array.isArray(last.weak)?last:null};
 }catch{return {pending:{},last:null}}
}
let memory=load();
let persistent=true;
function save(){
 try{localStorage.setItem(key,JSON.stringify(memory))}
 catch{persistent=false}
}
function setMiss(w){if(!words.includes(w))return;memory.pending[w]=day(1);save()}
function complete(w,correct,track){
 if(!correct){setMiss(w);return}
 // An immediate retry is for learning; it does not cancel tomorrow's review.
 if(track==='review'&&memory.pending[w]&&memory.pending[w]<=day()){
  delete memory.pending[w];save()
 }
}
function result(x){memory.last=x;save()}
function state(){
 let pending=Object.keys(memory.pending);return {pending,ready:pending.filter(w=>memory.pending[w]<=day()),last:memory.last,persistent};
}
window.SpotlightFoodReview={state,setMiss,complete,result};
})();
