/* VEXAutoSort - shared interactions (multi-page) */
(function(){
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile nav */
  const toggle=document.getElementById('navToggle'), links=document.getElementById('navLinks');
  if(toggle&&links){
    toggle.addEventListener('click',()=>links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));
  }

  /* Nav lifts off the page once you scroll */
  const nav=document.querySelector('.nav');
  if(nav){
    const onScroll=()=>nav.classList.toggle('scrolled',window.scrollY>8);
    window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  }

  /* Hero video: autoplays muted+looping via HTML attrs (works without JS).
     A looping background video is motion, so stop it and hold the poster frame
     for anyone who asked for reduced motion. */
  const hero=document.getElementById('heroVideo');
  if(hero&&REDUCE){
    hero.removeAttribute('autoplay');
    hero.removeAttribute('loop');
    hero.pause();
    hero.currentTime=0;
  }

  /* Scroll reveal */
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  /* Animated hero stats */
  function animateStats(){
    document.querySelectorAll('.hero-stats .n').forEach(el=>{
      if(el.dataset.done)return; el.dataset.done='1';
      if(el.dataset.count!==undefined){
        const target=+el.dataset.count, suffix=el.dataset.suffix||'';
        if(REDUCE){el.textContent=target+suffix;return;}
        const dur=1900,t0=performance.now();
        (function step(t){const p=Math.min((t-t0)/dur,1);const v=Math.round((1-Math.pow(1-p,3))*target);el.textContent=v+suffix;if(p<1)requestAnimationFrame(step);})(t0);
      } else if(el.dataset.type!==undefined){
        const str=el.dataset.type;
        if(REDUCE){el.textContent=str;return;}
        el.textContent='';let i=0;
        (function tick(){el.textContent=str.slice(0,i)+(i<str.length?'▌':'');i++;if(i<=str.length){setTimeout(tick,160);}else{el.textContent=str;}})();
      }
    });
  }
  if(document.querySelector('.hero-stats')) animateStats();

  /* Scroll-spy: Home vs About (home page only) */
  const homeLink=document.querySelector(".nav-links a[data-spy='home']");
  const aboutLink=document.querySelector(".nav-links a[data-spy='about']");
  const aboutSec=document.getElementById('about');
  if(homeLink&&aboutLink&&aboutSec){
    function spy(){const trigger=aboutSec.getBoundingClientRect().top<=window.innerHeight*0.4;homeLink.classList.toggle('active',!trigger);aboutLink.classList.toggle('active',trigger);}
    window.addEventListener('scroll',spy,{passive:true});
    window.addEventListener('resize',spy); spy();
  }

  /* Timeline sticky crossfade images */
  (function(){
    const imgs=document.querySelectorAll('.tl-img'); if(!imgs.length)return;
    function setImg(idx){imgs.forEach(im=>im.classList.toggle('active',+im.dataset.img===idx));}
    const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)setImg(+e.target.dataset.phase);}),{rootMargin:'-45% 0px -45% 0px',threshold:0});
    document.querySelectorAll('.phase[data-phase]').forEach(p=>obs.observe(p));
  })();

  /* Contact form */
  (function(){
    const btn=document.getElementById('sendBtn'); if(!btn)return;
    const note=document.getElementById('formNote'),email=document.getElementById('email'),subject=document.getElementById('subject'),inquiry=document.getElementById('inquiry');
    btn.addEventListener('click',()=>{
      const valid=/\S+@\S+\.\S+/.test(email.value)&&inquiry.value.trim().length>0;
      if(!valid){note.classList.remove('ok');note.textContent='Add a valid email and a short message first.';return;}
      const subj=encodeURIComponent(subject.value.trim()||'Message from vexautosort.com');
      const body=encodeURIComponent(inquiry.value.trim()+'\n\nFrom: '+email.value.trim());
      window.location.href='mailto:team@vexautosort.com?subject='+subj+'&body='+body;
      note.classList.add('ok');note.textContent='Thanks. Your email app should open with the message ready to send.';
    });
  })();

})();
