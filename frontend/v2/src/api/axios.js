import axios from 'axios';

// Create a custom axios instance
const api = axios.create({
    baseURL: 'https://automated-chatbot-main-backend.onrender.com/v1/api', // Adjust this if your backend prefix is different
    headers: {
        'Content-Type': 'application/json'
    }
});

api.defaults.withCredentials = true;

// We will add the interceptor inside the AuthContext to avoid circular dependencies
// and to easily access the setAccessToken function.

export default api;
