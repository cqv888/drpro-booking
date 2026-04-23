CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  machines INT DEFAULT 4,
  bank_name TEXT,
  bank_account TEXT,
  bank_holder TEXT,
  opening_time TEXT DEFAULT '08:00',
  closing_time TEXT DEFAULT '21:00',
  slot_interval INT DEFAULT 30,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price INT NOT NULL,
  duration INT NOT NULL,
  icon TEXT DEFAULT '💧',
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  branch_id UUID REFERENCES branches(id),
  service_id UUID REFERENCES services(id),
  date DATE NOT NULL,
  time TEXT NOT NULL,
  machine TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_note TEXT,
  price INT NOT NULL,
  pay_method TEXT DEFAULT 'qr',
  status TEXT DEFAULT 'paid',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  branch_id UUID REFERENCES branches(id),
  role TEXT DEFAULT 'owner',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_bookings_date_branch ON bookings(date, branch_id);
CREATE INDEX idx_bookings_phone ON bookings(customer_phone);

-- Seed data
INSERT INTO branches (name, address, phone, machines, bank_name, bank_account, bank_holder) VALUES
('Dr Pro Quận 1', '123 Nguyễn Huệ, Q.1, TP.HCM', '0901234567', 4, 'MB Bank', '0123456789', 'CÔNG TY TNHH DR PRO'),
('Dr Pro Quận 7', '456 Nguyễn Thị Thập, Q.7, TP.HCM', '0907654321', 3, 'MB Bank', '0123456789', 'CÔNG TY TNHH DR PRO');

INSERT INTO services (name, description, price, duration, icon, sort_order) VALUES
('Gội cơ bản', 'Gội + Xả + Sấy', 59000, 15, '💧', 1),
('Gội massage', 'Gội + Massage đầu + Xả + Sấy', 89000, 25, '💆', 2),
('Gội thảo dược', 'Gội thảo dược + Ủ tóc + Xả + Sấy', 129000, 30, '🌿', 3),
('Gội VIP', 'Gội + Massage đầu vai gáy + Ủ tóc + Xả + Sấy', 169000, 40, '👑', 4);
