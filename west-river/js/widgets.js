(function(){
'use strict';
function startWidgets(){
 const d=window.WR;
 const $=id=>document.getElementById(id);
 const coverage=$('coverage'),calendar=$('calendar');
 function init(el){el.classList.add('wr-data');el.innerHTML=''}
 function choices(el,group,labels,initial,update){
   const picker=document.createElement('div');
   picker.className='wd-choice';
   picker.setAttribute('role','group');picker.setAttribute('aria-label',group);
   el.prepend(picker);
   function select(i){
     Array.from(picker.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
     update(i);
   }
   labels.forEach((label,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent=label;
     b.addEventListener('click',()=>select(i));picker.appendChild(b);
   });
   select(initial);
 }
 function bar(p,alt=false){return '<span class="wd-track'+(alt?' wd-alt':'')+'"><span style="width:'+p+'%"></span></span><span class="wd-end">'+p.toFixed(1)+'%</span>'}
 if(coverage){
  init(coverage);
  const size=d.size, total=size.reduce((a,b)=>a+b[1],0);
  const limit=Math.max(...size.map(v=>Math.abs(v[0])));
  coverage.innerHTML='<div class="wd-range"><label for="wd-range">Days on either side of a crest</label><input id="wd-range" type="range" step="1" value="3" min="0" max="'+limit+'"><output for="wd-range"></output></div><div class="wd-grid" aria-live="polite"></div>';
  const r=coverage.querySelector('input');
  function draw(){
   const width=Number(r.value);
   const kept=size.filter(x=>Math.abs(x[0])<=width);
   const label=width?'±'+width+(width===1?' day':' days'):'Crest day';
   coverage.querySelector('output').textContent=label;r.setAttribute('aria-valuetext',label);
   coverage.querySelector('.wd-grid').innerHTML='<span>'+kept.length+' of '+size.length+' batches</span>'+bar(100*kept.length/size.length)+'<span>Estimated fry abundance</span>'+bar(100*kept.reduce((a,b)=>a+b[1],0)/total,true);
  }
  r.addEventListener('input',draw);draw();
 }
 if(calendar){
  init(calendar);
  const names=[...new Set(d.first.map(v=>v[0]))], years=[...new Set(d.first.map(v=>v[1]))].sort();
  calendar.innerHTML='<div class="wd-dates" aria-live="polite"></div>';
  function fmt(md){return Number(md.slice(3))+'&nbsp;'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(md.slice(0,2))-1]}
  choices(calendar,'Definition of the first record',['First confirmed','First readable'],0,i=>{
   const header='<table aria-label="'+(i?'First readable estimate':'First confirmed presence')+' by year"><thead><tr><th scope="col">Year</th>'+names.map(name=>'<th scope="col"'+(name.length>12?' class="wd-long"':'')+'>'+name+'</th>').join('')+'</tr></thead><tbody>';
   calendar.querySelector('.wd-dates').innerHTML=header+years.map(y=>{
    const dates=names.map(n=>d.first.find(v=>v[0]===n && v[1]===y)[2+i]);
    const first=[...dates].sort()[0];
    return '<tr><th scope="row">'+y+'</th>'+dates.map(x=>'<td'+(x===first?' class="wd-first"':'')+'>'+fmt(x)+'</td>').join('')+'</tr>';
   }).join('')+'</tbody></table>';
  });
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startWidgets,{once:true});else startWidgets();
})();
