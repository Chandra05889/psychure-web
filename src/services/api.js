/**
 * API Service Layer — connects to FastAPI backend at http://localhost:8052
 * Vite proxies /api/* to port 8052
 */

const getToken = () => localStorage.getItem('psychatric_token');

const jsonHeaders = (auth = false) => {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const multipartHeaders = (auth = false) => {
  const headers = {};
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const fetchWithTimeout = async (resource, options = {}) => {
  const { timeout = 15000 } = options; // Match iOS 15s timeout
  
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  const response = await fetch(resource, {
    ...options,
    signal: controller.signal
  });
  clearTimeout(id);
  return response;
};

const request = async (path, options = {}, retries = 1) => {
  try {
    const res = await fetchWithTimeout(path, options);
    
    let body = {};
    let rawText = '';
    try {
      rawText = await res.text();
      body = rawText ? JSON.parse(rawText) : {};
    } catch (e) {
      console.error('Failed to parse JSON:', e);
    }

    if (res.status === 401) {
      localStorage.removeItem('psychatric_token');
      localStorage.removeItem('psychatric_user');
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
         window.location.href = '/login';
      }
      return { 
        status: 'error', 
        message: body.message || 'Unauthorized',
        errorCode: body.errorCode || 'UNAUTHORIZED'
      };
    }
    
    if (res.status === 204) return { status: 'success', data: null };
    
    if (!res.ok) {
       return { 
         status: 'error', 
         message: body.detail || body.message || `Request failed (${res.status})`,
         errorCode: body.errorCode || 'SERVER_ERROR',
         detail: body.detail
       };
    }

    // iOS logic: Try unwrapping from "data" envelope, else return body
    return { 
      status: 'success', 
      data: body.data !== undefined ? body.data : body 
    };
  } catch (err) {
    if (retries > 0 && (err.name === 'AbortError' || err.message.includes('NetworkError'))) {
       return request(path, options, retries - 1);
    }
    return { 
      status: 'error', 
      message: 'Network error: Server unreachable at http://localhost:8052',
      errorCode: 'NETWORK_ERROR'
    };
  }
};

// ─── Authentication ───────────────────────────────────────────
export const login = (email, password) =>
  request('/api/v1/auth/login', {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ email, password }),
  });

export const register = (userData) =>
  request('/api/v1/auth/register', {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify(userData),
  });

export const forgotPassword = (email) =>
  request('/api/v1/auth/forgot-password', {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ email }),
  });

export const resetPassword = (email, code, password) =>
  request('/api/v1/auth/reset-password', {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ email, code, new_password: password }),
  });

// Simplified reset: Email → New Password (no OTP step)
export const resetPasswordDirect = (email, newPassword) =>
  request('/api/v1/auth/reset-password-direct', {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({ email, new_password: newPassword }),
  });



// ─── User Profile ─────────────────────────────────────────────
export const getCurrentUser = () =>
  request('/api/v1/users/me', {
    headers: jsonHeaders(true),
  });

export const updateProfile = (profileData) =>
  request('/api/v1/users/me', {
    method: 'PUT',
    headers: jsonHeaders(true),
    body: JSON.stringify(profileData),
  });

export const getPatientDashboard = () =>
  request('/api/v1/users/dashboard/patient', {
    headers: jsonHeaders(true),
  });

export const getDoctorDashboard = () =>
  request('/api/v1/users/dashboard/doctor', {
    headers: jsonHeaders(true),
  });

export const getPatientActivity = () =>
  request('/api/v1/users/dashboard/patient-activity', {
    headers: jsonHeaders(true),
  });


// ─── Patients & Assignment System ─────────────────────────────
export const getAllPatients = () =>
  request('/api/v1/users/patients/all', { // Match iOS: /users/patients/all
    headers: jsonHeaders(true),
  });

export const getUnassignedPatients = () =>
  request('/api/v1/users/patients/unassigned', {
    headers: jsonHeaders(true),
  });

export const acceptPatient = (patientId) =>
  request(`/api/v1/relationships/accept-patient/${patientId}`, {
    method: 'POST',
    headers: jsonHeaders(true),
  });

export const completeTreatment = (patientId) =>
  request(`/api/v1/relationships/complete-treatment/${patientId}`, {
    method: 'POST',
    headers: jsonHeaders(true),
  });

export const getAssignedDoctor = () =>
  request('/api/v1/users/assigned-doctor', {
    headers: jsonHeaders(true),
  });

// ─── Medications ─────────────────────────────────────────────
export const getMyMedications = () =>
  request('/api/v1/medications/me', { // Match iOS: /medications/me
    headers: jsonHeaders(true),
  });

export const getAllMedicationsByDoctor = () =>
  request('/api/v1/medications/all', { // Match iOS: /medications/all
    headers: jsonHeaders(true),
  });

export const getPatientMedications = (patientId) =>
  request(`/api/v1/medications/patient/${patientId}`, {
    headers: jsonHeaders(true),
  });

