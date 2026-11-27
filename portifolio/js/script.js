/* Tela de abertura (fica no topo para sempre rodar, mesmo se outro trecho der erro) */
window.addEventListener('load', function(){
  setTimeout(function(){
    var l = document.getElementById('loader');
    if (l) l.classList.add('fim');
  }, 1500);
});

/* Filtros da galeria */
document.querySelectorAll('.filters button').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.filters button').forEach(function(x){x.setAttribute('aria-pressed','false')});
    b.setAttribute('aria-pressed','true');
    var f=b.dataset.f;
    document.querySelectorAll('.grid figure').forEach(function(fig){
      fig.classList.toggle('hide',f!=='todos'&&fig.dataset.c!==f);
    });
  });
});

/* Lightbox */
(function(){
  var lb=document.getElementById('lb'),big=document.getElementById('lbig'),cap=document.getElementById('lcap'),i=0,last=null;
  var figs=[].slice.call(document.querySelectorAll('.grid figure'));
  function vis(){return figs.filter(function(f){return !f.classList.contains('hide')})}
  function show(n){var v=vis();i=(n+v.length)%v.length;var f=v[i];
    var ph=f.querySelector('.ph');big.style.background=ph.style.background;big.innerHTML='';
    var im=ph.querySelector('img');if(im){var c=document.createElement('img');c.src=im.src;c.alt=im.alt;c.onerror=function(){c.remove()};big.appendChild(c)}
    big.className='big'+(f.classList.contains('wide')?' land':'');
    cap.innerHTML=f.querySelector('figcaption').innerHTML;}
  function open(f){last=f;lb.classList.add('open');document.body.style.overflow='hidden';show(vis().indexOf(f));document.getElementById('lx').focus()}
  function close(){lb.classList.remove('open');document.body.style.overflow='';if(last)last.focus()}
  figs.forEach(function(f){f.tabIndex=0;f.setAttribute('role','button');
    f.addEventListener('click',function(){open(f)});
    f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(f)}});
    var ph=f.querySelector('.ph');
    f.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      ph.style.transform='perspective(700px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) scale(1.02)'});
    f.addEventListener('pointerleave',function(){ph.style.transform=''});
  });
  document.getElementById('lx').onclick=close;
  document.getElementById('lp').onclick=function(){show(i-1)};
  document.getElementById('ln').onclick=function(){show(i+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
  var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(i+(d<0?1:-1));sx=null});
})();

/* Tira de negativos: arrastar e acompanhar a rolagem */
(function(){
  var s=document.querySelector('.strip'),down=false,sx=0,sl=0;
  s.addEventListener('pointerdown',function(e){down=true;sx=e.clientX;sl=s.scrollLeft;s.classList.add('drag')});
  window.addEventListener('pointerup',function(){down=false;s.classList.remove('drag')});
  s.addEventListener('pointermove',function(e){if(down)s.scrollLeft=sl-(e.clientX-sx)});
  var bar=document.getElementById('bar');
  function onScroll(){var h=document.documentElement.scrollHeight-innerHeight,p=h>0?scrollY/h:0;
    bar.style.width=(p*100)+'%';
    if(!down)s.scrollLeft=p*(s.scrollWidth-s.clientWidth)*3;}
  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();

/* Contadores */
(function(){
  var els=document.querySelectorAll('[data-n]');
  if(!('IntersectionObserver' in window))return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;io.unobserve(en.target);
    var el=en.target,end=+el.dataset.n;if(reduce)return;var t0=null;
    (function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)})(performance.now());
  })},{threshold:.6});
  els.forEach(function(e){io.observe(e)});
})();

/* Tema claro/escuro */
document.getElementById('tema').addEventListener('click',function(){
  var r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  r.dataset.theme=dark?'light':'dark';
});

/* Escolher serviço e preencher o formulário */
document.querySelectorAll('.card button').forEach(function(b){
  b.addEventListener('click',function(){document.getElementById('ft').value=b.dataset.s;
    document.getElementById('contato').scrollIntoView({behavior:'smooth'});
    setTimeout(function(){document.getElementById('fn').focus({preventScroll:true})},500)});
});

