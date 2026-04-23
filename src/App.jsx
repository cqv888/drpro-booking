import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import BookingPage from './pages/BookingPage'
import MyBookingsPage from './pages/MyBookingsPage'
import DashboardPage from './pages/DashboardPage'
import RevenuePage from './pages/RevenuePage'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BookingPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/revenue" element={<RevenuePage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 sm:hidden">
        <div className="flex justify-around py-2 text-xs">
          <Link to="/" className="flex flex-col items-center gap-0.5 text-gray-500 hover:text-[#2563EB]">
            <span className="text-lg">📅</span>
            <span>Đặt lịch</span>
          </Link>
          <Link to="/my-bookings" className="flex flex-col items-center gap-0.5 text-gray-500 hover:text-[#2563EB]">
            <span className="text-lg">🔍</span>
            <span>Tra cứu</span>
          </Link>
        </div>
      </nav>
    </BrowserRouter>
  )
}
