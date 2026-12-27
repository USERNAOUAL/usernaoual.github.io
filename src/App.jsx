import { useLayoutEffect, useRef } from 'react'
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

function Painting({ work, index }) {
  const [file, title, alt, ...panels] = work
  const [, , w, h] = panels[0]
  const ratio = (w / 300) / (h / 340)
  return (
    <figure className={panels.length > 1 ? 'triptych' : ''} style={{ '--ratio': ratio }}>
      <div className="frames">
        {panels.map(([x, y, width, height], i) => (
          <div className="frame" key={x}>
            <div className="canvas">
              <img src={`/artworks/${file}.jpg`} alt={i ? '' : alt}
                loading={index < 3 ? 'eager' : 'lazy'}
                style={{ width: 30000 / width + '%', height: 34000 / height + '%',
                  left: -100 * x / width + '%', top: -100 * y / height + '%' }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption><span>{number(index + 1)}</span>{title}</figcaption>
    </figure>
  )
}

function App() {
  const wall = useRef(null)
  const room = useRef(null)
  const current = useRef(null)

  useLayoutEffect(() => {
    const track = wall.current
    const items = Array.from(track.children)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let travel, stops
    function scroll() {
      if (reduced.matches) return
      const progress = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const distance = Math.min(1, Math.max(0, progress)) * travel
      track.style.transform = `translate3d(${-distance}px,0,0)`
      const index = stops.filter(stop => stop <= distance).length
      current.current.textContent = number(Math.min(index + 1, works.length))
      room.current.style.setProperty('--progress', distance / travel)
      room.current.classList.toggle('ending', index === works.length)
    }
    function measure() {
      if (reduced.matches) {
        room.current.parentElement.style.height = ''
        track.style.transform = ''
        return
      }
      travel = track.offsetWidth - room.current.clientWidth
      const centers = items.map(el => el.offsetLeft + el.offsetWidth / 2)
      // Map the first and last stops to the scroll limits on wide screens.
      const scale = travel / (centers.at(-1) - centers[0])
      stops = centers.slice(1).map((center, i) =>
        ((center + centers[i]) / 2 - centers[0]) * scale
      )
      room.current.parentElement.style.height = `calc(100dvh + ${travel}px)`
      scroll()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    observer.observe(room.current)
    measure()
    window.addEventListener('scroll', scroll)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
    }
  }, [])

  return (
    <main>
      <section ref={room} aria-label="Exposition" className="room">
        <header>
          <h1><img src="/nart-wordmark.svg" alt="N’ART" width="264" height="90" /></h1>
          <p>Galerie de Naoual</p>
          <div className="counter" aria-hidden="true">
            <span ref={current}>01</span><i />{number(works.length)}
          </div>
        </header>
        <div className="wall" ref={wall}>
          {works.map((work, index) => <Painting key={work[0]} work={work} index={index} />)}
          <About />
        </div>
        <div className="floor" aria-hidden="true" />
        <div className="hint" aria-hidden="true">Défiler pour explorer <i /></div>
      </section>
    </main>
  )
}

export default App
