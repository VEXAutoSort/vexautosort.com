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

  /* Contact form.
     This actually sends now. GitHub Pages is static (no server), so the POST goes to
     FormSubmit, which relays it to vexautosort@gmail.com. The old version only built a
     mailto: link, which sent nothing and did nothing at all if the visitor had no mail
     app configured.
     ONE-TIME SETUP: the first submission triggers a confirmation email to
     vexautosort@gmail.com. Until someone clicks that link, messages are NOT delivered. */
  (function(){
    const btn=document.getElementById('sendBtn'); if(!btn)return;
    const ENDPOINT='https://formsubmit.co/ajax/vexautosort@gmail.com';
    const note=document.getElementById('formNote'),
          email=document.getElementById('email'),
          subject=document.getElementById('subject'),
          inquiry=document.getElementById('inquiry');

    function say(msg,ok){note.classList.toggle('ok',!!ok);note.textContent=msg;}

    btn.addEventListener('click',async()=>{
      if(btn.disabled)return;
      if(!/\S+@\S+\.\S+/.test(email.value)||!inquiry.value.trim()){
        say('Add a valid email and a short message first.',false);return;
      }
      const label=btn.innerHTML;
      btn.disabled=true; btn.style.opacity='0.65'; say('Sending...',false);
      try{
        const res=await fetch(ENDPOINT,{
          method:'POST',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify({
            email:email.value.trim(),
            _subject:subject.value.trim()||'Message from vexautosort.com',
            message:inquiry.value.trim(),
            _template:'table',
            _captcha:'false'
          })
        });
        const data=await res.json().catch(()=>({}));
        if(res.ok&&String(data.success)==='true'){
          say('Thanks. Your message is on its way, we will get back to you soon.',true);
          email.value=subject.value=inquiry.value='';
        }else{
          // Log the real reason. The usual one is the form still needing its
          // one-time activation click, which a generic message would hide.
          console.error('Contact form rejected:',data.message||res.status);
          say('That did not send. Email us directly at vexautosort@gmail.com.',false);
        }
      }catch(err){
        console.error('Contact form network error:',err);
        say('That did not send. Email us directly at vexautosort@gmail.com.',false);
      }finally{
        btn.disabled=false; btn.style.opacity=''; btn.innerHTML=label;
      }
    });
  })();

})();
