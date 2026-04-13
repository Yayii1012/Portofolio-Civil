document.addEventListener('DOMContentLoaded', () => {

    // 1. SISTEM AUTENTIKASI (Sama seperti sebelumnya)
    const authGate = document.getElementById('authGate');
    const mainApp = document.getElementById('mainApp');
    const formSetup = document.getElementById('formSetup');
    const formLogin = document.getElementById('formLogin');
    const loginError = document.getElementById('loginError');

    function checkAuthStatus() {
        const creds = localStorage.getItem('civil_sys_creds');
        if (!creds) {
            formSetup.style.display = 'block'; formLogin.style.display = 'none';
            document.getElementById('authSubtitle').textContent = "SYSTEM DEPLOYMENT: SETUP REQUIRED";
        } else {
            formSetup.style.display = 'none'; formLogin.style.display = 'block';
            document.getElementById('authSubtitle').textContent = "AWAITING ADMIN AUTHORIZATION";
        }
    }

    formSetup.addEventListener('submit', (e) => {
        e.preventDefault();
        localStorage.setItem('civil_sys_creds', JSON.stringify({ 
            username: document.getElementById('setupUser').value, 
            password: document.getElementById('setupPass').value 
        }));
        localStorage.setItem('civil_failed_attempts', '0');
        alert("SYSTEM MSG: Kredensial berhasil dibuat.");
        formSetup.reset(); checkAuthStatus();
    });

    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputUser = document.getElementById('loginUser').value;
        const inputPass = document.getElementById('loginPass').value;
        const storedCreds = JSON.parse(localStorage.getItem('civil_sys_creds'));
        let fails = parseInt(localStorage.getItem('civil_failed_attempts') || '0');

        if (inputUser === storedCreds.username && inputPass === storedCreds.password) {
            localStorage.setItem('civil_failed_attempts', '0');
            loginError.style.display = 'none'; authGate.style.display = 'none'; mainApp.style.display = 'block';
            
            // Inisialisasi Data setelah Login Berhasil
            loadProfileData();
            displayProjects();
            startTypewriter(); // Panggil animasi ngetik
            addTerminalLog("Admin authenticated. Welcome back.");
        } else {
            fails += 1; localStorage.setItem('civil_failed_attempts', fails.toString());
            loginError.style.display = 'block';
            loginError.innerHTML = `ACCESS DENIED.<br>Attempts remaining: ${3 - fails > 0 ? 3 - fails : 0}`;
            if (fails >= 3) {
                document.getElementById('btnForgot').style.display = 'block';
                loginError.innerHTML = "SYSTEM LOCKED. Silakan override sistem.";
            }
        }
    });

    document.getElementById('btnForgot').addEventListener('click', () => {
        if(confirm("WARNING: Reset kredensial?")) {
            localStorage.removeItem('civil_sys_creds'); localStorage.setItem('civil_failed_attempts', '0');
            document.getElementById('btnForgot').style.display = 'none'; loginError.style.display = 'none';
            formLogin.reset(); checkAuthStatus();
        }
    });

    document.getElementById('btnLogout').addEventListener('click', (e) => {
        e.preventDefault(); mainApp.style.display = 'none'; authGate.style.display = 'flex';
        formLogin.reset(); checkAuthStatus();
    });

    checkAuthStatus();

    // 2. SISTEM NAVIGASI
    const navLinks = document.querySelectorAll('.nav-links a[data-target], .nav-trigger');
    const pages = document.querySelectorAll('.page');

    function switchPage(targetId) {
        pages.forEach(page => page.classList.remove('active'));
        document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
        const targetNav = document.querySelector(`.nav-links a[data-target="${targetId}"]`);
        if (targetNav) targetNav.classList.add('active');
        window.scrollTo(0,0);
        
        // Trigger animasi ulang jika balik ke home
        if(targetId === 'home') {
            document.querySelectorAll('.reveal-anim').forEach(el => {
                el.style.animation = 'none';
                el.offsetHeight; /* trigger reflow */
                el.style.animation = null; 
            });
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => { e.preventDefault(); switchPage(link.getAttribute('data-target')); });
    });


    // 3. EFEK ANIMASI TEXT (Beranda)
    const typeTarget = document.getElementById('typewriterText');
    const phrases = ["WELCOME TO CIVIL.OS", "INITIALIZING DATABASE...", "SYSTEM RENDER ENGINE READY"];
    let phraseIndex = 0; let charIndex = 0; let isDeleting = false;

    function startTypewriter() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            typeTarget.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typeTarget.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let typingSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentPhrase.length) {
            typingSpeed = 2000; // Jeda sebelum menghapus
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500;
        }

        setTimeout(startTypewriter, typingSpeed);
    }

    // Fungsi Update Terminal Palsu
    function addTerminalLog(msg) {
        const termBody = document.getElementById('terminalLog');
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        termBody.innerHTML += `<p>[${time}] > ${msg}</p>`;
        termBody.scrollTop = termBody.scrollHeight; // Auto scroll ke bawah
    }


    // 4. MANAJEMEN DATA (PROFIL DOSSIER & PORTOFOLIO)
    const defaultProfile = {
        nama: "ADMIN_CIVIL", asal: "JAKARTA, ID", univ: "INSTITUT TEKNOLOGI", jurusan: "TEKNIK SIPIL", tahun: "2026",
        wa: "-", gmail: "-", ig: "-", foto: "https://via.placeholder.com/300/0d1320/06b6d4?text=NO_SIGNAL"
    };

    function loadProfileData() {
        const profileData = JSON.parse(localStorage.getItem('civil_profile_v4')) || defaultProfile;
        
        // Update DOSSIER BERANDA (Info User)
        document.getElementById('dashName').textContent = profileData.nama.toUpperCase();
        document.getElementById('dashLoc').textContent = profileData.asal.toUpperCase();
        document.getElementById('dashEdu').textContent = profileData.univ.toUpperCase();
        document.getElementById('dashAvatar').src = profileData.foto;

        // Update Halaman Detail Profil & Form
        const fields = ['Nama', 'Asal', 'Univ', 'Jurusan', 'Tahun', 'Wa', 'Gmail', 'Ig'];
        fields.forEach(field => {
            const key = field.toLowerCase();
            document.getElementById(`disp${field}`).textContent = profileData[key];
            document.getElementById(`inp${field}`).value = profileData[key];
        });
        document.getElementById('displayFoto').src = profileData.foto;
    }

    document.getElementById('formProfile').addEventListener('submit', (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('inpFoto').files[0];
        const currentData = JSON.parse(localStorage.getItem('civil_profile_v4')) || defaultProfile;

        const save = (foto) => {
            const newData = {
                nama: document.getElementById('inpNama').value, asal: document.getElementById('inpAsal').value,
                univ: document.getElementById('inpUniv').value, jurusan: document.getElementById('inpJurusan').value,
                tahun: document.getElementById('inpTahun').value, wa: document.getElementById('inpWa').value,
                gmail: document.getElementById('inpGmail').value, ig: document.getElementById('inpIg').value,
                foto: foto
            };
            localStorage.setItem('civil_profile_v4', JSON.stringify(newData));
            addTerminalLog("User profile parameters updated.");
            loadProfileData(); switchPage('home'); // Pindah ke home agar efek terlihat
        };

        if(fileInput) {
            const reader = new FileReader();
            reader.onload = e => save(e.target.result); reader.readAsDataURL(fileInput);
        } else { save(currentData.foto); }
    });

    // PORTFOLIO LOGIC
    function getProjects() { return JSON.parse(localStorage.getItem('civil_projects_v4')) || []; }

    function displayProjects() {
        const projects = getProjects();
        const grid = document.getElementById('projectGrid');
        grid.innerHTML = '';
        document.getElementById('statTotalProyek').textContent = projects.length; // Update Stats Beranda

        if (projects.length === 0) {
            grid.innerHTML = `<div style="grid-column: 1/-1; padding: 30px; border: 1px dashed #334155; text-align: center;">DATABASE EMPTY. NO PROJECTS DETECTED.</div>`;
            return;
        }

        projects.forEach((proj, i) => {
            grid.innerHTML += `
                <div class="bento-box" style="padding:15px;">
                    <img src="${proj.image}" style="width:100%; height:200px; object-fit:cover; margin-bottom:15px; border:1px solid #1e293b;">
                    <span class="sys-tag">${proj.type}</span>
                    <h4 style="margin:10px 0; color:#fff;">${proj.name}</h4>
                    <p style="color:var(--text-muted); font-size:12px; margin-bottom:15px;">SYS_REQ: ${proj.software}</p>
                    <button onclick="deleteProject(${i})" class="btn-cyber-outline w-100" style="border-color:#ef4444; color:#ef4444; padding:8px;">DELETE_RECORD</button>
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
                const newProjName = document.getElementById('projectName').value;
                projects.unshift({
                    name: newProjName,
                    type: document.getElementById('projectType').value,
                    software: document.getElementById('projectSoftware').value,
                    image: e.target.result
                });
                localStorage.setItem('civil_projects_v4', JSON.stringify(projects));
                document.getElementById('projectForm').reset();
                displayProjects();
                
                // Tambah info ke terminal Beranda
                addTerminalLog(`New blueprint uploaded: ${newProjName}`);
                
                switchPage('portfolio');
            };
            reader.readAsDataURL(file);
        }
    });

    window.deleteProject = function(index) {
        if(confirm('SYSTEM WARNING: Hapus data permanen?')) {
            const projects = getProjects();
            addTerminalLog(`Blueprint deleted: ${projects[index].name}`);
            projects.splice(index, 1);
            localStorage.setItem('civil_projects_v4', JSON.stringify(projects));
            displayProjects();
        }
    };
});