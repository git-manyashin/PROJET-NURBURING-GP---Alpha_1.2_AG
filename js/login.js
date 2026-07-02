
const TRANSLATIONS = {
    en: {
        tagline: "Green Hell Experience",
        title: "Nürburgring<br>Nordschleife",
        desc: "Welcome to the legendary track. Log in to get access to exclusive materials, race simulators, and track day bookings.",
        stat_len: "Track Length",
        stat_cor: "Corners",
        stat_lap: "Lap Record",
        login_title: "Login",
        login_desc: "Enter your racing account details",
        email_ph: "Email Address",
        nick_ph: "Nickname",
        remember: "Remember me",
        help: "Need help?",
        btn: "Start",
        btn_loading: "Loading...",
        err_msg: "Invalid email or nickname!",
        succ_msg: "Login successful! Connecting to control panel...",
        alert_help: "Account recovery is temporarily unavailable",
        watch_live: "Watch Live"
    },
    ru: {
        tagline: "Опыт Зеленого Ада",
        title: "Нюрбургринг<br>Нордшляйфе",
        desc: "Добро пожаловать на легендарную трассу. Войдите, чтобы получить доступ к эксклюзивным материалам, гоночным симуляторам и бронированию трек-дней.",
        stat_len: "Длина трассы",
        stat_cor: "Повороты",
        stat_lap: "Рекорд круга",
        login_title: "Вход",
        login_desc: "Введите данные гоночного аккаунта",
        email_ph: "Адрес Email",
        nick_ph: "Никнейм",
        remember: "Запомнить меня",
        help: "Нужна помощь?",
        btn: "Старт",
        btn_loading: "Загрузка...",
        err_msg: "Неверный email или никнейм!",
        succ_msg: "Успешный вход! Подключение к панели управления...",
        alert_help: "Восстановление аккаунта временно недоступно",
        watch_live: "Смотреть трансляцию"
    },
    fr: {
        tagline: "L'expérience de l'Enfer Vert",
        title: "Nürburgring<br>Nordschleife",
        desc: "Bienvenue sur le circuit légendaire. Connectez-vous pour accéder à des documents exclusifs, des simulateurs de course et la réservation de journées sur circuit.",
        stat_len: "Longueur",
        stat_cor: "Virages",
        stat_lap: "Record du tour",
        login_title: "Connexion",
        login_desc: "Entrez vos identifiants de course",
        email_ph: "Adresse Email",
        nick_ph: "Pseudo",
        remember: "Se souvenir de moi",
        help: "Besoin d'aide ?",
        btn: "Démarrer",
        btn_loading: "Chargement...",
        err_msg: "Email ou pseudo invalide !",
        succ_msg: "Connexion réussie ! Connexion au panneau de contrôle...",
        alert_help: "La récupération de compte est temporairement indisponible",
        watch_live: "Regarder le Live"
    }
};

let currentLang = localStorage.getItem('appLang') || 'en';

function setLanguage(lang) {
    if (!TRANSLATIONS[lang]) return;
    currentLang = lang;
    localStorage.setItem('appLang', lang);
    
    // Update texts
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (TRANSLATIONS[lang][key]) {
            el.innerHTML = TRANSLATIONS[lang][key];
        }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (TRANSLATIONS[lang][key]) {
            el.placeholder = TRANSLATIONS[lang][key];
        }
    });
    
    // Update button text explicitly if not loading
    const btnText = document.getElementById('btnText');
    const submitBtn = document.getElementById('submitBtn');
    if (btnText && submitBtn && !submitBtn.disabled) {
        btnText.innerText = TRANSLATIONS[lang]['btn'];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setLanguage(currentLang);
    
    // Setup help alert with translation
    const helpBtn = document.querySelector('.forgot-pass');
    if(helpBtn) {
        helpBtn.onclick = (e) => {
            e.preventDefault();
            alert(TRANSLATIONS[currentLang]['alert_help']);
        };
    }
});

function handleLogin(event) {
            event.preventDefault();

            const emailInput = document.getElementById('email').value.trim();
            const nicknameInput = document.getElementById('nickname').value.trim();
            const submitBtn = document.getElementById('submitBtn');
            const btnSpinner = document.getElementById('btnSpinner');
            const btnText = document.getElementById('btnText');
            const errorAlert = document.getElementById('errorAlert');
            const successAlert = document.getElementById('successAlert');

            // Hide previous alerts
            errorAlert.style.display = 'none';
            successAlert.style.display = 'none';

            // Show loading spinner
            btnSpinner.style.display = 'inline-block';
            btnText.innerText = TRANSLATIONS[currentLang]['btn_loading'];
            submitBtn.disabled = true;

            // Simulate server authentication delay
            setTimeout(() => {
                btnSpinner.style.display = 'none';
                btnText.innerText = TRANSLATIONS[currentLang]['btn'];
                submitBtn.disabled = false;

                // Simple check for simulation
                if (emailInput.includes('@') && nicknameInput.length >= 2) {
                    successAlert.style.display = 'flex';

                    // Save to local storage
                    localStorage.setItem('userEmail', emailInput);
                    localStorage.setItem('userNickname', nicknameInput);

                    // Redirect to scene
                    setTimeout(() => {
                        window.location.href = 'scene.html';
                    }, 800);
                } else {
                    errorAlert.style.display = 'flex';
                }
            }, 1500);
        }

// Live stream modal logic
window.openLiveVideo = function() {
    const modal = document.getElementById('videoModal');
    const iframe = document.getElementById('ytIframe');
    iframe.src = "https://www.youtube.com/embed/nlLZfNIqF8M?autoplay=1";
    modal.classList.add('active');
}

window.closeLiveVideo = function() {
    const modal = document.getElementById('videoModal');
    const iframe = document.getElementById('ytIframe');
    modal.classList.remove('active');
    setTimeout(() => {
        iframe.src = "";
    }, 300); // clear src after fade out to stop audio
}
