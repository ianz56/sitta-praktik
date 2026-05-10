document.addEventListener("DOMContentLoaded", function () {
  if (!Session.guard()) return;

  initSidebar();

  var btnAdd = document.getElementById("btn-add");
  if (btnAdd && !Roles.canCreate()) {
    btnAdd.style.display = "none";
  }

  renderTable();
  initSearch();
  initModal();
  initViewToggle();
});

var inventarisData = [];
var currentEditIndex = -1;
var currentSort = { key: "", asc: true };
var currentView = "table";

function cloneData() {
  inventarisData = [];
  for (var i = 0; i < dataBahanAjar.length; i++) {
    var obj = {};
    for (var key in dataBahanAjar[i]) {
      obj[key] = dataBahanAjar[i][key];
    }
    inventarisData.push(obj);
  }
}

cloneData();

function renderTable(data) {
  data = data || inventarisData;

  if (currentView === "card") {
    renderCards(data);
    return;
  }

  var tbody = document.getElementById("inventaris-table-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (data.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="8" class="table-empty">' +
      '<div class="empty-state">' +
      '<span class="empty-state__icon">📦</span>' +
      '<p class="empty-state__text">Tidak ada data ditemukan</p>' +
      "</div>" +
      "</td></tr>";
    return;
  }

  for (var i = 0; i < data.length; i++) {
    var item = data[i];
    var realIndex = findRealIndex(item);
    var tr = document.createElement("tr");
    tr.setAttribute("data-index", realIndex);
    tr.className = "table-row-animate";

    // Stok badge
    var stokClass = "badge--success";
    if (item.stok < 200) stokClass = "badge--warning";
    if (item.stok < 100) stokClass = "badge--danger";

    tr.innerHTML =
      '<td class="td-center">' +
      (i + 1) +
      "</td>" +
      "<td>" +
      '<div class="table-product">' +
      '<img src="' +
      item.cover +
      '" alt="' +
      item.namaBarang +
      '" class="table-product__img" onerror="this.src=\'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 140%22><rect fill=%22%231e293b%22 width=%22100%22 height=%22140%22/><text x=%2250%22 y=%2270%22 fill=%22%2364748b%22 text-anchor=%22middle%22 font-size=%2212%22>No Image</text></svg>\'">' +
      "<span>" +
      item.namaBarang +
      "</span>" +
      "</div>" +
      "</td>" +
      "<td>" +
      item.kodeBarang +
      "</td>" +
      "<td>" +
      item.kodeLokasi +
      "</td>" +
      "<td>" +
      item.jenisBarang +
      "</td>" +
      '<td class="td-center">' +
      item.edisi +
      "</td>" +
      '<td><span class="badge ' +
      stokClass +
      '">' +
      formatAngka(item.stok) +
      "</span></td>";

    var actionsHtml = '<td class="td-actions">';
    if (Roles.canEdit()) {
      actionsHtml +=
        '<button class="btn-icon btn-icon--edit" onclick="editItem(' +
        realIndex +
        ')" title="Edit" aria-label="Edit ' +
        item.namaBarang +
        '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
        "</button>";
    }
    if (Roles.canDelete()) {
      actionsHtml +=
        '<button class="btn-icon btn-icon--delete" onclick="deleteItem(' +
        realIndex +
        ')" title="Hapus" aria-label="Hapus ' +
        item.namaBarang +
        '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>' +
        "</button>";
    }
    if (!Roles.canEdit() && !Roles.canDelete()) {
      actionsHtml +=
        '<span class="text-muted" style="font-size:12px;color:var(--text-muted)">-</span>';
    }
    actionsHtml += "</td>";
    tr.innerHTML += actionsHtml;

    tbody.appendChild(tr);
  }

  updateCounter(data.length);
}

