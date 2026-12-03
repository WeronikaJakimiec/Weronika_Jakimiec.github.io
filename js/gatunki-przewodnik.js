(() => {
  const listaElement = document.querySelector("#przewodnik-lista");
  const szczegolyElement = document.querySelector("#przewodnik-szczegoly");
  const statusElement = document.querySelector("#przewodnik-status");
  const dataElement = document.querySelector("#przewodnik-data");
  const kategorieElement = document.querySelector("#kategorie-gatunkow");
  const pelnaListaElement = document.querySelector("#pelna-lista-gatunkow");
  const szukajElement = document.querySelector("#gatunek-szukaj");
  const sugestieElement = document.querySelector("#gatunek-sugestie");
  const oknoGatunkuElement = document.querySelector("#gatunek-kategoria-okno");
  const zamknijOknoGatunkuElement = document.querySelector(
    "#gatunek-okno-zamknij",
  );
  const obrazOknaGatunkuElement = document.querySelector(
    "#gatunek-okno-obraz",
  );
  const nazwaOknaGatunkuElement = document.querySelector("#gatunek-okno-nazwa");
  const nazwaLacinskaOknaGatunkuElement = document.querySelector(
    "#gatunek-okno-lacinska",
  );
  const kategoriaOknaGatunkuElement = document.querySelector(
    "#gatunek-okno-kategoria",
  );
  const opisOknaGatunkuElement = document.querySelector("#gatunek-okno-opis");
  const grupaElement = document.querySelector("#gatunek-grupa");
  const kategoriaElement = document.querySelector("#gatunek-kategoria");
  const resetElement = document.querySelector("#gatunek-reset");
  const licznikElement = document.querySelector("#przewodnik-licznik");

  if (
    !listaElement ||
    !szczegolyElement ||
    !statusElement ||
    !dataElement ||
    !kategorieElement ||
    !pelnaListaElement ||
    !szukajElement ||
    !sugestieElement ||
    !oknoGatunkuElement ||
    !zamknijOknoGatunkuElement ||
    !obrazOknaGatunkuElement ||
    !nazwaOknaGatunkuElement ||
    !nazwaLacinskaOknaGatunkuElement ||
    !kategoriaOknaGatunkuElement ||
    !opisOknaGatunkuElement ||
    !grupaElement ||
    !kategoriaElement ||
    !resetElement ||
    !licznikElement
  ) {
    return;
  }

  const kategorie = {
    CR: {
      opis: "gatunki krytycznie zagrożone",
      nazwa: "krytycznie zagrożone",
    },
    EN: {
      opis: "gatunki zagrożone",
      nazwa: "zagrożone",
    },
    VU: {
      opis: "gatunki narażone na wyginięcie",
      nazwa: "narażone",
    },
    NT: {
      opis: "gatunki bliskie zagrożenia",
      nazwa: "bliskie zagrożenia",
    },
  };

  const formatterDaty = new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  let kontrolerPogody;
  let wszystkieGatunki = [];
  let wybranyGatunekId;
  let aktualneSugestie = [];
  let indeksAktywnejSugestii = -1;

  const nazwyGrup = {
    ssak: "Ssak",
    ptak: "Ptak",
    gad: "Gad",
    ryba: "Ryba",
  };

  const nazwyRangTaksonomicznych = {
    domena: "Domena",
    krolestwo: "Królestwo",
    typ: "Typ",
    gromada: "Gromada",
    rzad: "Rząd",
    rodzina: "Rodzina",
    rodzaj: "Rodzaj",
    gatunek: "Gatunek",
  };

  const polskieNazwyTaksonow = {
    domena: {
      Eukaryota: "Eukarionty",
    },
    krolestwo: {
      Animalia: "Zwierzęta",
    },
    typ: {
      Chordata: "Strunowce",
    },
    gromada: {
      Aves: "Ptaki",
      Mammalia: "Ssaki",
      Reptilia: "Gady",
      Actinopterygii: "Ryby promieniopłetwe",
    },
    rzad: {
      Galliformes: "Grzebiące",
      Coraciiformes: "Kraskowe",
      Falconiformes: "Sokołowe",
      Squamata: "Łuskonośne",
      Carnivora: "Drapieżne",
      Artiodactyla: "Parzystokopytne",
      Testudines: "Żółwie",
      Passeriformes: "Wróblowe",
      Cypriniformes: "Karpiokształtne",
      Cetacea: "Walenie",
      Accipitriformes: "Szponiaste",
      Strigiformes: "Sowy",
      Chiroptera: "Nietoperze",
    },
    rodzina: {
      Phasianidae: "Kurowate",
      Coraciidae: "Kraskowate",
      Falconidae: "Sokołowate",
      Colubridae: "Połozowate",
      Felidae: "Kotowate",
      Bovidae: "Wołowate",
      Emydidae: "Żółwie błotne",
      Acrocephalidae: "Trzciniakowate",
      Cyprinidae: "Karpiowate",
      Canidae: "Psowate",
      Ursidae: "Niedźwiedziowate",
      Phocoenidae: "Morświnowate",
      Accipitridae: "Jastrzębiowate",
      Strigidae: "Puszczykowate",
      Vespertilionidae: "Mroczkowate",
    },
    rodzaj: {
      Tetrao: "Głuszce",
      Coracias: "Kraski",
      Falco: "Sokoły",
      Zamenis: "Zamenisy",
      Lyrurus: "Cietrzewie",
      Felis: "Koty",
      Bison: "Żubry i bizony",
      Emys: "Żółwie błotne",
      Coronella: "Gniewosze",
      Acrocephalus: "Trzciniaki",
      Alburnoides: "Piekielnice",
      Lynx: "Rysie",
      Canis: "Psy",
      Ursus: "Niedźwiedzie",
      Phocoena: "Morświny",
      Aquila: "Orły",
      Bubo: "Puchacze",
      Myotis: "Nocki",
    },
  };

  const obrazyGalerii = new Map(
    Array.from(
      document.querySelectorAll("#galeria-zwierzat figure"),
    ).map((figura) => [
      figura.querySelector("figcaption")?.textContent.trim(),
      figura.querySelector("img"),
    ]),
  );

  const pokazOknoGatunku = (gatunek) => {
    const obraz = obrazyGalerii.get(gatunek.nazwa);
    if (obraz) {
      obrazOknaGatunkuElement.src = obraz.currentSrc || obraz.src;
      obrazOknaGatunkuElement.alt = obraz.alt;
      obrazOknaGatunkuElement.hidden = false;
      oknoGatunkuElement.classList.remove("bez-zdjecia");
    } else {
      obrazOknaGatunkuElement.removeAttribute("src");
      obrazOknaGatunkuElement.alt = "";
      obrazOknaGatunkuElement.hidden = true;
      oknoGatunkuElement.classList.add("bez-zdjecia");
    }

    nazwaOknaGatunkuElement.textContent = gatunek.nazwa;
    nazwaLacinskaOknaGatunkuElement.textContent = gatunek.nazwaLacinska;
    kategoriaOknaGatunkuElement.textContent = `${gatunek.kategoria} — ${kategorie[gatunek.kategoria].nazwa}`;
    opisOknaGatunkuElement.textContent =
      `Grupa: ${nazwyGrup[gatunek.grupa]}. Siedlisko: ${gatunek.siedlisko} ` +
      `Przykładowe zagrożenie: ${gatunek.zagrozenia[0]}`;
    oknoGatunkuElement.showModal();
  };

  zamknijOknoGatunkuElement.addEventListener("click", () => {
    oknoGatunkuElement.close();
  });
  oknoGatunkuElement.addEventListener("click", (event) => {
    if (event.target === oknoGatunkuElement) {
      oknoGatunkuElement.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && oknoGatunkuElement.open) {
      event.preventDefault();
      oknoGatunkuElement.close();
    }
  });

  const ustawStatus = (wiadomosc, blad = false) => {
    statusElement.textContent = wiadomosc;
    statusElement.dataset.error = String(blad);
  };

  const utworzElement = (tag, klasa, tekst) => {
    const element = document.createElement(tag);
    if (klasa) {
      element.className = klasa;
    }
    if (tekst !== undefined) {
      element.textContent = tekst;
    }
    return element;
  };

  const utworzIkone = (nazwa) => {
    const ikona = utworzElement("i", nazwa);
    ikona.setAttribute("aria-hidden", "true");
    return ikona;
  };

  dataElement.append(
    utworzIkone("bi bi-calendar2-week-fill"),
    document.createTextNode(`Dzisiaj: ${formatterDaty.format(new Date())}`),
  );

  const klasaKategorii = (kategoria) =>
    ({
      CR: "przewodnik-kategoria-cr",
      EN: "przewodnik-kategoria-en",
      VU: "przewodnik-kategoria-vu",
      NT: "przewodnik-kategoria-nt",
    })[kategoria] || "";

  const renderujKategorie = (gatunki) => {
    const sekcje = Object.entries(kategorie).map(([kod, kategoria]) => {
      const gatunkiWKategorii = gatunki.filter(
        (gatunek) => gatunek.kategoria === kod,
      );
      const sekcja = utworzElement("section", "section-box");
      const tytul = utworzElement(
        "h2",
        "",
        `${kod} — ${kategoria.opis}`,
      );
      const opis = utworzElement(
        "p",
        "",
        `${kod} oznacza kategorię „${kategoria.nazwa}”.`,
      );
      const lista = utworzElement("ul", "");

      gatunkiWKategorii.forEach((gatunek) => {
        const element = utworzElement("li", "");
        const przycisk = utworzElement(
          "button",
          "gatunek-kategoria-wybor",
        );
        przycisk.append(
          document.createTextNode(`${gatunek.nazwa} (`),
          utworzElement("i", "", gatunek.nazwaLacinska),
          document.createTextNode(")"),
        );
        przycisk.type = "button";
        przycisk.addEventListener("click", () => pokazOknoGatunku(gatunek));
        element.append(przycisk);
        lista.append(element);
      });

      sekcja.append(tytul, opis, lista);
      return sekcja;
    });

    kategorieElement.replaceChildren(...sekcje);
    pelnaListaElement.replaceChildren(
      ...gatunki.map((gatunek) => {
        const element = utworzElement("li", "");
        const przycisk = utworzElement(
          "button",
          "gatunek-kategoria-wybor",
          `${gatunek.nazwa} (${gatunek.kategoria})`,
        );
        przycisk.type = "button";
        przycisk.addEventListener("click", () => pokazOknoGatunku(gatunek));
        element.append(przycisk);
        return element;
      }),
    );
  };

  const ikonaPogody = (kod) => {
    if (kod === 0) return "bi-sun-fill";
    if (kod === 1 || kod === 2) return "bi-cloud-sun-fill";
    if (kod === 3) return "bi-cloud-fill";
    if (kod === 45 || kod === 48) return "bi-cloud-fog-fill";
    if (kod >= 51 && kod <= 57) return "bi-cloud-drizzle-fill";
    if (kod >= 61 && kod <= 67) return "bi-cloud-rain-fill";
    if (kod === 71 || kod === 73 || kod === 75 || kod === 77) {
      return "bi-cloud-snow-fill";
    }
    if (kod === 80 || kod === 81 || kod === 82) return "bi-cloud-rain-heavy-fill";
    if (kod === 85 || kod === 86) return "bi-cloud-snow-fill";
    if (kod >= 95 && kod <= 99) return "bi-cloud-lightning-rain-fill";
    return "bi-cloud";
  };

  const dodajListe = (rodzic, naglowek, punkty, ikona) => {
    const sekcja = utworzElement("section", "przewodnik-info-karta");
    const tytul = utworzElement("h4", "");
    tytul.append(utworzIkone(`bi ${ikona}`), document.createTextNode(naglowek));
    sekcja.append(tytul);
    const lista = utworzElement("ul", "przewodnik-punkty");

    punkty.forEach((punkt) => {
      lista.append(utworzElement("li", "", punkt));
    });

    sekcja.append(lista);
    rodzic.append(sekcja);
  };

  const dodajTaksonomie = (rodzic, gatunek) => {
    const sekcja = utworzElement("section", "przewodnik-taksonomia");
    const tytul = utworzElement("h4", "", "Klasyfikacja systematyczna");
    const lista = utworzElement("dl", "przewodnik-taksonomia-lista");

    Object.entries(nazwyRangTaksonomicznych).forEach(([ranga, nazwa]) => {
      const wiersz = utworzElement("div", "przewodnik-taksonomia-wiersz");
      const termin = utworzElement("dt", "", nazwa);
      const wartosc = utworzElement("dd", "");
      const nazwaLacinska = gatunek.taksonomia[ranga];
      const nazwaPolska =
        ranga === "gatunek"
          ? gatunek.nazwa
          : polskieNazwyTaksonow[ranga]?.[nazwaLacinska];
      if (nazwaPolska) {
        wartosc.append(
          document.createTextNode(`${nazwaPolska} (`),
          utworzElement("i", "", nazwaLacinska),
          document.createTextNode(")"),
        );
      } else {
        wartosc.append(utworzElement("i", "", nazwaLacinska));
      }
      wiersz.append(termin, wartosc);
      lista.append(wiersz);
    });

    sekcja.append(tytul, lista);
    rodzic.append(sekcja);
  };

  const opisPogody = (kod) => {
    if (kod === 0) return "bezchmurnie";
    if (kod === 1) return "przeważnie bezchmurnie";
    if (kod === 2) return "częściowe zachmurzenie";
    if (kod === 3) return "pochmurno";
    if (kod === 45 || kod === 48) return "mgła";
    if (kod >= 51 && kod <= 57) return "mżawka";
    if (kod >= 61 && kod <= 67) return "deszcz";
    if (kod === 71 || kod === 73 || kod === 75 || kod === 77) {
      return "opady śniegu";
    }
    if (kod === 80 || kod === 81 || kod === 82) return "przelotny deszcz";
    if (kod === 85 || kod === 86) return "przelotny śnieg";
    if (kod >= 95 && kod <= 99) return "burza";
    return "brak opisu warunków";
  };

  const formatujTemperature = (wartosc) => {
    if (!Number.isFinite(wartosc)) {
      return "brak danych";
    }
    return `${wartosc.toLocaleString("pl-PL", {
      maximumFractionDigits: 1,
    })}°C`;
  };

  const renderujPrognoze = (kontener, dane) => {
    const prognoza = dane.daily;
    const pola = [
      prognoza?.time,
      prognoza?.weather_code,
      prognoza?.temperature_2m_min,
      prognoza?.temperature_2m_max,
      prognoza?.precipitation_probability_max,
    ];

    if (
      pola.some((pole) => !Array.isArray(pole)) ||
      pola.some((pole) => pole.length < 3)
    ) {
      throw new Error("Niepełne dane prognozy Open-Meteo.");
    }

    const dni = utworzElement("div", "pogoda-prognoza");

    for (let indeks = 0; indeks < 3; indeks += 1) {
      const data = new Date(`${prognoza.time[indeks]}T12:00:00`);
      const nazwaDnia = new Intl.DateTimeFormat("pl-PL", {
        weekday: "long",
        day: "numeric",
        month: "short",
      }).format(data);
      const kartaDnia = utworzElement("div", "pogoda-dzien");
      const glowaDnia = utworzElement("div", "pogoda-dzien-glowa");
      glowaDnia.append(
        utworzIkone(`bi ${ikonaPogody(prognoza.weather_code[indeks])}`),
        utworzElement("strong", "", nazwaDnia),
      );
      kartaDnia.append(
        glowaDnia,
        utworzElement("p", "pogoda-opis", opisPogody(prognoza.weather_code[indeks])),
        utworzElement(
          "p",
          "",
          `${formatujTemperature(
            prognoza.temperature_2m_min[indeks],
          )} – ${formatujTemperature(
            prognoza.temperature_2m_max[indeks],
          )}`,
        ),
        utworzElement(
          "p",
          "",
          `Szansa opadu: ${
            Number.isFinite(prognoza.precipitation_probability_max[indeks])
              ? `${prognoza.precipitation_probability_max[indeks]}%`
              : "brak danych"
          }`,
        ),
      );
      dni.append(kartaDnia);
    }

    kontener.append(dni);
  };

  const pobierzPogode = async (gatunek, panel) => {
    if (kontrolerPogody) {
      kontrolerPogody.abort();
    }
    kontrolerPogody = new AbortController();

    const statusPogody = utworzElement(
      "p",
      "",
      "Pobieranie aktualnej pogody i prognozy…",
    );
    statusPogody.setAttribute("role", "status");
    panel.append(statusPogody);
    panel.setAttribute("aria-busy", "true");

    const adres = new URL("https://api.open-meteo.com/v1/forecast");
    adres.search = new URLSearchParams({
      latitude: String(gatunek.latitude),
      longitude: String(gatunek.longitude),
      current:
        "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
      daily:
        "weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max",
      forecast_days: "3",
      timezone: "Europe/Warsaw",
    });

    try {
      const odpowiedz = await fetch(adres, {
        signal: kontrolerPogody.signal,
      });
      if (!odpowiedz.ok) {
        throw new Error(`Open-Meteo zwróciło HTTP ${odpowiedz.status}.`);
      }

      const dane = await odpowiedz.json();
      const teraz = dane.current;
      if (
        !teraz ||
        !Number.isFinite(teraz.temperature_2m) ||
        !Number.isFinite(teraz.weather_code)
      ) {
        throw new Error("Odpowiedź Open-Meteo nie zawiera bieżącej pogody.");
      }

      const warunkiTeraz = utworzElement("p", "pogoda-teraz");
      warunkiTeraz.append(
        utworzIkone(`bi ${ikonaPogody(teraz.weather_code)}`),
        document.createTextNode(
          `Teraz: ${opisPogody(teraz.weather_code)}, ${formatujTemperature(
            teraz.temperature_2m,
          )}.`,
        ),
      );
      const metrykiPogody = utworzElement("p", "pogoda-metryki");
      metrykiPogody.append(
        utworzIkone("bi bi-wind"),
        document.createTextNode(
          `Wiatr: ${
            Number.isFinite(teraz.wind_speed_10m)
              ? `${teraz.wind_speed_10m} km/h`
              : "brak danych"
          }`,
        ),
        utworzIkone("bi bi-droplet-half"),
        document.createTextNode(
          `Wilgotność: ${
            Number.isFinite(teraz.relative_humidity_2m)
              ? `${teraz.relative_humidity_2m}%`
              : "brak danych"
          }.`,
        ),
      );
      panel.append(warunkiTeraz, metrykiPogody);
      renderujPrognoze(panel, dane);
      statusPogody.remove();
      panel.setAttribute("aria-busy", "false");
    } catch (blad) {
      if (blad.name === "AbortError") {
        return;
      }

      console.error("Nie udało się pobrać danych pogodowych.", blad);
      statusPogody.className = "pogoda-blad";
      statusPogody.textContent =
        "Nie udało się pobrać pogody. Sprawdź połączenie z internetem i spróbuj ponownie.";
      panel.setAttribute("aria-busy", "false");
    }
  };

  const wybierzGatunek = (gatunek, przycisk) => {
    wybranyGatunekId = gatunek.id;

    if (kontrolerPogody) {
      kontrolerPogody.abort();
    }

    listaElement
      .querySelectorAll(".przewodnik-wybor")
      .forEach((element) => element.setAttribute("aria-pressed", "false"));
    przycisk.setAttribute("aria-pressed", "true");

    szczegolyElement.replaceChildren();
    szczegolyElement.setAttribute("aria-busy", "true");
    const glowa = utworzElement("div", "przewodnik-szczegoly-glowa");
    const tytul = utworzElement("h3", "");
    tytul.append(utworzIkone("bi bi-heart-fill"));
    tytul.append(utworzElement("span", "", gatunek.nazwa));
    const kategoriaBlok = utworzElement("div", "przewodnik-kategoria-grupa");
    kategoriaBlok.append(
      utworzElement("span", "przewodnik-kategoria-etykieta", "Kategoria"),
      utworzElement(
        "span",
        `przewodnik-kategoria ${klasaKategorii(gatunek.kategoria)}`,
        gatunek.kategoria,
      ),
      utworzElement(
        "span",
        "przewodnik-kategoria-opis",
        kategorie[gatunek.kategoria].nazwa,
      ),
    );
    glowa.append(tytul, kategoriaBlok);
    const obraz = obrazyGalerii.get(gatunek.nazwa);
    if (obraz) {
      const przyciskMiniatury = utworzElement(
        "button",
        "przewodnik-szczegoly-zdjecie-przycisk",
      );
      przyciskMiniatury.type = "button";
      przyciskMiniatury.setAttribute(
        "aria-label",
        `Powiększ zdjęcie: ${gatunek.nazwa}`,
      );
      przyciskMiniatury.dataset.podpis = gatunek.nazwa;
      const miniatura = utworzElement(
        "img",
        "przewodnik-szczegoly-zdjecie",
      );
      miniatura.src = obraz.currentSrc || obraz.src;
      miniatura.alt = obraz.alt || gatunek.nazwa;
      miniatura.decoding = "async";
      przyciskMiniatury.append(miniatura);
      glowa.append(przyciskMiniatury);
    }
    szczegolyElement.append(glowa);

    szczegolyElement.append(
      utworzElement(
        "p",
        "przewodnik-nazwa-lacinska",
        gatunek.nazwaLacinska,
      ),
      utworzElement(
        "p",
        "przewodnik-grupa",
        nazwyGrup[gatunek.grupa],
      ),
    );

    const opis = utworzElement("section", "przewodnik-opis");
    opis.append(
      utworzElement("h4", "", "Opis encyklopedyczny"),
      utworzElement("p", "", gatunek.opisEncyklopedyczny),
    );
    szczegolyElement.append(opis);
    dodajTaksonomie(szczegolyElement, gatunek);

    const siedlisko = utworzElement("p", "przewodnik-siedlisko");
    siedlisko.append(
      utworzIkone("bi bi-tree-fill"),
      utworzElement("span", "", `Siedlisko: ${gatunek.siedlisko}`),
    );
    szczegolyElement.append(siedlisko);

    const kartyDanych = utworzElement("div", "przewodnik-dane-karty");
    dodajListe(
      kartyDanych,
      "Przykładowe zagrożenia",
      gatunek.zagrozenia,
      "bi-exclamation-triangle-fill",
    );
    dodajListe(
      kartyDanych,
      "Co pomaga chronić ten gatunek?",
      gatunek.dzialania,
      "bi-shield-check",
    );
    szczegolyElement.append(kartyDanych);

    const linkMapy = utworzElement(
      "a",
      "przewodnik-odnosnik przewodnik-odnosnik-mapa",
    );
    linkMapy.href = `mapa.html?gatunek=${encodeURIComponent(gatunek.id)}`;
    const trescMapy = utworzElement("span", "przewodnik-odnosnik-tresc");
    trescMapy.append(
      utworzElement("strong", "", "Zobacz na mapie"),
      utworzElement("span", "", "Przykładowe strefy siedliska"),
    );
    linkMapy.append(utworzIkone("bi bi-map-fill"), trescMapy);
    szczegolyElement.append(linkMapy);

    const panelPogody = utworzElement("section", "pogoda-panel");
    const tytulPogody = utworzElement("h4", "");
    tytulPogody.append(
      utworzIkone("bi bi-cloud-sun-fill"),
      document.createTextNode(`Pogoda w regionie: ${gatunek.regionPogody}`),
    );
    panelPogody.append(tytulPogody);
    szczegolyElement.append(panelPogody);
    pobierzPogode(gatunek, panelPogody);
    szczegolyElement.setAttribute("aria-busy", "false");
  };

  const poprawnyGatunek = (gatunek) =>
    gatunek &&
    typeof gatunek.id === "string" &&
    typeof gatunek.nazwa === "string" &&
    typeof gatunek.nazwaLacinska === "string" &&
    typeof gatunek.opisEncyklopedyczny === "string" &&
    gatunek.opisEncyklopedyczny.trim().length > 0 &&
    gatunek.taksonomia &&
    Object.keys(nazwyRangTaksonomicznych).every(
      (ranga) =>
        typeof gatunek.taksonomia[ranga] === "string" &&
        gatunek.taksonomia[ranga].trim().length > 0,
    ) &&
    Object.prototype.hasOwnProperty.call(nazwyGrup, gatunek.grupa) &&
    Object.prototype.hasOwnProperty.call(kategorie, gatunek.kategoria) &&
    typeof gatunek.siedlisko === "string" &&
    Array.isArray(gatunek.zagrozenia) &&
    gatunek.zagrozenia.length > 0 &&
    gatunek.zagrozenia.every((punkt) => typeof punkt === "string") &&
    Array.isArray(gatunek.dzialania) &&
    gatunek.dzialania.length > 0 &&
    gatunek.dzialania.every((punkt) => typeof punkt === "string") &&
    typeof gatunek.regionPogody === "string" &&
    Number.isFinite(gatunek.latitude) &&
    gatunek.latitude >= -90 &&
    gatunek.latitude <= 90 &&
    Number.isFinite(gatunek.longitude) &&
    gatunek.longitude >= -180 &&
    gatunek.longitude <= 180;

  const normalizujTekst = (tekst) =>
    tekst
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pl-PL")
      .replace(/ł/g, "l");

  const pasujeDoWyszukiwania = (gatunek, zapytanie) =>
    normalizujTekst(gatunek.nazwa).includes(zapytanie) ||
    normalizujTekst(gatunek.nazwaLacinska).includes(zapytanie);

  const utworzPrzyciskGatunku = (gatunek) => {
    const element = document.createElement("li");
    const przycisk = utworzElement("button", "przewodnik-wybor");
    przycisk.type = "button";
    przycisk.dataset.gatunekId = gatunek.id;
    przycisk.setAttribute(
      "aria-pressed",
      String(gatunek.id === wybranyGatunekId),
    );
    przycisk.append(
      utworzIkone("bi bi-leaf-fill"),
      utworzElement("span", "przewodnik-gatunek-nazwa", gatunek.nazwa),
      utworzElement(
        "span",
        "przewodnik-gatunek-lacinska",
        gatunek.nazwaLacinska,
      ),
      utworzElement(
        "span",
        `przewodnik-kategoria ${klasaKategorii(gatunek.kategoria)}`,
        gatunek.kategoria,
      ),
    );
    przycisk.addEventListener("click", () =>
      wybierzGatunek(gatunek, przycisk),
    );
    element.append(przycisk);
    return element;
  };

  const pobierzPasujaceGatunki = (gatunki, zapytanie) => {
    const wybranaGrupa = grupaElement.value;
    const wybranaKategoria = kategoriaElement.value;

    return gatunki.filter((gatunek) => {
      const pasujeDoNazwy =
        !zapytanie || pasujeDoWyszukiwania(gatunek, zapytanie);
      return (
        pasujeDoNazwy &&
        (!wybranaGrupa || gatunek.grupa === wybranaGrupa) &&
        (!wybranaKategoria || gatunek.kategoria === wybranaKategoria)
      );
    });
  };

  const filtrujListe = () => {
    const zapytanie = normalizujTekst(szukajElement.value.trim());
    const widoczneGatunki = pobierzPasujaceGatunki(
      wszystkieGatunki,
      zapytanie,
    );

    listaElement.replaceChildren(
      ...widoczneGatunki.map(utworzPrzyciskGatunku),
    );
    licznikElement.textContent =
      widoczneGatunki.length > 0
        ? `Znaleziono ${widoczneGatunki.length} z ${wszystkieGatunki.length} gatunków.`
        : "Nie znaleziono gatunków. Zmień lub wyczyść filtry.";

    if (!widoczneGatunki.some((gatunek) => gatunek.id === wybranyGatunekId)) {
      if (kontrolerPogody) {
        kontrolerPogody.abort();
      }
      wybranyGatunekId = undefined;
      szczegolyElement.replaceChildren(
        utworzElement("p", "", "Wybierz gatunek, aby zobaczyć jego szczegóły."),
      );
      szczegolyElement.setAttribute("aria-busy", "false");
    }
  };

  const zamknijSugestie = () => {
    sugestieElement.hidden = true;
    indeksAktywnejSugestii = -1;
    szukajElement.setAttribute("aria-expanded", "false");
    szukajElement.removeAttribute("aria-activedescendant");
  };

  const ustawAktywnaSugestie = (indeks) => {
    if (aktualneSugestie.length === 0) {
      return;
    }

    indeksAktywnejSugestii =
      (indeks + aktualneSugestie.length) % aktualneSugestie.length;
    const opcje = sugestieElement.querySelectorAll('[role="option"]');
    opcje.forEach((opcja, numer) => {
      opcja.setAttribute(
        "aria-selected",
        String(numer === indeksAktywnejSugestii),
      );
    });
    const aktywnaOpcja = opcje[indeksAktywnejSugestii];
    szukajElement.setAttribute("aria-activedescendant", aktywnaOpcja.id);
    aktywnaOpcja.scrollIntoView({ block: "nearest" });
  };

  const wybierzSugestie = (gatunek) => {
    szukajElement.value = gatunek.nazwa;
    zamknijSugestie();
    filtrujListe();

    const przycisk = Array.from(
      listaElement.querySelectorAll(".przewodnik-wybor"),
    ).find((element) => element.dataset.gatunekId === gatunek.id);

    if (przycisk) {
      wybierzGatunek(gatunek, przycisk);
      szczegolyElement.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  };

  const pokazSugestie = () => {
    const zapytanie = normalizujTekst(szukajElement.value.trim());
    aktualneSugestie =
      zapytanie.length >= 1
        ? pobierzPasujaceGatunki(wszystkieGatunki, zapytanie)
            .slice(0, 8)
        : [];
    indeksAktywnejSugestii = -1;

    sugestieElement.replaceChildren(
      ...aktualneSugestie.map((gatunek, indeks) => {
        const opcja = utworzElement("li", "przewodnik-sugestia");
        opcja.id = `gatunek-sugestia-${indeks}`;
        opcja.setAttribute("role", "option");
        opcja.setAttribute("aria-selected", "false");
        opcja.append(
          utworzElement("span", "przewodnik-sugestia-nazwa", gatunek.nazwa),
          utworzElement(
            "span",
            "przewodnik-sugestia-lacinska",
            gatunek.nazwaLacinska,
          ),
        );
        opcja.addEventListener("mousedown", (event) => {
          event.preventDefault();
        });
        opcja.addEventListener("click", () => wybierzSugestie(gatunek));
        return opcja;
      }),
    );

    sugestieElement.hidden = aktualneSugestie.length === 0;
    szukajElement.setAttribute(
      "aria-expanded",
      String(aktualneSugestie.length > 0),
    );
    szukajElement.removeAttribute("aria-activedescendant");
  };

  szukajElement.addEventListener("input", () => {
    filtrujListe();
    pokazSugestie();
  });
  szukajElement.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && !sugestieElement.hidden) {
      event.preventDefault();
      ustawAktywnaSugestie(indeksAktywnejSugestii + 1);
    } else if (event.key === "ArrowUp" && !sugestieElement.hidden) {
      event.preventDefault();
      ustawAktywnaSugestie(
        indeksAktywnejSugestii < 0
          ? aktualneSugestie.length - 1
          : indeksAktywnejSugestii - 1,
      );
    } else if (event.key === "Enter" && !sugestieElement.hidden) {
      const aktywnaSugestia =
        aktualneSugestie[indeksAktywnejSugestii] ||
        aktualneSugestie.find(
          (gatunek) =>
            normalizujTekst(gatunek.nazwa) ===
              normalizujTekst(szukajElement.value.trim()) ||
            normalizujTekst(gatunek.nazwaLacinska) ===
              normalizujTekst(szukajElement.value.trim()),
        );
      if (aktywnaSugestia) {
        event.preventDefault();
        wybierzSugestie(aktywnaSugestia);
      }
    } else if (event.key === "Escape" && !sugestieElement.hidden) {
      event.preventDefault();
      zamknijSugestie();
    }
  });
  szukajElement.addEventListener("blur", () => {
    window.setTimeout(zamknijSugestie, 100);
  });

  const aktualizujFiltrowanie = () => {
    filtrujListe();
    pokazSugestie();
  };
  grupaElement.addEventListener("change", aktualizujFiltrowanie);
  kategoriaElement.addEventListener("change", aktualizujFiltrowanie);
  resetElement.addEventListener("click", () => {
    szukajElement.value = "";
    grupaElement.value = "";
    kategoriaElement.value = "";
    zamknijSugestie();
    filtrujListe();
    szukajElement.focus();
  });

  const wczytajGatunki = async () => {
    try {
      const odpowiedz = await fetch("data/gatunki.json");
      if (!odpowiedz.ok) {
        throw new Error(`Nie udało się wczytać JSON (HTTP ${odpowiedz.status}).`);
      }

      const gatunki = await odpowiedz.json();
      if (
        !Array.isArray(gatunki) ||
        gatunki.length === 0 ||
        !gatunki.every(poprawnyGatunek) ||
        new Set(gatunki.map((gatunek) => gatunek.id)).size !== gatunki.length
      ) {
        throw new Error("Plik JSON zawiera nieprawidłowe dane gatunków.");
      }

      renderujKategorie(gatunki);
      wszystkieGatunki = gatunki;
      filtrujListe();
      pokazSugestie();
      const pierwszyPrzycisk = listaElement.querySelector(
        ".przewodnik-wybor",
      );
      const pierwszyGatunek = wszystkieGatunki.find(
        (gatunek) => gatunek.id === pierwszyPrzycisk?.dataset.gatunekId,
      );
      if (pierwszyGatunek && pierwszyPrzycisk) {
        wybierzGatunek(pierwszyGatunek, pierwszyPrzycisk);
      }
      ustawStatus("");
    } catch (blad) {
      console.error("Nie udało się wczytać listy gatunków.", blad);
      ustawStatus(
        "Nie udało się wczytać listy gatunków. Sprawdź plik data/gatunki.json i uruchom stronę przez serwer HTTP/HTTPS.",
        true,
      );
      szczegolyElement.setAttribute("aria-busy", "false");
    }
  };

  wczytajGatunki();
})();
