/** Inclinación 3D al pasar el mouse. Usa la propiedad style sin tocar las clases. */
export const tilt = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = 0.5 - (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${y * 10}deg)`;
  },
  onPointerLeave(e) { e.currentTarget.style.transform = ''; },
};
