import { useState } from 'react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, isBefore, startOfDay, addMonths } from 'date-fns'
import { vi } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Calendar({ selected, onSelect }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const today = startOfDay(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days = []
  let day = calStart
  while (day <= calEnd) {
    days.push(day)
    day = addDays(day, 1)
  }

  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Chọn ngày</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="font-semibold">
            {format(currentMonth, 'MMMM yyyy', { locale: vi })}
          </span>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            const isPast = isBefore(d, today)
            const isCurrentMonth = isSameMonth(d, currentMonth)
            const isSelected = selected && isSameDay(d, selected)
            const isToday = isSameDay(d, today)
            return (
              <button
                key={i}
                disabled={isPast || !isCurrentMonth}
                onClick={() => onSelect(d)}
                className={`aspect-square flex items-center justify-center text-sm rounded-lg transition-all ${
                  !isCurrentMonth
                    ? 'text-gray-200'
                    : isPast
                    ? 'text-gray-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#2563EB] text-white font-bold'
                    : isToday
                    ? 'bg-[#DBEAFE] text-[#2563EB] font-semibold'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                {format(d, 'd')}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
