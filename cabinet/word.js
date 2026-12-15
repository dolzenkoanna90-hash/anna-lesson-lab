/* Native, uncompressed OOXML package. Generated entirely in the teacher's browser. */
(() => {
 'use strict';
 const encoder=new TextEncoder(), bytes=t=>encoder.encode(t);
 const crcTable=Array.from({length:256},(_,c)=>{for(let n=0;n<8;n++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
 function crc(data){let c=0xffffffff;for(const b of data)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
 function zip(files){
  const local=[],central=[];let offset=0,size=0;
  for(const [path,xml] of Object.entries(files)){
   const name=bytes(path),data=bytes(xml),sum=crc(data),head=new Uint8Array(30),dir=new Uint8Array(46);
   const v=new DataView(head.buffer),z=new DataView(dir.buffer);
   v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);
   v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);
   z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);dir.set(head.subarray(4,30),6);z.setUint32(42,offset,true);
   local.push(head,name,data);central.push(dir,name);offset+=head.length+name.length+data.length;size+=dir.length+name.length;
  }
  const end=new Uint8Array(22),e=new DataView(end.buffer),count=Object.keys(files).length;
  e.setUint32(0,0x06054b50,true);e.setUint16(8,count,true);e.setUint16(10,count,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);
  return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 }
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const base='http://schemas.openxmlformats.org/',word=base+'wordprocessingml/2006/main',rel=base+'officeDocument/2006/relationships',rels=base+'package/2006/relationships';
 const esc=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const style=(id,name,par='',run='')=>'<w:style w:type="paragraph" '+(id==='Normal'?'w:default="1" ':'')+'w:styleId="'+id+'"><w:name w:val="'+name+'"/>'+(id==='Normal'?'':'<w:basedOn w:val="Normal"/>')+'<w:next w:val="Normal"/><w:qFormat/><w:pPr>'+par+'</w:pPr><w:rPr>'+run+'</w:rPr></w:style>';
 const ink='<w:b/><w:color w:val="294A64"/>',noIndent='<w:ind w:firstLine="0"/>',font='<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>';
 const fontSize='<w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="ru-RU"/>';
 const styles=xml+'<w:styles xmlns:w="'+word+'"><w:docDefaults><w:rPrDefault><w:rPr>'+font+fontSize+'</w:rPr></w:rPrDefault></w:docDefaults>'+
  style('Normal','Normal','<w:widowControl/><w:spacing w:before="0" w:after="30" w:line="240" w:lineRule="auto"/><w:ind w:firstLine="709"/>',font+fontSize)+
  style('Title','Title','<w:keepNext/><w:keepLines/>'+noIndent+'<w:jc w:val="center"/>',ink)+
  style('Meta','Сведения об уроке','<w:keepNext/><w:spacing w:after="110"/>'+noIndent+'<w:jc w:val="center"/>','<w:i/>')+
  style('Heading1','heading 1','<w:keepNext/><w:keepLines/><w:spacing w:before="74" w:after="15"/>'+noIndent+'<w:outlineLvl w:val="0"/>',ink)+
  style('Rule','Строка для ответа','<w:spacing w:before="0" w:after="45"/>'+noIndent,'<w:color w:val="8B99A3"/>')+
  style('Question','Вопрос','<w:keepNext/>','<w:i/>')+
  style('Link','Ссылка на материал',noIndent,'<w:color w:val="255B8F"/><w:u w:val="single"/>')+'</w:styles>';
 window.WorkshopWord=rows=>{
  let links='',n=0;
  const body=rows.map(({kind,body,href})=>{
   const runs=String(kind==='Rule'?'_'.repeat(62):body).split(/\r?\n/).map((text,i)=>'<w:r>'+(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+esc(text)+'</w:t></w:r>').join('');
   let value=runs;
   if(href){
    const id='rIdLink'+(++n);
    links+='<Relationship Id="'+id+'" Type="'+rel+'/hyperlink" Target="'+esc(href)+'" TargetMode="External"/>';
    value='<w:hyperlink r:id="'+id+'">'+runs+'</w:hyperlink>';
   }
   return '<w:p><w:pPr><w:pStyle w:val="'+kind+'"/></w:pPr>'+value+'</w:p>';
  }).join('');
  return zip({
   '[Content_Types].xml':xml+'<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
   '_rels/.rels':xml+'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>',
   'word/document.xml':xml+'<w:document xmlns:w="'+word+'" xmlns:r="'+rel+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="800" w:bottom="720" w:left="930" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>',
   'word/styles.xml':styles,
   'word/_rels/document.xml.rels':xml+'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+rel+'/styles" Target="styles.xml"/>'+links+'</Relationships>'
  });
 };
})();