/* Brinque um pouco: mesa de polaroids arrastáveis */
(function(){
  var mesa=document.getElementById('mesaBox');
  if(!mesa)return;
  /* Para trocar as fotos, edite esta lista (img = caminho da foto, g = cores de reserva) */
  var itens=[
    {t:'André, um homem corajoso',img:'img/retrato1.jpg',g:'#a67b5b,#3b2417'},
    {t:'Amor por toda parte',img:'img/paisagem1.jpg',g:'#d9c3a0,#6f4a33'},
    {t:'Gerando um amor',img:'img/urbano1.jpg',g:'#5a3a28,#26150d'},
    {t:'Prédios',img:'img/paisagem2.jpg',g:'#c9ad88,#4a2f1f'},
    {t:'Olhar de Brasília',img:'img/urbano2.jpg',g:'#e0cfae,#8a6045'},
    {t:'Retrato Santa Ceia',img:'img/retrato2.jpg',g:'#7a5238,#2a1810'}
  ];
  var z=10,cartas=[];

  function limites(p){
    return {x:Math.max(0,mesa.clientWidth-p.offsetWidth),y:Math.max(0,mesa.clientHeight-p.offsetHeight)};
  }
  function espalhar(p){
    var l=limites(p);
    p.style.left=(Math.random()*l.x)+'px';
    p.style.top=(Math.random()*l.y)+'px';
    p.style.transform='rotate('+(Math.random()*18-9).toFixed(1)+'deg)';
  }

  itens.forEach(function(it){
    var p=document.createElement('div');
    p.className='polaroid';
    var foto=document.createElement('div');
    foto.className='foto';
    foto.style.background='url('+it.img+') center/cover,linear-gradient(150deg,'+it.g+')';
    var leg=document.createElement('p');
    leg.textContent=it.t;
    p.appendChild(foto);p.appendChild(leg);

    var ox=0,oy=0,arrastando=false;
    p.addEventListener('pointerdown',function(e){
      arrastando=true;
      p.setPointerCapture(e.pointerId);
      p.classList.add('pega');
      p.style.zIndex=++z;
      ox=e.clientX-p.offsetLeft;
      oy=e.clientY-p.offsetTop;
    });
    p.addEventListener('pointermove',function(e){
      if(!arrastando)return;
      var l=limites(p);
      p.style.left=Math.min(l.x,Math.max(0,e.clientX-ox))+'px';
      p.style.top=Math.min(l.y,Math.max(0,e.clientY-oy))+'px';
    });
    function soltar(){arrastando=false;p.classList.remove('pega')}
    p.addEventListener('pointerup',soltar);
    p.addEventListener('pointercancel',soltar);

    mesa.appendChild(p);
    cartas.push(p);
  });

  cartas.forEach(espalhar);

  var bt=document.getElementById('embaralhar');
  if(bt)bt.addEventListener('click',function(){cartas.forEach(espalhar)});

  /* mantém as polaroids dentro da mesa se a tela mudar de tamanho */
  addEventListener('resize',function(){
    cartas.forEach(function(p){
      var l=limites(p);
      p.style.left=Math.min(l.x,p.offsetLeft)+'px';
      p.style.top=Math.min(l.y,p.offsetTop)+'px';
    });
  });
})();

/* Trajetória: itens aparecem ao rolar a página */
(function(){
  var itens=document.querySelectorAll('.tl-i');
  if(!('IntersectionObserver' in window)){
    itens.forEach(function(el){el.classList.add('on')});
    return;
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(!en.isIntersecting)return;
    en.target.classList.add('on');
    io.unobserve(en.target);
  })},{threshold:.2});
  itens.forEach(function(el){io.observe(el)});
})();

/* Depoimentos */
(function(){
  var sl=document.querySelectorAll('.sl'),dots=document.getElementById('dots'),n=0,t,box=document.getElementById('tm');
  function go(k){n=k;sl.forEach(function(s,j){s.classList.toggle('on',j===k)});
    [].forEach.call(dots.children,function(d,j){d.setAttribute('aria-current',j===k)})}
  sl.forEach(function(_,j){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Depoimento '+(j+1));
    d.onclick=function(){go(j)};dots.appendChild(d)});
  go(0);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    function start(){t=setInterval(function(){go((n+1)%sl.length)},6000)}
    start();box.addEventListener('mouseenter',function(){clearInterval(t)});box.addEventListener('mouseleave',start);
  }
})();

/* Formulário abre o e-mail com a mensagem pronta */
document.getElementById('form').addEventListener('submit',function(e){
  e.preventDefault();
  var nome=document.getElementById('fn').value,tipo=document.getElementById('ft').value,msg=document.getElementById('fm').value;
  location.href='mailto:seu@email.com?subject='+encodeURIComponent('Ensaio: '+tipo)+'&body='+encodeURIComponent('Olá, eu sou '+nome+'.\n\n'+msg);
});