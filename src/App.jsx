import { useState } from 'react'
import './App.css'
import Shop from './Shop.jsx'

const drinks = [
  { name: 'Honey oat latte', note: 'Double espresso · wildflower honey · oat milk', price: '$6', image: 'photo-1461023058943-07fcbe16d735' },
  { name: 'Brown butter cold brew', note: 'Slow-steeped for 18 hours · a little sea salt', price: '$6.5', image: 'photo-1517701604599-bb29b565090c' },
  { name: 'Rose cardamom mocha', note: 'Dark chocolate · rose · freshly ground cardamom', price: '$6.5', image: 'photo-1578314675249-a6910f80cc4e' },
]

function BeanMark() {
  return <svg className="bean-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M28.8 5.8C21.6 3.5 11.6 10.1 8 19.4c-3.7 9.3.3 17.3 7.5 15 7.2-2.3 17.2-8.9 20.8-18.2 3.7-9.3-.3-17.3-7.5-15Z"/><path d="M29.8 5.3c-8.5 7-14.9 14.3-19.5 27.5"/></svg>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <main>
      <div className="announcement">A little pause, brewed fresh. <span>Open daily · 7am—5pm</span></div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Brew & Bean home"><BeanMark /><span>brew<span className="amp">&</span>bean<small>COFFEE · SLOW DAYS</small></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">{menuOpen ? 'Close' : 'Menu'} <span>☰</span></button>
        <nav className={menuOpen ? 'open' : ''} aria-label="Main navigation">
          <a href="#menu" onClick={closeMenu}>The menu</a><a href="#order" onClick={closeMenu}>Order pickup</a><a href="#book" onClick={closeMenu}>Book a table</a><a href="#story" onClick={closeMenu}>Our story</a><a href="#visit" onClick={closeMenu}>Find us</a><a className="nav-cta" href="#visit" onClick={closeMenu}>Come say hi <span>↗</span></a>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-image" role="img" aria-label="Freshly brewed coffee in a sunlit café" />
        <div className="hero-copy">
          <p className="eyebrow"><span /> YOUR NEIGHBORHOOD COFFEE RITUAL</p>
          <h1>Good coffee.<br /><em>Soft mornings.</em></h1>
          <p className="hero-text">A warm little corner for really good coffee, fresh pastries, and taking your time.</p>
          <a className="button button-dark" href="#menu">Find your usual <span>↗</span></a>
          <div className="hero-note"><span className="note-line" /> Made slowly, loved daily</div>
        </div>
        <div className="hero-stamp"><span>SMALL BATCH</span><b>✳</b><span>BIG COMFORT</span></div>
        <div className="hero-side">GOOD THINGS TAKE A LITTLE TIME · GOOD THINGS TAKE A LITTLE TIME ·</div>
      </section>

      <section className="intro wrap">
        <p className="eyebrow">A GOOD PLACE TO LAND</p>
        <h2>Come as you are.<br /><em>Stay for another.</em></h2>
        <p>We make the kind of coffee that turns “just one” into your favorite part of the day. Thoughtfully sourced, carefully made, always served with a smile.</p>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading wrap"><div><p className="eyebrow">A FEW HOUSE FAVORITES</p><h2>Made with <em>feeling.</em></h2></div><a className="text-link" href="#order">See the full menu <span>↗</span></a></div>
        <div className="drink-grid wrap">{drinks.map((drink, i) => <article className="drink-card" key={drink.name}><div className="drink-photo" style={{ backgroundImage: `url(https://images.unsplash.com/${drink.image}?auto=format&fit=crop&w=900&q=85)` }}><span className="drink-number">0{i + 1}</span></div><div className="drink-info"><div><h3>{drink.name}</h3><p>{drink.note}</p></div><span className="price">{drink.price}</span></div></article>)}</div>
        <p className="menu-footnote wrap">Good things change with the season. Ask us what’s pouring today.</p>
      </section>

      <Shop />

      <section className="story" id="story"><div className="story-photo" role="img" aria-label="A cozy café table with coffee and flowers"/><div className="story-copy"><p className="eyebrow">A TABLE FOR EVERYONE</p><h2>Not in a rush.<br /><em>Never out of room.</em></h2><p>Brew & Bean started with a simple idea: the neighborhood needed a place that felt like an exhale. So we found the coziest corner, found some lovely coffee, and left a seat open for you.</p><a className="text-link" href="#faq">Good to know <span>↗</span></a><div className="story-sign">See you soon <BeanMark /></div></div></section>

      <section className="visit wrap" id="visit"><div className="visit-title"><p className="eyebrow">YOUR CUP IS WAITING</p><h2>Meet you<br /><em>around the corner.</em></h2></div><div className="visit-card"><div><span className="visit-label">COME FIND US</span><p>18 Willow Lane<br />Brooklyn, NY 11222</p><a href="https://maps.google.com/?q=18+Willow+Lane+Brooklyn+NY" target="_blank" rel="noreferrer">Get directions ↗</a></div><div><span className="visit-label">WHEN WE’RE HERE</span><p>Every day<br />7:00 am — 5:00 pm</p><span className="open-note"><i /> Coffee’s on</span></div></div></section>

      <footer><div className="footer-main"><a className="brand footer-brand" href="#home"><BeanMark /><span>brew<span className="amp">&</span>bean<small>COFFEE · SLOW DAYS</small></span></a><p>A little warmth in your everyday.</p><a className="instagram" href="https://instagram.com" target="_blank" rel="noreferrer">FOLLOW ALONG&nbsp; ↗</a></div><div className="footer-bottom"><span>© 2026 BREW & BEAN</span><span>MADE WITH A LITTLE EXTRA LOVE <b>♥</b></span><a href="#home">BACK TO TOP ↑</a></div></footer>
    </main>
  )
}

export default App
