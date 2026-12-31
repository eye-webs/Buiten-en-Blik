'use strict';
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined&&txt!==null)e.textContent=txt;return e};
const voeg=(e,...children)=>{e.append(...children.filter(Boolean));return e};
const TAGS=['BIG','P','BR','STRONG','B','EM','I','U','S','H1','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','A'];
const opmaak=html=>{
  const d=el('div','tekst');
  const kopie=(van,naar)=>van.childNodes.forEach(n=>{
    if(n.nodeType===3){naar.append(n.textContent);return}
    if(n.nodeType!==1||['SCRIPT','STYLE'].includes(n.tagName))return;
    if(!TAGS.includes(n.tagName)){kopie(n,naar);return}
    const e=el(n.tagName.toLowerCase()),u=n.getAttribute('href');
    if(u&&/^(https?:|mailto:|tel:|[a-z-]+\.html)/i.test(u))e.href=u;
    kopie(n,e);naar.append(e)
  });
  kopie(new DOMParser().parseFromString((html||'').replace(/\[groot\](.*?)\[\/groot\]/gi,'<big>$1</big>'),'text/html').body,d);return d
};
// A Pages CMS path may start with /images/. Resolve it relative to this site,
 // so it also works on GitHub Pages when the site lives in a repository subfolder.
