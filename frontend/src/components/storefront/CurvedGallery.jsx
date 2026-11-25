import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { imageUrl } from '../../services/api';
import './curved-gallery.css';

function CurvedGallery({ items, selectedId, onHover, onSelect, ariaLabel }) {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const draggedRef = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    const cards = cardRefs.current.slice(0, items.length);
    const count = items.length;
    if (!stage || !count) return undefined;

    let target = 0;
    let current = 0;
    let dragging = false;
    let hovering = false;
    let visible = true;
    let startX = 0;
    let startTarget = 0;
    let lastTime = 0;
    let frameId = 0;

    const getSpacing = () => stage.clientWidth / Math.max(4, Math.min(count, 18));

    const layout = () => {
      const width = stage.clientWidth;
      const cardWidth = Math.min(260, Math.max(140, width * 0.22));
      stage.style.setProperty('--cg-card', `${cardWidth}px`);
      stage.style.setProperty('--cg-height', `${Math.min(420, width * (width < 700 ? 0.82 : 0.42))}px`);
      stage.style.setProperty('--cg-perspective', `${Math.max(480, width * 0.78)}px`);
    };

    const render = (time) => {
      if (!reduceMotion) frameId = requestAnimationFrame(render);
      if (!visible) {
        lastTime = 0;
        return;
      }

      const width = stage.clientWidth;
      const spacing = getSpacing();
      if (!hovering && !dragging && !reduceMotion && lastTime) {
        target += Math.min(time - lastTime, 50) * 0.00028;
      }
      lastTime = time;

      const previous = current;
      current += (target - current) * (reduceMotion ? 1 : 0.14);
      const speed = Math.abs(current - previous);
      const maxVerticalOffset = Math.min(120, stage.clientHeight * 0.22);

      cards.forEach((card, index) => {
        if (!card) return;
        let relative = index - current;
        relative = (((relative + count / 2) % count) + count) % count - count / 2;

        const x = relative * spacing;
        const curve = Math.max(-1.3, Math.min(1.3, x / (width * 0.5)));
        const edge = Math.min(Math.abs(curve), 1);
        const angle = curve * 54;
        const depth = edge * edge * Math.min(150, width * 0.16);
        const y = -edge * edge * maxVerticalOffset;
        const scale = 1.12 - edge * 0.38;
        const blur = Math.min(8, edge * edge * (1.2 + speed * 70));

        card.style.transform = `translate3d(${x}px, ${y}px, ${depth}px) rotateY(${-angle}deg) scale(${scale})`;
        card.style.filter = `blur(${blur.toFixed(2)}px)`;
        card.style.zIndex = String(Math.round(100 - edge * 60));
        card.style.visibility = Math.abs(x) < width * 0.8 + 260 ? 'visible' : 'hidden';
      });
    };

    const onPointerDown = (event) => {
      if (event.button !== 0) return;
      dragging = true;
      draggedRef.current = false;
      startX = event.clientX;
      startTarget = target;
      stage.dataset.drag = 'true';
      stage.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (!dragging) return;
      if (Math.abs(event.clientX - startX) > 5) draggedRef.current = true;
      target = startTarget - (event.clientX - startX) / getSpacing();
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      delete stage.dataset.drag;
      target = Math.round(target);
      if (draggedRef.current) {
        const activeIndex = ((target % count) + count) % count;
        onSelect(items[activeIndex]);
      }
      if (reduceMotion) render(performance.now());
      window.setTimeout(() => { draggedRef.current = false; }, 0);
    };

    const onWheel = (event) => {
      const delta = event.deltaX || event.deltaY;
      if (!delta) return;
      event.preventDefault();
      target += delta / getSpacing();
      if (reduceMotion) render(performance.now());
    };

    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') target += 1;
      if (event.key === 'ArrowLeft') target -= 1;
      if (reduceMotion && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
        render(performance.now());
      }
    };

    const onEnter = () => { hovering = true; };
    const onLeave = () => { hovering = false; };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(stage);

    layout();
    frameId = requestAnimationFrame(render);

    window.addEventListener('resize', layout);
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener('resize', layout);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('keydown', onKeyDown);
    };
  }, [items, onSelect, reduceMotion]);

  return (
    <div
      ref={stageRef}
      className="cg-stage"
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
    >
      <div className="cg-scene">
        <div className="cg-ring">
          {items.map((item, index) => (
            <button
              type="button"
              key={item.id}
              ref={(element) => { cardRefs.current[index] = element; }}
              className="cg-card promo-card"
              data-front={selectedId === item.id}
              aria-pressed={selectedId === item.id}
              aria-label={item.label}
              onPointerEnter={() => onHover(item)}
              onClick={() => {
                if (draggedRef.current) return;
                onSelect(item);
              }}
            >
              <img src={imageUrl(item.image)} alt="" draggable="false" />
              <span className="promo-glare" />
              {item.badge ? <span className="promo-num"><i>{item.badge}</i></span> : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CurvedGallery;
