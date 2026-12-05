(() => {
  'use strict';
  const nouns = {
    apple: {plural:'apples', article:'an', images:['Одно яблоко','Два яблока','Три яблока']},
    banana:{plural:'bananas',article:'a', images:['Один банан','Два банана','Три банана']},
    egg:{plural:'eggs',article:'an', images:['Одно яйцо','Два яйца','Три яйца']},
    burger:{plural:'burgers',article:'a', images:['Один бургер','Два бургера','Три бургера']},
    sandwich:{plural:'sandwiches',article:'a', images:['Один бутерброд','Два бутерброда','Три бутерброда']},
  };
  const sets = [['apple',1],['banana',2],['egg',1],['burger',3],['sandwich',2],
                ['banana',1],['apple',3],['burger',1],['egg',2],['sandwich',1]];
  const numbers = ['', '', 'two', 'three'];
  const root = document.querySelector('#number-game');
  const start = document.querySelector('#number-start');
  if (!root || !start) return;
  let deck=[], missed=new Set(), pos=0, score=0, flawless=true, solved=false;
  const E = (tag, text, cls) => {const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  const B = (text, fn, primary=false) => {const b=E('button',text,'number-btn'+(primary?' number-primary':''));b.type='button';b.addEventListener('click',fn);return b;};
  const focusHeading = (heading) => {heading.tabIndex=-1;heading.focus();};
  const begin = (items) => {deck=[...items];missed=new Set();pos=0;score=0;show();};
  function show() {
    flawless=true;solved=false;
    const item=deck[pos], [noun,count]=item, {plural,article,images}=nouns[noun];
    const other=article==='an'?'a':'an';
    const correct=count===1?article+' '+noun:numbers[count]+' '+plural;
    const alternatives=count===1?[other+' '+noun,article+' '+plural]:[numbers[count]+' '+noun,article+' '+noun];
    const options=[...alternatives];
    options.splice((pos*2+Math.floor(pos/3))%3,0,correct);
    const reason=count===1
      ? 'Предмет один: окончание не добавляем. Перед '+(article==='an'?'гласным':'согласным')+' звуком выбираем '+article+'.'
      : 'Предметов '+(count===2?'два':'три')+': к '+noun+' добавляем '+(noun==='sandwich'?'-es':'-s')+'.';
    const stage=E('div','','number-stage');
    const heading=E('h3',`Задание ${pos+1} из ${deck.length}: выбери подпись`);
    const art=E('div','','number-art');
    art.setAttribute('role','img'); art.setAttribute('aria-label',images[count-1]);
    const ns='http://www.w3.org/2000/svg';
    for(let i=0;i<count;i++){
      const svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
      svg.setAttribute('viewBox','0 0 120 100');svg.setAttribute('aria-hidden','true');
      use.setAttribute('href','/anna-lesson-lab/spotlight-2/assets/number-objects.svg#'+noun);
      use.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','/anna-lesson-lab/spotlight-2/assets/number-objects.svg#'+noun);
      svg.append(use);art.append(svg);
    }
    const buttons=E('div','','number-options');
    const feedback=E('p','','number-feedback');feedback.setAttribute('role','status');
    const next=B(pos+1===deck.length?'Посмотреть результат':'Следующее задание',()=>{pos++;pos===deck.length?result():show();},true);
    next.hidden=true;
    for(const answer of options){
      const button=B(answer,()=>{
        if(solved||button.getAttribute('aria-disabled')==='true')return;
        if(answer!==correct){
          flawless=false;missed.add(item);button.dataset.answer='no';button.setAttribute('aria-disabled','true');
          feedback.textContent='Попробуй ещё раз. '+reason;return;
        }
        solved=true;if(flawless)score++;
        button.dataset.answer='yes';
        for(const b of buttons.children)b.setAttribute('aria-disabled','true');
        feedback.textContent='Верно! '+reason;
        next.hidden=false;
      });
      button.lang='en';buttons.append(button);
    }
    stage.append(heading,art,buttons,feedback,next);root.replaceChildren(stage);focusHeading(heading);
  }
  function result(){
    const stage=E('div','','number-stage');
    const heading=E('h3',`С первого раза: ${score} из ${deck.length}`);
    const actions=E('div','','number-result-actions');
    const repeat=[...missed];
    if(repeat.length)actions.append(B('Повторить трудные',()=>begin(repeat),true));
    actions.append(B('Начать заново',()=>begin(sets),!repeat.length));
    stage.append(heading,E('p',repeat.length?'Повтори задания, где понадобилась подсказка.':'Все ответы верны с первой попытки!'),actions);
    root.replaceChildren(stage);focusHeading(heading);
  }
  start.addEventListener('click',()=>begin(sets));
})();
