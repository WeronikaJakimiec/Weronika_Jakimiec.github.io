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
    gory: { etykieta: "Góry", kolor: "#a77a3b", ikona: "bi-compass-fill" },
    wybrzeze: { etykieta: "Wybrzeże", kolor: "#347a9b", ikona: "bi-water" },
    rolnicze: { etykieta: "Krajobraz rolniczy", kolor: "#82973e", ikona: "bi-flower1" },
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
    scrollWheelZoom: false,
    minZoom: 5,
    maxZoom: 12,
  }).setView([52, 19], 6);
  const popupObszaru = L.popup({ autoClose: true, closeOnClick: true });
  let daneObszarow;
  let warstwaWybranegoGatunku;

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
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
      weight: 2,
      opacity: 0.95,
      fillOpacity: 0.4,
    };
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

  const wybierzGatunek = (gatunek, przycisk) => {
    const obszary = daneObszarow.features.filter((feature) =>
      feature.properties.gatunki.includes(gatunek.id),
    );

    if (warstwaWybranegoGatunku) {
      mapa.removeLayer(warstwaWybranegoGatunku);
    }

    warstwaWybranegoGatunku = L.geoJSON(
      { type: "FeatureCollection", features: obszary },
      {
        style: stylObszaru,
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
    ).addTo(mapa);

    listaElement.querySelectorAll(".mapa-wybor").forEach((element) => {
      element.setAttribute("aria-pressed", String(element === przycisk));
    });
    mapa.fitBounds(warstwaWybranegoGatunku.getBounds(), {
      padding: [35, 35],
      maxZoom: obszary.length === 1 ? 8 : 7,
    });
    pokazSzczegoly(gatunek, obszary);
    ustawStatus(
      `Wyświetlono przykładowe strefy siedliskowe dla gatunku: ${gatunek.nazwa}.`,
    );
  };

  const dodajGatunek = (gatunek) => {
    const element = document.createElement("li");
    const przycisk = utworzElement("button", "mapa-wybor");
    przycisk.type = "button";
    przycisk.setAttribute("aria-pressed", "false");

    const ikona = utworzElement("i", "bi bi-feather");
    ikona.setAttribute("aria-hidden", "true");
    przycisk.setAttribute(
      "aria-label",
      `${gatunek.nazwa}, ${etykietyKategorii[gatunek.kategoria] || gatunek.kategoria}`,
    );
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
      ustawStatus("Wybierz gatunek, aby zobaczyć jego przykładowe strefy siedliskowe.");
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
