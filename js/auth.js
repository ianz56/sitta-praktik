document.addEventListener("DOMContentLoaded", function () {
  var loginForm = document.getElementById("login-form");
  if (!loginForm) return;

  if (Session.get()) {
    window.location.href = "dashboard.html";
    return;
  }

  var emailInput = document.getElementById("login-email");
  var passwordInput = document.getElementById("login-password");
  var togglePassword = document.getElementById("toggle-password");

  if (togglePassword) {
    togglePassword.addEventListener("click", function () {
      var type =
        passwordInput.getAttribute("type") === "password" ? "text" : "password";
      passwordInput.setAttribute("type", type);
      this.textContent = type === "password" ? "👁" : "👁‍🗨";
    });
  }

  emailInput.addEventListener("blur", function () {
    validateEmail(this);
  });

  passwordInput.addEventListener("blur", function () {
    validatePassword(this);
  });

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    var isValid = true;
    isValid = validateEmail(emailInput) && isValid;
    isValid = validatePassword(passwordInput) && isValid;

    if (!isValid) {
      Toast.error("Mohon periksa kembali data yang dimasukkan");
      shakeForm();
      return;
    }

    var email = emailInput.value.trim();
    var password = passwordInput.value.trim();

    var user = null;
    for (var i = 0; i < dataPengguna.length; i++) {
      if (
        dataPengguna[i].email === email &&
        dataPengguna[i].password === password
      ) {
        user = dataPengguna[i];
        break;
      }
    }

    if (user) {
      Session.set({
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        lokasi: user.lokasi,
      });

      Toast.success("Selamat datang, " + user.nama + "!");

      setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 1000);
    } else {
      Toast.error("Email atau password salah. Silakan coba lagi.");
      shakeForm();
      Validator.showError(emailInput, "");
      Validator.showError(passwordInput, "");
      emailInput.classList.add("input--error");
      passwordInput.classList.add("input--error");
    }
  });

  function validateEmail(field) {
    if (!Validator.required(field.value)) {
      Validator.showError(field, "Email wajib diisi");
      return false;
    }
    if (!Validator.email(field.value)) {
      Validator.showError(field, "Format email tidak valid");
      return false;
    }
    Validator.clearError(field);
    return true;
  }

  function validatePassword(field) {
    if (!Validator.required(field.value)) {
      Validator.showError(field, "Password wajib diisi");
      return false;
    }
    if (field.value.trim().length < 4) {
      Validator.showError(field, "Password minimal 4 karakter");
      return false;
    }
    Validator.clearError(field);
    return true;
  }

  function shakeForm() {
    var card = document.querySelector(".login-card");
    if (card) {
      card.classList.add("shake");
      setTimeout(function () {
        card.classList.remove("shake");
      }, 500);
    }
  }
});
