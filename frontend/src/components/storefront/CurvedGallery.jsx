import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { imageUrl } from '../../services/api';
import './curved-gallery.css';

const MIN_POSITIONS = 16;
const GAP = 0.86;
const PERSPECTIVE_RATIO = 2.09;
const CARD_RATIO = 1.14;
const MIN_RADIUS = 0.15;
const MIN_CARD = 0.07;

function CurvedGallery({ items, selectedId, onHover, onSelect, onLeave, ariaLabel }) {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const draggedRef = useRef(false);
  const moveToRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const slots = useMemo(() => {
    if (!items.length) return [];
    const repeat = Math.ceil(MIN_POSITIONS / items.length);
    return Array.from({ length: items.length * repeat }, (_, index) => ({
      key: `${items[index % items.length].id}-${index}`,
      item: items[index % items.length],
    }));
  }, [items]);

  useEffect(() => {
    const stage = stageRef.current;
    const total = slots.length;
    const cards = cardRefs.current.slice(0, total);
    if (!stage || !total) return undefined;

    const count = total;
    const step = (Math.PI * 2) / count;
    let radius = 0;
    let perspective = 0;
    let limit = 0;
    let target = 0;
    let current = 0;
    let dragging = false;
    let hovering = false;
    let visible = true;
    let startX = 0;
    let startTarget = 0;
    let lastTime = 0;
    let frameId = 0;

    const getSpacing = () => stage.clientWidth / 16;

    const layout = () => {
      const width = stage.clientWidth;
      const base = Math.max(width, 520);
      radius = Math.max(base * MIN_RADIUS, (base * MIN_CARD) / (step * GAP));
      perspective = radius * PERSPECTIVE_RATIO;
      const cardWidth = radius * step * GAP;
      const cardHeight = cardWidth * CARD_RATIO;

      let best = 0;
      let edgeScale = 0;
      limit = 0;
      for (let angle = 0; angle < Math.PI; angle += 0.005) {
        const depth = radius * (1 - Math.cos(angle));
        if (perspective - depth <= 0) break;
        const scale = perspective / (perspective - depth);
        const projected = radius * Math.sin(angle) * scale;
        if (projected > best) {
          best = projected;
          limit = angle;
        }
        if (!edgeScale && projected >= width / 2) edgeScale = scale;
      }
      if (!edgeScale) {
        const depth = radius * (1 - Math.cos(limit));
        edgeScale = perspective / (perspective - depth);
      }

      stage.style.setProperty('--cg-card-w', `${cardWidth}px`);
      stage.style.setProperty('--cg-card-h', `${cardHeight}px`);
      stage.style.setProperty('--cg-height', `${cardHeight * edgeScale * 1.04}px`);
    };

    const render = (time) => {
      if (!reduceMotion) frameId = requestAnimationFrame(render);
      if (!visible) {
        lastTime = 0;
        return;
      }

      if (!hovering && !dragging && !reduceMotion && lastTime) {
        target += Math.min(time - lastTime, 50) * 0.0005;
      }
      lastTime = time;
      current += (target - current) * (reduceMotion ? 1 : 0.16);

      cards.forEach((card, index) => {
        if (!card) return;
        let relative = index - current;
        relative = (((relative + count / 2) % count) + count) % count - count / 2;

        const angle = relative * step;
        if (Math.abs(angle) > limit) {
          card.style.visibility = 'hidden';
          return;
        }

        const x = radius * Math.sin(angle);
        const z = radius * (1 - Math.cos(angle));
        card.style.visibility = 'visible';
        card.style.transform = `perspective(${perspective}px) translate3d(${x}px, 0, ${z}px) rotateY(${(-angle * 180) / Math.PI}deg)`;
        card.style.zIndex = String(Math.round(z));
      });
    };

    moveToRef.current = (index) => {
      target = index + Math.round((target - index) / count) * count;
      if (reduceMotion) render(performance.now());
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
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      target += event.key === 'ArrowRight' ? 1 : -1;
      if (reduceMotion) render(performance.now());
    };

    const onEnter = () => { hovering = true; };
    const onExit = () => { hovering = false; };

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
    stage.addEventListener('pointerleave', onExit);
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
      stage.removeEventListener('pointerleave', onExit);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('keydown', onKeyDown);
    };
  }, [slots, reduceMotion]);

  return (
    <div
      ref={stageRef}
      className="cg-stage"
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') onLeave?.();
      }}
    >
      <div className="cg-scene">
        <div className="cg-ring">
          {slots.map(({ key, item }, index) => (
            <button
              type="button"
              key={key}
              ref={(element) => { cardRefs.current[index] = element; }}
              className="cg-card"
              aria-pressed={selectedId === item.id}
              aria-label={item.label}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') onHover(item);
              }}
              onClick={() => {
                if (draggedRef.current) return;
                moveToRef.current?.(index);
                onSelect(item);
              }}
            >
              <img src={imageUrl(item.image)} alt="" draggable="false" />
              {item.badge ? (
                <span className="absolute left-1 top-1 bg-brand-strong px-1.5 py-1 text-[10px] font-semibold leading-none text-white">
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CurvedGallery;