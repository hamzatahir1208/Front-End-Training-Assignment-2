import { post } from "../api.js";

export function submitCheckout(data) {
    return post("/checkout", data);
}