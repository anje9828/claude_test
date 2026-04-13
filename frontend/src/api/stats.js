import client from "./client";

export const getStatsSummary = (params = {}) =>
  client.get("/api/stats/summary", { params });

export const getCategories = () => client.get("/api/categories");
