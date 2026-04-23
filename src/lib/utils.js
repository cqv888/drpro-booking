export function generateBookingCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'DP-'
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function formatCurrency(amount) {
  return amount.toLocaleString('vi-VN') + 'đ'
}

export function generateTimeSlots(openingTime, closingTime, interval) {
  const slots = []
  const [openH, openM] = openingTime.split(':').map(Number)
  const [closeH, closeM] = closingTime.split(':').map(Number)
  let current = openH * 60 + openM
  const end = closeH * 60 + closeM
  while (current < end) {
    const h = Math.floor(current / 60)
    const m = current % 60
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    current += interval
  }
  return slots
}

export function generateMachineList(count) {
  return Array.from({ length: count }, (_, i) => `M${i + 1}`)
}

export function getVietQRUrl(bankName, account, amount, bookingCode, holder) {
  const bankCodes = {
    'MB Bank': 'MB',
    'Vietcombank': 'VCB',
    'Techcombank': 'TCB',
    'BIDV': 'BIDV',
    'Agribank': 'AGR',
    'VPBank': 'VPB',
    'TPBank': 'TPB',
    'ACB': 'ACB',
    'Sacombank': 'STB',
  }
  const bankCode = bankCodes[bankName] || 'MB'
  const info = encodeURIComponent(bookingCode)
  const name = encodeURIComponent(holder)
  return `https://img.vietqr.io/image/${bankCode}-${account}-compact.jpg?amount=${amount}&addInfo=${info}&accountName=${name}`
}
