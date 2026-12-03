(() => {
  const mapaElement = document.querySelector("#mapa");
  const listaElement = document.querySelector("#mapa-lista");
  const statusElement = document.querySelector("#mapa-status");
  const szczegolyElement = document.querySelector("#mapa-szczegoly");

  if (!mapaElement || !listaElement || !statusElement || !szczegolyElement) {
    return;
  }

  const typySiedlisk = {
    mokradla: { etykieta: "Mokradła", kolor: "#3d8790", ikona: "bi-water" },
    lasy: { etykieta: "Lasy", kolor: "#477650", ikona: "bi-tree-fill" },
    gory: {
      etykieta: "Góry",
      kolor: "#a77a3b",
      rysunek: [
        {
          d: "M2 20 8.5 7l4 7.2 3-5.2L22 20H2Z",
          fill: "currentColor",
        },
        {
          d: "m6.9 10.1 1.6-3.1 1.8 3.4-1.1-.7-.8.9-.8-.5Z",
          fill: "var(--kolor-markera)",
        },
        {
          d: "m13.8 12 1.7-3 1.5 2.6-1.1-.4-.7.9-.6-.4Z",
          fill: "var(--kolor-markera)",
        },
      ],
    },
    wybrzeze: { etykieta: "Wybrzeże", kolor: "#347a9b", ikona: "bi-water" },
    rolnicze: {
      etykieta: "Krajobraz rolniczy",
      kolor: "#82973e",
      rysunek: [
        {
          d: "M12 21V3",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linecap": "round",
        },
        {
          d: "M12 9C9.2 9 7.5 7.2 7.5 4.5 10.1 4.7 12 6.2 12 9Z",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
        },
        {
          d: "M12 13C14.8 13 16.5 11.2 16.5 8.5 13.9 8.7 12 10.2 12 13Z",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
        },
        {
          d: "M12 17C9.2 17 7.5 15.2 7.5 12.5 10.1 12.7 12 14.2 12 17Z",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
        },
        {
          d: "M12 21C14.8 21 16.5 19.2 16.5 16.5 13.9 16.7 12 18.2 12 21Z",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.7",
          "stroke-linejoin": "round",
        },
      ],
    },
    skaly: { etykieta: "Tereny otwarte i skaliste", kolor: "#ac6f47", ikona: "bi-brightness-high" },
    rzeki: { etykieta: "Rzeki i doliny", kolor: "#4d83b4", ikona: "bi-water" },
  };
  const etykietyKategorii = {
    CR: "Krytycznie zagrożony",
    EN: "Zagrożony",
    VU: "Narażony",
    NT: "Bliski zagrożenia",
  };
  const mapa = L.map(mapaElement, {
    scrollWheelZoom: true,
    zoomSnap: 0.5,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 240,
    minZoom: 5,
    maxZoom: 12,
  }).setView([52, 19], 6);
  const popupObszaru = L.popup({ autoClose: true, closeOnClick: true });
  const filtrySiedlisk = document.querySelectorAll("[data-typ-siedliska]");
  const aktywneTypySiedlisk = new Set(
    Array.from(filtrySiedlisk, (filtr) => filtr.dataset.typSiedliska),
  );
  let daneObszarow;
  let warstwaWybranegoGatunku;
  let wybranyGatunek;

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    updateWhenIdle: true,
    updateWhenZooming: false,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  const ustawStatus = (tekst, blad = false) => {
    statusElement.textContent = tekst;
    statusElement.dataset.error = String(blad);
  };

  const utworzElement = (tag, klasa, tekst) => {
    const element = document.createElement(tag);
    if (klasa) element.className = klasa;
    if (tekst !== undefined) element.textContent = tekst;
    return element;
  };

  const poprawnyGatunek = (gatunek) =>
    gatunek &&
    typeof gatunek.id === "string" &&
    typeof gatunek.nazwa === "string" &&
    typeof gatunek.nazwaLacinska === "string" &&
    ["ssak", "ptak", "gad", "ryba"].includes(gatunek.grupa) &&
    typeof gatunek.kategoria === "string" &&
    typeof gatunek.siedlisko === "string";

  const poprawnyObszar = (feature, identyfikatoryGatunkow) =>
    feature &&
    feature.type === "Feature" &&
    typeof feature.id === "string" &&
    feature.geometry?.type === "Polygon" &&
    Array.isArray(feature.geometry.coordinates) &&
    feature.properties &&
    typeof feature.properties.nazwa === "string" &&
    Object.prototype.hasOwnProperty.call(typySiedlisk, feature.properties.typ) &&
    typeof feature.properties.opis === "string" &&
    Array.isArray(feature.properties.gatunki) &&
    feature.properties.gatunki.length > 0 &&
    feature.properties.gatunki.every((id) => identyfikatoryGatunkow.has(id));

  const stylObszaru = (feature) => {
    const kolor = typySiedlisk[feature.properties.typ].kolor;
    return {
      color: "#18382b",
      fillColor: kolor,
      weight: 2.5,
      opacity: 0.95,
      fillOpacity: 0.28,
    };
  };

  const utworzIkoneMarkera = (typ) => {
    const konfiguracja = typySiedlisk[typ];
    const znacznik = document.createElement("span");
    znacznik.className = "mapa-marker";
    znacznik.style.setProperty("--kolor-markera", konfiguracja.kolor);

    if (konfiguracja.rysunek) {
      const przestrzenSvg = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(przestrzenSvg, "svg");
      svg.classList.add("mapa-marker-svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      konfiguracja.rysunek.forEach((atrybuty) => {
        const sciezka = document.createElementNS(przestrzenSvg, "path");
        Object.entries(atrybuty).forEach(([atrybut, wartosc]) => {
          sciezka.setAttribute(atrybut, wartosc);
        });
        svg.append(sciezka);
      });
      znacznik.append(svg);
    } else {
      const ikona = document.createElement("i");
      ikona.className = `bi ${konfiguracja.ikona}`;
      ikona.setAttribute("aria-hidden", "true");
      znacznik.append(ikona);
    }

    return L.divIcon({
      className: "mapa-marker-kontener",
      html: znacznik,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
      popupAnchor: [0, -19],
    });
  };

  const utworzPopup = (feature) => {
    const dane = feature.properties;
    const tresc = document.createElement("div");
    const typ = typySiedlisk[dane.typ];
    tresc.append(
      utworzElement("strong", "", dane.nazwa),
      utworzElement("p", "", `${typ.etykieta} — przykładowa strefa siedliskowa`),
      utworzElement("p", "", dane.opis),
    );
    return tresc;
  };

  const pokazSzczegoly = (gatunek, obszary) => {
    const naglowek = utworzElement("div", "mapa-szczegoly-naglowek");
    const ikona = utworzElement("span", "mapa-szczegoly-ikona");
    const ikonaElement = utworzElement("i", "bi bi-feather");
    ikonaElement.setAttribute("aria-hidden", "true");
    ikona.append(ikonaElement);

    const tytul = utworzElement("div", "");
    const nazwa = utworzElement("h3", "", gatunek.nazwa);
    nazwa.id = "mapa-szczegoly-tytul";
    tytul.append(
      utworzElement(
        "p",
        "mapa-szczegoly-eyebrow",
        `${etykietyKategorii[gatunek.kategoria] || "Kategoria"} (${gatunek.kategoria})`,
      ),
      nazwa,
    );
    naglowek.append(ikona, tytul);

    const tresc = utworzElement("div", "mapa-szczegoly-tresc");
    const opis = utworzElement("section", "mapa-szczegoly-blok");
    opis.append(
      utworzElement("h4", "", "Siedlisko"),
      utworzElement("p", "", gatunek.siedlisko),
    );

    const strefy = utworzElement("section", "mapa-szczegoly-blok");
    strefy.append(
      utworzElement("h4", "", "Przykładowe strefy pokazane na mapie"),
    );
    if (obszary.length > 0) {
      const listaStref = utworzElement("ul", "mapa-gatunki");
      obszary.forEach((feature) => {
        const typ = typySiedlisk[feature.properties.typ];
        listaStref.append(
          utworzElement(
            "li",
            "",
            `${feature.properties.nazwa} · ${typ.etykieta}`,
          ),
        );
      });
      strefy.append(listaStref);
    } else {
      strefy.append(
        utworzElement(
          "p",
          "",
          "Brak widocznych stref przy obecnych filtrach. Włącz inne typy siedlisk.",
        ),
      );
    }

    const uwaga = utworzElement("div", "mapa-wyzwanie");
    const ikonaUwagi = utworzElement("i", "bi bi-info-circle");
    ikonaUwagi.setAttribute("aria-hidden", "true");
    uwaga.append(
      ikonaUwagi,
      utworzElement(
        "p",
        "",
        "To poglądowe przykłady regionów i środowisk, nie pełne ani oficjalnie wyznaczone zasięgi występowania.",
      ),
    );
    tresc.append(opis, strefy, uwaga);
    szczegolyElement.replaceChildren(naglowek, tresc);
    szczegolyElement.setAttribute("aria-busy", "false");
  };

  const odswiezWybranyGatunek = () => {
    const obszary = daneObszarow.features.filter(
      (feature) =>
        feature.properties.gatunki.includes(wybranyGatunek.id) &&
        aktywneTypySiedlisk.has(feature.properties.typ),
    );

    if (warstwaWybranegoGatunku) {
      mapa.removeLayer(warstwaWybranegoGatunku);
      warstwaWybranegoGatunku = null;
    }

    if (obszary.length > 0) {
      const warstwaObszarow = L.geoJSON(
        { type: "FeatureCollection", features: obszary },
        {
          style: stylObszaru,
          smoothFactor: 0.4,
          onEachFeature: (feature, warstwa) => {
            warstwa.on("click", (zdarzenie) => {
              mapa.openPopup(
                popupObszaru
                  .setLatLng(zdarzenie.latlng)
                  .setContent(utworzPopup(feature)),
              );
            });
          },
        },
      );
      const markery = obszary.map((feature) => {
        const pozycja = L.geoJSON(feature).getBounds().getCenter();
        return L.marker(pozycja, {
          icon: utworzIkoneMarkera(feature.properties.typ),
          title: feature.properties.nazwa,
          alt: `Orientacyjny środek strefy: ${feature.properties.nazwa}`,
          riseOnHover: true,
        }).bindPopup(utworzPopup(feature));
      });
      warstwaWybranegoGatunku = L.featureGroup([
        warstwaObszarow,
        ...markery,
      ]).addTo(mapa);
      mapa.fitBounds(warstwaWybranegoGatunku.getBounds(), {
        padding: [35, 35],
        maxZoom: obszary.length === 1 ? 8 : 7,
      });
    }

    pokazSzczegoly(wybranyGatunek, obszary);
    const liczbaStref = obszary.length;
    const nazwaStref =
      liczbaStref === 1
        ? "przykładową strefę"
        : liczbaStref % 10 >= 2 &&
            liczbaStref % 10 <= 4 &&
            (liczbaStref % 100 < 12 || liczbaStref % 100 > 14)
          ? "przykładowe strefy"
          : "przykładowych stref";
    ustawStatus(
      liczbaStref > 0
        ? `Wyświetlono ${liczbaStref} ${nazwaStref} dla gatunku: ${wybranyGatunek.nazwa}.`
        : `Brak widocznych stref dla gatunku: ${wybranyGatunek.nazwa}. Włącz inne typy siedlisk.`,
    );
  };

  const wybierzGatunek = (gatunek, przycisk) => {
    wybranyGatunek = gatunek;

    listaElement.querySelectorAll(".mapa-wybor").forEach((element) => {
      element.setAttribute("aria-pressed", String(element === przycisk));
    });
    odswiezWybranyGatunek();
  };

  filtrySiedlisk.forEach((filtr) => {
    filtr.addEventListener("change", () => {
      if (filtr.checked) {
        aktywneTypySiedlisk.add(filtr.dataset.typSiedliska);
      } else {
        aktywneTypySiedlisk.delete(filtr.dataset.typSiedliska);
      }

      if (wybranyGatunek) {
        odswiezWybranyGatunek();
      }
    });
  });

  const dodajGatunek = (gatunek) => {
    const element = document.createElement("li");
    const przycisk = utworzElement("button", "mapa-wybor");
    przycisk.type = "button";
    przycisk.dataset.gatunekId = gatunek.id;
    przycisk.setAttribute("aria-pressed", "false");
    przycisk.setAttribute(
      "aria-label",
      `${gatunek.nazwa}, ${etykietyKategorii[gatunek.kategoria] || gatunek.kategoria}`,
    );
    const ikona = utworzElement("i", "bi bi-feather");
    ikona.setAttribute("aria-hidden", "true");
    przycisk.append(
      ikona,
      utworzElement("span", "mapa-wybor-nazwa", gatunek.nazwa),
      utworzElement("span", "mapa-wybor-typ", gatunek.kategoria),
    );
    przycisk.addEventListener("click", () => wybierzGatunek(gatunek, przycisk));
    element.append(przycisk);
    listaElement.append(element);
  };

  const wczytajDane = async () => {
    try {
      const [odpowiedzGatunkow, odpowiedzObszarow] = await Promise.all([
        fetch("data/gatunki.json"),
        fetch("data/siedliska-gatunkow.json"),
      ]);
      if (!odpowiedzGatunkow.ok || !odpowiedzObszarow.ok) {
        const status = !odpowiedzGatunkow.ok
          ? odpowiedzGatunkow.status
          : odpowiedzObszarow.status;
        throw new Error(`Nie udało się wczytać danych mapy (HTTP ${status}).`);
      }

      const [gatunki, obszary] = await Promise.all([
        odpowiedzGatunkow.json(),
        odpowiedzObszarow.json(),
      ]);
      if (
        !Array.isArray(gatunki) ||
        gatunki.length === 0 ||
        !gatunki.every(poprawnyGatunek) ||
        new Set(gatunki.map((gatunek) => gatunek.id)).size !== gatunki.length
      ) {
        throw new Error("Plik z gatunkami zawiera nieprawidłowe dane.");
      }

      const identyfikatoryGatunkow = new Set(
        gatunki.map((gatunek) => gatunek.id),
      );
      if (
        obszary.type !== "FeatureCollection" ||
        !Array.isArray(obszary.features) ||
        obszary.features.length === 0 ||
        !obszary.features.every((feature) =>
          poprawnyObszar(feature, identyfikatoryGatunkow),
        ) ||
        new Set(obszary.features.map((feature) => feature.id)).size !==
          obszary.features.length
      ) {
        throw new Error("Plik ze strefami zawiera nieprawidłowe dane GeoJSON.");
      }

      const bezStref = gatunki.filter(
        (gatunek) =>
          !obszary.features.some((feature) =>
            feature.properties.gatunki.includes(gatunek.id),
          ),
      );
      if (bezStref.length > 0) {
        throw new Error(
          `Brak przypisanych stref dla gatunków: ${bezStref.map((gatunek) => gatunek.nazwa).join(", ")}.`,
        );
      }

      daneObszarow = obszary;
      gatunki.forEach(dodajGatunek);
      szczegolyElement.setAttribute("aria-busy", "false");

      const gatunekZAdresu = new URLSearchParams(window.location.search).get(
        "gatunek",
      );
      const gatunekDoWyboru =
        gatunekZAdresu === null
          ? gatunki[0]
          : gatunki.find((gatunek) => gatunek.id === gatunekZAdresu);
      if (gatunekDoWyboru) {
        const przycisk = Array.from(
          listaElement.querySelectorAll(".mapa-wybor"),
        ).find(
          (element) => element.dataset.gatunekId === gatunekDoWyboru.id,
        );
        if (przycisk) {
          wybierzGatunek(gatunekDoWyboru, przycisk);
        }
      } else {
        ustawStatus(
          "Wybierz gatunek, aby zobaczyć jego przykładowe strefy siedliskowe.",
        );
      }
    } catch (blad) {
      console.error("Nie udało się wczytać danych mapy.", blad);
      ustawStatus(
        "Nie udało się wczytać danych mapy. Sprawdź pliki JSON i uruchom stronę przez serwer HTTP/HTTPS.",
        true,
      );
      szczegolyElement.setAttribute("aria-busy", "false");
    }
  };

  wczytajDane();
})();
