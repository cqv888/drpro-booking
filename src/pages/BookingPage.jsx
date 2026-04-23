import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { generateBookingCode, formatCurrency } from '../lib/utils'
import { format } from 'date-fns'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import BranchSelector from '../components/BranchSelector'
import ServicePicker from '../components/ServicePicker'
import Calendar from '../components/Calendar'
import TimeSlotGrid from '../components/TimeSlotGrid'
import PaymentSection from '../components/PaymentSection'
import BookingConfirmModal from '../components/BookingConfirmModal'

const STEPS = ['Chi nhánh', 'Dịch vụ', 'Ngày & giờ', 'Thông tin', 'Thanh toán', 'Xác nhận']

export default function BookingPage() {
  const [step, setStep] = useState(0)
  const [branches, setBranches] = useState([])
  const [services, setServices] = useState([])
  const [selectedBranch, setSelectedBranch] = useState(null)
  const [selectedService, setSelectedService] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [selectedMachine, setSelectedMachine] = useState(null)
  const [bookedSlots, setBookedSlots] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerNote, setCustomerNote] = useState('')
  const [bookingCode, setBookingCode] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadBranches()
    loadServices()
  }, [])

  useEffect(() => {
    if (selectedBranch && selectedDate) {
      loadBookedSlots()
    }
  }, [selectedBranch, selectedDate])

  useEffect(() => {
    if (step === 4 && !bookingCode) {
      setBookingCode(generateBookingCode())
    }
  }, [step])

  async function loadBranches() {
    const { data } = await supabase
      .from('branches')
      .select('*')
      .eq('is_active', true)
    setBranches(data || [])
  }

  async function loadServices() {
    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
    setServices(data || [])
  }

  async function loadBookedSlots() {
    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    const { data } = await supabase
      .from('bookings')
      .select('time, machine')
      .eq('branch_id', selectedBranch.id)
      .eq('date', dateStr)
      .in('status', ['paid', 'confirmed'])
    setBookedSlots(data || [])
  }

  async function handleConfirmBooking() {
    setLoading(true)
    const dateStr = format(selectedDate, 'yyyy-MM-dd')
    const { data, error } = await supabase.from('bookings').insert({
      code: bookingCode,
      branch_id: selectedBranch.id,
      service_id: selectedService.id,
      date: dateStr,
      time: selectedTime,
      machine: selectedMachine,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_note: customerNote || null,
      price: selectedService.price,
      pay_method: 'qr',
      status: 'paid',
    }).select().single()

    if (!error && data) {
      try {
        await fetch('/api/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: bookingCode,
            branch: selectedBranch.name,
            service: selectedService.name,
            date: dateStr,
            time: selectedTime,
            machine: selectedMachine,
            customer: customerName,
            phone: customerPhone,
            price: selectedService.price,
          }),
        })
      } catch (_) {}

      setConfirmedBooking({
        code: bookingCode,
        branchName: selectedBranch.name,
        serviceName: selectedService.name,
        date: dateStr,
        time: selectedTime,
        machine: selectedMachine,
        price: selectedService.price,
      })
      setStep(5)
    } else {
      alert('Có lỗi xảy ra. Vui lòng thử lại.')
    }
    setLoading(false)
  }

  function canNext() {
    switch (step) {
      case 0: return !!selectedBranch
      case 1: return !!selectedService
      case 2: return !!selectedDate && !!selectedTime && !!selectedMachine
      case 3: return customerName.trim() && customerPhone.trim() && /^0\d{9}$/.test(customerPhone.trim())
      case 4: return true
      default: return false
    }
  }

  function handleReset() {
    setStep(0)
    setSelectedBranch(null)
    setSelectedService(null)
    setSelectedDate(null)
    setSelectedTime(null)
    setSelectedMachine(null)
    setCustomerName('')
    setCustomerPhone('')
    setCustomerNote('')
    setBookingCode('')
    setConfirmedBooking(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-3">
          <h1 className="text-xl font-bold text-center text-[#2563EB]">Dr Pro Hair Spa</h1>
          <p className="text-xs text-center text-gray-400">Đặt lịch nhanh chóng</p>
        </div>
      </header>

      {step < 5 && (
        <div className="max-w-lg mx-auto px-4 pt-4">
          <div className="flex items-center gap-1 mb-6">
            {STEPS.slice(0, 5).map((s, i) => (
              <div key={i} className="flex-1">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    i <= step ? 'bg-[#2563EB]' : 'bg-gray-200'
                  }`}
                />
                <div className={`text-[10px] mt-1 text-center ${
                  i === step ? 'text-[#2563EB] font-medium' : 'text-gray-400'
                }`}>
                  {s}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-lg mx-auto px-4 pb-32">
        {step === 0 && (
          <BranchSelector
            branches={branches}
            selected={selectedBranch}
            onSelect={(b) => { setSelectedBranch(b); setSelectedTime(null); setSelectedMachine(null) }}
          />
        )}
        {step === 1 && (
          <ServicePicker
            services={services}
            selected={selectedService}
            onSelect={setSelectedService}
          />
        )}
        {step === 2 && (
          <div className="space-y-4">
            <Calendar selected={selectedDate} onSelect={(d) => { setSelectedDate(d); setSelectedTime(null); setSelectedMachine(null) }} />
            {selectedDate && (
              <TimeSlotGrid
                branch={selectedBranch}
                selectedTime={selectedTime}
                selectedMachine={selectedMachine}
                onSelect={(t, m) => { setSelectedTime(t); setSelectedMachine(m) }}
                bookedSlots={bookedSlots}
              />
            )}
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Thông tin của bạn</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ tên *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0901234567"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition"
                />
                {customerPhone && !/^0\d{9}$/.test(customerPhone.trim()) && (
                  <p className="text-xs text-red-500 mt-1">Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
                <textarea
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Yêu cầu đặc biệt..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none transition resize-none"
                />
              </div>
            </div>

            <div className="mt-6 bg-gray-50 rounded-xl p-4 text-sm space-y-1">
              <div className="font-semibold mb-2">Tóm tắt</div>
              <div className="flex justify-between"><span className="text-gray-500">Chi nhánh</span><span>{selectedBranch?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Dịch vụ</span><span>{selectedService?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Ngày</span><span>{selectedDate && format(selectedDate, 'dd/MM/yyyy')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Giờ</span><span>{selectedTime} - {selectedMachine}</span></div>
              <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                <span className="font-medium">Thành tiền</span>
                <span className="font-bold text-[#2563EB]">{selectedService && formatCurrency(selectedService.price)}</span>
              </div>
            </div>
          </div>
        )}
        {step === 4 && (
          <PaymentSection
            branch={selectedBranch}
            amount={selectedService?.price}
            bookingCode={bookingCode}
          />
        )}
      </main>

      {step < 5 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
          <div className="max-w-lg mx-auto flex gap-3">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition"
              >
                <ArrowLeft size={18} /> Quay lại
              </button>
            )}
            {step < 4 && (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canNext()}
                className={`flex-1 flex items-center justify-center gap-1 py-3 rounded-xl font-semibold transition ${
                  canNext()
                    ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Tiếp theo <ArrowRight size={18} />
              </button>
            )}
            {step === 4 && (
              <button
                onClick={handleConfirmBooking}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold bg-[#10B981] text-white hover:bg-[#059669] transition"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Đang xử lý...' : 'Đã thanh toán - Xác nhận'}
              </button>
            )}
          </div>
        </div>
      )}

      {confirmedBooking && step === 5 && (
        <BookingConfirmModal
          booking={confirmedBooking}
          onClose={handleReset}
        />
      )}
    </div>
  )
}
