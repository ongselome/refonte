// Comportements communs : menu mobile, révélations, compteurs, compte à rebours, copie USSD.
{
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menu mobile
  document.addEventListener("click", e => {
    const b = e.target.closest(".burger");
    if (b) { document.body.classList.toggle("nav-open"); b.setAttribute("aria-expanded", document.body.classList.contains("nav-open")); }
    else if (e.target.closest(".drawer a")) document.body.classList.remove("nav-open");
  });
  addEventListener("keydown", e => { if (e.key === "Escape") document.body.classList.remove("nav-open"); });

  // Révélations
  const vu = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("on"); vu.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  window.observerRv = () => document.querySelectorAll(".rv:not(.on)").forEach(el => reduit ? el.classList.add("on") : vu.observe(el));

  // Compteurs
  const fmt = n => n >= 1900 && n <= 2100 ? String(n) : n.toLocaleString("fr-FR");
  const compte = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    const el = x.target, fin = +el.dataset.n, s = el.dataset.s || "", t0 = performance.now(), dur = 1600;
    const dep = fin >= 1900 ? fin - 40 : 0;
    compte.unobserve(el);
    if (reduit) { el.textContent = fmt(fin) + s; return; }
    const pas = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(dep + (fin - dep) * (1 - (1 - p) ** 4)); el.textContent = fmt(v) + s; if (p < 1) requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  }), { threshold: .4 });
  window.observerCompteurs = () => document.querySelectorAll("[data-n]").forEach(el => compte.observe(el));

  // Compte à rebours vers la prochaine Spéciale Noël
  window.rebours = (sel) => {
    const cible = new Date(SELOME.noel.date).getTime();
    const maj = () => document.querySelectorAll(sel).forEach(box => {
      let d = Math.max(0, cible - Date.now());
      const v = [864e5, 36e5, 6e4, 1e3].map(u => { const q = Math.floor(d / u); d -= q * u; return q; });
      box.querySelectorAll("[data-u]").forEach((el, i) => el.textContent = String(v[i]).padStart(2, "0"));
    });
    maj(); setInterval(maj, 1000);
  };

  // Copier le code MoMo
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-copie]");
    if (!b) return;
    const old = b.dataset.label || b.textContent;
    b.dataset.label = old;
    try { await navigator.clipboard.writeText(b.dataset.copie); b.textContent = "Code copié"; }
    catch { b.textContent = SELOME.contact.momo; }
    setTimeout(() => b.textContent = old, 2200);
  });

  // Formulaires de démonstration : pas d'envoi réel dans la maquette
  document.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, m = f.querySelector(".msg");
    if (m) m.textContent = "Démonstration : ce formulaire sera relié à votre messagerie lors de l'intégration.";
  });

  addEventListener("DOMContentLoaded", () => { observerRv(); observerCompteurs(); });
}
