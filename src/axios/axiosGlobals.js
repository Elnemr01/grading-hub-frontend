import axios from "axios";

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});


// req interceptor to language header

client.interceptors.request.use(
    (config) => {
        const language = localStorage.getItem("gradehub_language") || "en";
        config.headers["Accept-Language"] = language;
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


// res interceptor to handle 401 errors

client.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem("gradingUser");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default client;