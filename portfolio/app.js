(() => {
  const D = window.PORTFOLIO;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const chips = (arr) => `<div class="chips">${arr.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>`;
  const ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v6.45h-4v-5.72c0-1.36-.03-3.12-1.9-3.12-1.9 0-2.2 1.48-2.2 3.02v5.82h-4v-11Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
  };

  // Theme
  const root = document.documentElement;
  try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light"; } catch (e) {}
  $("#theme").onclick = () => { root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {} };

  // Hero
  document.title = `${D.name} — ${D.role}`;
  $("#loader-mark").textContent = D.initials;
  $("#brand").textContent = D.initials + ".";
  $("#name").textContent = D.name;
  $("#role").textContent = D.role;
  $("#tagline").textContent = D.tagline;
  $("#available").textContent = D.available;
  if (D.cv) { const cv = $("#cv"); cv.href = D.cv; cv.hidden = false; }
  $("#stats").innerHTML = D.stats.map((s) => `<li><b>${esc(s.value)}</b><span>${esc(s.label)}</span></li>`).join("");
  const m = D.marquee.map((t) => `<span>${esc(t)}</span>`).join("");
  $("#marquee").innerHTML = m + m;

  // Skills
  $("#skills").innerHTML = D.skills.map((s) => `
    <div class="skill"><div class="skill-head">${esc(s.name)}<span>${s.level}%</span></div>
    <div class="bar"><i data-w="${s.level}"></i></div><small>${esc(s.tools)}</small></div>`).join("");
  $("#chips").innerHTML = Object.entries(D.chips).map(([g, arr]) => `<div class="chip-group"><h4>${esc(g)}</h4>${chips(arr)}</div>`).join("");

  // Experience
  $("#experience").innerHTML = D.experience.map((e) => `
    <li><div class="meta">${esc(e.dates)} · ${esc(e.place)}</div>
    <h3>${esc(e.title)}</h3><div class="org">${esc(e.org)}</div>
    <p>${esc(e.text)}</p>${chips(e.tags)}</li>`).join("");

  // Projects + filters
  const tracks = ["Tous", ...new Set(D.projects.map((p) => p.track))];
  const count = (t) => (t === "Tous" ? D.projects.length : D.projects.filter((p) => p.track === t).length);
  const renderProjects = (t) => {
    $("#projects").innerHTML = D.projects.filter((p) => t === "Tous" || p.track === t).map((p) => `
      <article class="card"><span class="icon">${p.icon}</span><span class="track-label">${esc(p.track)}</span>
      <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${chips(p.tags)}
      <div class="links">${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Code sur GitHub ↗</a>` : ""}${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener">Démo ↗</a>` : ""}</div></article>`).join("");
  };
  $("#filters").innerHTML = tracks.map((t, i) => `<button role="tab" aria-selected="${i === 0}" data-t="${esc(t)}">${esc(t)}<sup>${count(t)}</sup></button>`).join("");
  $("#filters").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    $("#filters").querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
    renderProjects(b.dataset.t);
  });
  renderProjects("Tous");

  // Education
  $("#education").innerHTML = D.education.map((e) => `<div class="edu"><b>${esc(e.title)}</b><span class="muted">${esc(e.org)}</span><div class="meta">${esc(e.dates)}</div></div>`).join("");
  $("#languages").innerHTML = D.languages.map((l) => `<li>${esc(l.name)}<span>${esc(l.level)}</span></li>`).join("");
  $("#extras").innerHTML = D.extras.map((x) => `<li>${esc(x)}</li>`).join("");

  // Contact
  $("#contact-list").innerHTML = D.contact.map((c) => `
    <a href="${esc(c.href)}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${ICONS[c.icon] || ICONS.link}
    <div><small>${esc(c.label)}</small><span>${esc(c.value)}</span></div></a>`).join("");
  $("#location").textContent = `📍 ${D.location} · ${D.available}`;
  $("#copy").textContent = `© ${new Date().getFullYear()} ${D.name}`;

  // Reveal + skill bars
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    en.target.querySelectorAll(".bar i").forEach((b) => (b.style.width = b.dataset.w + "%"));
    io.unobserve(en.target);
  }), { threshold: 0, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((s) => io.observe(s));

  // Active nav link
  const links = [...document.querySelectorAll(".nav nav a")];
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

  // Loader
  addEventListener("load", () => setTimeout(() => $("#loader").classList.add("done"), 500));
})();
