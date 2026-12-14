import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Helper to decode JWT without a library
    const decodeJWT = (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    };

    // Setup Axios Interceptors and Initial Auth Check
    useEffect(() => {
        const initAuth = async () => {
            if (accessToken) return; // Prevent double-fetch when state updates
            try {
                const res = await api.post('/portal-auth/refresh-token');
                const token = res.data.accessToken;
                const decoded = decodeJWT(token);
                if (decoded && decoded.user) {
                    setUser(decoded.user);
                    setAccessToken(token);
                }
            } catch (error) {
                // If this fails, the user simply isn't logged in. 
                // We silently fail and stay unauthenticated.
            } finally {
                setLoading(false); // Allow app to render only AFTER we know auth status
            }
        };

        // Request interceptor: Attach access token to headers
        const requestIntercept = api.interceptors.request.use(
            (config) => {
                if (accessToken) {
                    config.headers['Authorization'] = `Bearer ${accessToken}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor: Handle 401 Unauthorized (Expired Access Token)
        const responseIntercept = api.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;
                // Prevent infinite loop by NOT intercepting calls to the refresh endpoint itself
                if (originalRequest.url?.includes('/portal-auth/refresh-token')) {
                    return Promise.reject(error);
                }

                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    try {
                        const res = await api.post('/portal-auth/refresh-token');
                        setAccessToken(res.data.accessToken);
                        originalRequest.headers['Authorization'] = `Bearer ${res.data.accessToken}`;
                        return api(originalRequest);
                    } catch (refreshError) {
                        console.error('Refresh token expired, logging out...');
                        logout();
                        return Promise.reject(refreshError);
                    }
                }
                return Promise.reject(error);
            }
        );

        // Run the silent auth check AFTER setting up interceptors
        initAuth();

        // Cleanup interceptors on unmount
        return () => {
            api.interceptors.request.eject(requestIntercept);
            api.interceptors.response.eject(responseIntercept);
        };
    // Re-run interceptor setup when accessToken changes
    }, [accessToken]);

    const login = (userData, newAccessToken) => {
        setUser(userData);
        setAccessToken(newAccessToken);
    };

    const logout = async () => {
        try {
            await api.post('/portal-auth/logout');
        } catch (error) {
            console.error("Logout failed:", error);
        }
        setUser(null);
        setAccessToken(null);
    };

    return (
        <AuthContext.Provider value={{ user, accessToken, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
