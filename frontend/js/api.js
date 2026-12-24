// const API_BASE_URL = "http://127.0.0.1:8000";
const API_BASE_URL = "https://tweet-backend-sbvr.onrender.com";

async function apiRequest(endpoint, method = "GET", data = null, requiresAuth = false) {

    const headers = {
        "Accept": "application/json"
    };

    if (data !== null) {
        headers["Content-Type"] = "application/json";
    }

    if (requiresAuth) {
        const token = localStorage.getItem("token");

        if (!token) {
            throw new Error("Please login first.");
        }

        headers["Authorization"] = token;
    }

    const options = {
        method: method,
        headers: headers
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

    const responseText = await response.text();

    let result = null;

    if (responseText) {
        try {
            result = JSON.parse(responseText);
        } catch {
            result = responseText;
        }
    }

    if (!response.ok) {
        const errorMessage = typeof result?.detail === "string"
            ? result.detail
            : "Something went wrong.";

        throw new Error(errorMessage);
    }

    return result;
}