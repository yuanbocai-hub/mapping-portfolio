(()=>{
'use strict';
const $=s=>document.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const data=window.WR,route=$('#route');
route.setAttribute('d','M'+data.trace.map(a=>a.join(' ')).join('L'));
const len=route.getTotalLength(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
route.style.strokeDasharray=len+' '+len;
// The same zoomable viewer serves the report plots and the two field photographs.
const viewer=$('#viewer'),board=$('#scrollview'),img=$('#full');
let zoom=1,launch;
function showImage(mult=1,center=true){
 if(!img.naturalWidth||!viewer.open)return;
 const w=board.clientWidth,h=board.clientHeight;
 const cx=center ? 0.5 : (board.scrollLeft+w/2)/board.scrollWidth,cy=center ? 0.5 : (board.scrollTop+h/2)/board.scrollHeight;
 zoom=Math.min(6,Math.max(1,mult));
 const px=Math.min(w-4,(h-4)*img.naturalWidth/img.naturalHeight)*zoom;
 img.style.width=px+'px';img.style.height=px*img.naturalHeight/img.naturalWidth+'px';
 board.scrollTop=cy*board.scrollHeight-h/2;board.scrollLeft=cx*board.scrollWidth-w/2;
 $('#smaller').disabled=zoom<=1;$('#larger').disabled=zoom>=6;
}
function view(fig,origin){
 launch=origin;const im=fig.querySelector('img');
 $('#viewtitle').textContent=fig.dataset.tag;
 all('.reading-panel').forEach(panel=>{
  panel.hidden=panel.id!==fig.dataset.reading;
  panel.scrollTop=0;
 });
 img.alt=im.alt;img.onload=()=>showImage();img.src=im.currentSrc||im.src;
 viewer.showModal();$('#escape').focus({preventScroll:true});if(img.complete)showImage();
}
all('.reading-link').forEach(button=>{
 button.addEventListener('click',()=>view(button,button));
});
all('.site-photo').forEach(button=>{
 button.addEventListener('click',()=>view(button,button));
});
$('#escape').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{img.removeAttribute('src');if(launch)launch.focus({preventScroll:true})});
$('#smaller').onclick=()=>showImage(zoom/1.5,false);$('#larger').onclick=()=>showImage(zoom*1.5,false);$('#fit').onclick=()=>showImage();
viewer.addEventListener('keydown',e=>{
 if(e.key==='+'||e.key==='=')showImage(zoom*1.5,false);
 if(e.key==='-')showImage(zoom/1.5,false);
 if(e.key==='0')showImage();
});
img.ondblclick=()=>showImage(zoom>1?1:2.3);
let drag=null;
board.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||zoom<=1)return;e.preventDefault();board.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,board.scrollLeft,board.scrollTop]});
board.addEventListener('pointermove',e=>{if(drag){board.scrollLeft=drag[2]+drag[0]-e.clientX;board.scrollTop=drag[3]+drag[1]-e.clientY}});
board.addEventListener('lostpointercapture',()=>drag=null);
// Keep one plate in view per chapter. Reading steps only shift emphasis.
const blocks=all('.spread').map(spread=>{
 const fig=spread.querySelector('.stage figure'),steps=all('.step',spread);
 if(!fig||!steps.length)return ()=>{};
 const label=fig.dataset.tag;
 const bar=document.createElement('div');bar.className='platebar';
 const tag=document.createElement('span');tag.className='tag';tag.textContent=label;bar.append(tag);
 const open=fig.querySelector('button.open');
 open.setAttribute('aria-label','Enlarge '+label+'. '+open.querySelector('img').alt);
 const big=document.createElement('button');big.className='enlarge';big.textContent='Enlarge ↗';
 big.setAttribute('aria-label','Enlarge '+label);bar.append(big);
 big.onclick=()=>view(fig,big);open.onclick=()=>view(fig,open);
 fig.prepend(bar);
 fig.classList.add('live');
 let active=-1;
 return function(){
   const rect=spread.getBoundingClientRect();
   if(rect.top>innerHeight*1.4||rect.bottom<-innerHeight*.4)return;
   const narrow=matchMedia('(max-width:850px),(max-aspect-ratio:4/5)').matches;
   const stop=narrow ? 0.70 : 0.51;
   let n=0;steps.forEach((el,j)=>{if(el.getBoundingClientRect().top<innerHeight*stop)n=j});
   if(n!==active){
    active=n;fig.dataset.focus=steps[n].dataset.focus||'';
   }
 };
});
document.documentElement.classList.add('ready');
const sections=all('.chapter'),links=all('.navlinks a'),progress=$('#progress'),bridge=$('#upstream');
// Pan only the chapter strip, leaving vertical reading position untouched.
const titles=$('#chapter-titles'),prev=$('#nav-prev'),next=$('#nav-next');
function ends(){
 prev.disabled=titles.scrollLeft<0.5;
 next.disabled=titles.scrollLeft+titles.clientWidth>=titles.scrollWidth-0.5;
}
function reveal(link){
 if(!link || titles.scrollWidth<=titles.clientWidth)return;
 const box=titles.getBoundingClientRect(),item=link.getBoundingClientRect();
 if(item.left<box.left || item.right>box.right){
  const delta=(item.left+item.right-box.left-box.right)/2;
  titles.scrollLeft+=delta;
 }
 ends();
}
function sizeTitles(){
 const left=titles.scrollLeft;
 prev.hidden=next.hidden=true;
 const fits=titles.scrollWidth<=titles.clientWidth;
 prev.hidden=next.hidden=fits;
 if(!fits)titles.scrollLeft=left;
 reveal(links[prior]);
 ends();
}
function shiftTitles(direction){
 const amount=Math.max(64,titles.clientWidth-50);
 titles.scrollBy({left:direction*amount,behavior:reduced.matches?'auto':'smooth'});
}
prev.onclick=()=>shiftTitles(-1);next.onclick=()=>shiftTitles(1);
titles.addEventListener('scroll',ends,{passive:true});
let waiting=false,prior=-1;
sizeTitles();
addEventListener('resize',sizeTitles);
if(document.fonts)document.fonts.ready.then(sizeTitles);
function update(){
 waiting=false;
 const height=innerHeight,rr=bridge.getBoundingClientRect(),ease=Math.min(1,Math.max(0,(height*.92-rr.top)/(height*.26+rr.height*.55)));
 route.style.strokeDashoffset=reduced.matches?0:len*(1-ease);
 let k=-1;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<height*.36)k=i});
 if($('#notes').getBoundingClientRect().top<height*.36)k=-1;
 if(k!==prior){prior=k;links.forEach((a,i)=>{if(i===k)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});reveal(links[k])}
 progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-height)))+')';
 blocks.forEach(check=>check());
}
function queue(){if(!waiting){waiting=true;requestAnimationFrame(update)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{if(viewer.open)showImage(zoom);queue()});
addEventListener('load',queue);addEventListener('pageshow',queue);queue();
})();
