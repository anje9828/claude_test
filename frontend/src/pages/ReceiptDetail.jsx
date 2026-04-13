import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { getReceipt, updateReceipt, deleteReceipt } from "../api/receipts";

const CATEGORIES = ["식료품", "외식", "쇼핑", "교통", "의료/건강", "문화/여가", "교육", "기타"];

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
        <p className="text-sm text-gray-600 mb-4">이 영수증을 삭제하면 복구할 수 없습니다.</p>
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

function toForm(r) {
  return {
    store_name: r.store_name,
    date:       r.date,
    category:   r.category || "기타",
    items: r.items.map((it) => ({
      item_name:   it.item_name,
      quantity:    it.quantity,
      unit_price:  it.unit_price,
      total_price: it.total_price,
    })),
  };
}

function calcTotal(items) {
  return items.reduce((s, it) => s + it.quantity * it.unit_price, 0);
}

export default function ReceiptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [receipt, setReceipt]           = useState(null);
  const [loading, setLoading]           = useState(true);
  const [editing, setEditing]           = useState(false);
  const [form, setForm]                 = useState(null);
  const [saving, setSaving]             = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [toast, setToast]               = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    setLoading(true);
    getReceipt(id)
      .then((res) => {
        setReceipt(res.data);
        setForm(toForm(res.data));
      })
      .catch(() => showToast("error", "영수증을 불러오는데 실패했습니다."))
      .finally(() => setLoading(false));
  }, [id]);

  // ── 항목 편집 헬퍼 ─────────────────────────────────────
  const updateItem = (idx, field, value) => {
    const items = form.items.map((it, i) => {
      if (i !== idx) return it;
      const updated = { ...it, [field]: field === "item_name" ? value : Number(value) };
      updated.total_price = updated.quantity * updated.unit_price;
      return updated;
    });
    setForm({ ...form, items });
  };

  const addItem = () =>
    setForm({ ...form, items: [...form.items, { item_name: "", quantity: 1, unit_price: 0, total_price: 0 }] });

  const removeItem = (idx) =>
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  // ── 저장 ───────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, total_amount: calcTotal(form.items) };
      const res = await updateReceipt(id, payload);
      setReceipt(res.data);
      setForm(toForm(res.data));
      setEditing(false);
      showToast("success", "저장되었습니다.");
    } catch (err) {
      showToast("error", err.message || "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  // ── 삭제 ───────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      await deleteReceipt(id);
      navigate("/receipts");
    } catch (err) {
      setDeleteConfirm(false);
      showToast("error", err.message || "삭제에 실패했습니다.");
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setForm(toForm(receipt));
  };

  const formatAmount = (n) => `₩${Number(n).toLocaleString("ko-KR")}`;

  // ── 로딩 / 404 ────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">영수증을 찾을 수 없습니다.</p>
        <Link to="/receipts" className="text-blue-600 hover:underline text-sm">목록으로 돌아가기</Link>
      </div>
    );
  }

  const displayTotal = editing ? calcTotal(form.items) : receipt.total_amount;

  return (
    <div>
      <Toast toast={toast} />
      <DeleteDialog
        open={deleteConfirm}
        onCancel={() => setDeleteConfirm(false)}
        onConfirm={handleDelete}
      />

      {/* 상단 네비 */}
      <div className="flex items-center justify-between mb-6">
        <Link to="/receipts" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          목록으로
        </Link>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                onClick={cancelEdit}
                className="border border-gray-300 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                {saving ? "저장 중..." : "저장"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                수정
              </button>
              <button
                onClick={() => setDeleteConfirm(true)}
                className="border border-red-300 text-red-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
              >
                삭제
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 이미지 영역 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center min-h-64">
          <svg className="w-16 h-16 text-gray-200 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-gray-400">영수증 원본 이미지</p>
          {receipt.image_path && (
            <p className="text-xs text-gray-300 mt-1 break-all text-center px-2">
              {receipt.image_path.split(/[\\/]/).pop()}
            </p>
          )}
          <p className="text-xs text-gray-300 mt-2">Phase 5에서 이미지 뷰어 구현 예정</p>
        </div>

        {/* 상세 정보 폼 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          {/* 날짜 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">날짜</label>
            <input
              type="date"
              value={form.date}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm transition-colors ${
                editing
                  ? "bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  : "bg-gray-50 text-gray-600 cursor-not-allowed"
              }`}
            />
          </div>

          {/* 상호명 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">상호명</label>
            <input
              type="text"
              value={form.store_name}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, store_name: e.target.value })}
              className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm transition-colors ${
                editing
                  ? "bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  : "bg-gray-50 text-gray-600 cursor-not-allowed"
              }`}
            />
          </div>

          {/* 카테고리 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">카테고리</label>
            {editing ? (
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            ) : (
              <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
                CATEGORY_COLORS[receipt.category] || CATEGORY_COLORS["기타"]
              }`}>
                {receipt.category || "기타"}
              </span>
            )}
          </div>

          {/* 항목 목록 */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">항목 목록</label>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs text-gray-500 font-medium">상품명</th>
                    <th className="text-center px-3 py-2 text-xs text-gray-500 font-medium w-14">수량</th>
                    <th className="text-right px-3 py-2 text-xs text-gray-500 font-medium">단가</th>
                    {editing && <th className="w-8" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {form.items.length === 0 ? (
                    <tr>
                      <td colSpan={editing ? 4 : 3} className="text-center py-6 text-gray-300 text-xs">
                        항목 없음
                      </td>
                    </tr>
                  ) : (
                    form.items.map((item, idx) =>
                      editing ? (
                        <tr key={idx}>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={item.item_name}
                              onChange={(e) => updateItem(idx, "item_name", e.target.value)}
                              className="w-full text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              value={item.quantity}
                              min={1}
                              onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                              className="w-full text-xs border border-gray-200 rounded px-2 py-1 text-center focus:outline-none focus:ring-1 focus:ring-blue-400"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="number"
                              value={item.unit_price}
                              min={0}
                              onChange={(e) => updateItem(idx, "unit_price", e.target.value)}
                              className="w-full text-xs border border-gray-200 rounded px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-blue-400"
                            />
                          </td>
                          <td className="px-1 py-1.5 text-center">
                            <button
                              onClick={() => removeItem(idx)}
                              className="text-red-400 hover:text-red-600 text-xs w-5 h-5 flex items-center justify-center"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ) : (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-gray-700">{item.item_name}</td>
                          <td className="px-3 py-2 text-center text-gray-600">{item.quantity}</td>
                          <td className="px-3 py-2 text-right text-gray-700 tabular-nums">
                            {formatAmount(item.unit_price)}
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-2 px-1">
              {editing ? (
                <button
                  onClick={addItem}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  + 항목 추가
                </button>
              ) : (
                <span />
              )}
              <span className="text-sm font-semibold text-gray-800 tabular-nums">
                합계: {formatAmount(displayTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
