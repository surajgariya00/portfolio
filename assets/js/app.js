
// Ultimate Portfolio — App JS
(function(){
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

  // Theme
  const themes = ["ocean", "sunset", "forest", "midnight"];
  const saved = localStorage.getItem("theme") || "ocean";
  document.body.setAttribute("data-theme", saved);
  function setTheme(t){ document.body.setAttribute("data-theme", t); localStorage.setItem("theme", t); }

  const themeBtn = $("#theme-toggle");
  const themeMenu = $("#theme-menu");
  if(themeBtn && themeMenu){
    themeBtn.addEventListener("click", (e)=>{
      themeMenu.classList.toggle("hidden");
    });
    $$("[data-theme-choice]").forEach(btn => btn.addEventListener("click", () => {
      setTheme(btn.getAttribute("data-theme-choice"));
      themeMenu.classList.add("hidden");
    }));
    document.addEventListener("click", (e)=>{
      if(!themeMenu.contains(e.target) && e.target!==themeBtn) themeMenu.classList.add("hidden");
    });
  }

  // Lucide icons
  if(window.lucide){ window.lucide.createIcons(); }

  // Footer year
  const y = new Date().getFullYear();
  const yEl = $("#year");
  if(yEl) yEl.textContent = y;

  // Search overlay
  const overlay = $("#search-overlay");
  const searchInput = $("#global-search");
  const results = $("#search-results");
  function openSearch(){ overlay.classList.add("active"); searchInput.value=""; results.innerHTML=""; searchInput.focus(); }
  function closeSearch(){ overlay.classList.remove("active"); }
  document.addEventListener("keydown", (e)=>{
    if(e.key==="/"){ e.preventDefault(); openSearch(); }
    if(e.key==="Escape"){ closeSearch(); }
  });
  $("#search-open")?.addEventListener("click", openSearch);
  $("#search-close")?.addEventListener("click", closeSearch);
  if(searchInput){
    searchInput.addEventListener("input", (e)=>{
      const q = e.target.value.toLowerCase();
      const items = (window.DUMMY?.projects || []).map(p=>({title:p.title, url:"projects.html#"+p.slug, type:"Project", desc:p.summary}))
        .concat((window.DUMMY?.posts || []).map(p=>({title:p.title, url:"post.html#"+p.slug, type:"Post", desc:p.excerpt})));
      const filtered = items.filter(i => (i.title+i.desc).toLowerCase().includes(q)).slice(0, 20);
      results.innerHTML = filtered.map(i => `<a class="res" href="${i.url}"><div class="small">${i.type}</div><div><strong>${i.title}</strong></div><div class="small">${i.desc}</div></a>`).join("") || `<div class="p-16 small">No results yet. Try typing "<strong>design</strong>" or "<strong>react</strong>".</div>`;
    });
  }

  // Canvas particles (homepage)
  const cvs = $("#fx-canvas");
  if(cvs){
    const ctx = cvs.getContext("2d");
    function resize(){ cvs.width = cvs.clientWidth; cvs.height = cvs.clientHeight; }
    resize(); window.addEventListener("resize", resize);
    const dots = Array.from({length: 120}, () => ({
      x: Math.random()*cvs.width, y: Math.random()*cvs.height,
      vx: (Math.random()-.5)*.8, vy:(Math.random()-.5)*.8
    }));
    function step(){
      ctx.clearRect(0,0,cvs.width,cvs.height);
      dots.forEach((d,i)=>{
        d.x+=d.vx; d.y+=d.vy;
        if(d.x<0||d.x>cvs.width) d.vx*=-1;
        if(d.y<0||d.y>cvs.height) d.vy*=-1;
        ctx.beginPath(); ctx.arc(d.x, d.y, 2, 0, Math.PI*2);
        ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fill();
        for(let j=i+1;j<dots.length;j++){
          const o=dots[j]; const dx=d.x-o.x, dy=d.y-o.y; const dist=Math.hypot(dx,dy);
          if(dist<120){ ctx.strokeStyle=`rgba(255,255,255,${1-dist/120})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.lineTo(o.x,o.y); ctx.stroke(); }
        }
      });
      requestAnimationFrame(step);
    }
    step();
  }

  // Projects page — render cards & filter
  const projGrid = $("#projects-grid");
  if(projGrid && window.DUMMY){
    const categories = new Set();
    window.DUMMY.projects.forEach(p => p.tags.forEach(t => categories.add(t)));
    const filterBar = $("#project-filters");
    if(filterBar){
      filterBar.innerHTML = `<button class="btn btn-ghost" data-filter="all">All</button>` +
        Array.from(categories).sort().map(t=>`<button class="btn btn-ghost" data-filter="${t}">${t}</button>`).join("");
      filterBar.addEventListener("click", (e)=>{
        if(e.target.matches("[data-filter]")){
          const f = e.target.getAttribute("data-filter");
          $$("[data-filter]").forEach(b => b.classList.remove("btn-primary"));
          e.target.classList.add("btn-primary");
          $$(".project-card").forEach(card => {
            if(f==="all" || card.getAttribute("data-tags").includes(f)) card.style.display="";
            else card.style.display="none";
          });
        }
      });
      filterBar.querySelector("[data-filter='all']")?.classList.add("btn-primary");
    }
    projGrid.innerHTML = window.DUMMY.projects.map(p => `
      <article class="card project-card" data-tags="${p.tags.join(",")}">
        <div class="media"><img src="assets/img/${p.image}" alt=""></div>
        <div class="body">
          <div class="small">${p.year} • ${p.tags.map(t=>`<span class="tag">${t}</span>`).join(" ")}</div>
          <h3><a href="project.html#${p.slug}">${p.title}</a></h3>
          <p>${p.summary}</p>
        </div>
      </article>
    `).join("");
  }

  // Blog page — render list
  const postList = $("#posts-list");
  if(postList && window.DUMMY){
    postList.innerHTML = window.DUMMY.posts.map(p => `
      <article class="card">
        <div class="body">
          <div class="small">${p.date} • ${p.tags.map(t=>`<span class="tag">${t}</span>`).join(" ")}</div>
          <h3><a href="post.html#${p.slug}">${p.title}</a></h3>
          <p>${p.excerpt}</p>
        </div>
      </article>
    `).join("");
  }

  // Project detail / Post detail — render by hash
  function renderDetail(type){
    const target = type==="project" ? $("#project-detail") : $("#post-detail");
    if(!target || !window.DUMMY) return;
    const slug = location.hash.slice(1) || (type==="project" ? window.DUMMY.projects[0].slug : window.DUMMY.posts[0].slug);
    const entry = (type==="project" ? window.DUMMY.projects : window.DUMMY.posts).find(p => p.slug===slug) || (type==="project" ? window.DUMMY.projects[0] : window.DUMMY.posts[0]);
    if(type==="project"){
      target.innerHTML = `
        <div class="grid cols-2">
          <div class="card"><div class="media"><img src="assets/img/${entry.image}" alt=""></div></div>
          <div>
            <div class="kicker">Case Study</div>
            <h1 class="mt-10">${entry.title}</h1>
            <p class="small">${entry.year} • ${entry.tags.map(t=>`<span class="tag">${t}</span>`).join(" ")}</p>
            <p class="mt-20">${entry.summary}</p>
            <div class="mt-20">
              <a class="btn btn-primary btn-icon" href="#" onclick="alert('Live demo coming soon!');return false;"><i data-lucide="rocket"></i> Live Demo</a>
              <a class="btn btn-ghost btn-icon" href="#" onclick="alert('Repo coming soon!');return false;"><i data-lucide="github"></i> Source</a>
            </div>
          </div>
        </div>
        <div class="section">
          <div class="hd"><h2>Highlights</h2></div>
          <div class="grid cols-3">
            ${entry.points.map(pt => `<div class="card p-20"><div class="badge"><i data-lucide="sparkles"></i> Highlight</div><p class="mt-10">${pt}</p></div>`).join("")}
          </div>
        </div>
      `;
    } else {
      target.innerHTML = `
        <article class="card p-24">
          <div class="badge"><i data-lucide="pen-tool"></i> Blog</div>
          <h1 class="mt-10">${entry.title}</h1>
          <div class="small">${entry.date} • ${entry.tags.map(t=>`<span class="tag">${t}</span>`).join(" ")}</div>
          <p class="mt-20">${entry.excerpt}</p>
          <h3 class="mt-30">Introduction</h3>
          <p>Dummy content: explore ideas around design, code, and creativity. This template shows how your posts will look.</p>
          <h3 class="mt-20">Key Takeaways</h3>
          <ul>
            ${entry.tags.map(t=>`<li>How <strong>${t}</strong> shapes modern work.</li>`).join("")}
          </ul>
          <pre class="mt-20"><code>// Example code block
function hello(){ console.log("Hello world") }</code></pre>
        </article>
      `;
    }
    if(window.lucide){ window.lucide.createIcons(); }
  }
  renderDetail("project");
  renderDetail("post");
  window.addEventListener("hashchange", ()=>{ renderDetail("project"); renderDetail("post"); });

  // Contact form
  const form = $("#contact-form");
  if(form){
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if(!data.name || !data.email || !data.message){
        alert("Please fill in all required fields.");
        return;
      }
      alert("Thanks! This is a demo — your message was not actually sent.");
      form.reset();
    });
  }
})();
