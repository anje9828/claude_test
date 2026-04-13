import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/common/Header";
import Sidebar from "./components/common/Sidebar";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import ReceiptList from "./pages/ReceiptList";
import ReceiptDetail from "./pages/ReceiptDetail";
import Stats from "./pages/Stats";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <div className="flex flex-1 max-w-[1280px] w-full mx-auto">
          <Sidebar />
          <main className="flex-1 p-6 pb-20 md:pb-6 min-w-0">
            <Routes>
              <Route path="/"             element={<Dashboard />} />
              <Route path="/upload"       element={<Upload />} />
              <Route path="/receipts"     element={<ReceiptList />} />
              <Route path="/receipts/:id" element={<ReceiptDetail />} />
              <Route path="/stats"        element={<Stats />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
