
(function(){
  const $ = (s, c=document)=>c.querySelector(s);
  const $$ = (s, c=document)=>Array.from(c.querySelectorAll(s));
  // Preloader intentionally disabled by default via CSS

  // USERS (local demo)
  function users(){ try{return JSON.parse(localStorage.getItem('cv_users')||'{}')}catch{return{}} }
  function saveUsers(u){ localStorage.setItem('cv_users', JSON.stringify(u)) }
  function current(){ const s=sessionStorage.getItem('cv_user_session'); if(s) return JSON.parse(s);
                      const l=localStorage.getItem('cv_user'); if(l) return JSON.parse(l); return null }
  function setCurrent(u, remember){ if(remember){localStorage.setItem('cv_user', JSON.stringify(u)); sessionStorage.removeItem('cv_user_session');}
                                   else{sessionStorage.setItem('cv_user_session', JSON.stringify(u)); localStorage.removeItem('cv_user');} }
  function clearCurrent(){ localStorage.removeItem('cv_user'); sessionStorage.removeItem('cv_user_session'); }

  // AUTH dropdown
  function renderAuth(){
    const btn = $('#userMenuBtn');
    const menu = btn ? btn.parentElement.querySelector('.auth-menu') : null;
    if (!btn || !menu) return;
    const u = current();
    if (u){
      menu.innerHTML = `<div class="row" style="padding:6px 8px;"><span>Welcome, ${u.name}</span></div>
                        <button class="btn small" id="logoutBtn">Logout</button>`;
      $('#logoutBtn').addEventListener('click', ()=>{ clearCurrent(); renderAuth(); alert('Logged out.'); });
    }else{
      menu.innerHTML = `<a href="login.html" class="btn small">Login</a>
                        <a href="signup.html" class="btn small">Sign Up</a>`;
    }
    btn.onclick = ()=>{
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      menu.setAttribute('aria-expanded', String(!expanded));
    };
    document.addEventListener('click', (e)=>{
      if (!menu.contains(e.target) && e.target !== btn){
        btn.setAttribute('aria-expanded','false'); menu.setAttribute('aria-expanded','false');
      }
    });
  }
  renderAuth();

  // SIGNUP
  const signup = $('#signupForm');
  if (signup){
    signup.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = $('#signupName').value.trim();
      const email = $('#signupEmail').value.trim().toLowerCase();
      const pass = $('#signupPassword').value;
      const pass2 = $('#signupConfirm').value;
      const fb = $('#signupFeedback');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !email || !pass || !pass2){ fb.textContent='Please complete all required fields.'; return; }
      if (!emailOk){ fb.textContent='Please enter a valid email.'; return; }
      if (pass.length<6){ fb.textContent='Password must be at least 6 characters.'; return; }
      if (pass!==pass2){ fb.textContent='Passwords do not match.'; return; }
      const u = users(); if (u[email]){ fb.textContent='An account with that email already exists.'; return; }
      u[email] = {name,email,pass}; saveUsers(u); setCurrent({name,email}, false); renderAuth(); fb.textContent='Account created! Logged in.';
    });
  }

  // LOGIN
  const login = $('#loginForm');
  if (login){
    login.addEventListener('submit', (e)=>{
      e.preventDefault();
      const email = $('#loginEmail').value.trim().toLowerCase();
      const pass = $('#loginPassword').value;
      const remember = $('#rememberMe').checked;
      const fb = $('#loginFeedback');
      const u = users();
      if (!u[email]){ fb.textContent='No account found for that email.'; return; }
      if (u[email].pass !== pass){ fb.textContent='Incorrect password.'; return; }
      setCurrent({name:u[email].name,email}, remember); renderAuth(); fb.textContent='Logged in!';
    });
  }

  // Search & filters
  const search = $('#siteSearch');
  function filter({text=null, genre=null}={}){
    const q = (text ?? search?.value ?? '').toLowerCase();
    const g = (genre ?? '').toLowerCase();
    $$('.movie-card').forEach(card=>{
      const t=(card.getAttribute('data-title')||'').toLowerCase();
      const cg=(card.getAttribute('data-genre')||'').toLowerCase();
      const okText = !q || t.includes(q) || cg.includes(q);
      const okGenre = !g || cg===g;
      card.style.display = (okText && okGenre) ? '' : 'none';
    });
  }
  if (search){ search.addEventListener('input', ()=>filter()); }
  $$('button[data-filter]').forEach(b=> b.addEventListener('click', ()=>{
    const val = b.getAttribute('data-filter');
    if (val==='all'){ if (search) search.value=''; filter({text:'', genre:''}); }
    else filter({genre: val});
  }));
  const params = new URLSearchParams(location.search);
  if (params.has('genre')) filter({genre: params.get('genre')});

  // Genres dropdown
  const gbtn = $('#genresDropdown'), gmenu = gbtn ? gbtn.nextElementSibling : null;
  if (gbtn && gmenu){
    const toggle = (show)=>{ gbtn.setAttribute('aria-expanded', String(show)); gmenu.setAttribute('aria-expanded', String(show)); };
    gbtn.addEventListener('click', ()=> toggle(gbtn.getAttribute('aria-expanded')!=='true'));
    document.addEventListener('click', (e)=>{ if (!gmenu.contains(e.target) && e.target!==gbtn) toggle(false); });
    $$('.dropdown-menu a', gmenu).forEach(a=> a.addEventListener('click', (e)=>{ e.preventDefault(); filter({genre:a.textContent.trim()}); }));
  }

  // Tabs
  $$('.tabs').forEach(tablist=>{
    const tabs = $$('.tab-btn', tablist);
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    function activate(i){
      tabs.forEach((t,idx)=> t.setAttribute('aria-selected', String(idx===i)));
      panels.forEach((p,idx)=> p.setAttribute('aria-hidden', String(idx!==i)));
      panels[i].focus();
    }
    tabs.forEach((t,i)=> t.addEventListener('click', ()=>activate(i)));
  });

  // Contact validation
  const cform = $('#contactForm');
  if (cform){
    cform.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = $('#name').value.trim();
      const email = $('#email').value.trim();
      const msg = $('#message').value.trim();
      const fb = $('#formFeedback');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !email || !msg){ fb.textContent='Please complete all required fields.'; return; }
      if (!emailOk){ fb.textContent='Please enter a valid email.'; return; }
      fb.textContent='Thanks! Your message was validated on the client side.';
      cform.reset();
    });
  }

  // Keyboard shortcut for search
  document.addEventListener('keydown', (e)=>{
    if (e.key==='/' && document.activeElement && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)){
      e.preventDefault(); const inp = $('#siteSearch'); if (inp){ inp.focus(); inp.select(); }
    }
  });
})();