import { useEffect, useState } from 'react'
import './Shop.css'

// Change this to the shop's real inbox: orders and bookings are sent here.
const EMAIL = 'hello@brewandbean.example'

const menu = {
  Coffee: [['Espresso', 3], ['Flat white', 4.5], ['Cappuccino', 4.5], ['Honey oat latte', 6], ['Rose cardamom mocha', 6.5]],
  Cold: [['Brown butter cold brew', 6.5], ['Iced latte', 5], ['Espresso tonic', 5.5], ['Iced matcha', 5.5]],
  Tea: [['Masala chai', 4.5], ['Earl Grey', 3.5], ['Fresh mint tea', 3.5]],
  Bakes: [['Butter croissant', 4], ['Cinnamon bun', 4.5], ['Banana bread', 4], ['Sea salt cookie', 3]],
}

const faqs = [
  ['Do you have non-dairy milk?', 'Yes, oat, almond and soy. Just add it to your order notes.'],
  ['Can I work from the café?', 'Of course. Pull up a chair and stay a while.'],
  ['How do I pay for a pickup order?', 'Pay at the counter when you collect it.'],
]

const money = n => `$${n.toFixed(2)}`
const prices = Object.fromEntries(Object.values(menu).flat())

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('bb-cart')) || {}
    return Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in prices && v > 0))
  } catch { return {} }
}

function send(subject, body) {
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function Shop() {
  const [tab, setTab] = useState('Coffee')
  const [cart, setCart] = useState(load)
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState('')

  useEffect(() => {
    try { localStorage.setItem('bb-cart', JSON.stringify(cart)) } catch { /* storage blocked */ }
  }, [cart])

  const change = (name, by) => setCart(c => {
    const next = { ...c, [name]: (c[name] || 0) + by }
    if (next[name] <= 0) delete next[name]
    return next
  })
  const items = Object.entries(cart)
  const count = items.reduce((s, [, q]) => s + q, 0)
  const total = items.reduce((s, [n, q]) => s + q * prices[n], 0)

  const order = e => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    send(`Pickup order for ${f.name}`, `${items.map(([n, q]) => `${q} x ${n}`).join('\n')}\nTotal: ${money(total)}\nPickup time: ${f.time}\nNotes: ${f.notes}`)
    setSent('order')
  }
  const book = e => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    send(`Table request for ${f.name}`, `Date: ${f.date}\nTime: ${f.time}\nGuests: ${f.guests}`)
    setSent('book')
  }
  const d = new Date()
  const today = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  const draftNote = 'Your email app should open with the details. Press send there, and wait for our reply to confirm.'

  return (
    <>
      <section className="board wrap" id="order">
        <h2>The full <em>menu.</em></h2>
        <p>Tap add, then collect at the counter.</p>
        <div className="tabs">{Object.keys(menu).map(k => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{k}</button>)}</div>
        <ul>{menu[tab].map(([name, price]) => <li key={name}><span>{name}</span><i /><b>{money(price)}</b><button onClick={() => change(name, 1)} aria-label={`Add ${name}`}>{cart[name] ? `Add (${cart[name]})` : 'Add'}</button></li>)}</ul>
      </section>

      <section className="book" id="book">
        <div className="wrap">
          <div><h2>Save a <em>seat.</em></h2><p>Request a table between 7 am and 4 pm.</p></div>
          <form onSubmit={book}>
            <label>Name<input name="name" required /></label>
            <label>Date<input name="date" type="date" min={today} required /></label>
            <label>Time<input name="time" type="time" min="07:00" max="16:00" required /></label>
            <label>Guests<input name="guests" type="number" min="1" max="8" defaultValue="2" required /></label>
            <button>Request table</button>
            {sent === 'book' && <p role="status">{draftNote}</p>}
          </form>
        </div>
      </section>

      <section className="faq wrap" id="faq">
        <h2>Good to <em>know.</em></h2>
        {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <button className="cart-button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close order' : `Your order (${count})`}</button>
      {open && <aside className="drawer" aria-label="Your order">
        <h3>Your order</h3>
        {!count && <p>Your cup is empty. Add something from the menu.</p>}
        {items.map(([n, q]) => <div className="line" key={n}><span>{n}</span><button onClick={() => change(n, -1)} aria-label={`Remove one ${n}`}>−</button>{q}<button onClick={() => change(n, 1)} aria-label={`Add one ${n}`}>+</button></div>)}
        {count > 0 && <form onSubmit={order}>
          <strong>Total {money(total)}</strong>
          <label>Name<input name="name" required /></label>
          <label>Pickup time<input name="time" type="time" min="07:00" max="17:00" required /></label>
          <label>Notes<textarea name="notes" rows="2" /></label>
          <button>Email order</button>
          {sent === 'order' && <p role="status">{draftNote}</p>}
        </form>}
      </aside>}
    </>
  )
}
