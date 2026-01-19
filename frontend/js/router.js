// Client-side router with page validation

const routes = {
    'login': { page: 'pages/login.html', step: 1, requiresAuth: false },
    'register': { page: 'pages/register.html', step: 2, requiresAuth: true },
    'upload': { page: 'pages/upload.html', step: 3, requiresAuth: true, requiresPatient: true },
    'clinical': { page: 'pages/clinical.html', step: 4, requiresAuth: true, requiresPatient: true, requiresImage: true },
    'decision': { page: 'pages/decision.html', step: 5, requiresAuth: true, requiresPatient: true, requiresImage: true, requiresClinical: true }
};

let currentRoute = null;

// Initialize router
function initRouter() {
    // Handle hash changes
    window.addEventListener('hashchange', handleRoute);

    // Handle initial load
    handleRoute();
}

// Handle route changes
async function handleRoute() {
    let hash = window.location.hash.slice(1) || 'login';

    // Validate route
    const validatedRoute = validateRoute(hash);

    if (validatedRoute !== hash) {
        window.location.hash = validatedRoute;
        return;
    }

    currentRoute = validatedRoute;
    await loadPage(validatedRoute);
    updateProgress(routes[validatedRoute].step);
}

// Validate route based on state
function validateRoute(route) {
    if (!routes[route]) {
        return 'login';
    }

    const routeConfig = routes[route];

    // Check authentication
    if (routeConfig.requiresAuth && !isAuthenticated()) {
        return 'login';
    }

    // Check patient registration
    if (routeConfig.requiresPatient && !hasPatient()) {
        return 'register';
    }

    // Check image upload
    if (routeConfig.requiresImage && !hasImageResult()) {
        return 'upload';
    }

    // Check clinical data
    if (routeConfig.requiresClinical && !hasClinicalData()) {
        return 'clinical';
    }

    return route;
}

// Load page content
async function loadPage(route) {
    const contentArea = document.getElementById('contentArea');
    const routeConfig = routes[route];

    try {
        const response = await fetch(routeConfig.page);
        const html = await response.text();
        contentArea.innerHTML = html;

        // Initialize page-specific logic
        initPageLogic(route);
    } catch (error) {
        console.error('Error loading page:', error);
        contentArea.innerHTML = '<div class="message message-error">Error loading page. Please refresh.</div>';
    }
}

// Update progress indicator
function updateProgress(currentStep) {
    const steps = document.querySelectorAll('.progress-step');

    steps.forEach((step, index) => {
        const stepNumber = index + 1;
        step.classList.remove('active', 'completed');

        if (stepNumber < currentStep) {
            step.classList.add('completed');
        } else if (stepNumber === currentStep) {
            step.classList.add('active');
        }
    });
}

// Navigate to route
function navigateTo(route) {
    window.location.hash = route;
}

// Initialize page-specific logic
function initPageLogic(route) {
    switch (route) {
        case 'login':
            initLoginPage();
            break;
        case 'register':
            initRegisterPage();
            break;
        case 'upload':
            initUploadPage();
            break;
        case 'clinical':
            initClinicalPage();
            break;
        case 'decision':
            initDecisionPage();
            break;
    }
}
