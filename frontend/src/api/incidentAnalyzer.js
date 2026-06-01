import client from "./client";

export function fetchLogEntries() {
  return client.get("/log_entries").then((response) => response.data);
}

export function submitLogEntry(payload) {
  return client.post("/log_entries", { log_entry: payload }).then((response) => response.data);
}

export function fetchIncidentAnalyses() {
  return client.get("/incident_analyses").then((response) => response.data);
}

export function submitIncidentAnalysis(payload) {
  return client.post("/incident_analyses", { analysis: payload }).then((response) => response.data);
}
