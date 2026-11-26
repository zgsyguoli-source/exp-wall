const $=id=>document.getElementById(id);
const keys=['','a','b'], names=['全部课程','镜头语言','短剧制作'];
const chapterNames=[...new Set(lessons.map(l=>l.ch))].filter(n=>n!=='课程导读');
const images=[7,14,9,24,40,35,11,6,30];
const briefs=['从空教室到手中的信，选择观众先看到的信息。','用机位、视线和正反打组织一场对话。','通过焦距与焦点变化引导观众的注意力。','让方向、动作与情绪在切镜后自然延续。','用光线与色彩表现同一空间的不同情绪。','从人物、动作和走位推导拍摄所需的资产。','建立项目画布，准备可复用的人物与场景。','把剧本里的情绪写成镜头里可见的动作。','组织镜头节奏、配乐与音效，完成一集短剧。'];
let filter='',last=0,seen=new Set();
try{last=Number(localStorage.ykLast)||0;seen=new Set(JSON.parse(localStorage.ykSeen||'[]'))}catch{}
const url=l=>'#'+l.k+'-'+l.i;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function catalog(){
 $('filters').innerHTML=keys.map((v,i)=>'<button data-k="'+v+'" class="'+(v===filter?'active':'')+'">'+names[i]+'</button>').join('');
 const q=$('query').value.trim().toLowerCase(),pool=lessons.filter(l=>!filter||l.k===filter);
 if(q){const hits=pool.filter(l=>(l.body+l.ch).toLowerCase().includes(q));$('cards').innerHTML=hits.map(l=>'<a class="result" href="'+url(l)+'"><small>'+esc(l.ch)+' · 第 '+l.i+' 页</small>'+esc(l.title)+'</a>').join('')||'<p>没有找到相关课页，请试试其他关键词。</p>';return}
 $('cards').innerHTML=chapterNames.map((n,i)=>{const pages=pool.filter(l=>l.ch===n);if(!pages.length)return '';return '<a class="card" href="'+url(pages[0])+'"><div class="poster" style="background-image:url(still'+images[i]+'.jpg)"><span>CH. '+String(i+1).padStart(2,'0')+'</span></div><div class="details"><small class="meta">'+names[keys.indexOf(pages[0].k)]+'　/　'+pages.length+' 页</small><h3>'+esc(n)+'</h3><p>'+briefs[i]+'</p></div></a>'}).join('')
}
$('filters').onclick=e=>{if(e.target.dataset.k!==undefined){filter=e.target.dataset.k;catalog()}};
$('query').oninput=catalog;
function show(){
 const idx=lessons.findIndex(l=>url(l)===location.hash),dlg=$('reader');
 if(idx<0){if(dlg.open)dlg.close();$('book').replaceChildren();return}
 const l=lessons[idx];last=idx;seen.add(idx);try{localStorage.ykLast=idx;localStorage.ykSeen=JSON.stringify([...seen])}catch{}
 $('book').innerHTML='<div class="row"><select aria-label="跳转课页" id="jump">'+lessons.map((x,j)=>'<option value="'+j+'" '+(j===idx?'selected':'')+'>'+names[keys.indexOf(x.k)]+' · '+x.i+'　'+esc(x.title)+'</option>').join('')+'</select><button id="exit">关闭 ×</button></div><img class="slide" src="'+l.k+'/'+l.i+'.jpg" alt="'+esc(l.title)+'">'+l.vid.map(v=>'<video controls preload="metadata" playsinline src="'+v+'"></video>').join('')+'<div class="row"><button id="prev" '+(!idx?'disabled':'')+'>← 上一页</button><small>已读 '+seen.size+' / 99 页</small><button id="next" '+(idx===98?'disabled':'')+'>下一页 →</button></div><details><summary>查看课页文字</summary><p>'+esc(l.body)+'</p></details>';
 $('jump').onchange=e=>location.hash=url(lessons[e.target.value]);$('exit').onclick=()=>location.hash='catalog';
 $('prev').onclick=()=>location.hash=url(lessons[idx-1]);$('next').onclick=()=>location.hash=url(lessons[idx+1]);
 const cover=document.createElement('div');
 cover.className='lesson-cover';
 const chapterIndex=chapterNames.indexOf(l.ch);
 cover.style.backgroundImage='linear-gradient(90deg,#101810da,transparent),url(still'+(images[chapterIndex]||40)+'.jpg)';
 const heading=document.createElement('h2');heading.textContent=l.ch;cover.append(heading);
 $('book').prepend(cover);
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
$('reader').oncancel=e=>{e.preventDefault();location.hash='catalog'};
$('resume').onclick=()=>location.hash=url(lessons[last]||lessons[0]);onhashchange=transitionLesson;catalog();show();
const shelf=$('cards');
const canAttract=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
shelf.addEventListener('pointermove',event=>{
 const card=event.target.closest('.card');if(!card||!canAttract.matches)return;
 const box=card.getBoundingClientRect(),x=event.clientX-box.left,y=event.clientY-box.top;
 card.style.setProperty('--tx',((x/box.width-.5)*12)+'px');
 card.style.setProperty('--ty',((y/box.height-.5)*10)+'px');
 card.style.setProperty('--tilt-x',((.5-y/box.height)*9)+'deg');
 card.style.setProperty('--tilt-y',((x/box.width-.5)*9)+'deg');
 card.style.setProperty('--mx',x+'px');card.style.setProperty('--my',y+'px');
});
shelf.addEventListener('pointerout',event=>{
 const card=event.target.closest('.card');if(card&&!card.contains(event.relatedTarget)){card.style.removeProperty('--tx');card.style.removeProperty('--ty')}
});
let classroomFullscreen=false;
shelf.addEventListener('click',event=>{
 const link=event.target.closest('a');if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 $('reader').style.setProperty('--origin',event.detail?event.clientX+'px '+event.clientY+'px':'50% 50%');
 if(!document.fullscreenElement&&document.fullscreenEnabled){
 document.documentElement.requestFullscreen().then(()=>{classroomFullscreen=true}).catch(()=>{});
 }
});
$('reader').addEventListener('close',()=>{
 if(classroomFullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 classroomFullscreen=false;
});

var originCard;
function transitionLesson(){
 const closing=$('reader').open&&!lessons.some(l=>url(l)===location.hash);
 const opening=!$('reader').open&&lessons.some(l=>url(l)===location.hash);
 const animate=originCard?.isConnected&&(opening||closing)&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!animate){show();if(closing){originCard?.classList.remove('transition-source');originCard=null}return}
 const source=originCard;
 const transition=document.startViewTransition(()=>{show();document.body.classList.toggle('reading',!closing)});
 if(closing)transition.finished.finally(()=>{source.classList.remove('transition-source');originCard=null});
}
const beam=document.createElement('div');beam.className='pointer-beam';document.body.prepend(beam);
document.addEventListener('pointermove',e=>{
 if(!canAttract.matches||$('reader').open)return;
 beam.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
});const studioIntro=document.getElementById('studio-intro');
if(studioIntro){
 if(document.querySelector('#reader[open]')||matchMedia('(prefers-reduced-motion:reduce)').matches)studioIntro.remove();
 else{
  const backgroundSections=document.querySelectorAll('body > header, body > main');
  backgroundSections.forEach(section=>section.inert=true);
  function finishIntro(){studioIntro.remove();backgroundSections.forEach(section=>section.inert=false)}
  studioIntro.querySelector('button').onclick=finishIntro;
  studioIntro.addEventListener('animationend',event=>{if(event.animationName==='studio-out')finishIntro()});
  setTimeout(finishIntro,3300);
 }
}

const heroScene = document.querySelector('.hero');
const sceneMotion = matchMedia('(prefers-reduced-motion: no-preference)');
let scenePointerX = 0;
let scenePointerY = 0;
let sceneFrame = 0;

function updateHeroScene() {
  sceneFrame = 0;
  if (!sceneMotion.matches || scrollY > heroScene.offsetHeight) return;
  heroScene.style.setProperty('--scene-x', scenePointerX + 'px');
  heroScene.style.setProperty('--scene-y', (scenePointerY + Math.min(scrollY * .16, 120)) + 'px');
}

function queueHeroScene() {
  if (!sceneFrame) sceneFrame = requestAnimationFrame(updateHeroScene);
}

heroScene.addEventListener('pointermove', event => {
  if (!canAttract.matches) return;
  const bounds = heroScene.getBoundingClientRect();
  scenePointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 66;
  scenePointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 46;
  queueHeroScene();
});
heroScene.addEventListener('pointerleave', () => {
  scenePointerX = 0;
  scenePointerY = 0;
  queueHeroScene();
});
window.addEventListener('scroll', queueHeroScene, { passive: true });
