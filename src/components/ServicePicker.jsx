import { Clock } from 'lucide-react'
import { formatCurrency } from '../lib/utils'

export default function ServicePicker({ services, selected, onSelect }) {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Chọn dịch vụ</h2>
      <div className="grid gap-3">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              selected?.id === s.id
                ? 'border-[#2563EB] bg-[#DBEAFE]'
                : 'border-gray-200 bg-white hover:border-[#2563EB]/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-sm text-gray-500">{s.description}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-[#2563EB]">{formatCurrency(s.price)}</div>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={12} /> {s.duration} phút
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
