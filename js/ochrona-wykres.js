(() => {
  const canvasFormOchrony = document.querySelector("#ochrona-formy-wykres");
  if (!canvasFormOchrony) {
    return;
  }

  const formatterPowierzchni = new Intl.NumberFormat("pl-PL", {
    maximumFractionDigits: 2,
  });

  new Chart(canvasFormOchrony, {
    type: "bar",
    data: {
      labels: [
        "Obszary chronionego krajobrazu",
        "Parki krajobrazowe",
        "Parki narodowe",
        "Rezerwaty przyrody",
        "Zespoły przyrodniczo-krajobrazowe",
        "Użytki ekologiczne",
        "Stanowiska dokumentacyjne",
      ],
      datasets: [
        {
          label: "Powierzchnia (tys. ha)",
          data: [
            6930.05868,
            2522.88724,
            314.29447,
            177.37796,
            117.04188,
            57.46098,
            0.94123,
          ],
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
        title: {
          display: true,
          text: "Powierzchnia form ochrony przyrody w Polsce w 2024 r.",
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${formatterPowierzchni.format(context.parsed.x)} tys. ha`,
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          max: 7000,
          ticks: {
            stepSize: 1000,
            callback: (wartosc) => formatterPowierzchni.format(wartosc),
          },
          title: {
            display: true,
            text: "Powierzchnia (tys. ha)",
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
})();
