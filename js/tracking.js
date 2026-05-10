document.addEventListener("DOMContentLoaded", function () {
  if (!Session.guard()) return;

  initSidebar();
  initTracking();
  renderAllTracking();
});

function initTracking() {
  var form = document.getElementById("tracking-form");
  var input = document.getElementById("tracking-input");

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var nomorDO = input.value.trim();

    if (!Validator.required(nomorDO)) {
      Validator.showError(input, "Nomor DO wajib diisi");
      Toast.warning("Silakan masukkan nomor Delivery Order");
      return;
    }

    if (!/^\d+$/.test(nomorDO)) {
      Validator.showError(input, "Nomor DO harus berupa angka");
      Toast.error("Format nomor DO tidak valid");
      return;
    }

    Validator.clearError(input);

    var data = dataTracking[nomorDO];

    if (data) {
      renderTrackingResult(data);
      Toast.success("Data pengiriman ditemukan!");
    } else {
      renderNotFound(nomorDO);
      Toast.error("Nomor DO '" + nomorDO + "' tidak ditemukan");
    }
  });

  if (input) {
    input.addEventListener("input", function () {
      if (this.classList.contains("input--error")) {
        Validator.clearError(this);
      }
    });
  }
}

function renderAllTracking() {
  var container = document.getElementById("tracking-overview");
  if (!container) return;

  container.innerHTML = "";

  var keys = Object.keys(dataTracking);
  var user = Session.get();

  for (var i = 0; i < keys.length; i++) {
    var item = dataTracking[keys[i]];

    if (user && user.role === "UPBJJ-UT" && item.nama !== user.nama) {
      continue;
    }

    var statusClass = getStatusClass(item.status);

    var card = document.createElement("article");
    card.className = "tracking-overview-card";
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Lihat detail pengiriman " + item.nomorDO);

    card.innerHTML =
      '<div class="tracking-overview-card__header">' +
        '<div class="tracking-overview-card__do">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>' +
          "<span>DO #" + item.nomorDO + "</span>" +
        "</div>" +
        '<span class="badge ' + statusClass + '">' + item.status + "</span>" +
      "</div>" +
      '<div class="tracking-overview-card__body">' +
        '<div class="tracking-overview-card__info">' +
          "<p><strong>Penerima</strong>" + item.nama + "</p>" +
          "<p><strong>Ekspedisi</strong>" + item.ekspedisi + "</p>" +
          "<p><strong>Tanggal</strong>" + formatTanggal(item.tanggalKirim) + "</p>" +
          "<p><strong>Total</strong>" + item.total + "</p>" +
        "</div>" +
      "</div>";

    (function (nomorDO) {
      card.addEventListener("click", function () {
        var input = document.getElementById("tracking-input");
        if (input) {
          input.value = nomorDO;
          input.form.dispatchEvent(new Event("submit"));
          setTimeout(function () {
            var result = document.getElementById("tracking-result");
            if (result) result.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      });
    })(keys[i]);

    container.appendChild(card);
  }
}

function renderTrackingResult(data) {
  var container = document.getElementById("tracking-result");
  if (!container) return;

  var statusClass = getStatusClass(data.status);

  var totalSteps = data.perjalanan.length;
  var isComplete = data.status === "Dikirim";

  container.innerHTML =
    '<div class="tracking-result">' +
      '<div class="tracking-result__header">' +
        '<div>' +
          '<h2 class="tracking-result__title">Detail Pengiriman</h2>' +
          '<p class="tracking-result__subtitle">DO #' + data.nomorDO + "</p>" +
        "</div>" +
        '<span class="badge badge--lg ' + statusClass + '">' + data.status + "</span>" +
      "</div>" +

      '<div class="tracking-result__details">' +
        '<div class="detail-grid">' +
          '<div class="detail-item">' +
            '<span class="detail-item__label">Penerima</span>' +
            '<span class="detail-item__value">' + data.nama + "</span>" +
          "</div>" +
          '<div class="detail-item">' +
            '<span class="detail-item__label">Ekspedisi</span>' +
            '<span class="detail-item__value">' + data.ekspedisi + "</span>" +
          "</div>" +
          '<div class="detail-item">' +
            '<span class="detail-item__label">Tanggal Kirim</span>' +
            '<span class="detail-item__value">' + formatTanggal(data.tanggalKirim) + "</span>" +
          "</div>" +
          '<div class="detail-item">' +
            '<span class="detail-item__label">Paket</span>' +
            '<span class="detail-item__value">' + data.paket + "</span>" +
          "</div>" +
          '<div class="detail-item">' +
            '<span class="detail-item__label">Total Biaya</span>' +
            '<span class="detail-item__value detail-item__value--highlight">' + data.total + "</span>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="tracking-result__timeline">' +
        '<h3 class="timeline__title">Riwayat Perjalanan</h3>' +
        buildTimeline(data.perjalanan, isComplete) +
      "</div>" +
    "</div>";

  var timelineItems = container.querySelectorAll(".timeline__item");
  for (var i = 0; i < timelineItems.length; i++) {
    (function (el, idx) {
      setTimeout(function () {
        el.classList.add("timeline__item--visible");
      }, idx * 150);
    })(timelineItems[i], i);
  }
}

function buildTimeline(perjalanan, isComplete) {
  var html = '<div class="timeline">';

  for (var i = perjalanan.length - 1; i >= 0; i--) {
    var step = perjalanan[i];
    var isLatest = (i === perjalanan.length - 1);
    var itemClass = "timeline__item";
    if (isLatest) itemClass += " timeline__item--active";
    if (isComplete && i === perjalanan.length - 1) itemClass += " timeline__item--complete";

    var waktuParts = step.waktu.split(" ");
    var tanggal = formatTanggal(waktuParts[0]);
    var jam = waktuParts[1] || "";

    html +=
      '<div class="' + itemClass + '">' +
        '<div class="timeline__dot"></div>' +
        '<div class="timeline__content">' +
          '<div class="timeline__time">' +
            "<span>" + tanggal + "</span>" +
            "<span>" + jam + "</span>" +
          "</div>" +
          '<p class="timeline__desc">' + step.keterangan + "</p>" +
        "</div>" +
      "</div>";
  }

  html += "</div>";
  return html;
}

function renderNotFound(nomorDO) {
  var container = document.getElementById("tracking-result");
  if (!container) return;

  container.innerHTML =
    '<div class="tracking-notfound">' +
      '<div class="tracking-notfound__icon">' +
        '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>' +
      "</div>" +
      '<h3 class="tracking-notfound__title">Data Tidak Ditemukan</h3>' +
      '<p class="tracking-notfound__text">Nomor DO <strong>"' + nomorDO + '"</strong> tidak ditemukan dalam sistem.</p>' +
      '<p class="tracking-notfound__hint">Coba nomor: <code>2023001234</code> atau <code>2023005678</code></p>' +
    "</div>";
}

function getStatusClass(status) {
  switch (status) {
    case "Dikirim": return "badge--success";
    case "Dalam Perjalanan": return "badge--warning";
    case "Diproses": return "badge--info";
    default: return "badge--info";
  }
}
