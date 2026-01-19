// Backend API integration

const API_BASE_URL = 'http://localhost:8000';

// Helper function for API calls
async function apiCall(endpoint, method = 'GET', body = null, isFormData = false) {
    const options = {
        method,
        headers: {}
    };

    if (body && !isFormData) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    } else if (body && isFormData) {
        options.body = body;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || data.error || 'API request failed');
        }

        return { success: true, data };
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, error: error.message };
    }
}

// Auth API
async function login(username, password) {
    return await apiCall('/auth/login', 'POST', { username, password });
}

// Patient API
async function registerPatient(patientData) {
    return await apiCall('/patient/register', 'POST', patientData);
}

// Image API
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    return await apiCall('/image/upload', 'POST', formData, true);
}

// Clinical API
async function submitClinical(clinicalData) {
    return await apiCall('/clinical/submit', 'POST', clinicalData);
}

// Decision API
async function getFinalDecision(payload) {
    return await apiCall('/decision/final', 'POST', payload);
}
