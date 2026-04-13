import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { getStatsSummary } from "../api/stats";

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

// ── 헬퍼 ─────────────────────────────────────────────────
const fmtAmt  = (n) => `₩${Number(n).toLocaleString("ko-KR")}`;
const fmtMon  = (m) => `${parseInt(m.split("-")[1])}월`;
const fmtDay  = (d) => {
  const [, mon, day] = d.split("-");
  return `${parseInt(mon)}/${parseInt(day)}`;
};

// ── 커스텀 Tooltip ────────────────────────────────────────
function BarTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow text-xs">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-semibold text-gray-900">{fmtAmt(payload[0].value)}</p>
    </div>
  );
}

function PieTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow text-xs">
      <p className="text-gray-700 font-medium">{payload[0].name}</p>
      <p className="text-gray-900 font-semibold">{fmtAmt(payload[0].value)}</p>
      <p className="text-gray-400">{payload[0].payload.percentage}%</p>
    </div>
  );
}

function LineTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow text-xs">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-semibold text-gray-900">{fmtAmt(payload[0].value)}</p>
    </div>
  );
}

// ── 빈 상태 ──────────────────────────────────────────────
function EmptyChart({ height = 192 }) {
  return (
    <div className={`flex items-center justify-center bg-gray-50 rounded-lg text-sm text-gray-400`} style={{ height }}>
      해당 기간에 데이터가 없습니다.
    </div>
  );
}

function LoadingChart({ height = 192 }) {
  return (
    <div className={`flex items-center justify-center`} style={{ height }}>
      <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ── 메인 컴포넌트 ─────────────────────────────────────────
export default function Stats() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const sixMonthsAgo = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 5);
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  })();

  const [startDate, setStartDate] = useState(sixMonthsAgo);
  const [endDate, setEndDate]     = useState(todayStr);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(false);

  const fetchStats = (sd = startDate, ed = endDate) => {
    setLoading(true);
    getStatsSummary({ start_date: sd, end_date: ed })
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  };

  // 초기 로드
  useEffect(() => { fetchStats(); }, []);

  const monthly    = stats?.monthly    ?? [];
  const byCategory = stats?.by_category ?? [];
  const daily      = stats?.daily      ?? [];
  const total      = stats?.total_amount ?? 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">통계 분석</h1>

      {/* 기간 선택 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-wrap gap-3 items-center">
        <span className="text-sm font-medium text-gray-700">기간</span>
        <input
          type="date"
          value={startDate}
          max={endDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-400">~</span>
        <input
          type="date"
          value={endDate}
          min={startDate}
          max={todayStr}
          onChange={(e) => setEndDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => fetchStats()}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {loading ? "조회 중..." : "조회"}
        </button>
        {!loading && stats && (
          <span className="ml-auto text-sm text-gray-500 tabular-nums">
            총 <span className="font-semibold text-gray-900">{fmtAmt(total)}</span>
            {" · "}
            {stats.receipt_count}건
          </span>
        )}
      </div>

      {/* 월별 BarChart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">월별 지출 합계</h2>
        {loading ? (
          <LoadingChart height={200} />
        ) : monthly.length === 0 ? (
          <EmptyChart height={200} />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <XAxis
                dataKey="month"
                tickFormatter={fmtMon}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${(v / 10000).toFixed(0)}만`}
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                width={45}
              />
              <Tooltip content={<BarTip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="total_amount" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* PieChart + LineChart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 카테고리별 PieChart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">카테고리별 지출</h2>
          {loading ? (
            <LoadingChart />
          ) : byCategory.length === 0 ? (
            <EmptyChart />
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
                    innerRadius={44}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {byCategory.map((entry) => (
                      <Cell
                        key={entry.category}
                        fill={CATEGORY_COLORS[entry.category] ?? CATEGORY_COLORS["기타"]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTip />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="flex-1 space-y-2 min-w-0">
                {byCategory.map((c) => (
                  <li key={c.category} className="flex items-center gap-2 text-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ background: CATEGORY_COLORS[c.category] ?? CATEGORY_COLORS["기타"] }}
                    />
                    <span className="text-gray-600 truncate">{c.category}</span>
                    <span className="ml-auto text-gray-400 tabular-nums flex-shrink-0">{c.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 일별 LineChart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">일별 지출 추이</h2>
          {loading ? (
            <LoadingChart />
          ) : daily.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={192}>
              <LineChart data={daily} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="date"
                  tickFormatter={fmtDay}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 10000).toFixed(0)}만`}
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  width={45}
                />
                <Tooltip content={<LineTip />} />
                <Line
                  type="monotone"
                  dataKey="total_amount"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#3b82f6" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
