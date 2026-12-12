// OFELTA redesign — demo mínima de precio + CTA demo.
// Sin auto-incrementos: el precio solo cambia cuando la usuaria toca el botón
// (por eso el aria-live="polite" del estado nunca anuncia cambios periódicos).

(function () {
  "use strict";

  var MAX = 20;
  var shops = 11; // a una bodega del primer bajón: el primer toque ya mueve el precio

  var priceEl = document.getElementById("demoPrice");
  var wasEl = document.getElementById("demoWas");
  var fillEl = document.getElementById("demoFill");
  var statusEl = document.getElementById("demoStatus");
  var buttonEl = document.getElementById("demoButton");
  var scaleEls = [
    document.getElementById("scale1"),
    document.getElementById("scale2"),
    document.getElementById("scale3"),
  ];

  function priceFor(n) {
    if (n >= 20) return 41;
    if (n >= 12) return 46;
    return 52;
  }

  function render() {
    var price = priceFor(shops);
    priceEl.textContent = "S/" + price;
    if (price < 52) {
      wasEl.hidden = false;
      wasEl.textContent = "S/52";
    } else {
      wasEl.hidden = true;
    }
    fillEl.style.width = (shops / MAX) * 100 + "%";
    scaleEls[0].classList.toggle("reached", shops >= 5);
    scaleEls[1].classList.toggle("reached", shops >= 12);
    scaleEls[2].classList.toggle("reached", shops >= 20);

    if (shops >= MAX) {
      statusEl.textContent = "¡Se juntó! Precio final S/41 por caja.";
      buttonEl.disabled = true;
      buttonEl.textContent = "Precio final: S/41";
    } else if (price === 46) {
      statusEl.textContent =
        "Entraron " + shops + " bodegas. Faltan " + (MAX - shops) + " para S/41.";
    } else {
      statusEl.textContent =
        "Entraron " + shops + " bodegas. Faltan " + (12 - shops) + " para bajar a S/46.";
    }
  }

  buttonEl.addEventListener("click", function () {
    if (shops < MAX) {
      shops += 1;
      render();
    }
  });
  render();

  // CTA "Guardar mi plaza": en este prototipo no lleva a ningún lado real.
  document.querySelectorAll("[data-demo-cta]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = "¡Plaza guardada! (demo)";
      setTimeout(function () {
        btn.disabled = false;
        btn.textContent = original;
      }, 2600);
    });
  });
})();
