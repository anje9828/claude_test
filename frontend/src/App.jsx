import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/common/Header";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import ReceiptList from "./pages/ReceiptList";
import ReceiptDetail from "./pages/ReceiptDetail";
import Stats from "./pages/Stats";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto">
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/upload"       element={<Upload />} />
            <Route path="/receipts"     element={<ReceiptList />} />
            <Route path="/receipts/:id" element={<ReceiptDetail />} />
            <Route path="/stats"        element={<Stats />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
