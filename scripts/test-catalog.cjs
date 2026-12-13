/* Exercise the real catalog UI with the published material data, without network. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const materials=JSON.parse(fs.readFileSync('data/materials.json','utf8'));
function search(q='',filters={},favorites=[]){
 const ids=['q','grade','subject','topic','author','work','kind','format','lesson','sort','favorites','catalogFilters','results','resultCount','empty','sortHint'];
 const nodes=Object.fromEntries(ids.map(id=>[id,{value:id==='sort'?'name':'',checked:false,append(){},addEventListener(){},replaceChildren(...items){this.items=items}}]));
 const params=new URLSearchParams({q,...filters});
 const context={window:{Lab:{materials,getFavorites:()=>new Set(favorites),el:()=>({}),card:m=>m,count:()=>new Promise(()=>{})}},document:{body:{dataset:{catalog:'all'}},getElementById:id=>nodes[id],addEventListener(){}},location:{search:'?'+params,href:'https://example.org/catalog/?'+params},history:{replaceState(){}},URL,URLSearchParams,setTimeout,clearTimeout};
 vm.runInNewContext(fs.readFileSync('assets/platform/catalog.js','utf8'),context);
 return nodes.results.items.map(m=>m.id);
}
assert(search('«Муму» 5 класс').includes('mumu-usadba-5'));
assert(!search('«Муму» 6 класс').includes('mumu-usadba-5'));
assert(search('словообразование, 6 класс').includes('slovoobrazovatelnaya-laboratoriya-6'));
assert(search('словообразование 6 кл.').includes('slovoobrazovatelnaya-laboratoriya-6'));
assert(search('Ночь перед Рождеством').includes('night-before-christmas-5'));
assert.equal(search('несуществующая_тема_xyz').length,0);
assert.equal(search('',{favorites:'1'}).length,0);
assert.deepEqual(search('',{favorites:'1'},['mumu-usadba-5']),['mumu-usadba-5']);
assert.equal(search('').length,materials.length);
assert(search('Муму',{grade:'5',subject:'Литература'}).includes('mumu-usadba-5'));
assert.equal(search('Муму',{grade:'6'}).length,0);
assert.equal(search('тренажёр').length,search('тренажер').length);
assert(search('Бородино',{grade:'5',kind:'Конспект урока',format:'DOCX',lesson:'27'}).includes('borodino-5'));
assert(!search('Бородино',{grade:'5',kind:'Конспект урока',format:'PDF'}).includes('borodino-5'));
assert(search('Дубровский 6 класс',{kind:'Презентация',format:'PPTX'}).includes('dubrovsky-7-9-6'));
console.log('15 catalog checks passed: quotes, punctuation, class phrases, filters, favorites, empty results, ё/е.');
