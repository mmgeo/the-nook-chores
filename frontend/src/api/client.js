import axios from "axios";

// Allow build-time override via Vite env `VITE_API_BASE_URL`.
// Fallbacks:
// - production without override -> use relative `/api` so nginx proxy works
// - development -> use localhost:3001
const viteBase = import.meta.env.VITE_API_BASE_URL;
const isDev = !import.meta.env.PROD;
const baseURL = viteBase || (isDev ? "http://localhost:3001/api" : "/api");

const client = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export default client;
