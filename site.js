const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const TAGS=['BIG','P','BR','STRONG','B','EM','I','U','S','H1','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','A'];
const opmaak=h=>{const d=el('div','tekst');
 const kopie=(van,naar)=>van.childNodes.forEach(n=>{
  if(n.nodeType===3){naar.append(n.textContent);return}
  if(n.nodeType!==1||['SCRIPT','STYLE'].includes(n.tagName))return;
  if(!TAGS.includes(n.tagName)){kopie(n,naar);return}
  const e=el(n.tagName.toLowerCase()),u=n.getAttribute('href');
  if(u&&/^(https?:|mailto:|tel:|[a-z-]+\.html)/i.test(u))e.href=u;
  kopie(n,e);naar.append(e)});
 kopie(new DOMParser().parseFromString((h||'').replace(/\[groot\](.*?)\[\/groot\]/gi,'<big>$1</big>'),'text/html').body,d);return d};
const bron=x=>x&&(x.foto||x.stock);
const foto=x=>{const e=el('img','f');e.alt=x.alt||'';e.loading='lazy';e.referrerPolicy='no-referrer';if(bron(x))e.src=bron(x);return e};
const link=(h,x,c)=>{const a=el('a',c,x);a.href=h==='home'?'index.html':h+'.html';return a};
const voeg=(e,...k)=>{e.append(...k.filter(Boolean));return e};
fetch('content.json',{cache:'no-cache'}).then(r=>r.json()).then(C=>{
 const p=C.paginas.find(p=>p.slug===document.body.dataset.p)||C.paginas[0],home=p.slug==='home';
 document.title=p.menu+' | '+C.naam;
 const thuis=link('home',C.naam,'merk');
 document.getElementById('naam').replaceChildren(thuis);
 document.getElementById('menu').replaceChildren(...C.paginas.filter(q=>q.slug!=='voorwaarden').map(q=>{const a=link(q.slug,q.menu);if(q===p)a.setAttribute('aria-current','page');return a}));
 const m=document.getElementById('m');
 const blok=(c,...k)=>{const s=voeg(el('section','sec '+c),...k);m.append(s);return s};
 const hero=el('header','hero'+(home?' home':''));
 if(bron(p))hero.style.backgroundImage=`url("${encodeURI(decodeURI(bron(p)))}")`;
 hero.append(voeg(el('div'),el('h1','',p.titel),p.intro&&el('p','',p.intro),home&&link('contact','Ja, ik wil zo’n foto','knop')));
 m.replaceChildren(hero);
 if(p.tekst){const t=voeg(el('div'),opmaak(p.tekst),p.slug==='contact'&&C.email&&Object.assign(el('a','knop','Stuur een e-mail'),{href:'mailto:'+C.email}));
  const n=['home','shoots','portret','actie','puppy','fotos','contact'].indexOf(p.slug);
  if(n<0||!C.galerij.length)blok('',voeg(el('div','smal'),t));
  else blok('',voeg(el('div','duo'),t,voeg(el('div','paar'),...[1,4].map(i=>foto(C.galerij[(n+i)%C.galerij.length])))))}
 if(p.blokken?.length){const r=el('div','kolommen');p.blokken.forEach(x=>r.append(voeg(el('article'),el('h3','',x.kop),el('p','',x.tekst))));blok('lijn',r)}
 if(home&&C.over)blok('steen',voeg(el('div','duo'),foto(C.over),voeg(el('div'),el('h2','',C.over.kop),opmaak(C.over.tekst))));
 if(home||p.slug==='shoots'){const r=el('div','rij');
  C.paginas.filter(q=>['portret','actie','puppy'].includes(q.slug)).forEach(q=>r.append(voeg(el('article'),foto(q),el('h3','',q.titel),el('p','',q.intro),link(q.slug,'Bekijk de '+q.titel.toLowerCase(),'tekstlink'))));
  blok('',el('h2','','Welke past bij jullie?'),r)}
 if((home||p.slug==='shoots')&&C.werkwijze?.length){const r=el('div','rij');
  C.werkwijze.forEach(x=>r.append(voeg(el('div','stap'),el('h3','',x.titel),el('p','',x.tekst))));
  blok('steen',el('h2','','Van eerste snuffel tot kippenvel'),r)}
 if(home||p.slug==='fotos'){const g=el('div','g');(home?C.galerij.slice(0,6):C.galerij).forEach(x=>g.append(foto(x)));
  blok('',home&&el('h2','','Kijk eens in die ogen'),g,home&&voeg(el('div','midden'),link('fotos','Bekijk het hele portfolio','tekstlink')))}
 if(home&&C.reviews?.length){const r=el('div','rij');C.reviews.forEach(x=>r.append(voeg(el('figure'),el('blockquote','',x.tekst),el('figcaption','',x.naam))));blok('steen',el('h2','','Ervaringen'),r)}
 if(['portret','actie','puppy','shoots'].includes(p.slug))blok('steen',voeg(el('div','smal'),el('h2','','Zo heb ik jullie het liefst'),opmaak(C.huisregels)));
 if(['home','shoots','portret','actie','puppy','contact'].includes(p.slug)&&C.vragen?.length){const r=el('div','smal vragen');
  C.vragen.forEach(x=>r.append(voeg(el('details'),el('summary','',x.vraag),el('p','',x.antwoord))));blok('',el('h2','','Dit vraag je je misschien af'),r)}
 if(!['contact','voorwaarden'].includes(p.slug)&&C.slot)blok('donker',el('h2','',C.slot.kop),el('p','',C.slot.tekst),link('contact','Ja, ik wil zo’n foto','knop'));
});
