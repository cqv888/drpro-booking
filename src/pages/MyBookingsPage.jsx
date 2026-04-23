import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { formatCurrency } from '../lib/utils'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Search, Calendar, Clock, MapPin, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

const STATUS_MAP = {
  paid: { label: 'Đã thanh toán', color: 'bg-blue-100 text-blue-700' },
  confirmed: { label: 'Đã xác nhận', color: 'bg-green-100 text-green-700' },
  done: { label: 'Hoàn thành', color: 'bg-gray-100 text-gray-700' },
  no_show: { label: 'Không đến', color: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-600' },
}

export default function MyBookingsPage() {
  const [phone, setPhone] = useState('')
  const [bookings, setBookings] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSearch(e) {
    e.preventDefault()
    if (!phone.trim()) return
    setLoading(true)
    const { data } = await supabase
      .from('bookings')
      .select('*, branches(name), services(name, icon)')
      .eq('customer_phone', phone.trim())
      .order('date', { ascending: false })
      .order('time', { ascending: false })
    setBookings(data || [])
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-[#2563EB]">Lịch hẹn của tôi</h1>
            <p className="text-xs text-gray-400">Tra cứu bằng số điện thoại</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-3 bg-[#2563EB] text-white rounded-xl hover:bg-[#1D4ED8] transition"
          >
            <Search size={20} />
          </button>
        </form>

        {bookings !== null && bookings.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Calendar size={48} className="mx-auto mb-3 opacity-50" />
            <p>Không tìm thấy lịch hẹn nào</p>
          </div>
        )}

        {bookings && bookings.length > 0 && (
          <div className="space-y-3">
            {bookings.map((b) => {
              const status = STATUS_MAP[b.status] || STATUS_MAP.paid
              return (
                <div key={b.id} className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-mono font-bold text-[#2563EB]">{b.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${status.color}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="text-sm space-y-1 text-gray-600">
                    <div className="flex items-center gap-2">
                      <span>{b.services?.icon}</span>
                      <span className="font-medium">{b.services?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-gray-400" />
                      <span>{b.branches?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-400" />
                      <span>{format(new Date(b.date), 'EEEE, dd/MM/yyyy', { locale: vi })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <span>{b.time} - {b.machine}</span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between text-sm">
                    <span className="text-gray-400">Thành tiền</span>
                    <span className="font-bold text-[#2563EB]">{formatCurrency(b.price)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
