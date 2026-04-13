import axios from "axios";

const client = axios.create({
  // Vercel: 프론트·백이 동일 도메인이면 VITE_API_BASE_URL 미설정 → 빈 문자열(same-origin)
  // 로컬: frontend/.env 에 VITE_API_BASE_URL=http://localhost:8000 설정
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "",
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