export const prescribeMedications = (patientId, medications) =>
  request('/api/v1/medications/prescribe', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify({ patient_id: patientId, medications }),
  });

export const markMedicationTaken = (medId) =>
  request(`/api/v1/medications/${medId}/mark-taken`, {
    method: 'PUT',
    headers: jsonHeaders(true),
  });

export const markMedicationNotTaken = (medId) =>
  request(`/api/v1/medications/${medId}/mark-not-taken`, {
    method: 'PUT',
    headers: jsonHeaders(true),
  });

export const deleteMedication = (id) =>
  request(`/api/v1/medications/${id}`, {
    method: 'DELETE',
    headers: jsonHeaders(true),
  });

export const getTreeLevel = () =>
  request('/api/v1/medications/tree-level', {
    headers: jsonHeaders(true),
  });

// ─── Videos ──────────────────────────────────────────────────
export const getAllVideos = () =>
  request('/api/v1/videos/all', { // Match iOS: /videos/all
    headers: jsonHeaders(true),
  });

export const getMyVideos = () =>
  request('/api/v1/videos/patient/me', { // Match iOS: /videos/patient/me
    headers: jsonHeaders(true),
  });

export const uploadVideoFile = (formData) =>
  request('/api/v1/videos/upload', {
    method: 'POST',
    headers: multipartHeaders(true),
    body: formData,
  });

export const addVideoByUrl = (videoData) =>
  request('/api/v1/videos/add-url', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify(videoData),
  });

export const deleteVideo = (videoId) =>
  request(`/api/v1/videos/${videoId}`, {
    method: 'DELETE',
    headers: jsonHeaders(true),
  });

// ─── Tests ───────────────────────────────────────────────────
export const getMyTestResults = () =>
  request('/api/v1/test-results/me', { // Match iOS: /test-results/me
    headers: jsonHeaders(true),
  });

export const getAllTestResults = () =>
  request('/api/v1/test-results/all', {
    headers: jsonHeaders(true),
  });

export const getPatientTestResults = (patientId) =>
  request(`/api/v1/test-results/patient/${patientId}`, {
    headers: jsonHeaders(true),
  });

export const submitTestResult = (testData) =>
  request('/api/v1/test-results/submit', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify(testData),
  });

export const assignTest = (patientId, testName, testType = 'psychometric') =>
  request('/api/v1/test-results/assign', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify({ patient_id: patientId, test_name: testName, test_type: testType }),
  });

export const getAssignedTests = () =>
  request('/api/v1/test-results/assigned', {
    headers: jsonHeaders(true),
  });


// ─── Relationships ───────────────────────────────────────────
export const getMyDoctors = () =>
  request('/api/v1/relationships/my-doctors', {
    headers: jsonHeaders(true),
  });

export const getPrimaryDoctor = (patientId) =>
  request(`/api/v1/relationships/doctor/${patientId}`, {
    headers: jsonHeaders(true),
  });

// ─── Recommendations (Advice) ────────────────────────────────
export const getInbox = () =>
  request('/api/v1/messaging/inbox', {
    headers: jsonHeaders(true),
  });

export const getSentMessages = () =>
  request('/api/v1/messaging/sent', {
    headers: jsonHeaders(true),
  });

export const sendDoctorMessage = (msgData) =>
  request('/api/v1/messaging/send', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify(msgData),
  });

export const deleteMessage = (msgId) =>
  request(`/api/v1/messaging/${msgId}`, {
    method: 'DELETE',
    headers: jsonHeaders(true),
  });

// ─── Analytics ───────────────────────────────────────────────
export const getPatientRecovery = (patientId) =>
  request(`/api/v1/analytics/${patientId}`, {
    headers: jsonHeaders(true),
  });

// ─── Recommendations (Advice) ────────────────────────────────
export const getMyRecommendations = () =>
  request('/api/v1/recommendations/mine', {
    headers: jsonHeaders(true),
  });

export const getSentRecommendations = () =>
  request('/api/v1/recommendations/sent', {
    headers: jsonHeaders(true),
  });

export const sendRecommendation = (recData) =>
  request('/api/v1/recommendations/send', {
    method: 'POST',
    headers: jsonHeaders(true),
    body: JSON.stringify(recData),
  });

export const deleteRecommendation = (recId) =>
  request(`/api/v1/recommendations/${recId}`, {
    method: 'DELETE',
    headers: jsonHeaders(true),
  });

// ─── Helper for static files ─────────────────────────────────
export const getImageUrl = (filename) => {
  if (!filename) return null;
  if (filename.startsWith('http')) return filename;
  return `http://localhost:8052/profile-images/${filename}`;
};

export const getVideoUrl = (filename) => {
  if (!filename) return null;
  if (filename.startsWith('http')) return filename;
  const safePath = filename.startsWith('/') ? filename.substring(1) : filename;
  // If it doesn't already start with videos/, add it
  const finalPath = safePath.startsWith('videos/') ? safePath : `videos/${safePath}`;
  return `http://localhost:8052/${finalPath}`;
};
