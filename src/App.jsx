import { useEffect, useState } from "react"
import About from './components/About'
import './App.css'

// Crop coordinates on a 300 × 340 preview of each square photograph.
// Keep the original JPEGs intact, including the spaces between triptych panels.
const works = [
  ['majorelle', 'Jardin Majorelle', 'Porte bleue sous les branches d’un arbre', [80, 72, 137, 197]],
  ['bateau', 'Navigation', 'Voilier sur une mer sombre sous un ciel rouge et or', [62, 105, 175, 130]],
  ['yellow_flower', 'Fleur dorée', 'Grandes fleurs jaunes vues au ras du sol sur fond de ciel bleu', [87, 71, 125, 199]],
  ['abstrait', 'Abstraction moderne', 'Plans bleus et ivoire traversés de lignes noires', [62, 114, 174, 114]],
  ['vase_bleu', 'Vase azur', 'Branches fleuries dans un vase bleu sur une table drapée de rouge', [89, 72, 116, 196]],
  ['beach', 'Plage sereine', 'Vagues vertes ourlées d’écume sur le sable rouge', [88, 72, 128, 197]],
  ['montagne', 'Paysage montagnard', 'Reflets de sommets bleutés dans un lac', [63, 99, 174, 140]],
  ['fenetre', 'Fenêtre sur l’art', 'Fenêtre aux rideaux rouges et branche de fleurs roses', [66, 71, 171, 196]],
  ['oiseaux', 'Envol', 'Silhouettes d’oiseaux parmi des touches jaunes, noires et vertes', [93, 126, 112, 84]],
  ['fleurs_jaune', 'Bouquet lumineux', 'Fleurs jaunes sur une branche courbe sur fond noir', [83, 71, 132, 198]],
  ['la_ghaleb', 'Calligraphie arabe', 'Lettres arabes dorées sur fond noir étoilé', [63, 113, 173, 112]],
  ['boujie', 'Élégance', 'Flamme d’une bougie sous un paysage crépusculaire', [88, 71, 123, 198]],
  ['collection', 'Collection privée', 'Triptyque de formes géométriques vertes, brunes et crème', [63, 132, 55, 96], [123, 113, 55, 94], [184, 135, 54, 93]],
  ['vase', 'Nature morte', 'Vase transparent et petites fleurs jaunes sur fond bleu pâle', [100, 94, 98, 152]],
  ['dessin_gibli', 'Inspiration Ghibli', 'Personnage en robe rouge et chapeau de paille face au paysage', [93, 93, 113, 132]],
  ['coucher_soleil', 'Coucher de soleil', 'Palmiers et oiseaux en silhouette devant le soleil couchant', [66, 107, 151, 127]],
]

const number = n => String(n).padStart(2, '0')

function Painting({ work, index, active }) {
  const [file, title, alt, ...panels] = work
  const [, , w, h] = panels[0]
  const ratio = (w / 300) / (h / 340)
  const slot = Math.floor(index / 2)
  const frame = (
    <div className={panels.length > 1 ? 'triptych' : 'painting'}>
      {panels.map(([x, y, width, height], i) => (
        <div className="canvas" key={x}>
          <img src={`/artworks/${file}.jpg`} alt={i ? '' : alt}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            style={{ width: 30000 / width + '%', height: 34000 / height + '%',
              left: -100 * x / width + '%', top: -100 * y / height + '%' }} />
        </div>
      ))}
    </div>
  )
  return (
    <div className="work" style={{
      '--side': index % 2 ? 1 : -1,
      '--column': slot % 2,
      '--row': Math.floor(slot / 2),
      '--compact-column': slot % 3,
      '--compact-row': Math.floor(slot / 3),
      '--ratio': ratio,
    }}>
      <a className="hanging" href={`#${file}`} aria-label={title}
        aria-current={index === active ? 'true' : undefined}>
        {frame}
      </a>
      <figure className={index === active ? 'on' : 'away'}
        aria-hidden={active !== index} aria-label={title}>
        {frame}
      </figure>
    </div>
  )
}

function App() {
  const [active, setActive] = useState(0)
  const ending = active === works.length

  useEffect(() => {
    const stops = [...document.querySelectorAll('.stop')]
    function update() {
      const index = Math.round(window.scrollY / stops[0].getBoundingClientRect().height)
      const next = Math.min(works.length, Math.max(0, index))
      setActive(next)
    }
    function step(direction) {
      const index = Math.round(window.scrollY / stops[0].getBoundingClientRect().height)
      stops[index + direction]?.scrollIntoView()
    }
    // A small wheel notch otherwise snaps back to the same full-height stop.
    // Group the trailing events from a single trackpad gesture.
    let delta = 0
    let lastWheel = 0
    let lastStep = -Infinity
    function wheel(event) {
      if (event.ctrlKey || event.metaKey || !event.cancelable) return
      event.preventDefault()
      const now = performance.now()
      const movement = Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX : event.deltaY
      if (now - lastWheel > 150 || movement * delta < 0) delta = 0
      lastWheel = now
      if (now - lastStep < 550) return
      delta += movement * (event.deltaMode ? 30 : 1)
      if (Math.abs(delta) >= 30) {
        step(Math.sign(delta))
        lastStep = now
        delta = 0
      }
    }
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    let start
    function touchStart(event) {
      start = event.touches.length === 1 ? event.touches[0] : null
    }
    function touchEnd(event) {
      if (!start) return
      const end = event.changedTouches[0]
      const dx = start.clientX - end.clientX
      if (Math.abs(dx) > Math.max(40, Math.abs(start.clientY - end.clientY) * 1.5)) {
        step(Math.sign(dx))
      }
    }
    update()
    window.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    window.addEventListener('keydown', keydown)
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('touchstart', touchStart, { passive: true })
    window.addEventListener('touchend', touchEnd)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', touchStart)
      window.removeEventListener('touchend', touchEnd)
    }
  }, [])

  return (
    <main>
      <section className="gallery" aria-label="Exposition">
        <div className="room">
          {works.map((work, index) => <Painting key={work[0]} {...{ work, index, active }} />)}
          <div className={ending ? 'statement on' : 'statement after'} aria-hidden={!ending}>
            <About />
          </div>
        </div>
        <header>
          <h1><img src="/nart-wordmark.svg" alt="N’ART" width="264" height="90" /></h1>
          <p>Galerie de Naoual</p>
        </header>
        <footer>
          <div aria-live="polite" aria-atomic="true" key={ending ? 'about' : 'art'}>
            <div className="index">{number(Math.min(active + 1, works.length))}
              <i style={{ '--progress': Math.min(1, (active + 1) / works.length) }} />
              {number(works.length)}
            </div>
            <p key={active}>{ending ? 'Naoual' : works[active][1]}</p>
          </div>
          {!ending && <div className="hint">Défiler <span>pour explorer</span><i /></div>}
        </footer>
      </section>
      {works.map(([file]) => <div key={file} id={file} className="stop" />)}
      <div className="stop" />
    </main>
  )
}

export default App