function renderCards(data) {
  data = data || inventarisData;
  var container = document.getElementById("card-container");
  var tableContainer = document.getElementById("table-container");

  if (!container) return;

  if (tableContainer) tableContainer.style.display = "none";
  container.style.display = "grid";
  container.innerHTML = "";

  if (data.length === 0) {
    container.innerHTML =
      '<div class="empty-state" style="grid-column: 1/-1">' +
      '<span class="empty-state__icon">📦</span>' +
      '<p class="empty-state__text">Tidak ada data ditemukan</p>' +
      "</div>";
    return;
  }

  for (var i = 0; i < data.length; i++) {
    var item = data[i];
    var realIndex = findRealIndex(item);

    var stokClass = "badge--success";
    if (item.stok < 200) stokClass = "badge--warning";
    if (item.stok < 100) stokClass = "badge--danger";

    var card = document.createElement("article");
    card.className = "inv-card";
    card.innerHTML =
      '<div class="inv-card__cover">' +
      '<img src="' +
      item.cover +
      '" alt="' +
      item.namaBarang +
      '" onerror="this.src=\'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 140%22><rect fill=%22%231e293b%22 width=%22100%22 height=%22140%22/><text x=%2250%22 y=%2270%22 fill=%22%2364748b%22 text-anchor=%22middle%22 font-size=%2212%22>No Image</text></svg>\'">' +
      '<span class="badge ' +
      stokClass +
      ' inv-card__badge">' +
      formatAngka(item.stok) +
      " stok</span>" +
      "</div>" +
      '<div class="inv-card__body">' +
      '<h3 class="inv-card__title">' +
      item.namaBarang +
      "</h3>" +
      '<div class="inv-card__meta">' +
      "<span>📘 " +
      item.kodeBarang +
      "</span>" +
      "<span>📍 " +
      item.kodeLokasi +
      "</span>" +
      "<span>📖 Edisi " +
      item.edisi +
      "</span>" +
      "</div>" +
      "</div>";

    if (Roles.canEdit() || Roles.canDelete()) {
      card.innerHTML +=
        '<div class="inv-card__actions">' +
        (Roles.canEdit()
          ? '<button class="btn btn--sm btn--primary" onclick="editItem(' +
            realIndex +
            ')">Edit</button>'
          : "") +
        (Roles.canDelete()
          ? '<button class="btn btn--sm btn--danger" onclick="deleteItem(' +
            realIndex +
            ')">Hapus</button>'
          : "") +
        "</div>";
    }

    container.appendChild(card);
  }

  updateCounter(data.length);
}

function findRealIndex(item) {
  for (var i = 0; i < inventarisData.length; i++) {
    if (inventarisData[i].kodeBarang === item.kodeBarang) return i;
  }
  return -1;
}

function updateCounter(count) {
  var el = document.getElementById("data-count");
  if (el) el.textContent = count + " item";
}

function initSearch() {
  var searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  searchInput.addEventListener("input", function () {
    var query = this.value.toLowerCase().trim();
    if (!query) {
      renderTable();
      return;
    }

    var filtered = [];
    for (var i = 0; i < inventarisData.length; i++) {
      var item = inventarisData[i];
      if (
        item.namaBarang.toLowerCase().indexOf(query) !== -1 ||
        item.kodeBarang.toLowerCase().indexOf(query) !== -1 ||
        item.kodeLokasi.toLowerCase().indexOf(query) !== -1 ||
        item.jenisBarang.toLowerCase().indexOf(query) !== -1
      ) {
        filtered.push(item);
      }
    }

    renderTable(filtered);
  });
}

function sortTable(key) {
  if (currentSort.key === key) {
    currentSort.asc = !currentSort.asc;
  } else {
    currentSort.key = key;
    currentSort.asc = true;
  }

  inventarisData.sort(function (a, b) {
    var valA = a[key];
    var valB = b[key];

    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();

    if (valA < valB) return currentSort.asc ? -1 : 1;
    if (valA > valB) return currentSort.asc ? 1 : -1;
    return 0;
  });

  var headers = document.querySelectorAll("[data-sort]");
  for (var i = 0; i < headers.length; i++) {
    headers[i].classList.remove("sort-asc", "sort-desc");
    if (headers[i].getAttribute("data-sort") === key) {
      headers[i].classList.add(currentSort.asc ? "sort-asc" : "sort-desc");
    }
  }

  renderTable();
}

function initViewToggle() {
  var tableBtn = document.getElementById("view-table");
  var cardBtn = document.getElementById("view-card");

  if (tableBtn) {
    tableBtn.addEventListener("click", function () {
      currentView = "table";
      this.classList.add("active");
      if (cardBtn) cardBtn.classList.remove("active");
      var tableContainer = document.getElementById("table-container");
      var cardContainer = document.getElementById("card-container");
      if (tableContainer) tableContainer.style.display = "";
      if (cardContainer) cardContainer.style.display = "none";
      renderTable();
    });
  }

  if (cardBtn) {
    cardBtn.addEventListener("click", function () {
      currentView = "card";
      this.classList.add("active");
      if (tableBtn) tableBtn.classList.remove("active");
      renderTable();
    });
  }
}

