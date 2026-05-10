function prosesLogin(event) {
    event.preventDefault(); 
    
    var emailInput = document.getElementById("email").value.trim();
    var passwordInput = document.getElementById("password").value.trim();
    
    if (emailInput === "" || passwordInput === "") {
        alert("Email dan Password tidak boleh kosong!");
        return;
    }

    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput)) {
        alert("Format email tidak valid!");
        return;
    }
    
    var loginBerhasil = false;
    var roleUser = "";

    for (var i = 0; i < dataPengguna.length; i++) {
        if (dataPengguna[i].email === emailInput && dataPengguna[i].password === passwordInput) {
            loginBerhasil = true;
            roleUser = dataPengguna[i].role;
            break;
        }
    }

    if (loginBerhasil) {
        localStorage.setItem("role", roleUser);
        alert("Login Berhasil sebagai " + roleUser);
        window.location.href = "dashboard.html";
    } else {
        alert("Email atau Password salah!");
    }
}

function cekLogin() {
    var role = localStorage.getItem("role");
    
    if (!role) {
        window.location.href = "index.html";
    } else {
        var roleElement = document.getElementById("user-role");
        if (roleElement) {
            roleElement.innerText = "Akses Anda: " + role;
        }
        
        var menuStok = document.getElementById("menu-stok");
        if (role === "UPBJJ-UT" && menuStok) {
            menuStok.style.display = "none";
            
            if (window.location.pathname.includes("stok.html")) {
                alert("Perhatian: Anda tidak memiliki akses ke halaman Informasi Stok.");
                window.location.href = "dashboard.html";
            }
        }
    }
}

function logout() {
    localStorage.removeItem("role"); 
    window.location.href = "index.html"; 
}

function tampilkanStok() {
    var tbody = document.getElementById("isi-tabel-stok");
    if (!tbody) return; 

    var isiHTML = "";
    
    for (var i = 0; i < dataBahanAjar.length; i++) {
        isiHTML += "<tr>";
        isiHTML += "<td>" + dataBahanAjar[i].kodeBarang + "</td>";
        isiHTML += "<td>" + dataBahanAjar[i].namaBarang + "</td>";
        isiHTML += "<td>" + dataBahanAjar[i].jenisBarang + "</td>";
        isiHTML += "<td>" + dataBahanAjar[i].stok + "</td>";
        
        var coverPath = dataBahanAjar[i].cover;
        if (!coverPath.startsWith("assets/")) {
            coverPath = "assets/" + coverPath;
        }

        isiHTML += "<td><img src='" + coverPath + "' width='50' alt='cover'></td>";
        isiHTML += "</tr>";
    }
    
    tbody.innerHTML = isiHTML;
}

function tampilkanTracking() {
    var tbody = document.getElementById("isi-tabel-tracking");
    if (!tbody) return;

    var isiHTML = "";
    
    for (var nomorResi in dataTracking) {
        var data = dataTracking[nomorResi];
        
        isiHTML += "<tr>";
        isiHTML += "<td>" + data.nomorDO + "</td>";
        isiHTML += "<td>" + data.nama + "</td>";
        isiHTML += "<td>" + data.status + "</td>";
        isiHTML += "<td>" + data.ekspedisi + "</td>";
        isiHTML += "<td>" + data.tanggalKirim + "</td>";
        isiHTML += "</tr>";
    }
    
    tbody.innerHTML = isiHTML;
}

function tambahStok() {
    var kode = document.getElementById("new-kode").value.trim();
    var nama = document.getElementById("new-nama").value.trim();
    var jenis = document.getElementById("new-jenis").value.trim();
    var stok = document.getElementById("new-stok").value;

    if (kode === "" || nama === "" || jenis === "" || stok === "") {
        alert("Semua kolom harus diisi!");
        return;
    }

    if (parseInt(stok) <= 0) {
        alert("Stok harus lebih dari 0!");
        return;
    }

    var tbody = document.getElementById("isi-tabel-stok");
    
    var tr = document.createElement("tr");

    var tdKode = document.createElement("td");
    tdKode.textContent = kode;
    tr.appendChild(tdKode);

    var tdNama = document.createElement("td");
    tdNama.textContent = nama;
    tr.appendChild(tdNama);

    var tdJenis = document.createElement("td");
    tdJenis.textContent = jenis;
    tr.appendChild(tdJenis);

    var tdStok = document.createElement("td");
    tdStok.textContent = stok;
    tr.appendChild(tdStok);

    var tdCover = document.createElement("td");
    tdCover.textContent = "-";
    tr.appendChild(tdCover);

    tbody.appendChild(tr);

    document.getElementById("form-tambah-stok").reset();
}

function cariTracking() {
    var nomorDO = document.getElementById("input-do").value.trim();
    var hasilCari = document.getElementById("hasil-cari");
    var detailDiv = document.getElementById("detail-tracking");

    if (nomorDO === "") {
        alert("Masukkan Nomor DO!");
        return;
    }

    var data = dataTracking[nomorDO];

    if (data) {
        hasilCari.style.display = "block";
        
        var persen = 0;
        var warna = "#ddd";
        if (data.status === "Diterima") { persen = 25; warna = "#ffc107"; }
        else if (data.status === "Dalam Perjalanan") { persen = 50; warna = "#17a2b8"; }
        else if (data.status === "Dikirim") { persen = 75; warna = "#007bff"; }
        else if (data.status === "Selesai") { persen = 100; warna = "#28a745"; }

        var html = "<h4>Nama Mahasiswa: " + data.nama + "</h4>";
        html += "<p><strong>Status:</strong> " + data.status + "</p>";
        
        // Progress bar removed per request (status text remains)

        html += "<table>";
        html += "<tr><th>Ekspedisi</th><td>" + data.ekspedisi + "</td></tr>";
        html += "<tr><th>Tanggal Kirim</th><td>" + data.tanggalKirim + "</td></tr>";
        html += "<tr><th>Jenis Paket</th><td>" + data.paket + "</td></tr>";
        html += "<tr><th>Total Pembayaran</th><td>" + data.total + "</td></tr>";
        html += "</table>";

        html += "<h4 style='margin-top:20px;'>Riwayat Perjalanan:</h4>";
        html += "<ul style='padding-left: 20px;'>";
        for (var i = 0; i < data.perjalanan.length; i++) {
            html += "<li style='margin-bottom:10px;'>";
            html += "<strong>" + data.perjalanan[i].waktu + "</strong><br>";
            html += "<span>" + data.perjalanan[i].keterangan + "</span>";
            html += "</li>";
        }
        html += "</ul>";

        detailDiv.innerHTML = html;
    } else {
        hasilCari.style.display = "none";
        alert("Nomor DO tidak ditemukan!");
    }
}

function tampilkanGreeting() {
    var greetingElement = document.getElementById("greeting");
    if (!greetingElement) return;

    var jam = new Date().getHours();
    var salam = "";

    if (jam >= 5 && jam < 12) salam = "Selamat Pagi";
    else if (jam >= 12 && jam < 16) salam = "Selamat Siang";
    else if (jam >= 16 && jam < 19) salam = "Selamat Sore";
    else salam = "Selamat Malam";

    greetingElement.innerText = salam + "!";
}
