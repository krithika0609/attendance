import { API_URL } from './config';

const handleResponse = async (response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => null);
        const message = error?.message || `${response.status} ${response.statusText}` || 'Something went wrong';
        throw new Error(message);
    }

    // Support empty response bodies (like 204 No Content or void returns)
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
        return response.json();
    }
    return null;
};

const getAuthHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
        'Content-Type': 'application/json',
        'X-User-Id': user.id || 0
    };
};

export const api = {
    get: (endpoint) =>
        fetch(`${API_URL}${endpoint}`, {
            headers: { 'X-User-Id': JSON.parse(localStorage.getItem('user') || '{}').id || 0 }
        }).then(handleResponse),

    post: (endpoint, data) =>
        fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }).then(handleResponse),

    put: (endpoint, data) =>
        fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        }).then(handleResponse),

    delete: (endpoint) =>
        fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: { 'X-User-Id': JSON.parse(localStorage.getItem('user') || '{}').id || 0 }
        }).then(handleResponse),
};
