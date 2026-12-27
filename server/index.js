import express from 'express'
import pg from 'pg'

const { Pool } = pg
const app = express()
const port = Number(process.env.PORT || 3000)
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

app.use(express.json({ limit: '32kb' }))

const menu = {
  Coffee: [['Espresso', 3], ['Flat white', 4.5], ['Cappuccino', 4.5], ['Honey oat latte', 6], ['Rose cardamom mocha', 6.5]],
  Cold: [['Brown butter cold brew', 6.5], ['Iced latte', 5], ['Espresso tonic', 5.5], ['Iced matcha', 5.5]],
  Tea: [['Masala chai', 4.5], ['Earl Grey', 3.5], ['Fresh mint tea', 3.5]],
  Bakes: [['Butter croissant', 4], ['Cinnamon bun', 4.5], ['Banana bread', 4], ['Sea salt cookie', 3]],
}
const prices = new Map(Object.values(menu).flat().map(([name, price]) => [name, price]))
const text = value => typeof value === 'string' ? value.trim() : ''
const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

async function initializeDatabase() {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await pool.query('SELECT 1')
      break
    } catch (error) {
      if (attempt === 30) throw error
      console.log(`Waiting for PostgreSQL (${attempt}/30)...`)
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pickup_orders (
      id BIGSERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      pickup_time TIME NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      items JSONB NOT NULL,
      total NUMERIC(8, 2) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS table_bookings (
      id BIGSERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      booking_date DATE NOT NULL,
      booking_time TIME NOT NULL,
      guests SMALLINT NOT NULL CHECK (guests BETWEEN 1 AND 8),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)
}

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'connected' })
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' })
  }
})

app.get('/api/menu', (_req, res) => {
  res.json(Object.fromEntries(Object.entries(menu).map(([category, entries]) => [
    category,
    entries.map(([name, price]) => ({ name, price })),
  ])))
})

app.post('/api/orders', async (req, res, next) => {
  try {
    const customerName = text(req.body?.name)
    const pickupTime = text(req.body?.pickupTime)
    const notes = text(req.body?.notes)
    const requestedItems = req.body?.items
    if (customerName.length < 2 || customerName.length > 100) return res.status(400).json({ error: 'Enter a name between 2 and 100 characters.' })
    if (!validTime(pickupTime) || pickupTime < '07:00' || pickupTime > '17:00') return res.status(400).json({ error: 'Choose a pickup time between 7:00 and 17:00.' })
    if (notes.length > 500) return res.status(400).json({ error: 'Order notes must be 500 characters or fewer.' })
    if (!Array.isArray(requestedItems) || requestedItems.length < 1 || requestedItems.length > 20) return res.status(400).json({ error: 'Add at least one menu item.' })

    const items = []
    let total = 0
    for (const item of requestedItems) {
      const name = text(item?.name)
      const quantity = Number(item?.quantity)
      if (!prices.has(name) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ error: 'One or more order items are invalid.' })
      const price = prices.get(name)
      items.push({ name, quantity, price })
      total += price * quantity
    }
    const result = await pool.query(
      'INSERT INTO pickup_orders (customer_name, pickup_time, notes, items, total) VALUES ($1, $2, $3, $4::jsonb, $5) RETURNING id, total',
      [customerName, pickupTime, notes, JSON.stringify(items), total.toFixed(2)],
    )
    res.status(201).json({ message: 'Pickup order received.', order: result.rows[0] })
  } catch (error) { next(error) }
})

app.post('/api/bookings', async (req, res, next) => {
  try {
    const customerName = text(req.body?.name)
    const bookingDate = text(req.body?.date)
    const bookingTime = text(req.body?.time)
    const guests = Number(req.body?.guests)
    if (customerName.length < 2 || customerName.length > 100) return res.status(400).json({ error: 'Enter a name between 2 and 100 characters.' })
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) || Number.isNaN(Date.parse(`${bookingDate}T00:00:00Z`))) return res.status(400).json({ error: 'Choose a valid date.' })
    if (bookingDate < new Date().toISOString().slice(0, 10)) return res.status(400).json({ error: 'Choose today or a future date.' })
    if (!validTime(bookingTime) || bookingTime < '07:00' || bookingTime > '16:00') return res.status(400).json({ error: 'Choose a table time between 7:00 and 16:00.' })
    if (!Number.isInteger(guests) || guests < 1 || guests > 8) return res.status(400).json({ error: 'Bookings are for 1 to 8 guests.' })

    const result = await pool.query(
      'INSERT INTO table_bookings (customer_name, booking_date, booking_time, guests) VALUES ($1, $2, $3, $4) RETURNING id',
      [customerName, bookingDate, bookingTime, guests],
    )
    res.status(201).json({ message: 'Table request received.', bookingId: result.rows[0].id })
  } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
  void _next
})

initializeDatabase()
  .then(() => app.listen(port, '0.0.0.0', () => console.log(`Brew & Bean API listening on ${port}`)))
  .catch(error => { console.error('Could not start API:', error); process.exit(1) })

process.on('SIGTERM', async () => { await pool.end(); process.exit(0) })