const normFoto=s=>{
  if(typeof s!=='string')return '';
  s=s.trim().replace(/\\/g,'/');
  if(/^\/images\//i.test(s))return s.slice(1);
  return s;
};
// Original stock links are the primary fallback. The bundled copy is the
// second fallback, keeping the site usable if a stock host is unavailable.
const bronnen=x=>[...new Set([x?.foto,x?.stock,x?.stocklocal].map(normFoto).filter(Boolean))];
const bron=x=>bronnen(x)[0];
const laadFoto=(e,x)=>{
  const candidates=bronnen(x);
  let i=0;
  e.onerror=()=>{
    if(++i<candidates.length){e.src=candidates[i];}
    else{e.onerror=null;e.classList.add('foto-ontbreekt');}
  };
  e.classList.remove('foto-ontbreekt');
  if(candidates.length)e.src=candidates[0];
  else e.removeAttribute('src');
};
const foto=(x,cls='',eager=false)=>{
  if(!bron(x))return null;
  const e=el('img','f '+cls);e.alt=x.alt||'';e.loading=eager?'eager':'lazy';e.decoding='async';e.referrerPolicy='no-referrer';
  if(eager)e.fetchPriority='high';
  laadFoto(e,x);return e
};
const link=(slug,txt,cls='')=>{const a=el('a',cls,txt);a.href=slug==='home'?'index.html':slug+'.html';return a};
const emailLink=(email,txt='Stuur een e-mail')=>{const a=el('a','knop',txt);a.href='mailto:'+email;return a};
const h2=t=>el('h2','',t);
const inner=(...children)=>voeg(el('div','container'),...children);
const shootSlugs=['portret','actie','puppy'];

fetch('content.json?v=6',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Inhoud niet beschikbaar');return r.json()}).then(C=>{
  const p=C.paginas.find(q=>q.slug===document.body.dataset.p)||C.paginas[0],home=p.slug==='home',gallery=C.galerij||[];
  const bySlug=s=>C.paginas.find(q=>q.slug===s);
  document.title=p.menu+' | '+C.naam+' — Hondenfotografie buiten';
  document.querySelector('meta[name=description]').content=p.intro||C.merkregel||'Hondenfotografie buiten';
  const merk=link('home','','merk');
  const logo=el('img','logo');logo.src='logo.svg';logo.alt=C.naam+' — hondenfotografie buiten';
  merk.append(logo);document.getElementById('naam').replaceChildren(merk);
  const menu=document.getElementById('menu'),toggle=document.getElementById('menu-toggle');
  menu.replaceChildren(...C.paginas.filter(q=>q.slug!=='voorwaarden').map(q=>{
    const a=link(q.slug,q.menu);if(q===p)a.setAttribute('aria-current','page');return a
  }));
  function closeMenu(){toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu';menu.classList.remove('open')}
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Sluiten':'Menu';menu.classList.toggle('open',open)});
  menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();toggle.focus()}});
  const m=document.getElementById('m');
  m.replaceChildren();
  const blok=(cls,...children)=>{const section=voeg(el('section','sec '+cls),...children);m.append(section);return section};

  // Pages deliberately differ in layout, while using the same editable data.
  const title=el('h1','',p.titel);
  const desc=p.intro?el('p','hero-intro',p.intro):null;
  const action=home?link('fotos','Bekijk de foto’s','knop'):
    shootSlugs.includes(p.slug)?link('contact','Ik wil kennismaken','knop'):null;
  const headCopy=voeg(el('div','hero-copy'),home&&el('p','descriptor',C.merkregel),title,desc,p.prijs&&el('p','prijs',p.prijs),action);
  const hero=el('header','hero hero-'+p.slug);
  if(home||['portret','puppy','contact'].includes(p.slug)){
    hero.append(headCopy);
    const img=foto(p,'hero-photo',true);
    if(img)hero.append(voeg(el('div','hero-media'),img));
  } else if(['shoots','actie'].includes(p.slug)&&bron(p)){
    hero.append(foto(p,'hero-bg',true),voeg(el('div','hero-overlay'),headCopy));
  } else {
    hero.classList.add('hero-centered');hero.append(headCopy);
  }
  m.append(hero);

  const textBlock=()=>opmaak(p.tekst);
  const extra=(cls='')=>{
    if(!p.blokken?.length)return;
    const r=el('div','kolommen '+(p.blokken.length===1?'solo':''));
    p.blokken.forEach(x=>r.append(voeg(el('article'),el('h3','',x.kop),el('p','',x.tekst))));
    blok('extra '+cls,inner(r));
  };
  const shoots=()=>{
    const r=el('div','shoot-grid');
    shootSlugs.map(bySlug).filter(Boolean).forEach(q=>{
      const a=link(q.slug,'','shoot-card');
      const im=voeg(el('div','card-image'),foto(q));
      a.append(im,voeg(el('div','card-copy'),el('h3','',q.menu),el('p','',q.intro),q.prijs&&el('p','prijs',q.prijs),el('span','tekstlink','Meer over deze shoot')));
      r.append(a);
    });
    blok('shoots',inner(h2('Een fotoshoot die bij jullie past'),r));
  };
  const steps=()=>{
    if(!C.werkwijze?.length)return;
    const r=el('div','stappen');
    // Equal-width cards, exactly four on desktop and a balanced two-by-two on tablet.
    C.werkwijze.forEach(x=>r.append(voeg(el('article','stap'),el('h3','',x.titel),el('p','',x.tekst))));
    r.dataset.count=String(C.werkwijze.length);
    blok('steen werkwijze',inner(h2(C.werkwijzeKop||'Van kennismaking tot herinnering'),r));
  };
  const lightbox=el('dialog','lightbox');
  lightbox.setAttribute('aria-label','Vergrote foto');
  const show=el('img','lightbox-image');show.referrerPolicy='no-referrer';
  const close=el('button','lightbox-close','Sluiten ×');close.type='button';
  close.addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
  lightbox.append(close,show);document.body.append(lightbox);
  function openPhoto(x){show.alt=x.alt||'Foto uit het portfolio';laadFoto(show,x);if(!lightbox.open)lightbox.showModal()}
  const tile=(x,cls='')=>{
    const b=el('button','gallery-tile '+cls);b.type='button';b.setAttribute('aria-label','Bekijk '+(x.alt||'foto')+' groter');b.append(foto(x));b.addEventListener('click',()=>openPhoto(x));return b
  };
  const portfolio=(preview=false)=>{
    if(!gallery.length)return;
    const g=el('div',preview?'portfolio-preview':'portfolio-grid');
    const chosen=preview?gallery.slice(0,3):gallery;
    chosen.filter(bron).forEach((x,i)=>g.append(tile(x,'tile-'+i)));
    blok('portfolio '+(preview?'steen':''),inner(preview&&h2('Een kleine blik op mijn werk'),g,preview&&voeg(el('div','midden'),link('fotos','Bekijk het portfolio','knop knop-outline'))));
  };
  const about=()=>{
    if(!C.over)return;
    blok('about',inner(voeg(el('div','over-grid'),
      voeg(el('div','over-copy'),h2(C.over.kop),opmaak(C.over.tekst)),
      voeg(el('div','over-image'),foto(C.over)))));
  };
  const prep=()=>{if(C.huisregels)blok('steen prep',inner(voeg(el('div','prep-inner'),h2('Handig om te weten'),opmaak(C.huisregels))))};
  const faq=()=>{
    if(!C.vragen?.length)return;
    const lijst=el('div','vragen');
    C.vragen.forEach(x=>lijst.append(voeg(el('details'),el('summary','',x.vraag),el('p','',x.antwoord))));
    blok('faq',inner(voeg(el('div','faq-grid'),h2('Veelgestelde vragen'),lijst)));
  };
  const reviews=()=>{
    // Reviews remain a content block of the homepage, not a separate page.
    const items=(Array.isArray(C.reviews)?C.reviews:[]).filter(x=>x&&typeof x.tekst==='string'&&x.tekst.trim());
    if(!items.length)return;
    const r=el('div','reviews');
    r.dataset.count=String(items.length);
    items.forEach(x=>{
      const card=el('figure','review-card');
      card.append(el('blockquote','',x.tekst));
      if(typeof x.naam==='string'&&x.naam.trim())card.append(el('figcaption','',x.naam));
      r.append(card);
    });
    const heading=h2('Ervaringen');heading.id='ervaringen-kop';
    blok('reviews-section',inner(heading,r)).setAttribute('aria-labelledby',heading.id);
  };

  switch(p.slug){
    case 'home':
      portfolio(true);
      if(p.tekst)blok('intro',inner(voeg(el('div','smal'),textBlock())));
      about();
      shoots();
      reviews();break;
    case 'shoots':
      if(p.tekst)blok('intro compact',inner(voeg(el('div','smal'),textBlock())));
      shoots();
      extra('steen');
      steps();
      prep();faq();break;
    case 'portret':
      if(p.tekst){
        const detail={foto:p.detailfoto,stock:p.detailstock,stocklocal:p.detailstocklocal,alt:p.detailalt};
        blok('editorial',inner(voeg(el('div','editorial-grid'),voeg(el('div','editorial-image'),foto(detail)),voeg(el('div','editorial-copy'),h2('Alle aandacht voor jouw hond'),textBlock()))));
      }
      extra('steen');prep();faq();break;
    case 'actie':
      if(p.tekst){
        const detail={foto:p.detailfoto,stock:p.detailstock,stocklocal:p.detailstocklocal,alt:p.detailalt};
        blok('action-story',inner(voeg(el('div','smal'),h2('Plezier staat voorop'),textBlock()),foto(detail,'panorama')));
      }
      extra('steen');prep();faq();break;
    case 'puppy':
      if(p.tekst)blok('intro puppy-intro',inner(voeg(el('div','smal'),h2('Kleine momenten, grote herinneringen'),textBlock())));
      extra('steen');prep();faq();break;
    case 'fotos':
      portfolio();
      if(p.tekst)blok('intro steen',inner(voeg(el('div','smal'),textBlock())));
      extra();break;
    case 'contact':
      if(p.tekst)blok('contact-content',inner(voeg(el('div','contact-grid'),voeg(el('div','contact-copy'),h2('Laten we kennismaken'),textBlock(),C.email&&emailLink(C.email)),voeg(el('aside','contact-next'),...(p.blokken||[]).map(x=>voeg(el('article'),el('h3','',x.kop),el('p','',x.tekst)))))));
      faq();break;
    default:
      if(p.tekst)blok('voorwaarden',inner(voeg(el('div','legal'),textBlock())));
      extra();
  }

  if(!['contact','voorwaarden'].includes(p.slug)&&C.slot)blok('donker cta',inner(voeg(el('div','smal'),h2(C.slot.kop),el('p','',C.slot.tekst),link('contact','Neem contact op','knop knop-light'))));
  const footer=document.getElementById('footer');
  const footerBrand=link('home','','footer-logo');
  const footerImg=el('img');footerImg.src='logo-licht.svg';footerImg.alt=C.naam;footerBrand.append(footerImg);
  footer.replaceChildren(inner(voeg(el('div','footer-main'),footerBrand,voeg(el('div','footer-links'),link('home','Home'),link('shoots','Fotoshoots'),link('fotos','Portfolio'),link('contact','Contact'))),voeg(el('div','footer-bottom'),el('span','', '© '+new Date().getFullYear()+' '+C.naam),C.kvk&&el('span','','KvK '+C.kvk+' (voorbeeld)'),link('voorwaarden','Algemene voorwaarden'))));
}).catch(err=>{
  console.error(err);
  document.getElementById('m').replaceChildren(voeg(el('section','sec'),h2('De website kon niet worden geladen'),el('p','','Open de bestanden via een webserver zodat content.json geladen kan worden.')));
});
