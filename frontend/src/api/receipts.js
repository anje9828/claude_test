import client from "./client";

export const uploadReceipt = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return client.post("/api/receipts/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000, // OCR 처리 대기 최대 60초
  });
};

export const getReceipts = (params = {}) =>
  client.get("/api/receipts", { params });

export const getReceipt = (id) => client.get(`/api/receipts/${id}`);

export const updateReceipt = (id, data) =>
  client.put(`/api/receipts/${id}`, data);

export const deleteReceipt = (id) => client.delete(`/api/receipts/${id}`);
