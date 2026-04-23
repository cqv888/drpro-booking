import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { format, subDays, eachDayOfInterval, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, TrendingUp, DollarSign, ShoppingBag, Users } from 'lucide-react'

export default function RevenuePage() {
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 6), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    loadData()
  }, [startDate, endDate])

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) navigate('/login')
  }

  async function loadData() {
    setLoading(true)
    const { data } = await supabase
      .from('bookings')
      .select('*, services(name, icon)')
      .gte('date', startDate)
      .lte('date', endDate)
      .in('status', ['paid', 'confirmed', 'done'])
      .order('date')
    setBookings(data || [])
    setLoading(false)
  }

  const totalRevenue = bookings.reduce((s, b) => s + b.price, 0)
  const totalBookings = bookings.length
  const avgPerBooking = totalBookings ? Math.round(totalRevenue / totalBookings) : 0

  // Revenue by day
  const days = eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  })
  const revenueByDay = days.map((d) => {
    const dateStr = format(d, 'yyyy-MM-dd')
    const dayBookings = bookings.filter((b) => b.date === dateStr)
    return {
      date: d,
      label: format(d, 'dd/MM'),
      revenue: dayBookings.reduce((s, b) => s + b.price, 0),
      count: dayBookings.length,
    }
  })
  const maxRevenue = Math.max(...revenueByDay.map((d) => d.revenue), 1)

  // Revenue by service
  const serviceMap = {}
  bookings.forEach((b) => {
    const name = b.services?.name || 'Khác'
    const icon = b.services?.icon || '?'
    if (!serviceMap[name]) serviceMap[name] = { name, icon, revenue: 0, count: 0 }
    serviceMap[name].revenue += b.price
    serviceMap[name].count++
  })
  const serviceList = Object.values(serviceMap).sort((a, b) => b.revenue - a.revenue)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/dashboard" className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-[#2563EB]">Báo cáo doanh thu</h1>
            <p className="text-xs text-gray-400">Dr Pro Hair Spa</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <div className="flex items-center gap-2 text-sm">
            <label className="text-gray-500">Từ</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 focus:border-[#2563EB] outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-gray-500">Đến</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 focus:border-[#2563EB] outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <DollarSign size={16} /> Tổng doanh thu
            </div>
            <div className="text-2xl font-bold text-[#2563EB]">{formatCurrency(totalRevenue)}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <ShoppingBag size={16} /> Tổng lượt
            </div>
            <div className="text-2xl font-bold">{totalBookings}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <TrendingUp size={16} /> TB/lượt
            </div>
            <div className="text-2xl font-bold">{formatCurrency(avgPerBooking)}</div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Đang tải...</div>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <h3 className="font-semibold mb-4">Doanh thu theo ngày</h3>
              <div className="flex items-end gap-1 h-40">
                {revenueByDay.map((d) => (
                  <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                    <div className="text-[10px] text-gray-500 font-medium">
                      {d.revenue > 0 ? formatCurrency(d.revenue) : ''}
                    </div>
                    <div
                      className="w-full bg-[#2563EB] rounded-t-md transition-all min-h-[2px]"
                      style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                    />
                    <div className="text-[10px] text-gray-400">{d.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold mb-4">Doanh thu theo dịch vụ</h3>
              {serviceList.length === 0 ? (
                <p className="text-sm text-gray-400">Không có dữ liệu</p>
              ) : (
                <div className="space-y-3">
                  {serviceList.map((s) => {
                    const pct = totalRevenue ? Math.round((s.revenue / totalRevenue) * 100) : 0
                    return (
                      <div key={s.name}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>
                            {s.icon} {s.name}
                            <span className="text-gray-400 ml-1">({s.count} lượt)</span>
                          </span>
                          <span className="font-medium">{formatCurrency(s.revenue)}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2563EB] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
