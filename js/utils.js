var Toast = {
  container: null,

  init: function () {
    if (this.container) return;
    this.container = document.createElement("div");
    this.container.id = "toast-container";
    this.container.setAttribute("aria-live", "polite");
    this.container.setAttribute("aria-atomic", "true");
    document.body.appendChild(this.container);
  },

  show: function (message, type, duration) {
    this.init();
    type = type || "info";
    duration = duration || 3500;

    var icons = {
      success: "✓",
      error: "✕",
      warning: "⚠",
      info: "ℹ",
    };

    var toast = document.createElement("div");
    toast.className = "toast toast--" + type;
    toast.setAttribute("role", "alert");
    toast.innerHTML =
      '<span class="toast__icon">' +
      icons[type] +
      "</span>" +
      '<span class="toast__message">' +
      message +
      "</span>" +
      '<button class="toast__close" aria-label="Tutup">&times;</button>';

    toast.querySelector(".toast__close").addEventListener("click", function () {
      toast.classList.add("toast--exit");
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    });

    this.container.appendChild(toast);

    requestAnimationFrame(function () {
      toast.classList.add("toast--enter");
    });

    setTimeout(function () {
      toast.classList.add("toast--exit");
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, duration);
  },

  success: function (msg) {
    this.show(msg, "success");
  },
  error: function (msg) {
    this.show(msg, "error");
  },
  warning: function (msg) {
    this.show(msg, "warning");
  },
  info: function (msg) {
    this.show(msg, "info");
  },
};

var Validator = {
  required: function (value) {
    return (
      value !== null && value !== undefined && value.toString().trim() !== ""
    );
  },

  email: function (email) {
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(email);
  },

  positiveNumber: function (value) {
    var num = Number(value);
    return !isNaN(num) && num >= 0;
  },

  showError: function (field, message) {
    field.classList.add("input--error");
    field.classList.remove("input--valid");
    var errorEl = field.parentElement.querySelector(".field-error");
    if (!errorEl) {
      errorEl = document.createElement("span");
      errorEl.className = "field-error";
      errorEl.setAttribute("role", "alert");
      field.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
  },

  clearError: function (field) {
    field.classList.remove("input--error");
    field.classList.add("input--valid");
    var errorEl = field.parentElement.querySelector(".field-error");
    if (errorEl) {
      errorEl.textContent = "";
    }
  },

  resetForm: function (form) {
    var fields = form.querySelectorAll(".input--error, .input--valid");
    for (var i = 0; i < fields.length; i++) {
      fields[i].classList.remove("input--error", "input--valid");
    }
    var errors = form.querySelectorAll(".field-error");
    for (var j = 0; j < errors.length; j++) {
      errors[j].textContent = "";
    }
  },
};

var ConfirmDialog = {
  show: function (title, message, onConfirm, onCancel) {
    var backdrop = document.createElement("div");
    backdrop.className = "confirm-backdrop";

    var dialog = document.createElement("div");
    dialog.className = "confirm-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "confirm-title");
    dialog.innerHTML =
      '<div class="confirm-dialog__header">' +
      '<h3 id="confirm-title">' +
      title +
      "</h3>" +
      "</div>" +
      '<div class="confirm-dialog__body">' +
      "<p>" +
      message +
      "</p>" +
      "</div>" +
      '<div class="confirm-dialog__footer">' +
      '<button class="btn btn--ghost" id="confirm-cancel">Batal</button>' +
      '<button class="btn btn--danger" id="confirm-ok">Hapus</button>' +
      "</div>";

    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    requestAnimationFrame(function () {
      backdrop.classList.add("confirm-backdrop--active");
    });

    function close() {
      backdrop.classList.remove("confirm-backdrop--active");
      setTimeout(function () {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      }, 300);
    }

    document
      .getElementById("confirm-ok")
      .addEventListener("click", function () {
        close();
        if (onConfirm) onConfirm();
      });

    document
      .getElementById("confirm-cancel")
      .addEventListener("click", function () {
        close();
        if (onCancel) onCancel();
      });

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) {
        close();
        if (onCancel) onCancel();
      }
    });
  },
};

var Session = {
  set: function (user) {
    localStorage.setItem("sitta_user", JSON.stringify(user));
  },

  get: function () {
    var data = localStorage.getItem("sitta_user");
    return data ? JSON.parse(data) : null;
  },

  clear: function () {
    localStorage.removeItem("sitta_user");
  },

  guard: function () {
    if (!this.get()) {
      window.location.href = "index.html";
      return false;
    }
    return true;
  },
};

