import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { getStatsSummary } from "../api/stats";
import { getReceipts } from "../api/receipts";

// ── 상수 ─────────────────────────────────────────────────
const CATEGORY_COLORS = {
  "식료품":   "#3b82f6",
  "외식":     "#f97316",
  "쇼핑":     "#a855f7",
  "교통":     "#22c55e",
  "의료/건강":"#ef4444",
  "문화/여가":"#eab308",
  "교육":     "#6366f1",
  "기타":     "#9ca3af",
};

const CATEGORY_BADGE = {
  "식료품":   "bg-blue-100 text-blue-700",
  "외식":     "bg-orange-100 text-orange-700",
  "쇼핑":     "bg-purple-100 text-purple-700",
  "교통":     "bg-green-100 text-green-700",
  "의료/건강":"bg-red-100 text-red-700",
  "문화/여가":"bg-yellow-100 text-yellow-700",
  "교육":     "bg-indigo-100 text-indigo-700",
  "기타":     "bg-gray-100 text-gray-600",
};

// ── 헬퍼 ─────────────────────────────────────────────────
const fmtAmt  = (n) => `₩${Number(n).toLocaleString("ko-KR")}`;
const fmtMon  = (m) => `${parseInt(m.split("-")[1])}월`;   // "2025-04" → "4월"
const fmtDate = (d) => new Date(d).toLocaleDateString("ko-KR", { month: "2-digit", day: "2-digit" });

function getDateRange() {
  const end   = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - 5);
  start.setDate(1); // 6개월 전 1일
  return {
    start_date: start.toISOString().slice(0, 10),
    end_date:   end.toISOString().slice(0, 10),
  };
}

// ── 커스텀 Tooltip ────────────────────────────────────────
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow text-xs">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-semibold text-gray-900">{fmtAmt(payload[0].value)}</p>
    </div>
  );
}

function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow text-xs">
      <p className="text-gray-700 font-medium">{payload[0].name}</p>
      <p className="text-gray-900 font-semibold">{fmtAmt(payload[0].value)}</p>
      <p className="text-gray-400">{payload[0].payload.percentage}%</p>
    </div>
  );
}

// ── 컴포넌트 ──────────────────────────────────────────────
export default function Dashboard() {
  const [stats, setStats]           = useState(null);
  const [recentList, setRecentList] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const range = getDateRange();
    Promise.all([
      getStatsSummary(range),
      getReceipts({ page: 1, limit: 5 }),
    ])
      .then(([sRes, rRes]) => {
        setStats(sRes.data);
        setRecentList(rRes.data.items || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── 파생 값 ─────────────────────────────────────────────
  const currentMonth   = new Date().toISOString().slice(0, 7);
  const thisMonthTotal = stats?.monthly?.find((m) => m.month === currentMonth)?.total_amount ?? 0;
  const topCategory    = stats?.by_category?.[0];
  const monthCount     = stats?.monthly?.length || 1;
  const monthlyAvg     = stats ? Math.round(stats.total_amount / monthCount) : 0;

  const SUMMARY_CARDS = [
    {
      label: "이번 달 지출",
      value: loading ? "—" : fmtAmt(thisMonthTotal),
      sub:   "당월 누계",
      color: "text-blue-600",
    },
    {
      label: "최다 지출 카테고리",
      value: loading ? "—" : (topCategory?.category ?? "—"),
      sub:   loading ? "" : (topCategory ? `전체의 ${topCategory.percentage}%` : "데이터 없음"),
      color: "text-orange-500",
    },
    {
      label: "최근 6개월 영수증",
      value: loading ? "—" : `${(stats?.receipt_count ?? 0).toLocaleString()} 건`,
      sub:   "누적 건수",
      color: "text-purple-600",
    },
    {
      label: "월 평균 지출",
      value: loading ? "—" : fmtAmt(monthlyAvg),
      sub:   `최근 ${monthCount}개월 평균`,
      color: "text-green-600",
    },
  ];

  const monthly    = stats?.monthly    ?? [];
  const byCategory = stats?.by_category ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">대시보드</h1>

      {/* SummaryCard × 4 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {SUMMARY_CARDS.map(({ label, value, sub, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* 차트 2개 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* 월별 BarChart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">월별 지출 합계</h2>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : monthly.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">데이터 없음</div>
          ) : (
            <ResponsiveContainer width="100%" height={192}>
              <BarChart data={monthly} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                <XAxis
                  dataKey="month"
                  tickFormatter={fmtMon}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="total_amount" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* 카테고리별 PieChart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">카테고리별 지출</h2>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : byCategory.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">데이터 없음</div>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={192}>
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="total_amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {byCategory.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={CATEGORY_COLORS[entry.category] ?? CATEGORY_COLORS["기타"]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* 범례 */}
              <ul className="flex-1 space-y-1.5 min-w-0">
                {byCategory.slice(0, 5).map((c) => (
                  <li key={c.category} className="flex items-center gap-2 text-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: CATEGORY_COLORS[c.category] ?? CATEGORY_COLORS["기타"] }}
                    />
                    <span className="text-gray-600 truncate">{c.category}</span>
                    <span className="ml-auto text-gray-400 tabular-nums">{c.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* 최근 지출 내역 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">최근 지출 내역</h2>
          <Link to="/receipts" className="text-sm text-blue-600 hover:underline">
            전체 보기 →
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : recentList.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <svg className="w-10 h-10 mx-auto mb-2 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-sm">등록된 영수증이 없습니다.</p>
            <Link
              to="/upload"
              className="mt-3 inline-block bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              첫 영수증 업로드
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {recentList.map((r) => (
              <li key={r.id}>
                <Link
                  to={`/receipts/${r.id}`}
                  className="flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${
                      CATEGORY_BADGE[r.category] ?? CATEGORY_BADGE["기타"]
                    }`}>
                      {r.category ?? "기타"}
                    </span>
                    <span className="text-sm text-gray-900 truncate">{r.store_name}</span>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                    <span className="text-xs text-gray-400 hidden sm:block">{fmtDate(r.date)}</span>
                    <span className="text-sm font-semibold text-gray-900 tabular-nums">{fmtAmt(r.total_amount)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
