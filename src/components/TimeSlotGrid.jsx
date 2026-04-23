import { generateTimeSlots, generateMachineList } from '../lib/utils'

export default function TimeSlotGrid({
  branch,
  selectedTime,
  selectedMachine,
  onSelect,
  bookedSlots = [],
}) {
  if (!branch) return null

  const slots = generateTimeSlots(branch.opening_time, branch.closing_time, branch.slot_interval)
  const machines = generateMachineList(branch.machines)

  const machineColors = [
    'bg-blue-100 text-blue-700 border-blue-300',
    'bg-green-100 text-green-700 border-green-300',
    'bg-purple-100 text-purple-700 border-purple-300',
    'bg-orange-100 text-orange-700 border-orange-300',
    'bg-pink-100 text-pink-700 border-pink-300',
  ]

  const isBooked = (time, machine) => {
    return bookedSlots.some((b) => b.time === time && b.machine === machine)
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Chọn giờ & máy</h2>
      <div className="flex gap-2 mb-3 flex-wrap">
        {machines.map((m, i) => (
          <span
            key={m}
            className={`text-xs px-2 py-1 rounded-full border ${machineColors[i % machineColors.length]}`}
          >
            {m}
          </span>
        ))}
        <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-500">
          Đã đặt
        </span>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 max-h-80 overflow-y-auto">
        <div className="space-y-2">
          {slots.map((time) => (
            <div key={time} className="flex items-center gap-2">
              <span className="text-sm font-mono w-12 text-gray-500 shrink-0">{time}</span>
              <div className="flex gap-1 flex-1 flex-wrap">
                {machines.map((machine, mi) => {
                  const booked = isBooked(time, machine)
                  const isSelected = selectedTime === time && selectedMachine === machine
                  return (
                    <button
                      key={machine}
                      disabled={booked}
                      onClick={() => onSelect(time, machine)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        booked
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                          : isSelected
                          ? 'bg-[#2563EB] text-white border-[#2563EB] ring-2 ring-[#2563EB]/30'
                          : machineColors[mi % machineColors.length] + ' hover:opacity-80 cursor-pointer'
                      }`}
                    >
                      {machine}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
