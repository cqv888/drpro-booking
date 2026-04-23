import { useState } from 'react'
import { Check, Copy, X, Calendar, Clock, MapPin } from 'lucide-react'
import { formatCurrency } from '../lib/utils'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'

export default function BookingConfirmModal({ booking, onClose }) {
  const [copied, setCopied] = useState(false)

  if (!booking) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(booking.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-[#D1FAE5] rounded-full flex items-center justify-center mx-auto mb-3">
            <Check size={32} className="text-[#10B981]" />
          </div>
          <h2 className="text-xl font-bold">Đặt lịch thành công!</h2>
          <p className="text-sm text-gray-500 mt-1">Cảm ơn bạn đã đặt lịch tại Dr Pro Hair Spa</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <div className="text-center mb-3">
            <div className="text-xs text-gray-400">Mã đặt lịch</div>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-2xl font-bold font-mono text-[#2563EB]">{booking.code}</span>
              <button
                onClick={handleCopy}
                className="p-1.5 hover:bg-gray-200 rounded transition"
              >
                {copied ? <Check size={16} className="text-[#10B981]" /> : <Copy size={16} className="text-gray-400" />}
              </button>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <MapPin size={14} className="text-gray-400" />
              <span>{booking.branchName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={14} className="text-gray-400" />
              <span>{format(new Date(booking.date), 'EEEE, dd/MM/yyyy', { locale: vi })}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-gray-400" />
              <span>{booking.time} - {booking.machine}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-500">Dịch vụ</span>
              <span className="font-medium">{booking.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Thành tiền</span>
              <span className="font-bold text-[#2563EB]">{formatCurrency(booking.price)}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#2563EB] text-white rounded-xl font-semibold hover:bg-[#1D4ED8] transition"
        >
          Xong
        </button>
      </div>
    </div>
  )
}
