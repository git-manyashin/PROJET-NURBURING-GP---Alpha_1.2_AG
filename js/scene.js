/**
 * Project Nurburgring GP - Main Scene Logic
 * Handles authentication, UI interactions, custom A-Frame components, and rendering settings.
 */

// ==================================================
// Authentication & UI Logic
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
const CONFIG = {
    TOTAL_CARS: 8,
    LOADING_SCREEN_DELAY_MS: 4000,
    LOADING_SCREEN_FADE_MS: 800
};

    const userEmail = localStorage.getItem('userEmail');
    const userNickname = localStorage.getItem('userNickname');

    // Redirect to login page if credentials are missing
    if (!userEmail || !userNickname) {
        window.location.href = 'index.html';
        return;
    }

    // Display the player's nickname on the HUD
    const nicknameEl = document.getElementById('player-nickname');
    if (nicknameEl) {
        nicknameEl.innerText = userNickname.toUpperCase();
    }

    // Handle logout action
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userNickname');
            window.location.href = 'index.html';
        });
    }

    // Track which cars the player has explored
    const exploredCars = new Set();
    const totalCars = CONFIG.TOTAL_CARS;
    const counterEl = document.getElementById('explore-counter');
    const sceneEl = document.querySelector('a-scene');

    function setupCarTracking() {
        const carModels = document.querySelectorAll('.interactive-car');
        carModels.forEach(car => {
            const targetId = car.getAttribute('car-ui-target');
            const uiEntity = document.querySelector(targetId);

            if (uiEntity) {
                // Initialize pop-up animations for the car info panel
                uiEntity.setAttribute('scale', '0 0 0');
                uiEntity.setAttribute('animation__open', 'property: scale; to: 1 1 1; dur: 400; startEvents: openUI; easing: easeOutElastic');
                uiEntity.setAttribute('animation__close', 'property: scale; to: 0 0 0; dur: 200; startEvents: closeUI; easing: easeInQuad');

                // Setup closing logic when the info panel is clicked
                const plane = uiEntity.querySelector('.interactive-ui');
                if (plane) {
                    plane.addEventListener('click', (e) => {
                        e.stopPropagation(); // Prevent the click event from bubbling down to the car model
                        uiEntity.emit('closeUI');
                    });
                }

                // Setup opening logic when the car is clicked
                car.addEventListener('click', function () {
                    uiEntity.emit('openUI');

                    // Register the car as explored
                    const carId = this.getAttribute('src');
                    if (!exploredCars.has(carId)) {
                        exploredCars.add(carId);
                        counterEl.innerText = `Cars explored: ${exploredCars.size} / ${totalCars}`;

                        // Change counter color to green when all cars are explored
                        if (exploredCars.size === totalCars) {
                            counterEl.style.color = '#ff003c'; // Highlight when complete
                        }
                    }
                });
            }
        });
    }

    // Initialize car tracking once the scene is fully loaded
    if (sceneEl.hasLoaded) {
        setupCarTracking();
    } else {
        sceneEl.addEventListener('loaded', setupCarTracking);
    }

    // ==================================================
    // Loading Screen Logic
    // ==================================================
    const loadingScreen = document.getElementById('loading-screen');

    function hideLoadingScreen() {
        if (loadingScreen) {
            // Artificial delay (4 seconds) to ensure the GPU has fully compiled textures and models
            setTimeout(() => {
                // Start the smooth fade-out CSS transition
                loadingScreen.style.opacity = '0';

                // Wait for the transition to finish (800ms) before removing the element from the flow
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, CONFIG.LOADING_SCREEN_FADE_MS);

            }, CONFIG.LOADING_SCREEN_DELAY_MS); 
        }
    }

    if (sceneEl.hasLoaded) {
        hideLoadingScreen();
    } else {
        sceneEl.addEventListener('loaded', hideLoadingScreen);
    }

    // ==================================================
    // Shadow Quality Settings Logic
    // ==================================================
    const shadowToggleBtn = document.getElementById('shadow-toggle-btn');
    const shadowOptions = document.getElementById('shadow-options');
    const shadowButtons = document.querySelectorAll('.shadow-btn');
    const sunLight = document.getElementById('sun');

    // Toggle dropdown visibility
    if (shadowToggleBtn) {
        shadowToggleBtn.addEventListener('click', () => {
            shadowOptions.style.display = shadowOptions.style.display === 'none' ? 'flex' : 'none';
        });
    }

    // Handle clicks on individual shadow quality options
    shadowButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const res = parseInt(e.target.getAttribute('data-res'));
            const qualityName = e.target.innerText;

            if (sunLight) {
                // 1. Update A-Frame component properties
                sunLight.setAttribute('light', 'shadowMapWidth', res);
                sunLight.setAttribute('light', 'shadowMapHeight', res);

                // 2. THREE.JS internals: Forcefully clear the old shadow map from memory
                const light3D = sunLight.getObject3D('light');
                if (light3D && light3D.shadow && light3D.shadow.map) {
                    light3D.shadow.mapSize.width = res;
                    light3D.shadow.mapSize.height = res;
                    light3D.shadow.map.dispose(); // Destroy old texture in GPU memory to prevent memory leaks
                    light3D.shadow.map = null;    // Force the engine to regenerate the shadow map from scratch
                }
            }

            // Update main button text
            shadowToggleBtn.innerText = `Shadows: ${qualityName} ▼`;

            // Highlight the active button in red, revert others to white
            shadowButtons.forEach(b => b.style.color = 'white');
            e.target.style.color = '#e3000f';

            // Auto-close menu
            shadowOptions.style.display = 'none';
        });
    });
});

