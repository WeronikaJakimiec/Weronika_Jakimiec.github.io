const lista = document.querySelector("#lista");
const przyciskDol = document.querySelector("#dol");
const przyciskGora = document.querySelector("#gora");

przyciskDol.addEventListener("click", () => {
  lista.scrollTo({
    top: lista.scrollHeight,
    behavior: "smooth",
  });
});

przyciskGora.addEventListener("click", () => {
  lista.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

const galeria = document.querySelector("#galeria-zwierzat");
const przyciskWstecz = document.querySelector("#galeria-wstecz");
const przyciskDalej = document.querySelector("#galeria-dalej");
const przyciskAuto = document.querySelector("#galeria-auto-toggle");
const podgladGalerii = document.querySelector("#galeria-powiekszenie");
const obrazPodgladu = podgladGalerii.querySelector("img");
const podpisPodgladu = document.querySelector(
  "#galeria-powiekszenie-podpis",
);
const sekcjaGalerii = galeria.closest(".galeria-sekcja");
const preferujeOgraniczonyRuch = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);
const predkoscAutomatyczna = 24;
const czasWznowienia = 6000;
let timerWznowienia;
let klatkaAutomatyczna;
let poprzedniCzas;
let pozycjaAutomatyczna = 0;
let kierunekAutomatyczny = 1;
let pauzaReczna = false;
let wskaznikWcisniety = false;
let wskaznikNadGaleria = false;
let przyciskOtwierajacy;

const aktualizujPrzyciskiGalerii = () => {
  const maksymalnePrzewiniecie =
    galeria.scrollWidth - galeria.clientWidth;
  przyciskWstecz.disabled = galeria.scrollLeft <= 5;
  przyciskDalej.disabled =
    galeria.scrollLeft >= maksymalnePrzewiniecie - 5;
};

const przewinGalerie = (kierunek) => {
  const karta = galeria.querySelector("figure");
  const odstep = parseFloat(getComputedStyle(galeria).gap) || 0;
  const przesuniecie = karta.getBoundingClientRect().width + odstep;
  const zachowanie = window.matchMedia("(prefers-reduced-motion: reduce)")
    .matches
    ? "auto"
    : "smooth";

  galeria.scrollBy({
    left: kierunek * przesuniecie,
    behavior: zachowanie,
  });
};

const wyczyscTimery = () => {
  window.clearTimeout(timerWznowienia);
  window.cancelAnimationFrame(klatkaAutomatyczna);
  klatkaAutomatyczna = undefined;
  poprzedniCzas = undefined;
};

const przewinAutomatycznie = (czas) => {
  if (
    pauzaReczna ||
    preferujeOgraniczonyRuch.matches ||
    document.hidden ||
    wskaznikWcisniety ||
    podgladGalerii.open
  ) {
    return;
  }

  if (poprzedniCzas === undefined) {
    poprzedniCzas = czas;
  }
  const uplynelo = Math.min(czas - poprzedniCzas, 50);
  poprzedniCzas = czas;
  const maksymalnePrzewiniecie =
    galeria.scrollWidth - galeria.clientWidth;

  if (maksymalnePrzewiniecie > 5) {
    pozycjaAutomatyczna +=
      kierunekAutomatyczny * (predkoscAutomatyczna * uplynelo) / 1000;
    if (pozycjaAutomatyczna >= maksymalnePrzewiniecie) {
      pozycjaAutomatyczna = maksymalnePrzewiniecie;
      kierunekAutomatyczny = -1;
    } else if (pozycjaAutomatyczna <= 0) {
      pozycjaAutomatyczna = 0;
      kierunekAutomatyczny = 1;
    }
    galeria.scrollLeft = pozycjaAutomatyczna;
  }

  klatkaAutomatyczna = window.requestAnimationFrame(
    przewinAutomatycznie,
  );
};

const zaplanujAutomatycznePrzewijanie = () => {
  if (
    pauzaReczna ||
    preferujeOgraniczonyRuch.matches ||
    document.hidden ||
    wskaznikWcisniety ||
    podgladGalerii.open
  ) {
    return;
  }

  pozycjaAutomatyczna = galeria.scrollLeft;
  poprzedniCzas = undefined;
  galeria.classList.add("galeria-przewijanie-automatyczne");
  klatkaAutomatyczna = window.requestAnimationFrame(
    przewinAutomatycznie,
  );
};

const wznowPoBezczynnosci = () => {
  wyczyscTimery();
  if (pauzaReczna || preferujeOgraniczonyRuch.matches) {
    return;
  }

  timerWznowienia = window.setTimeout(
    zaplanujAutomatycznePrzewijanie,
    czasWznowienia,
  );
};

const zarejestrujAktywnosc = () => {
  if (
    !pauzaReczna &&
    !preferujeOgraniczonyRuch.matches &&
    !podgladGalerii.open
  ) {
    wznowPoBezczynnosci();
  }
};

const wznowPoOpuszczeniuGalerii = () => {
  wyczyscTimery();
  zaplanujAutomatycznePrzewijanie();
};

const otworzPodgladGalerii = (obraz, podpis, przycisk) => {
  przyciskOtwierajacy = przycisk;
  obrazPodgladu.src = obraz.currentSrc || obraz.src;
  obrazPodgladu.alt = obraz.alt;
  podpisPodgladu.textContent = podpis;
  wyczyscTimery();
  document.body.classList.add("no-scroll");
  podgladGalerii.showModal();
};

galeria.querySelectorAll("figure").forEach((figura) => {
  const obraz = figura.querySelector("img");
  const przycisk = document.createElement("button");
  przycisk.type = "button";
  przycisk.className = "galeria-rozwin";
  przycisk.setAttribute("aria-label", `Powiększ zdjęcie: ${obraz.alt}`);
  obraz.replaceWith(przycisk);
  przycisk.append(obraz);
  przycisk.addEventListener("click", () => {
    otworzPodgladGalerii(
      obraz,
      figura.querySelector("figcaption").textContent,
      przycisk,
    );
  });
});

document.addEventListener("click", (event) => {
  const przycisk =
    event.target instanceof Element
      ? event.target.closest(".przewodnik-szczegoly-zdjecie-przycisk")
      : null;
  if (!przycisk) {
    return;
  }

  const obraz = przycisk.querySelector("img");
  if (obraz) {
    otworzPodgladGalerii(
      obraz,
      przycisk.dataset.podpis || obraz.alt,
      przycisk,
    );
  }
});

podgladGalerii.addEventListener("click", () => {
  podgladGalerii.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && podgladGalerii.open) {
    event.preventDefault();
    podgladGalerii.close();
  }
});
podgladGalerii.addEventListener("close", () => {
  obrazPodgladu.removeAttribute("src");
  obrazPodgladu.alt = "";
  podpisPodgladu.textContent = "";
  document.body.classList.remove("no-scroll");
  przyciskOtwierajacy?.focus();
  przyciskOtwierajacy = undefined;
  zarejestrujAktywnosc();
});

