import { useEffect, useState } from 'react'
import './Shop.css'

const fallbackMenu = {
  Coffee: [['Espresso', 3], ['Flat white', 4.5], ['Cappuccino', 4.5], ['Honey oat latte', 6], ['Rose cardamom mocha', 6.5]],
  Cold: [['Brown butter cold brew', 6.5], ['Iced latte', 5], ['Espresso tonic', 5.5], ['Iced matcha', 5.5]],
  Tea: [['Masala chai', 4.5], ['Earl Grey', 3.5], ['Fresh mint tea', 3.5]],
  Bakes: [['Butter croissant', 4], ['Cinnamon bun', 4.5], ['Banana bread', 4], ['Sea salt cookie', 3]],
}
const toPairs = source => Object.fromEntries(Object.entries(source).map(([category, items]) => [category, items.map(item => Array.isArray(item) ? item : [item.name, item.price])]))
const menuPrices = source => Object.fromEntries(Object.values(source).flat())
const money = n => `$${Number(n).toFixed(2)}`
const today = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('bb-cart')) || {}
    return Object.fromEntries(Object.entries(saved).filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0))
  } catch { return {} }
}

export default function Shop() {
  const [menu, setMenu] = useState(fallbackMenu)
  const [tab, setTab] = useState('Coffee')
  const [cart, setCart] = useState(loadCart)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const prices = menuPrices(menu)

  useEffect(() => {
    fetch('/api/menu')
      .then(response => { if (!response.ok) throw new Error('Menu service unavailable'); return response.json() })
      .then(data => { const next = toPairs(data); setMenu(next); setTab(current => next[current] ? current : Object.keys(next)[0] || 'Coffee') })
      .catch(() => {})
  }, [])

  useEffect(() => {
    try { localStorage.setItem('bb-cart', JSON.stringify(cart)) } catch { /* storage blocked */ }
  }, [cart])

  const change = (name, by) => setCart(current => {
    const next = { ...current, [name]: (current[name] || 0) + by }
    if (next[name] <= 0) delete next[name]
    return next
  })
  const items = Object.entries(cart).filter(([name, quantity]) => name in prices && quantity > 0)
  const count = items.reduce((sum, [, quantity]) => sum + quantity, 0)
  const total = items.reduce((sum, [name, quantity]) => sum + quantity * prices[name], 0)
  const submit = async (path, payload, successMessage) => {
    setNotice('')
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || 'Could not submit your request. Please try again.')
    setNotice(`${result.message || successMessage}${result.order?.id ? ` Order #${result.order.id}.` : ''}`)
    return result
  }

  const order = async event => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = Object.fromEntries(new FormData(formElement))
    try {
      await submit('/api/orders', {
        name: form.name,
        pickupTime: form.time,
        notes: form.notes,
        items: items.map(([name, quantity]) => ({ name, quantity })),
      }, 'Pickup order received.')
      setCart({})
      formElement.reset()
    } catch (error) { setNotice(error.message) }
  }

  const book = async event => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = Object.fromEntries(new FormData(formElement))
    try {
      await submit('/api/bookings', { name: form.name, date: form.date, time: form.time, guests: Number(form.guests) }, 'Table request received.')
      formElement.reset()
    } catch (error) { setNotice(error.message) }
  }

  return (
    <>
      <section className="board wrap" id="order">
        <h2>The full <em>menu.</em></h2>
        <p>Tap add, then collect at the counter.</p>
        <div className="tabs">{Object.keys(menu).map(category => <button key={category} aria-pressed={tab === category} onClick={() => setTab(category)}>{category}</button>)}</div>
        <ul>{(menu[tab] || []).map(([name, price]) => <li key={name}><span>{name}</span><i /><b>{money(price)}</b><button onClick={() => change(name, 1)} aria-label={`Add ${name}`}>{cart[name] ? `Add (${cart[name]})` : 'Add'}</button></li>)}</ul>
      </section>

      <section className="book" id="book">
        <div className="wrap">
          <div><h2>Save a <em>seat.</em></h2><p>Request a table between 7 am and 4 pm.</p></div>
          <form onSubmit={book}>
            <label>Name<input name="name" minLength="2" maxLength="100" required /></label>
            <label>Date<input name="date" type="date" min={today} required /></label>
            <label>Time<input name="time" type="time" min="07:00" max="16:00" required /></label>
            <label>Guests<input name="guests" type="number" min="1" max="8" defaultValue="2" required /></label>
            <button>Request table</button>
            {notice && <p className="form-notice" role="status">{notice}</p>}
          </form>
        </div>
      </section>

      <section className="faq wrap" id="faq">
        <h2>Good to <em>know.</em></h2>
        <details><summary>Do you have non-dairy milk?</summary><p>Yes, oat, almond and soy. Just add it to your order notes.</p></details>
        <details><summary>Can I work from the café?</summary><p>Of course. Pull up a chair and stay a while.</p></details>
        <details><summary>How do pickup orders work?</summary><p>Choose your drinks, send your order, and pay at the counter when you collect it.</p></details>
      </section>

      <button className="cart-button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close order' : `Your order (${count})`}</button>
      {open && <aside className="drawer" aria-label="Your order">
        <h3>Your order</h3>
        {!count && <p>Your cup is empty. Add something from the menu.</p>}
        {items.map(([name, quantity]) => <div className="line" key={name}><span>{name}</span><button onClick={() => change(name, -1)} aria-label={`Remove one ${name}`}>−</button>{quantity}<button onClick={() => change(name, 1)} aria-label={`Add one ${name}`}>+</button></div>)}
        {count > 0 && <form onSubmit={order}>
          <strong>Total {money(total)}</strong>
          <label>Name<input name="name" minLength="2" maxLength="100" required /></label>
          <label>Pickup time<input name="time" type="time" min="07:00" max="17:00" required /></label>
          <label>Notes<textarea name="notes" rows="2" maxLength="500" /></label>
          <button>Place pickup order</button>
          {notice && <p className="form-notice" role="status">{notice}</p>}
        </form>}
      </aside>}
    </>
  )
}