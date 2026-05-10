document.addEventListener("DOMContentLoaded", function () {
  if (!Session.guard()) return;

  initSidebar();
  renderStats();
  renderStokTable();
  renderRecentTracking();
  setGreeting();
});

function setGreeting() {
  var user = Session.get();
  var hour = new Date().getHours();
  var greeting = "Selamat Pagi";
  if (hour >= 11 && hour < 15) greeting = "Selamat Siang";
  else if (hour >= 15 && hour < 18) greeting = "Selamat Sore";
  else if (hour >= 18 || hour < 4) greeting = "Selamat Malam";

  var greetEl = document.getElementById("greeting-text");
  if (greetEl) {
    greetEl.textContent = greeting + ", " + user.nama + "!";
  }

  var subtitleEl = document.getElementById("greeting-subtitle");
  if (subtitleEl) {
    subtitleEl.textContent =
      "Login sebagai " +
      user.role +
      " (" +
      Roles.getLabel() +
      ") - " +
      user.lokasi;
  }

  if (!Roles.canAccess("tracking")) {
    var trackingSection = document.getElementById("dashboard-tracking-section");
    if (trackingSection) trackingSection.style.display = "none";
  }

  if (!Roles.canAccess("inventaris")) {
    var inventarisSection = document.getElementById(
      "dashboard-inventaris-section",
    );
    if (inventarisSection) inventarisSection.style.display = "none";
  }
}

function renderStats() {
  var totalBahan = dataBahanAjar.length;

  var totalStok = 0;
  for (var i = 0; i < dataBahanAjar.length; i++) {
    totalStok += dataBahanAjar[i].stok;
  }

  var lokasiSet = {};
  for (var j = 0; j < dataBahanAjar.length; j++) {
    lokasiSet[dataBahanAjar[j].kodeLokasi] = true;
  }
  var totalLokasi = Object.keys(lokasiSet).length;

  var totalTracking = Object.keys(dataTracking).length;

  var counterBahan = document.getElementById("stat-bahan");
  var counterStok = document.getElementById("stat-stok");
  var counterLokasi = document.getElementById("stat-lokasi");
  var counterTracking = document.getElementById("stat-tracking");

  if (counterBahan) animateCounter(counterBahan, totalBahan, 1200);
  if (counterStok) animateCounter(counterStok, totalStok, 1800);
  if (counterLokasi) animateCounter(counterLokasi, totalLokasi, 1000);
  if (counterTracking) animateCounter(counterTracking, totalTracking, 1000);
}

function renderStokTable() {
  var tbody = document.getElementById("stok-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  for (var i = 0; i < dataBahanAjar.length; i++) {
    var item = dataBahanAjar[i];
    var tr = document.createElement("tr");

    var stokClass = "badge--success";
    var stokLabel = "Aman";
    if (item.stok < 200) {
      stokClass = "badge--warning";
      stokLabel = "Menipis";
    }
    if (item.stok < 100) {
      stokClass = "badge--danger";
      stokLabel = "Kritis";
    }

    tr.innerHTML =
      "<td>" +
      item.kodeBarang +
      "</td>" +
      "<td>" +
      '<div class="table-product">' +
      '<img src="' +
      item.cover +
      '" alt="' +
      item.namaBarang +
      '" class="table-product__img" onerror="this.style.display=\'none\'">' +
      "<span>" +
      item.namaBarang +
      "</span>" +
      "</div>" +
      "</td>" +
      "<td>" +
      item.kodeLokasi +
      "</td>" +
      "<td>" +
      formatAngka(item.stok) +
      "</td>" +
      '<td><span class="badge ' +
      stokClass +
      '">' +
      stokLabel +
      "</span></td>";

    tbody.appendChild(tr);
  }
}

function renderRecentTracking() {
  var container = document.getElementById("recent-tracking");
  if (!container) return;

  container.innerHTML = "";

  var keys = Object.keys(dataTracking);
  for (var i = 0; i < keys.length; i++) {
    var item = dataTracking[keys[i]];

    var statusClass = "badge--info";
    if (item.status === "Dikirim") statusClass = "badge--success";
    if (item.status === "Dalam Perjalanan") statusClass = "badge--warning";

    var card = document.createElement("div");
    card.className = "tracking-card";
    card.innerHTML =
      '<div class="tracking-card__header">' +
      '<span class="tracking-card__do">DO #' +
      item.nomorDO +
      "</span>" +
      '<span class="badge ' +
      statusClass +
      '">' +
      item.status +
      "</span>" +
      "</div>" +
      '<div class="tracking-card__body">' +
      "<p><strong>Penerima:</strong> " +
      item.nama +
      "</p>" +
      "<p><strong>Ekspedisi:</strong> " +
      item.ekspedisi +
      "</p>" +
      "<p><strong>Tanggal:</strong> " +
      formatTanggal(item.tanggalKirim) +
      "</p>" +
      "<p><strong>Total:</strong> " +
      item.total +
      "</p>" +
      "</div>";

    container.appendChild(card);
  }
}