const aktualizujPrzyciskAuto = () => {
  przyciskAuto.disabled = preferujeOgraniczonyRuch.matches;
  przyciskAuto.setAttribute(
    "aria-label",
    preferujeOgraniczonyRuch.matches
      ? "Automatyczne przewijanie wyłączone w ustawieniach ograniczania ruchu"
      : pauzaReczna
        ? "Wznów automatyczne przewijanie"
        : "Wstrzymaj automatyczne przewijanie",
  );
};

przyciskWstecz.addEventListener("click", () => {
  zarejestrujAktywnosc();
  przewinGalerie(-1);
});
przyciskDalej.addEventListener("click", () => {
  zarejestrujAktywnosc();
  przewinGalerie(1);
});
przyciskAuto.addEventListener("click", () => {
  pauzaReczna = !pauzaReczna;
  przyciskAuto.setAttribute("aria-pressed", String(pauzaReczna));
  przyciskAuto.textContent = pauzaReczna ? "Wznów" : "Pauza";
  aktualizujPrzyciskAuto();

  if (pauzaReczna) {
    wyczyscTimery();
  } else {
    wznowPoBezczynnosci();
  }
});

sekcjaGalerii.addEventListener("pointerenter", () => {
  wskaznikNadGaleria = true;
  zarejestrujAktywnosc();
});
sekcjaGalerii.addEventListener("pointerleave", () => {
  wskaznikNadGaleria = false;
  if (!wskaznikWcisniety) {
    wznowPoOpuszczeniuGalerii();
  }
});
sekcjaGalerii.addEventListener("focusin", zarejestrujAktywnosc);
sekcjaGalerii.addEventListener("pointerdown", () => {
  wskaznikWcisniety = true;
  wyczyscTimery();
});
window.addEventListener("pointerup", () => {
  wskaznikWcisniety = false;
  if (wskaznikNadGaleria) {
    zarejestrujAktywnosc();
  } else {
    wznowPoOpuszczeniuGalerii();
  }
});
window.addEventListener("pointercancel", () => {
  wskaznikWcisniety = false;
  if (wskaznikNadGaleria) {
    zarejestrujAktywnosc();
  } else {
    wznowPoOpuszczeniuGalerii();
  }
});
sekcjaGalerii.addEventListener("wheel", zarejestrujAktywnosc, {
  passive: true,
});
sekcjaGalerii.addEventListener("keydown", zarejestrujAktywnosc);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    wyczyscTimery();
  } else {
    zarejestrujAktywnosc();
  }
});
preferujeOgraniczonyRuch.addEventListener("change", () => {
  aktualizujPrzyciskAuto();
  if (preferujeOgraniczonyRuch.matches) {
    wyczyscTimery();
    galeria.classList.remove("galeria-przewijanie-automatyczne");
  } else {
    zaplanujAutomatycznePrzewijanie();
  }
});
galeria.addEventListener("scroll", aktualizujPrzyciskiGalerii, {
  passive: true,
});
window.addEventListener("resize", aktualizujPrzyciskiGalerii);
aktualizujPrzyciskAuto();
aktualizujPrzyciskiGalerii();
zaplanujAutomatycznePrzewijanie();
