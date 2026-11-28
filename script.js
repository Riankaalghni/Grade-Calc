// ELEMENT SELECTION
const authSection = document.getElementById("authSection");
const calculatorSection = document.getElementById("calculatorSection");
const authForm = document.getElementById("authForm");
const gradeForm = document.getElementById("gradeForm");

const popup = document.getElementById("popup");

let isRegister = false;

// POPUP
function showPopup(title, message, type = "success", callback = null) {

    document.getElementById("popupTitle").textContent = title;
    document.getElementById("popupMessage").textContent = message;

    const icon = document.getElementById("popupIcon");

    icon.className = "popup-icon" + (type === "error" ? " error" : "");

    icon.innerHTML = type === "error"
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-check"></i>';

    popup.hidden = false;

    document.getElementById("popupButton").onclick = function() {

        popup.hidden = true;

        if (callback) callback();

    };

}

// LOGIN AND REGISTRATION
document.getElementById("switchButton").addEventListener("click", function() {

    isRegister = !isRegister;

    authForm.reset();

    document.getElementById("authTitle").textContent =
        isRegister ? "Buat Akun Baru" : "Selamat Datang";

    document.getElementById("authDescription").textContent =
        isRegister
            ? "Daftarkan username dan password untuk membuat akun."
            : "Login untuk menggunakan kalkulator nilai mahasiswa.";

    document.getElementById("authButton").innerHTML =
        isRegister
            ? 'Registrasi <i class="fa-solid fa-user-plus"></i>'
            : 'Login <i class="fa-solid fa-arrow-right"></i>';

    document.getElementById("switchText").textContent =
        isRegister ? "Sudah memiliki akun?" : "Belum memiliki akun?";

    this.textContent = isRegister ? "Login" : "Registrasi";

});

// Show and hide password

document.getElementById("togglePassword").addEventListener("click", function() {

    const password = document.getElementById("password");

    password.type = password.type === "password" ? "text" : "password";

    this.innerHTML = password.type === "password"
        ? '<i class="fa-regular fa-eye"></i>'
        : '<i class="fa-regular fa-eye-slash"></i>';

});

// Authentication process

authForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username.length < 3 || password.length < 6) {

        showPopup(
            "Data Tidak Valid",
            "Username minimal 3 karakter dan password minimal 6 karakter.",
            "error"
        );

        return;

    }

    let accounts = JSON.parse(localStorage.getItem("gradeCalcAccounts") || "[]");

    if (isRegister) {

        const exists = accounts.some(account =>
            account.username.toLowerCase() === username.toLowerCase()
        );

        if (exists) {

            showPopup(
                "Registrasi Gagal",
                "Username sudah digunakan. Silakan pilih username lain.",
                "error"
            );

            return;

        }

        accounts.push({ username, password });

        try {

            localStorage.setItem("gradeCalcAccounts", JSON.stringify(accounts));

        } catch (error) {

            showPopup(
                "Registrasi Gagal",
                "Akun tidak dapat disimpan pada browser.",
                "error"
            );

            return;

        }

        showPopup(
            "Registrasi Berhasil!",
            "Akun berhasil dibuat. Silakan login menggunakan akun Anda.",
            "success",
            function() {

                document.getElementById("switchButton").click();

            }
        );

    } else {

        const account = accounts.find(account =>
            account.username.toLowerCase() === username.toLowerCase() &&
            account.password === password
        );

        if (!account) {

            showPopup(
                "Login Gagal",
                "Username atau password salah. Silakan periksa kembali.",
                "error"
            );

            return;

        }

        localStorage.setItem("gradeCalcSession", account.username);

        showPopup(
            "Login Berhasil!",
            "Selamat datang, " + account.username + "!",
            "success",
            function() {
                showCalculator(account.username);
            }
        );

    }

});

// SHOW CALCULATOR
function showCalculator(username) {

    authSection.hidden = true;
    calculatorSection.hidden = false;
    document.getElementById("userArea").hidden = false;

    document.getElementById("userName").textContent = username;

    window.scrollTo(0, 0);

}

// LOGOUT
document.getElementById("logoutButton").addEventListener("click", function() {

    showPopup(
        "Logout",
        "Apakah Anda yakin ingin keluar dari akun?",
        "success",
        function() {

            localStorage.removeItem("gradeCalcSession");

            calculatorSection.hidden = true;
            authSection.hidden = false;
            document.getElementById("userArea").hidden = true;

            authForm.reset();
            gradeForm.reset();

            window.scrollTo(0, 0);

        }
    );

});

// CHECK LOGIN SESSION
function checkSession() {

    const username = localStorage.getItem("gradeCalcSession");

    if (!username) return;

    const accounts = JSON.parse(localStorage.getItem("gradeCalcAccounts") || "[]");

    const accountExists = accounts.some(account =>
        account.username === username
    );

    if (accountExists) {
        showCalculator(username);
    } else {
        localStorage.removeItem("gradeCalcSession");
    }

}

// GRADE CALCULATOR
gradeForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const nim = document.getElementById("studentNim").value.trim();

    const tugas = Number(document.getElementById("assignment").value);
    const uts = Number(document.getElementById("uts").value);
    const uas = Number(document.getElementById("uas").value);

    const scores = [tugas, uts, uas];

    if (!name || !nim) {

        showPopup("Data Tidak Lengkap", "Nama dan NIM wajib diisi.", "error");
        return;

    }

    if (scores.some(score => !Number.isFinite(score) || score < 0 || score > 100)) {

        showPopup("Nilai Tidak Valid", "Nilai harus berada di antara 0 sampai 100.", "error");
        return;

    }

    // Calculate final score

    const finalScore = (tugas * 0.30) + (uts * 0.30) + (uas * 0.40);

    // Determine grade

    let grade;
    let status;

    if (finalScore >= 80) {
        grade = "A";
        status = "Sangat Baik";
    } else if (finalScore >= 70) {
        grade = "B";
        status = "Baik";
    } else if (finalScore >= 60) {
        grade = "C";
        status = "Cukup";
    } else if (finalScore >= 50) {
        grade = "D";
        status = "Kurang";
    } else {
        grade = "E";
        status = "Sangat Kurang";
    }

    // Display result

    document.getElementById("resultName").textContent = name;
    document.getElementById("resultNim").textContent = "NIM: " + nim;

    document.getElementById("finalScore").textContent = finalScore.toFixed(2);
    document.getElementById("gradeLetter").textContent = grade;
    document.getElementById("gradeStatus").textContent = status;

    document.getElementById("passStatus").textContent =
        finalScore >= 50 ? "Lulus" : "Tidak Lulus";

    document.getElementById("resultAssignment").textContent = tugas.toFixed(2);
    document.getElementById("resultUts").textContent = uts.toFixed(2);
    document.getElementById("resultUas").textContent = uas.toFixed(2);

    document.getElementById("emptyResult").hidden = true;
    document.getElementById("resultContent").hidden = false;

    showPopup(
        "Perhitungan Berhasil!",
        "Nilai akhir mahasiswa adalah " + finalScore.toFixed(2) + "."
    );

});

// RESET FORM
gradeForm.addEventListener("reset", function() {

    document.getElementById("resultContent").hidden = true;
    document.getElementById("emptyResult").hidden = false;

});

// PRINT RESULT
document.getElementById("printButton").addEventListener("click", function() {

    window.print();

});

// INITIALIZE
checkSession();