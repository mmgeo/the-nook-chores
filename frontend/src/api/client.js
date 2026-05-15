import axios from "axios";

const isProd = import.meta.env.PROD;
const baseURL = isProd
  ? "https://the-nook-chores.onrender.com/api"
  : "http://localhost:3001/api";

const client = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export default client;