function initModal() {
  var modalBackdrop = document.getElementById("modal-backdrop");
  var btnAdd = document.getElementById("btn-add");
  var btnModalClose = document.getElementById("modal-close");
  var btnModalCancel = document.getElementById("modal-cancel");
  var modalForm = document.getElementById("modal-form");

  if (btnAdd) {
    btnAdd.addEventListener("click", function () {
      openModal("add");
    });
  }

  if (btnModalClose) {
    btnModalClose.addEventListener("click", closeModal);
  }

  if (btnModalCancel) {
    btnModalCancel.addEventListener("click", closeModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  if (modalForm) {
    modalForm.addEventListener("submit", function (e) {
      e.preventDefault();
      handleFormSubmit();
    });
  }

  var fields = [
    "modal-namaBarang",
    "modal-kodeBarang",
    "modal-kodeLokasi",
    "modal-stok",
  ];
  for (var i = 0; i < fields.length; i++) {
    var field = document.getElementById(fields[i]);
    if (field) {
      field.addEventListener("blur", function () {
        validateField(this);
      });
      field.addEventListener("input", function () {
        if (this.classList.contains("input--error")) {
          validateField(this);
        }
      });
    }
  }
}

function openModal(mode, index) {
  var modal = document.getElementById("modal-backdrop");
  var title = document.getElementById("modal-title");
  var form = document.getElementById("modal-form");

  if (!modal || !form) return;

  Validator.resetForm(form);
  form.reset();

  if (mode === "edit" && index !== undefined) {
    currentEditIndex = index;
    title.textContent = "Edit Bahan Ajar";
    var item = inventarisData[index];

    document.getElementById("modal-namaBarang").value = item.namaBarang;
    document.getElementById("modal-kodeBarang").value = item.kodeBarang;
    document.getElementById("modal-kodeLokasi").value = item.kodeLokasi;
    document.getElementById("modal-jenisBarang").value = item.jenisBarang;
    document.getElementById("modal-edisi").value = item.edisi;
    document.getElementById("modal-stok").value = item.stok;
  } else {
    currentEditIndex = -1;
    title.textContent = "Tambah Bahan Ajar";
  }

  modal.classList.add("modal--active");
  document.body.style.overflow = "hidden";

  setTimeout(function () {
    document.getElementById("modal-namaBarang").focus();
  }, 200);
}

function closeModal() {
  var modal = document.getElementById("modal-backdrop");
  if (modal) {
    modal.classList.remove("modal--active");
    document.body.style.overflow = "";
    currentEditIndex = -1;
  }
}

function validateField(field) {
  var id = field.id;
  var value = field.value;

  if (!Validator.required(value)) {
    Validator.showError(field, "Field ini wajib diisi");
    return false;
  }

  if (id === "modal-stok" && !Validator.positiveNumber(value)) {
    Validator.showError(field, "Stok harus berupa angka positif");
    return false;
  }

  Validator.clearError(field);
  return true;
}

function handleFormSubmit() {
  var fields = {
    namaBarang: document.getElementById("modal-namaBarang"),
    kodeBarang: document.getElementById("modal-kodeBarang"),
    kodeLokasi: document.getElementById("modal-kodeLokasi"),
    jenisBarang: document.getElementById("modal-jenisBarang"),
    edisi: document.getElementById("modal-edisi"),
    stok: document.getElementById("modal-stok"),
  };

  var isValid = true;
  var requiredFields = ["namaBarang", "kodeBarang", "kodeLokasi", "stok"];
  for (var i = 0; i < requiredFields.length; i++) {
    if (!validateField(fields[requiredFields[i]])) {
      isValid = false;
    }
  }

  if (!isValid) {
    Toast.error("Mohon lengkapi semua field yang wajib diisi");
    return;
  }

  if (currentEditIndex === -1) {
    var kode = fields.kodeBarang.value.trim();
    for (var j = 0; j < inventarisData.length; j++) {
      if (inventarisData[j].kodeBarang === kode) {
        Validator.showError(fields.kodeBarang, "Kode barang sudah ada");
        Toast.error("Kode barang '" + kode + "' sudah terdaftar");
        return;
      }
    }
  }

  var newItem = {
    namaBarang: fields.namaBarang.value.trim(),
    kodeBarang: fields.kodeBarang.value.trim(),
    kodeLokasi: fields.kodeLokasi.value.trim(),
    jenisBarang: fields.jenisBarang.value,
    edisi: fields.edisi.value.trim(),
    stok: parseInt(fields.stok.value),
    cover: "img/placeholder.jpg",
  };

  if (currentEditIndex >= 0) {
    newItem.cover = inventarisData[currentEditIndex].cover;
    inventarisData[currentEditIndex] = newItem;
    Toast.success(
      "Bahan ajar '" + newItem.namaBarang + "' berhasil diperbarui",
    );
  } else {
    inventarisData.push(newItem);
    Toast.success(
      "Bahan ajar '" + newItem.namaBarang + "' berhasil ditambahkan",
    );
  }

  closeModal();
  renderTable();
}

function editItem(index) {
  if (!Roles.canEdit()) {
    Toast.warning("Anda tidak memiliki izin untuk mengedit data");
    return;
  }
  openModal("edit", index);
}

function deleteItem(index) {
  if (!Roles.canDelete()) {
    Toast.warning("Anda tidak memiliki izin untuk menghapus data");
    return;
  }

  var item = inventarisData[index];
  if (!item) return;

  ConfirmDialog.show(
    "Hapus Bahan Ajar",
    'Apakah Anda yakin ingin menghapus <strong>"' +
      item.namaBarang +
      '"</strong>? Tindakan ini tidak dapat dibatalkan.',
    function () {
      inventarisData.splice(index, 1);
      Toast.success("Bahan ajar berhasil dihapus");
      renderTable();
    },
  );
}
