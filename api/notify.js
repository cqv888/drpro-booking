export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL
  if (!webhookUrl) {
    return res.status(200).json({ ok: true, skipped: true })
  }

  const { code, branch, service, date, time, machine, customer, phone, price } = req.body

  const priceStr = price ? price.toLocaleString('vi-VN') + 'đ' : '?'
  const message = [
    '📅 *Đặt lịch mới*',
    '',
    `Mã: \`${code}\``,
    `Chi nhánh: ${branch}`,
    `Dịch vụ: ${service}`,
    `Ngày: ${date}`,
    `Giờ: ${time} - ${machine}`,
    `Khách: ${customer}`,
    `SĐT: ${phone}`,
    `Thành tiền: ${priceStr}`,
  ].join('\n')

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: message,
        parse_mode: 'Markdown',
      }),
    })
    return res.status(200).json({ ok: true })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
