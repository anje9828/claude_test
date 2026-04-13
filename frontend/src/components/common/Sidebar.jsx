import { Link, useLocation } from "react-router-dom";

const NAV = [
  {
    path: "/",
    label: "대시보드",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    path: "/upload",
    label: "영수증 업로드",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    ),
  },
  {
    path: "/receipts",
    label: "지출 내역",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    path: "/stats",
    label: "통계 분석",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <>
      {/* 데스크탑 사이드바 (lg 이상) */}
      <aside className="hidden lg:flex flex-col w-56 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] shrink-0">
        <nav className="flex flex-col gap-1 p-3 pt-4">
          {NAV.map(({ path, label, icon }) => {
            const active = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span className={active ? "text-blue-600" : "text-gray-400"}>
                  {icon}
                </span>
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* 태블릿 사이드바 아이콘 (md~lg) */}
      <aside className="hidden md:flex lg:hidden flex-col w-16 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] shrink-0">
        <nav className="flex flex-col items-center gap-1 p-2 pt-4">
          {NAV.map(({ path, label, icon }) => {
            const active = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                title={label}
                className={`flex items-center justify-center w-10 h-10 rounded-lg transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                }`}
              >
                {icon}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* 모바일 하단 탭 (md 미만) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-gray-200 flex">
        {NAV.map(({ path, label, icon }) => {
          const active = pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex-1 flex flex-col items-center justify-center py-2 text-xs font-medium transition-colors ${
                active ? "text-blue-600" : "text-gray-400"
              }`}
            >
              <span className="mb-0.5">{icon}</span>
              {label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
