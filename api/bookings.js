import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { date, branch_id, phone } = req.query

    if (phone) {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, branches(name), services(name, icon)')
        .eq('customer_phone', phone)
        .order('date', { ascending: false })
        .order('time', { ascending: false })
      if (error) return res.status(500).json({ error: error.message })
      return res.status(200).json(data)
    }

    let query = supabase
      .from('bookings')
      .select('*, branches(name), services(name, icon)')
      .order('time')

    if (date) query = query.eq('date', date)
    if (branch_id) query = query.eq('branch_id', branch_id)

    const { data, error } = await query
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(data)
  }

  if (req.method === 'POST') {
    const {
      code,
      branch_id,
      service_id,
      date,
      time,
      machine,
      customer_name,
      customer_phone,
      customer_note,
      price,
      pay_method,
    } = req.body

    if (!code || !branch_id || !service_id || !date || !time || !machine || !customer_name || !customer_phone || !price) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' })
    }

    // Check availability
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('branch_id', branch_id)
      .eq('date', date)
      .eq('time', time)
      .eq('machine', machine)
      .in('status', ['paid', 'confirmed'])
      .limit(1)

    if (existing && existing.length > 0) {
      return res.status(409).json({ error: 'Khung giờ này đã được đặt' })
    }

    const { data, error } = await supabase.from('bookings').insert({
      code,
      branch_id,
      service_id,
      date,
      time,
      machine,
      customer_name,
      customer_phone,
      customer_note: customer_note || null,
      price,
      pay_method: pay_method || 'qr',
      status: 'paid',
    }).select().single()

    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
