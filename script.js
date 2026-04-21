document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. DATA CV DEFAULT
    // ==========================================
    const defaultProfile = {
        nama: "AGUNG RIFKI ADI SAPUTRA",
        asal: "Jl. Ngarai, Kec. Cimanggis, Kota Depok, Jawa Barat",
        univ: "INSTITUT TEKNOLOGI NASIONAL MALANG",
        jurusan: "S1 Teknik Sipil (IPK 3.19)",
        tahun: "2016 - 2020",
        wa: "+62 823 4016 2443",
        gmail: "agungrifkias@gmail.com",
        tentang: "Saya Agung Rifki Adi Saputra, lulusan Teknik Sipil ITN Malang. Memiliki kemampuan dan menguasai aplikasi 2D Autocad dan 3D Sketchup serta MS Office. Dapat menghitung Volume Bangunan, menghitung RAB dan membaca gambar. Memiliki semangat berkarir sebagai Drafter, Estimator, dan 3D Modeling.",
        foto: "https://via.placeholder.com/300/EFF6FF/1D4ED8?text=AGUNG" // Tema Biru Placeholder
    };

    // ==========================================
    // 2. SISTEM AUTENTIKASI (LOGIN & DAFTAR)
    // ==========================================
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const formLogin = document.getElementById('formLogin');
    const formRegister = document.getElementById('formRegister');
    const loginError = document.getElementById('loginError');
    const regError = document.getElementById('regError');

    const guestElements = document.querySelectorAll('.guest-only');
    const adminElements = document.querySelectorAll('.admin-only');

    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active'); tabRegister.classList.remove('active');
        formLogin.style.display = 'block'; formRegister.style.display = 'none';
        loginError.style.display = 'none'; regError.style.display = 'none';
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active'); tabLogin.classList.remove('active');
        formRegister.style.display = 'block'; formLogin.style.display = 'none';
        loginError.style.display = 'none'; regError.style.display = 'none';
    });

    function checkSession() {
        const activeUser = localStorage.getItem('civil_session_rb');
        
        if (activeUser) {
            guestElements.forEach(el => el.style.display = 'none');
            adminElements.forEach(el => el.style.display = 'block');
        } else {
            guestElements.forEach(el => el.style.display = 'block');
            adminElements.forEach(el => el.style.display = 'none');
        }
        initAppData();
    }

    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const pass = document.getElementById('regPass').value;

        let users = JSON.parse(localStorage.getItem('civil_users_rb')) || [];
        
        if (users.find(u => u.email === email)) {
            regError.textContent = "Email ini sudah terdaftar. Silakan Masuk.";
            regError.style.display = 'block';
            return;
        }

        users.push({ name: name, email: email, password: pass });
        localStorage.setItem('civil_users_rb', JSON.stringify(users));
        
        alert("Pendaftaran berhasil! Silakan masuk ke akun Anda.");
        formRegister.reset();
        tabLogin.click();
    });

    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const pass = document.getElementById('loginPass').value;

        let users = JSON.parse(localStorage.getItem('civil_users_rb')) || [];
        const user = users.find(u => u.email === email && u.password === pass);

        if (user) {
            localStorage.setItem('civil_session_rb', user.email);
            formLogin.reset();
            checkSession();
            switchPage('home'); 
        } else {
            loginError.textContent = "Email atau password salah.";
            loginError.style.display = 'block';
        }
    });

    document.getElementById('btnLogout').addEventListener('click', (e) => {
        e.preventDefault();
        if(confirm('Apakah Anda yakin ingin keluar?')) {
            localStorage.removeItem('civil_session_rb');
            checkSession();
            switchPage('home'); 
        }
    });

    // ==========================================
    // 3. SISTEM NAVIGASI DASHBOARD (SPA)
    // ==========================================
    const navLinks = document.querySelectorAll('.nav-links a[data-target], .nav-trigger');
    const pages = document.querySelectorAll('.page');

    function switchPage(targetId) {
        const requiresAuth = ['admin', 'edit-profile'];
        const isLoggedIn = localStorage.getItem('civil_session_rb');

        if (requiresAuth.includes(targetId) && !isLoggedIn) {
            alert('Akses Ditolak. Anda harus login terlebih dahulu.');
            targetId = 'auth'; 
        }

        pages.forEach(page => page.classList.remove('active'));
        document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
        
        const targetPage = document.getElementById(targetId);
        if(targetPage) targetPage.classList.add('active');
        
        const targetNav = document.querySelector(`.nav-links a[data-target="${targetId}"]`);
        if (targetNav) targetNav.classList.add('active');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => { 
            e.preventDefault(); 
            switchPage(link.getAttribute('data-target')); 
        });
    });

    // ==========================================
    // 4. LOGIKA DATA PROFIL & PORTOFOLIO
    // ==========================================
    function initAppData() {
        loadProfileData();
        displayProjects();
    }

    function loadProfileData() {
        const profileData = JSON.parse(localStorage.getItem('civil_profile_rb')) || defaultProfile;
        
        document.getElementById('dashName').textContent = profileData.nama;
        document.getElementById('dashTentang').textContent = profileData.tentang;
        document.getElementById('dashEmailMini').textContent = profileData.gmail;
        document.getElementById('dashWaMini').textContent = profileData.wa;
        document.getElementById('dashLocMini').textContent = profileData.asal.split(',')[0];
        document.getElementById('dashUniv').textContent = profileData.univ;
        document.getElementById('dashJurusan').textContent = profileData.jurusan;
        document.getElementById('dashTahun').textContent = profileData.tahun;
        document.getElementById('dashAvatar').src = profileData.foto;

        document.getElementById('dispNama').textContent = profileData.nama;
        document.getElementById('dispAsal').textContent = profileData.asal;
        document.getElementById('dispGmail').textContent = profileData.gmail;
        document.getElementById('dispWa').textContent = profileData.wa;
        document.getElementById('dispTentang').textContent = profileData.tentang;
        document.getElementById('displayFoto').src = profileData.foto;

        document.getElementById('inpNama').value = profileData.nama;
        document.getElementById('inpAsal').value = profileData.asal;
        document.getElementById('inpUniv').value = profileData.univ;
        document.getElementById('inpJurusan').value = profileData.jurusan;
        document.getElementById('inpTahun').value = profileData.tahun;
        document.getElementById('inpWa').value = profileData.wa;
        document.getElementById('inpGmail').value = profileData.gmail;
        document.getElementById('inpTentang').value = profileData.tentang;
    }

    document.getElementById('formProfile').addEventListener('submit', (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('inpFoto').files[0];
        const currentData = JSON.parse(localStorage.getItem('civil_profile_rb')) || defaultProfile;

        const save = (foto) => {
            const newData = {
                nama: document.getElementById('inpNama').value, 
                asal: document.getElementById('inpAsal').value,
                univ: document.getElementById('inpUniv').value, 
                jurusan: document.getElementById('inpJurusan').value,
                tahun: document.getElementById('inpTahun').value, 
                wa: document.getElementById('inpWa').value,
                gmail: document.getElementById('inpGmail').value, 
                tentang: document.getElementById('inpTentang').value,
                foto: foto
            };
            localStorage.setItem('civil_profile_rb', JSON.stringify(newData));
            alert('Data Profil Berhasil Diperbarui!');
            loadProfileData(); 
            switchPage('profile');
        };

        if(fileInput) {
            const reader = new FileReader();
            reader.onload = e => save(e.target.result); 
            reader.readAsDataURL(fileInput);
        } else { save(currentData.foto); }
    });

    function getProjects() { return JSON.parse(localStorage.getItem('civil_projects_rb')) || []; }

    function displayProjects() {
        const projects = getProjects();
        const grid = document.getElementById('projectGrid');
        const isLoggedIn = localStorage.getItem('civil_session_rb');
        
        grid.innerHTML = '';
        document.getElementById('statTotalProyek').textContent = projects.length; 

        if (projects.length === 0) {
            grid.innerHTML = `<div style="grid-column: 1/-1; padding: 40px; background: white; border: 1px dashed var(--border-color); border-radius: var(--radius); text-align: center; color: var(--text-muted);">Belum ada portofolio yang diunggah.</div>`;
            return;
        }

        projects.forEach((proj, i) => {
            const deleteBtn = isLoggedIn ? `<button onclick="deleteProject(${i})" class="btn-danger-outline w-100 mt-3">Hapus Data</button>` : '';

            grid.innerHTML += `
                <div class="project-card">
                    <img src="${proj.image}" class="project-img">
                    <div class="project-body">
                        <span class="badge-primary mb-2">${proj.type}</span>
                        <h4 class="font-bold text-dark text-lg mb-1">${proj.name}</h4>
                        <p class="text-sm text-muted font-medium mb-2">🛠 ${proj.software}</p>
                        <p class="text-sm text-muted line-clamp-3">${proj.description}</p>
                        ${deleteBtn}
                    </div>
                </div>
            `;
        });
    }

    document.getElementById('projectForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const file = document.getElementById('projectImage').files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const projects = getProjects();
                projects.unshift({
                    name: document.getElementById('projectName').value,
                    type: document.getElementById('projectType').value,
                    software: document.getElementById('projectSoftware').value,
                    description: document.getElementById('projectDesc').value,
                    image: e.target.result
                });
                localStorage.setItem('civil_projects_rb', JSON.stringify(projects));
                document.getElementById('projectForm').reset();
                displayProjects();
                alert('Proyek berhasil ditambahkan!');
                switchPage('portfolio');
            };
            reader.readAsDataURL(file);
        }
    });

    window.deleteProject = function(index) {
        if(confirm('Hapus proyek ini dari galeri?')) {
            const projects = getProjects();
            projects.splice(index, 1);
            localStorage.setItem('civil_projects_rb', JSON.stringify(projects));
            displayProjects();
        }
    };

    checkSession();
});