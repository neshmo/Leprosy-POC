// State management using sessionStorage

const STATE_KEY = 'leprosyAI_state';

// Initialize state
function initState() {
    const state = loadState();
    if (!state) {
        saveState({
            authToken: null,
            patientId: null,
            patientData: null,
            imageResult: null,
            clinicalData: null
        });
    }
}

// Load state from sessionStorage
function loadState() {
    try {
        const stateStr = sessionStorage.getItem(STATE_KEY);
        return stateStr ? JSON.parse(stateStr) : null;
    } catch (error) {
        console.error('Error loading state:', error);
        return null;
    }
}

// Save state to sessionStorage
function saveState(state) {
    try {
        sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (error) {
        console.error('Error saving state:', error);
    }
}

// Update specific state field
function updateState(field, value) {
    const state = loadState() || {};
    state[field] = value;
    saveState(state);
}

// Get specific state field
function getState(field) {
    const state = loadState();
    return state ? state[field] : null;
}

// Clear all state
function clearState() {
    sessionStorage.removeItem(STATE_KEY);
    initState();
}

// Check if user is authenticated
function isAuthenticated() {
    return !!getState('authToken');
}

// Check if patient is registered
function hasPatient() {
    return !!getState('patientId');
}

// Check if image is uploaded
function hasImageResult() {
    return !!getState('imageResult');
}

// Check if clinical data is submitted
function hasClinicalData() {
    return !!getState('clinicalData');
}
