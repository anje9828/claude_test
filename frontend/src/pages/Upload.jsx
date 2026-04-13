import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { uploadReceipt } from "../api/receipts";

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

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 transition-all ${
      toast.type === "success"
        ? "bg-green-50 border border-green-200 text-green-800"
        : "bg-red-50 border border-red-200 text-red-800"
    }`}>
      {toast.type === "success" ? (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      {toast.message}
    </div>
  );
}

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [receiptId, setReceiptId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const validateFile = (f) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      showToast("error", "JPG, PNG, PDF 파일만 업로드할 수 있습니다.");
      return false;
    }
    if (f.size > MAX_SIZE) {
      showToast("error", "파일 크기는 10MB를 초과할 수 없습니다.");
      return false;
    }
    return true;
  };

  const handleFile = useCallback(async (f) => {
    if (!validateFile(f)) return;
    setFile(f);
    setPreview(null);
    setReceiptId(null);
    setLoading(true);

    try {
      const res = await uploadReceipt(f);
      setPreview(res.data.ocr_result);
      setReceiptId(res.data.receipt_id);
      showToast("success", "영수증 분석이 완료되었습니다.");
    } catch (err) {
      showToast("error", err.message || "업로드에 실패했습니다.");
      setFile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setReceiptId(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const formatAmount = (n) => `₩${Number(n).toLocaleString("ko-KR")}`;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">영수증 업로드</h1>

      <Toast toast={toast} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 파일 드롭존 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">파일 선택</h2>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => !loading && inputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center transition-colors ${
              loading
                ? "border-blue-300 bg-blue-50 cursor-wait"
                : dragging
                  ? "border-blue-400 bg-blue-50 cursor-copy"
                  : "border-gray-300 hover:border-blue-400 hover:bg-blue-50 cursor-pointer"
            }`}
          >
            {loading ? (
              <>
                <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm font-medium text-blue-600">AI 분석 중...</p>
                <p className="text-xs text-gray-400 mt-1">Upstage OCR 처리 중입니다</p>
              </>
            ) : file && preview ? (
              <>
                <svg className="w-10 h-10 text-green-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium text-gray-800 truncate max-w-full px-2">{file.name}</p>
                <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
                <button
                  onClick={(e) => { e.stopPropagation(); reset(); }}
                  className="mt-3 text-xs text-gray-400 hover:text-red-500 underline"
                >
                  다른 파일 선택
                </button>
              </>
            ) : (
              <>
                <svg className="w-10 h-10 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <p className="text-sm font-medium text-gray-600">파일을 이곳에 드래그하거나</p>
                <p className="text-sm text-gray-400 mt-1">클릭하여 선택하세요</p>
                <p className="text-xs text-gray-400 mt-3">JPG, PNG, PDF · 최대 10MB</p>
                <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
                  파일 선택
                </button>
              </>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </div>

        {/* 분석 결과 미리보기 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">분석 결과 미리보기</h2>

          {preview ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500 mb-1">날짜</p>
                  <p className="font-medium text-gray-900">{preview.date}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">카테고리</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    CATEGORY_COLORS[preview.category] || CATEGORY_COLORS["기타"]
                  }`}>
                    {preview.category || "기타"}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-gray-500 mb-1">상호명</p>
                  <p className="font-medium text-gray-900">{preview.store_name}</p>
                </div>
              </div>

              {preview.items?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">항목</p>
                  <table className="w-full text-xs border border-gray-200 rounded-lg overflow-hidden">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-2 py-1.5 text-gray-500 font-medium">상품명</th>
                        <th className="text-center px-2 py-1.5 text-gray-500 font-medium w-10">수량</th>
                        <th className="text-right px-2 py-1.5 text-gray-500 font-medium">금액</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.items.map((item, i) => (
                        <tr key={i} className="border-t border-gray-100">
                          <td className="px-2 py-1.5 text-gray-700">{item.name}</td>
                          <td className="px-2 py-1.5 text-center text-gray-600">{item.quantity}</td>
                          <td className="px-2 py-1.5 text-right text-gray-700">
                            {formatAmount(item.price * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-sm text-gray-500">합계</span>
                <span className="text-base font-bold text-gray-900">{formatAmount(preview.total)}</span>
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  onClick={reset}
                  className="flex-1 border border-gray-300 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  재업로드
                </button>
                <button
                  onClick={() => navigate(`/receipts/${receiptId}`)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  상세 보기 →
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <svg className="w-10 h-10 text-gray-200 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm">파일 업로드 후 결과가 표시됩니다</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
