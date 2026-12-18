import { request } from "../../../lib/httpClient.js";

const BASE_PATH = "/api/incidents";
const queryString = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      query.set(key, String(value));
    }
  });
  const result = query.toString();
  return result ? `?${result}` : "";
};

const encodeId = (id) => encodeURIComponent(id);

export const incidentsApi = {
  list: (filters, { signal } = {}) =>
    request(`${BASE_PATH}${queryString(filters)}`, { signal }),
  get: (id, { signal } = {}) =>
    request(`${BASE_PATH}/${encodeId(id)}`, { signal }),
  create: (incident) =>
    request(BASE_PATH, { method: "POST", body: incident }),
  transitionStatus: (id, update) =>
    request(`${BASE_PATH}/${encodeId(id)}/status`, {
      method: "PATCH",
      body: update,
    }),
  addNote: (id, note) =>
    request(`${BASE_PATH}/${encodeId(id)}/notes`, {
      method: "POST",
      body: note,
    }),
};
