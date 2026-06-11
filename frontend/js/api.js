/**
 * api.js
 * Centralized Axios configuration and API service functions.
 */

const API_BASE_URL = 'http://localhost:3000/api';

// Configure Axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000 // 10 seconds timeout
});

// API Service Object
const StudentAPI = {
    /**
     * Fetch all students with optional filters
     * @param {Object} params - search, domain, status
     */
    getAll: async (params = {}) => {
        try {
            const response = await apiClient.get('/students', { params });
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Fetch a single student by ID
     */
    getById: async (id) => {
        try {
            const response = await apiClient.get(`/students/${id}`);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Create a new student
     */
    create: async (studentData) => {
        try {
            const response = await apiClient.post('/students', studentData);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Update an existing student
     */
    update: async (id, studentData) => {
        try {
            const response = await apiClient.put(`/students/${id}`, studentData);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    },

    /**
     * Delete a student
     */
    delete: async (id) => {
        try {
            const response = await apiClient.delete(`/students/${id}`);
            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }
};

/**
 * Standardize API errors for the frontend
 */
function handleApiError(error) {
    if (error.response) {
        // Server responded with a status other than 200 range
        return {
            message: error.response.data.message || 'Server Error',
            status: error.response.status
        };
    } else if (error.request) {
        // Request made but no response received
        return { message: 'Network Error: Cannot reach the server', status: 0 };
    } else {
        // Something happened in setting up the request
        return { message: error.message, status: 0 };
    }
}
