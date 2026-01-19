// Main application controller

// Initialize app on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initState();
    initRouter();
});

// Page initialization functions (called by router)

function initLoginPage() {
    const form = document.getElementById('loginForm');
    const errorDiv = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const submitBtn = document.getElementById('submitBtn');

        // Clear previous errors
        errorDiv.classList.add('hidden');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Logging in...';

        const result = await login(username, password);

        if (result.success) {
            updateState('authToken', result.data.token);
            navigateTo('register');
        } else {
            errorDiv.textContent = result.error || 'Invalid credentials';
            errorDiv.classList.remove('hidden');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    });
}

function initRegisterPage() {
    const form = document.getElementById('registerForm');
    const errorDiv = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Collect form data
        const formData = {
            name: document.getElementById('name').value,
            age: parseInt(document.getElementById('age').value),
            gender: document.querySelector('input[name="gender"]:checked')?.value,
            symptoms: Array.from(document.querySelectorAll('input[name="symptoms"]:checked')).map(cb => cb.value),
            duration: document.getElementById('duration').value
        };

        // Validation
        if (!formData.name || !formData.age || !formData.gender || !formData.duration) {
            errorDiv.textContent = 'Please fill in all required fields';
            errorDiv.classList.remove('hidden');
            return;
        }

        if (formData.age < 0 || formData.age > 120) {
            errorDiv.textContent = 'Please enter a valid age';
            errorDiv.classList.remove('hidden');
            return;
        }

        errorDiv.classList.add('hidden');
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Registering...';

        const result = await registerPatient(formData);

        if (result.success) {
            updateState('patientId', result.data.patient_id);
            updateState('patientData', formData);
            navigateTo('upload');
        } else {
            errorDiv.textContent = result.error || 'Registration failed';
            errorDiv.classList.remove('hidden');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Continue';
        }
    });
}

function initUploadPage() {
    const fileInput = document.getElementById('imageFile');
    const preview = document.getElementById('imagePreview');
    const uploadBtn = document.getElementById('uploadBtn');
    const resultDiv = document.getElementById('resultDiv');
    const continueBtn = document.getElementById('continueBtn');
    const errorDiv = document.getElementById('errorMessage');

    let selectedFile = null;

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            selectedFile = file;
            const reader = new FileReader();
            reader.onload = (e) => {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                preview.classList.remove('hidden');
                uploadBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        }
    });

    uploadBtn.addEventListener('click', async () => {
        if (!selectedFile) return;

        errorDiv.classList.add('hidden');
        uploadBtn.disabled = true;
        uploadBtn.innerHTML = '<span class="loading"></span> Processing...';

        const result = await uploadImage(selectedFile);

        if (result.success) {
            const imageResult = {
                prediction: result.data.prediction,
                confidence: result.data.confidence
            };

            updateState('imageResult', imageResult);

            // Display result
            const predictionText = imageResult.prediction === 'leprosy'
                ? `AI screening suggests features consistent with leprosy (${Math.round(imageResult.confidence * 100)}% confidence)`
                : `AI screening suggests features not consistent with leprosy (${Math.round(imageResult.confidence * 100)}% confidence)`;

            document.getElementById('predictionText').textContent = predictionText;
            resultDiv.classList.remove('hidden');
            continueBtn.classList.remove('hidden');
            uploadBtn.classList.add('hidden');
        } else {
            errorDiv.textContent = result.error || 'Upload failed';
            errorDiv.classList.remove('hidden');
            uploadBtn.disabled = false;
            uploadBtn.innerHTML = 'Upload and Analyze';
        }
    });

    continueBtn.addEventListener('click', () => {
        navigateTo('clinical');
    });
}

function initClinicalPage() {
    const form = document.getElementById('clinicalForm');
    const errorDiv = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = {
            nerve_involvement: document.querySelector('input[name="nerve_involvement"]:checked')?.value === 'yes',
            sensory_loss: document.querySelector('input[name="sensory_loss"]:checked')?.value === 'yes',
            slit_skin_smear: document.querySelector('input[name="slit_skin_smear"]:checked')?.value
        };

        // Validation
        if (formData.nerve_involvement === undefined || formData.sensory_loss === undefined || !formData.slit_skin_smear) {
            errorDiv.textContent = 'Please complete all fields';
            errorDiv.classList.remove('hidden');
            return;
        }

        errorDiv.classList.add('hidden');
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Submitting...';

        const result = await submitClinical(formData);

        if (result.success) {
            updateState('clinicalData', formData);
            navigateTo('decision');
        } else {
            errorDiv.textContent = result.error || 'Submission failed';
            errorDiv.classList.remove('hidden');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Continue to Decision Support';
        }
    });
}

function initDecisionPage() {
    loadDecisionSupport();

    document.getElementById('newCaseBtn').addEventListener('click', () => {
        if (confirm('Start a new case? This will clear all current data.')) {
            clearState();
            navigateTo('login');
        }
    });
}

async function loadDecisionSupport() {
    const loadingDiv = document.getElementById('loadingDiv');
    const contentDiv = document.getElementById('decisionContent');
    const errorDiv = document.getElementById('errorMessage');

    // Get all state data
    const patientData = getState('patientData');
    const imageResult = getState('imageResult');
    const clinicalData = getState('clinicalData');

    // Display patient summary
    document.getElementById('patientName').textContent = patientData.name;
    document.getElementById('patientAge').textContent = patientData.age;
    document.getElementById('patientGender').textContent = patientData.gender;

    // Display image result
    const predictionText = imageResult.prediction === 'leprosy'
        ? `Features consistent with leprosy (${Math.round(imageResult.confidence * 100)}% confidence)`
        : `Features not consistent with leprosy (${Math.round(imageResult.confidence * 100)}% confidence)`;
    document.getElementById('imageResultText').textContent = predictionText;

    // Display clinical findings
    document.getElementById('nerveInvolvement').textContent = clinicalData.nerve_involvement ? 'Yes' : 'No';
    document.getElementById('sensoryLoss').textContent = clinicalData.sensory_loss ? 'Yes' : 'No';
    document.getElementById('slitSkinSmear').textContent = clinicalData.slit_skin_smear;

    // Prepare payload for decision API
    const payload = {
        history: `Patient: ${patientData.name}, Age: ${patientData.age}, Gender: ${patientData.gender}. Symptoms: ${patientData.symptoms.join(', ')}. Duration: ${patientData.duration}`,
        image: {
            prediction: imageResult.prediction,
            confidence: imageResult.confidence
        },
        clinical: clinicalData
    };

    // Call decision API
    const result = await getFinalDecision(payload);

    loadingDiv.classList.add('hidden');

    if (result.success) {
        const decision = result.data.clinical_decision_support;
        document.getElementById('aiRecommendations').textContent = decision;
        contentDiv.classList.remove('hidden');
    } else {
        errorDiv.textContent = result.error || 'Failed to generate decision support';
        errorDiv.classList.remove('hidden');
    }
}
