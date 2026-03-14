import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000/api/iocs"
});

export const fetchIOCs = () => API.get("/");
export const fetchStats = () => API.get("/stats");
export const fetchThreatFeeds = () => API.post("/fetch");

export const searchIOCs = (params) =>
  API.get("/search", { params });