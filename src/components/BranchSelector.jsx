import { MapPin, Phone } from 'lucide-react'

export default function BranchSelector({ branches, selected, onSelect }) {
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Chọn chi nhánh</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {branches.map((b) => (
          <button
            key={b.id}
            onClick={() => onSelect(b)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              selected?.id === b.id
                ? 'border-[#2563EB] bg-[#DBEAFE]'
                : 'border-gray-200 bg-white hover:border-[#2563EB]/40'
            }`}
          >
            <div className="font-semibold text-base mb-1">{b.name}</div>
            <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
              <MapPin size={14} /> {b.address}
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Phone size={14} /> {b.phone}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
