import { useEffect, useRef, useState } from 'react';
import { GALLERY, INSTAGRAM, PHONE, PRODUCTS, STEPS, img } from './data.js';
import { createArena } from './three/createArena.js';
import useReveal from './useReveal.js';
import { tilt } from './tilt.js';

const wa = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const TICKER = 'Fabricantes directos ★ Sin pegante ★ Garantía de 1 año ★ Envíos a toda Colombia ★\u00a0';

function Hero() {
  const stage = useRef(null);
  const arena = useRef(null);
  const [hits, setHits] = useState(0);

  useEffect(() => {
    try { arena.current = createArena(stage.current, setHits); } catch (e) { console.warn(e); stage.current.classList.add('nogl'); }
    return () => { arena.current?.dispose(); arena.current = null; };
  }, []);

  return (
    <div className="hero">
      <div className="copy">
        <div className="kick">Fabricantes en Colombia · Desde 2016</div>
        <h1>¡Choca, rueda y <em>emprende!</em></h1>
        <p>Fabricamos Bumper Ball y te ayudamos a montar tu negocio de diversión.</p>
        <div className="cta">
          <a className="btn" href="#cotizar">Cotizar ahora</a>
          <a className="btn ghost" href="#video">Ver el video</a>
        </div>
      </div>
      <div className="arena">
        <div id="stage" ref={stage} role="img" aria-label="Cancha 3D con burbujas que chocan" />
        <div className="hud">
          <strong>{hits}</strong><small>choques</small>
          <button type="button" className="btn" onClick={() => arena.current?.push()}>¡Empujar!</button>
          {['rojo', 'azul', 'verde', 'dorado'].map((c) => (
            <button key={c} type="button" className={`dot ${c}`} aria-label={`Burbujas en color ${c}`} onClick={() => arena.current?.setColor(c)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Process() {
  return (
    <section className="light" id="proceso">
      <div className="wrap">
        <div className="kick">Paso a paso</div>
        <h2>Del taller a la cancha</h2>
        <ol className="steps">
          {STEPS.map(([photo, title, text], i) => (
            <li key={photo} className="rv">
              <img src={img(photo)} alt={title} loading="lazy" />
              <span>{i + 1}</span><h3>{title}</h3><p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Gallery() {
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  useEffect(() => { if (open) dialog.current.showModal(); }, [open]);
  return (
    <section id="galeria">
      <div className="wrap">
        <div className="kick">Galería</div>
        <h2>Así se vive</h2>
        <div className="gal">
          {GALLERY.map(([photo, title]) => (
            <button key={photo} type="button" className="rv" {...tilt} onClick={() => setOpen({ photo, title })}>
              <img src={img(photo)} alt={title} loading="lazy" /><b>{title}</b>
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialog} aria-label="Foto ampliada" onClick={() => dialog.current.close()} onClose={() => setOpen(null)}>
        {open && <><img src={img(open.photo)} alt={open.title} /><p>{open.title}</p></>}
      </dialog>
    </section>
  );
}

export default function App() {
  const [form, setForm] = useState({ name: '', city: '', product: PRODUCTS[0].name, qty: 4 });
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  useReveal();

  const choose = (product) => {
    setForm((f) => ({ ...f, product }));
    document.getElementById('cotizar').scrollIntoView();
  };
  const send = (e) => {
    e.preventDefault();
    window.open(wa(`Hola, soy ${form.name} de ${form.city}. Quiero cotizar ${form.qty} unidad(es) de ${form.product}.`), '_blank', 'noopener');
  };

  return (
    <>
      <header>
        <div className="wrap">
          <img src={img('logo')} alt="Logo" /><b>Bumper Ball Colombia</b>
          <nav><a href="#productos">Productos</a><a href="#video">Video</a><a href="#proceso">Paso a paso</a><a href="#galeria">Galería</a></nav>
          <a className="btn" href="#cotizar">Cotizar</a>
        </div>
      </header>
      <main>
        <Hero />
        <div className="marquee" aria-hidden="true"><div>{TICKER.repeat(2)}</div></div>
        <section id="productos">
          <div className="wrap">
            <div className="kick">Productos</div>
            <h2>Elige tu burbuja</h2>
            <div className="cards">
              {PRODUCTS.map((p) => (
                <article key={p.name} className="card rv" {...tilt}>
                  <img src={img(p.photo)} alt={p.name} loading="lazy" />
                  <small>{p.tag}</small><h3>{p.name}</h3>
                  <ul>{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                  <button type="button" className="btn" onClick={() => choose(p.name)}>Cotizar</button>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="video" className="video">
          <div className="wrap">
            <div className="kick">Video</div>
            <h2>30 segundos de pura diversión</h2>
            <video src="/video.mp4" poster="/poster.jpg" controls playsInline preload="metadata" />
          </div>
        </section>
        <Process />
        <Gallery />
        <section className="light" id="cotizar">
          <div className="wrap narrow">
            <div className="kick">Cotización</div>
            <h2>Arma tu pedido</h2>
            <form onSubmit={send}>
              <label>Nombre<input required autoComplete="name" {...bind('name')} /></label>
              <label>Ciudad<input required {...bind('city')} /></label>
              <label>Producto<select {...bind('product')}>{PRODUCTS.map((p) => <option key={p.name}>{p.name}</option>)}</select></label>
              <label>Cantidad<input type="number" min="1" max="200" required {...bind('qty')} /></label>
              <button className="btn full">Enviar por WhatsApp</button>
            </form>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <p><b>Bumper Ball Colombia</b> · Inflables y fabricación</p>
          <p>WhatsApp: <a href={`https://wa.me/${PHONE}`}>316 628 5826</a> · Instagram: <a href={INSTAGRAM}>@bumper_ball_colombia</a></p>
          
        </div>
      </footer>
      <a className="btn float" href={`https://wa.me/${PHONE}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
    </>
  );
}
