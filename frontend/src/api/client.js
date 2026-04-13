import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 30000,
});

// 응답 인터셉터 — 공통 에러 처리
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.detail?.message ||
      "서버와 통신 중 오류가 발생했습니다.";
    return Promise.reject(new Error(message));
  }
);

export default client;