var Roles = {
  permissions: {
    Administrator: {
      pages: ["dashboard", "inventaris", "tracking"],
      canCreate: true,
      canEdit: true,
      canDelete: true,
      label: "Full Akses Sistem",
    },
    Puslaba: {
      pages: ["dashboard", "inventaris", "tracking"],
      canCreate: true,
      canEdit: true,
      canDelete: true,
      label: "Kelola Bahan Ajar & Pengiriman",
    },
    "UPBJJ-UT": {
      pages: ["dashboard", "tracking"],
      canCreate: false,
      canEdit: false,
      canDelete: false,
      label: "Mahasiswa (Lacak Pengiriman)",
    },
    Fakultas: {
      pages: ["dashboard", "inventaris"],
      canCreate: false,
      canEdit: false,
      canDelete: false,
      label: "Lihat Data Inventaris",
    },
  },

  current: function () {
    var user = Session.get();
    if (!user || !user.role) return null;
    return this.permissions[user.role] || null;
  },

  canAccess: function (page) {
    var perm = this.current();
    if (!perm) return false;
    return perm.pages.indexOf(page) !== -1;
  },

  canCreate: function () {
    var perm = this.current();
    return perm ? perm.canCreate : false;
  },

  canEdit: function () {
    var perm = this.current();
    return perm ? perm.canEdit : false;
  },

  canDelete: function () {
    var perm = this.current();
    return perm ? perm.canDelete : false;
  },

  getLabel: function () {
    var perm = this.current();
    return perm ? perm.label : "";
  },
};

function formatTanggal(dateStr) {
  var bulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  var parts = dateStr.split("-");
  return (
    parseInt(parts[2]) + " " + bulan[parseInt(parts[1]) - 1] + " " + parts[0]
  );
}

function formatAngka(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function animateCounter(element, target, duration) {
  duration = duration || 1500;
  var start = 0;
  var startTime = null;

  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var progress = Math.min((timestamp - startTime) / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 4);
    var current = Math.floor(eased * target);
    element.textContent = formatAngka(current);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      element.textContent = formatAngka(target);
    }
  }

  requestAnimationFrame(step);
}

function initSidebar() {
  var user = Session.get();
  if (!user) return;
  var userNameEl = document.getElementById("sidebar-user-name");
  var userRoleEl = document.getElementById("sidebar-user-role");
  if (userNameEl) userNameEl.textContent = user.nama;
  if (userRoleEl) userRoleEl.textContent = user.role + " - " + user.lokasi;

  var avatarEl = document.querySelector(".sidebar__user-avatar");
  if (avatarEl && user.nama) {
    avatarEl.textContent = user.nama.charAt(0).toUpperCase();
  }

  var navLinks = document.querySelectorAll(".sidebar__nav a");
  for (var i = 0; i < navLinks.length; i++) {
    var href = navLinks[i].getAttribute("href");
    var pageName = href.replace(".html", "");

    if (!Roles.canAccess(pageName)) {
      navLinks[i].parentElement.style.display = "none";
    }
  }

  var currentPage =
    window.location.pathname.split("/").pop() || "dashboard.html";
  var currentPageName = currentPage.replace(".html", "");
  if (
    currentPageName &&
    currentPageName !== "index" &&
    !Roles.canAccess(currentPageName)
  ) {
    Toast.error("Anda tidak memiliki akses ke halaman ini");
    setTimeout(function () {
      window.location.href = "dashboard.html";
    }, 1000);
    return;
  }

  for (var j = 0; j < navLinks.length; j++) {
    var navHref = navLinks[j].getAttribute("href");
    if (navHref === currentPage) {
      navLinks[j].parentElement.classList.add("sidebar__nav-item--active");
    }
  }

  var toggleBtn = document.getElementById("sidebar-toggle");
  var sidebar = document.getElementById("sidebar");
  var overlay = document.getElementById("sidebar-overlay");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", function () {
      sidebar.classList.toggle("sidebar--open");
      if (overlay) overlay.classList.toggle("sidebar-overlay--active");
    });
  }

  if (overlay) {
    overlay.addEventListener("click", function () {
      sidebar.classList.remove("sidebar--open");
      overlay.classList.remove("sidebar-overlay--active");
    });
  }

  var logoutBtn = document.getElementById("btn-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
      e.preventDefault();
      Session.clear();
      window.location.href = "index.html";
    });
  }
}
