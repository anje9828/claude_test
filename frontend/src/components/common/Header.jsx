import { Link, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { path: "/",         label: "대시보드" },
  { path: "/upload",   label: "영수증 업로드" },
  { path: "/receipts", label: "지출 내역" },
  { path: "/stats",    label: "통계 분석" },
];

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <Link to="/" className="text-xl font-bold text-blue-600">
        AI 영수증 관리
      </Link>

      <nav className="flex items-center gap-1">
        {NAV_ITEMS.map(({ path, label }) => (
          <Link
            key={path}
            to={path}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === path
                ? "bg-blue-50 text-blue-600"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <Link
        to="/upload"
        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
      >
        + 영수증 추가
      </Link>
    </header>
  );
}
