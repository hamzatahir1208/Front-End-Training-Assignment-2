import { API_CONFIG } from "./config.js";

export function get(url, data = {}) {
    return $.ajax({
        url: API_CONFIG.BASE_URL + url,
        method: "GET",
        data: data
    });
}

export function post(url, data) {
    return $.ajax({
        url: API_CONFIG.BASE_URL + url,
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify(data)
    });
}

export function put(url, data) {
    return $.ajax({
        url: API_CONFIG.BASE_URL + url,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify(data)
    });
}

export function remove(url, data = {}) {
    return $.ajax({
        url: API_CONFIG.BASE_URL + url,
        method: "DELETE",
        data: data
    });
}