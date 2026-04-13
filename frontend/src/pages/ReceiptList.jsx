import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getReceipts, deleteReceipt } from "../api/receipts";
import { getCategories } from "../api/stats";

const CATEGORY_COLORS = {
  "식료품":   "bg-blue-100 text-blue-700",
  "외식":     "bg-orange-100 text-orange-700",
  "쇼핑":     "bg-purple-100 text-purple-700",
  "교통":     "bg-green-100 text-green-700",
  "의료/건강":"bg-red-100 text-red-700",
  "문화/여가":"bg-yellow-100 text-yellow-700",
  "교육":     "bg-indigo-100 text-indigo-700",
  "기타":     "bg-gray-100 text-gray-600",
};

function getPeriodDates(period) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  if (period === "이번 달") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    return { start_date: start, end_date: today };
  }
  if (period === "지난 달") {
    const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const last  = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start_date: first.toISOString().slice(0, 10), end_date: last.toISOString().slice(0, 10) };
  }
  if (period === "최근 3개월") {
    const start = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()).toISOString().slice(0, 10);
    return { start_date: start, end_date: today };
  }
  return {};
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 ${
      toast.type === "success"
        ? "bg-green-50 border border-green-200 text-green-800"
        : "bg-red-50 border border-red-200 text-red-800"
    }`}>
      {toast.message}
    </div>
  );
}

function DeleteDialog({ open, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
        <h3 className="text-base font-semibold text-gray-900 mb-2">영수증 삭제</h3>
        <p className="text-sm text-gray-600 mb-4">이 영수증을 삭제하면 복구할 수 없습니다. 계속하시겠습니까?</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50">
            취소
          </button>
          <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReceiptList() {
  const navigate = useNavigate();

  const [receipts, setReceipts]     = useState([]);
  const [total, setTotal]           = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);

  const [period, setPeriod]     = useState("");
  const [category, setCategory] = useState("");
  const [keyword, setKeyword]   = useState("");
  const [debKeyword, setDebKeyword] = useState("");

  const [categories, setCategories]     = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [refreshKey, setRefreshKey]     = useState(0);
  const [toast, setToast]               = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // 카테고리 목록 1회 로드
  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  // 키워드 디바운스 400ms
  useEffect(() => {
    const t = setTimeout(() => setDebKeyword(keyword), 400);
    return () => clearTimeout(t);
  }, [keyword]);

  // 목록 조회
  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (category)    params.category = category;
    if (debKeyword)  params.keyword  = debKeyword;
    const dates = getPeriodDates(period);
    if (dates.start_date) params.start_date = dates.start_date;
    if (dates.end_date)   params.end_date   = dates.end_date;

    getReceipts(params)
      .then((res) => {
        setReceipts(res.data.items || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.total_pages || 1);
      })
      .catch(() => showToast("error", "목록을 불러오는데 실패했습니다."))
      .finally(() => setLoading(false));
  }, [page, category, debKeyword, period, refreshKey]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const handleDelete = async () => {
    try {
      await deleteReceipt(deleteTarget);
      setDeleteTarget(null);
      showToast("success", "영수증이 삭제되었습니다.");
      setPage(1);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showToast("error", err.message || "삭제에 실패했습니다.");
    }
  };

  const formatDate   = (d) => new Date(d).toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" });
  const formatAmount = (n) => `₩${Number(n).toLocaleString("ko-KR")}`;

  // 페이지네이션 숫자 배열 (현재 페이지 ±2)
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => Math.abs(p - page) <= 2);

  return (
    <div>
      <Toast toast={toast} />
      <DeleteDialog
        open={deleteTarget !== null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">지출 내역</h1>
        <Link
          to="/upload"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + 영수증 추가
        </Link>
      </div>

      {/* 필터바 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 flex flex-wrap gap-3 items-center">
        <select
          value={period}
          onChange={handleFilterChange(setPeriod)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">기간 전체</option>
          <option>이번 달</option>
          <option>지난 달</option>
          <option>최근 3개월</option>
        </select>

        <select
          value={category}
          onChange={handleFilterChange(setCategory)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">카테고리 전체</option>
          {categories.map((c) => (
            <option key={c.code} value={c.label}>{c.label}</option>
          ))}
        </select>

        <div className="flex-1 min-w-[180px] relative">
          <input
            type="text"
            value={keyword}
            onChange={handleFilterChange(setKeyword)}
            placeholder="상호명 검색..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm pr-9 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <svg className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {!loading && total > 0 && (
          <span className="text-sm text-gray-400 ml-auto">총 {total.toLocaleString()}건</span>
        )}
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">날짜</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">상호명</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">카테고리</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">금액</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-16">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                </td>
              </tr>
            ) : receipts.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-gray-400">
                  <svg className="w-10 h-10 mx-auto mb-2 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-sm mb-3">
                    {keyword || category || period ? "조건에 맞는 내역이 없습니다." : "등록된 지출 내역이 없습니다."}
                  </p>
                  {!keyword && !category && !period && (
                    <Link to="/upload" className="text-blue-600 text-sm hover:underline">
                      영수증을 업로드하세요 →
                    </Link>
                  )}
                </td>
              </tr>
            ) : (
              receipts.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/receipts/${r.id}`)}
                >
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{formatDate(r.date)}</td>
                  <td className="px-4 py-3 text-gray-900 font-medium">{r.store_name}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {r.category && (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        CATEGORY_COLORS[r.category] || CATEGORY_COLORS["기타"]
                      }`}>
                        {r.category}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900 font-semibold tabular-nums whitespace-nowrap">
                    {formatAmount(r.total_amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(r.id); }}
                      className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <div className="border-t border-gray-100 px-4 py-3 flex items-center justify-center gap-1">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg text-sm disabled:text-gray-300 hover:bg-gray-100 text-gray-600 disabled:cursor-not-allowed"
            >
              ←
            </button>
            {pageNums.map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  p === page ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-600"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg text-sm disabled:text-gray-300 hover:bg-gray-100 text-gray-600 disabled:cursor-not-allowed"
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
