(() => {
  const grupaElement = document.querySelector("#liczebnosc-grupa");
  const kategoriaElement = document.querySelector("#liczebnosc-kategoria");
  const listaElement = document.querySelector("#liczebnosc-lista");
  const zaznaczWszystkieElement = document.querySelector(
    "#liczebnosc-zaznacz-wszystkie",
  );
  const odznaczWszystkieElement = document.querySelector(
    "#liczebnosc-odznacz-wszystkie",
  );
  const sortowanieElement = document.querySelector("#liczebnosc-sortowanie");
  const statusElement = document.querySelector("#liczebnosc-status");
  const canvasElement = document.querySelector("#liczebnosc-wykres");
  const tabelaElement = document.querySelector("#liczebnosc-tabela");

  if (
    !grupaElement ||
    !kategoriaElement ||
    !listaElement ||
    !zaznaczWszystkieElement ||
    !odznaczWszystkieElement ||
    !sortowanieElement ||
    !statusElement ||
    !canvasElement ||
    !tabelaElement
  ) {
    return;
  }

  const formatterLiczb = new Intl.NumberFormat("pl-PL");
  let gatunki = [];
  let daneLiczebnosci = [];
  let wybraneIds = new Set();
  let aktualneRekordy = [];
  let wykres;

  const dopasowaneGatunki = () =>
    gatunki.filter(
      (gatunek) =>
        (!grupaElement.value || gatunek.grupa === grupaElement.value) &&
        (!kategoriaElement.value ||
          gatunek.kategoria === kategoriaElement.value),
    );

  const daneDlaGatunku = (id) =>
    daneLiczebnosci.find((dane) => dane.id === id);

  const utworzKomorke = (wiersz, tekst, element = "td") => {
    const komorka = document.createElement(element);
    komorka.textContent = tekst;
    wiersz.append(komorka);
    return komorka;
  };

  const pokazBlad = (blad) => {
    console.error("Nie udało się wczytać danych wykresu liczebności.", blad);
    statusElement.textContent =
      "Nie udało się wczytać danych wykresu. Sprawdź połączenie i spróbuj ponownie.";
    statusElement.dataset.error = "true";
  };

  const renderuj = () => {
    const gatunkiWFiltrze = dopasowaneGatunki();

    listaElement.replaceChildren();
    gatunkiWFiltrze.forEach((gatunek) => {
      const dane = daneDlaGatunku(gatunek.id);
      const etykieta = document.createElement("label");
      etykieta.className = "liczebnosc-opcja";
      const pole = document.createElement("input");
      pole.type = "checkbox";
      pole.value = gatunek.id;
      pole.checked = wybraneIds.has(gatunek.id);
      pole.addEventListener("change", () => {
        if (pole.checked) {
          wybraneIds.add(gatunek.id);
        } else {
          wybraneIds.delete(gatunek.id);
        }
        rysujWykres();
      });

      const opis = document.createElement("span");
      opis.textContent = dane
        ? dane.typSzacunku === "wlasny"
          ? `${gatunek.nazwa} *`
          : gatunek.nazwa
        : `${gatunek.nazwa} — brak liczby w wykorzystanych źródłach`;
      etykieta.append(pole, opis);
      listaElement.append(etykieta);
    });

    zaznaczWszystkieElement.disabled = gatunkiWFiltrze.length === 0;
    odznaczWszystkieElement.disabled = wybraneIds.size === 0;
    rysujWykres();
  };

  const rysujWykres = () => {
    const rekordy = dopasowaneGatunki()
      .filter((gatunek) => wybraneIds.has(gatunek.id))
      .map((gatunek) => ({
        gatunek,
        dane: daneDlaGatunku(gatunek.id),
      }));
    aktualneRekordy = rekordy;
    const nazwy = rekordy.map(({ gatunek }) => gatunek.nazwa);
    const wartosci = rekordy.map(({ dane }) => (dane ? dane.wartosc : null));
    const wykresContainer = canvasElement.parentElement;
    wykresContainer.style.height = `${Math.max(280, rekordy.length * 44)}px`;

    if (wykres) {
      wykres.data.labels = nazwy;
      wykres.data.datasets[0].data = wartosci;
      wykres.data.datasets[0].label = "Wartości szacunkowe";
      wykres.options.scales.x.title.text = "Szacowana liczebność";
      wykres.update();
    } else {
      wykres = new Chart(canvasElement, {
        type: "bar",
        data: {
          labels: nazwy,
          datasets: [
            {
              label: "Wartości szacunkowe",
              data: wartosci,
              backgroundColor: "#66856f",
              borderColor: "#355e4b",
              borderWidth: 1,
              borderRadius: 4,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const { dane } = aktualneRekordy[context.dataIndex];
                  return `${dane.opisWartosci} ${dane.jednostka}`;
                },
                afterLabel: (context) => {
                  const { dane } = aktualneRekordy[context.dataIndex];
                  if (dane.typSzacunku === "wlasny") {
                    return "* Brak jednoznacznych, rzetelnych źródeł liczebności; wartość podano szacunkowo.";
                  }
                  return dane.rok
                    ? `Rok informacji w źródle: ${dane.rok}`
                    : "Rok informacji: niepodany w źródle";
                },
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              title: {
                display: true,
                text: "Szacowana liczebność",
              },
              ticks: {
                callback: (wartosc) => formatterLiczb.format(wartosc),
              },
            },
            y: {
              ticks: {
                autoSkip: false,
              },
            },
          },
        },
      });
    }

    tabelaElement.replaceChildren();
    const rekordyTabeli = [...rekordy];
    if (sortowanieElement.value !== "domyslnie") {
      const kierunek = sortowanieElement.value === "rosnaco" ? 1 : -1;
      rekordyTabeli.sort((pierwszy, drugi) => {
        if (!pierwszy.dane) {
          return drugi.dane ? 1 : 0;
        }
        if (!drugi.dane) {
          return -1;
        }
        const roznica = pierwszy.dane.wartosc - drugi.dane.wartosc;
        return roznica === 0
          ? pierwszy.gatunek.nazwa.localeCompare(drugi.gatunek.nazwa, "pl")
          : kierunek * roznica;
      });
    }

    rekordyTabeli.forEach(({ gatunek, dane }) => {
      const wiersz = document.createElement("tr");
      utworzKomorke(wiersz, gatunek.nazwa);
      if (dane) {
        const znacznikSzacunku =
          dane.typSzacunku === "wlasny" ? " *" : "";
        utworzKomorke(
          wiersz,
          `${dane.opisWartosci} ${dane.jednostka}${znacznikSzacunku}`,
        );
      } else {
        utworzKomorke(wiersz, "Brak liczby w wykorzystanych źródłach");
      }
      tabelaElement.append(wiersz);
    });

    statusElement.textContent = "";
    statusElement.dataset.error = "false";
  };

  grupaElement.addEventListener("change", renderuj);
  kategoriaElement.addEventListener("change", renderuj);
  zaznaczWszystkieElement.addEventListener("click", () => {
    dopasowaneGatunki().forEach((gatunek) => wybraneIds.add(gatunek.id));
    renderuj();
  });
  odznaczWszystkieElement.addEventListener("click", () => {
    wybraneIds.clear();
    renderuj();
  });
  sortowanieElement.addEventListener("change", rysujWykres);

  Promise.all([
    fetch("data/gatunki.json").then((response) => {
      if (!response.ok) {
        throw new Error(`data/gatunki.json: HTTP ${response.status}`);
      }
      return response.json();
    }),
    fetch("data/liczebnosc.json").then((response) => {
      if (!response.ok) {
        throw new Error(`data/liczebnosc.json: HTTP ${response.status}`);
      }
      return response.json();
    }),
  ])
    .then(([daneGatunkow, danePopulacji]) => {
      if (!Array.isArray(daneGatunkow) || !Array.isArray(danePopulacji)) {
        throw new Error("Pliki JSON z danymi wykresu mają nieprawidłowy format.");
      }

      gatunki = daneGatunkow;
      daneLiczebnosci = danePopulacji.filter(
        (dane) =>
          Number.isFinite(dane.wartosc) &&
          typeof dane.id === "string" &&
          typeof dane.jednostka === "string" &&
          typeof dane.opisWartosci === "string" &&
          typeof dane.zrodlo === "string" &&
          typeof dane.url === "string",
      );
      wybraneIds = new Set(
        gatunki.map((gatunek) => gatunek.id),
      );
      renderuj();
    })
    .catch(pokazBlad);
})();
