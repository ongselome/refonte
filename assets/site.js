// SELOME : comportements du site. Aucun framework, chaque bloc ne s'active que s'il est présent dans la page.
{
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menu : se range en descendant, revient en remontant
  const top_ = $(".top"),
    burger = $(".burger"),
    tiroir = $(".drawer");
  let yAvant = scrollY;
  const ouvrir = (o) => {
    document.body.classList.toggle("nav-open", o);
    tiroir.inert = !o;
    burger.setAttribute("aria-expanded", o);
    burger.setAttribute("aria-label", o ? "Fermer le menu" : "Ouvrir le menu");
    document.documentElement.style.overflow = o ? "hidden" : "";
  };
  burger.addEventListener("click", () => ouvrir(!document.body.classList.contains("nav-open")));
  tiroir.addEventListener("click", (e) => {
    if (e.target.closest("a")) ouvrir(false);
  });
  addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (e.key === "Escape") {
      ouvrir(false);
      burger.focus();
    }
    // Le clavier reste dans le menu tant qu'il est ouvert
    if (e.key === "Tab") {
      const f = [burger, ...$$("a", tiroir)],
        k = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  matchMedia("(min-width:1121px)").addEventListener("change", (e) => {
    if (e.matches) ouvrir(false);
  });

  // En-tête unique sous WordPress : la page courante est repérée par son adresse
  if (!$(".nav-links [aria-current]"))
    $$(".nav-links a,.drawer .liens a").forEach((a) => {
      if (a.pathname === location.pathname) a.setAttribute("aria-current", "page");
    });

  // Révélations et illustrations
  const vu = new IntersectionObserver(
    (es) =>
      es.forEach((x) => {
        if (x.isIntersecting) {
          x.target.classList.add("on");
          vu.unobserve(x.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  $$(".rv,.illu,.parole").forEach((el) => (reduit ? el.classList.add("on") : vu.observe(el)));

  // Défilement : menu
  let tic = false;
  const defiler = () => {
    tic = false;
    const y = scrollY;
    top_.classList.toggle("pose", y > 60);
    if (Math.abs(y - yAvant) > 6) {
      top_.classList.toggle("cache", y > yAvant && y > 500);
      yAvant = y;
    }
  };
  addEventListener(
    "scroll",
    () => {
      if (!tic) {
        tic = true;
        requestAnimationFrame(defiler);
      }
    },
    { passive: true },
  );
  defiler();

  // Don : montant et code MoMo
  const mt = $("#montants");
  if (mt) {
    const code = $("#ussd"),
      cop = $("#copier"),
      libre = $("#libre");
    const maj = (v) => {
      code.innerHTML = `*880*41*192672*<b>${v || "montant"}</b>#`;
      cop.dataset.copie = `*880*41*192672*${v || "montant"}#`;
    };
    mt.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", mt).forEach((x) => x.setAttribute("aria-pressed", x === b));
      libre.value = "";
      maj(b.dataset.m);
    });
    libre.addEventListener("input", () => {
      const v = Math.max(0, parseInt(libre.value, 10) || 0);
      $$("button", mt).forEach((x) => x.setAttribute("aria-pressed", +x.dataset.m === v));
      maj(v);
    });
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copie]");
    if (!b) return;
    const avant = (b.dataset.label ||= b.textContent);
    try {
      await navigator.clipboard.writeText(b.dataset.copie);
      b.textContent = "Code copié";
    } catch {
      b.textContent = "Copie impossible";
    }
    setTimeout(() => (b.textContent = avant), 2200);
  });

  // Partenaires et presse : filtres
  $$("[data-filtre]").forEach((f) =>
    f.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", f).forEach((x) => x.setAttribute("aria-pressed", x === b));
      const v = b.dataset.v,
        cible = $$(`#${f.dataset.filtre} [data-t]`);
      cible.forEach((li) => {
        const ok = !v || li.dataset.t.split(" ").includes(v);
        f.dataset.mode === "cacher" ? (li.hidden = !ok) : li.classList.toggle("hors", !ok);
      });
      if (f.dataset.mode === "cacher")
        cible
          .find((li) => !li.hidden)
          ?.querySelector("button")
          ?.click();
    }),
  );

  // Kiosque de presse
  const kio = $("#titres");
  if (kio)
    kio.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", kio).forEach((x) => x.setAttribute("aria-current", x === b));
      const g = $("#page-j"),
        im = $("img", g);
      im.src = b.dataset.img;
      im.alt = b.dataset.titre;
      g.dataset.img = b.dataset.img;
      g.dataset.titre = b.dataset.titre;
      const pdf = $("#page-pdf");
      pdf.hidden = !b.dataset.pdf;
      if (b.dataset.pdf) pdf.href = b.dataset.pdf;
      if (innerWidth <= 900 && e.isTrusted) $(".page-j").scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "center" });
    });

  // Fenêtre : images et vidéos (YouTube ne se charge qu'au clic)
  const dl = $("#vue");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-img][data-titre],[data-video]");
    if (!b || b.closest("#titres")) return;
    const c = $(".cont", dl),
      v = b.dataset.video;
    c.replaceChildren(
      Object.assign(
        document.createElement(v ? "iframe" : "img"),
        v
          ? {
              src: `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`,
              allow: "autoplay; encrypted-media; picture-in-picture",
              allowFullscreen: true,
              title: b.dataset.titre,
            }
          : { src: b.dataset.img, alt: b.dataset.titre },
      ),
    );
    $("p", dl).textContent = b.dataset.titre;
    dl.showModal();
  });
  dl.addEventListener("click", (e) => {
    if (e.target === dl || e.target.closest(".x")) dl.close();
  });
  dl.addEventListener("close", () => $(".cont", dl).replaceChildren());

  // Contact : sujet prérempli par l'adresse (?sujet=partenaire)
  const suj = new URLSearchParams(location.search).get("sujet");
  if (suj) {
    const r = $$(".sujets input").find((x) => x.value === suj);
    if (r) r.checked = true;
  }

  // Formulaires : message d'attente dans la maquette, envoi réel avec le plugin WordPress (window.SELOME)
  document.addEventListener("submit", async (e) => {
    const f = e.target;
    if (!f.matches("form[data-ok]")) return;
    e.preventDefault();
    const m = $(".msg", f),
      b = $("button[type=submit]", f);
    if (!window.SELOME) {
      m.textContent = f.dataset.ok;
      return;
    }
    b.disabled = true;
    m.textContent = "Envoi en cours…";
    try {
      const d = new FormData(f);
      d.append("action", "selome_message");
      d.append("type", f.dataset.type);
      const r = await (await fetch(window.SELOME.ajax, { method: "POST", body: d })).json();
      m.textContent = r.data;
      if (r.success) f.reset();
    } catch {
      m.textContent = "L'envoi n'a pas abouti. Écrivez-nous à contact@ongselome.org.";
    }
    b.disabled = false;
  });
}
