import { getVietQRUrl, formatCurrency } from '../lib/utils'

export default function PaymentSection({ branch, amount, bookingCode }) {
  if (!branch || !bookingCode) return null

  const qrUrl = getVietQRUrl(
    branch.bank_name,
    branch.bank_account,
    amount,
    bookingCode,
    branch.bank_holder
  )

  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">Thanh toán</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
        <div className="mb-4">
          <div className="text-sm text-gray-500 mb-1">Số tiền cần thanh toán</div>
          <div className="text-3xl font-bold text-[#2563EB]">{formatCurrency(amount)}</div>
        </div>
        <div className="mb-4">
          <img
            src={qrUrl}
            alt="QR Thanh toán"
            className="mx-auto rounded-lg border border-gray-200 max-w-[280px] w-full"
          />
        </div>
        <div className="text-sm text-gray-500 space-y-1">
          <div>Ngân hàng: <span className="font-medium text-gray-700">{branch.bank_name}</span></div>
          <div>Số TK: <span className="font-medium text-gray-700">{branch.bank_account}</span></div>
          <div>Chủ TK: <span className="font-medium text-gray-700">{branch.bank_holder}</span></div>
          <div>Nội dung CK: <span className="font-bold text-[#2563EB]">{bookingCode}</span></div>
        </div>
      </div>
    </div>
  )
}
