import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { useNavigate, Link } from 'react-router-dom'
import { CalendarDays, Users, CheckCircle, XCircle, Clock, LogOut, BarChart3, Filter } from 'lucide-react'

const STATUS_MAP = {
  paid: { label: 'Đã TT', color: 'bg-blue-100 text-blue-700' },
  confirmed: { label: 'Xác nhận', color: 'bg-green-100 text-green-700' },
  done: { label: 'Xong', color: 'bg-gray-100 text-gray-600' },
  no_show: { label: 'Vắng', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Hủy', color: 'bg-red-50 text-red-500' },
}

export default function DashboardPage() {
  const [bookings, setBookings] = useState([])
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [filterMachine, setFilterMachine] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    loadBookings()
  }, [date])

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      navigate('/login')
    }
  }

  async function loadBookings() {
    setLoading(true)
    const { data } = await supabase
      .from('bookings')
      .select('*, branches(name), services(name, icon)')
      .eq('date', date)
      .order('time')
    setBookings(data || [])
    setLoading(false)
  }

  async function updateStatus(id, status) {
    await supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
    loadBookings()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const filtered = bookings.filter((b) => {
    if (filterMachine && b.machine !== filterMachine) return false
    if (filterStatus && b.status !== filterStatus) return false
    return true
  })

  const machines = [...new Set(bookings.map((b) => b.machine))].sort()
  const stats = {
    total: bookings.length,
    paid: bookings.filter((b) => b.status === 'paid').length,
    done: bookings.filter((b) => b.status === 'done').length,
    revenue: bookings
      .filter((b) => ['paid', 'confirmed', 'done'].includes(b.status))
      .reduce((s, b) => s + b.price, 0),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#2563EB]">Dashboard</h1>
            <p className="text-xs text-gray-400">Dr Pro Hair Spa</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/revenue"
              className="flex items-center gap-1 px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              <BarChart3 size={16} /> Doanh thu
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition"
            >
              <LogOut size={16} /> Thoát
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <CalendarDays size={16} /> Tổng lịch
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Clock size={16} /> Chờ xử lý
            </div>
            <div className="text-2xl font-bold text-blue-600">{stats.paid}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <CheckCircle size={16} /> Hoàn thành
            </div>
            <div className="text-2xl font-bold text-green-600">{stats.done}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <Users size={16} /> Doanh thu
            </div>
            <div className="text-2xl font-bold text-[#2563EB]">{formatCurrency(stats.revenue)}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-[#2563EB] outline-none"
          />
          <div className="flex items-center gap-1">
            <Filter size={14} className="text-gray-400" />
            <select
              value={filterMachine}
              onChange={(e) => setFilterMachine(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-[#2563EB] outline-none"
            >
              <option value="">Tất cả máy</option>
              {machines.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-[#2563EB] outline-none"
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(STATUS_MAP).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <CalendarDays size={48} className="mx-auto mb-3 opacity-50" />
            <p>Không có lịch hẹn nào</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b) => {
              const st = STATUS_MAP[b.status] || STATUS_MAP.paid
              return (
                <div key={b.id} className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="font-mono font-bold text-[#2563EB] mr-2">{b.code}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${st.color}`}>{st.label}</span>
                    </div>
                    <span className="text-sm font-medium">{b.time} - {b.machine}</span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-0.5 mb-3">
                    <div>{b.services?.icon} {b.services?.name} - {formatCurrency(b.price)}</div>
                    <div className="font-medium">{b.customer_name} - {b.customer_phone}</div>
                    {b.customer_note && <div className="text-gray-400 italic">{b.customer_note}</div>}
                    <div className="text-gray-400">{b.branches?.name}</div>
                  </div>
                  {['paid', 'confirmed'].includes(b.status) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(b.id, 'done')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition"
                      >
                        <CheckCircle size={14} /> Hoàn thành
                      </button>
                      <button
                        onClick={() => updateStatus(b.id, 'no_show')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition"
                      >
                        <XCircle size={14} /> Vắng
                      </button>
                      <button
                        onClick={() => updateStatus(b.id, 'cancelled')}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                      >
                        <XCircle size={14} /> Hủy
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
