// からだ図鑑の動く図（見えている間だけ動かす）
import { useEffect, useId, useRef, useState } from 'react';
import type { PlateDef } from '../anatomy/engine';
import { renderPlate } from '../anatomy/engine';

type Props = {
  plate: PlateDef;
  playing?: boolean;
  speed?: number;
  partners?: boolean;
  labels?: boolean;
  className?: string;
  startAt?: number;
  fps?: number;
  onPhase?: (cue: string | undefined, shortening: boolean | null) => void;
};

export function AnatomyPlate({ plate, playing = true, speed = 1, partners = true, labels = true, className, startAt = 0, fps = 30, onPhase }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [visible, setVisible] = useState(true);
  const elapsed = useRef(startAt);
  const prevLen = useRef<number | undefined>(undefined);
  const last = useRef<{ cue?: string; sh: boolean | null }>({ cue: '__', sh: null });
  const cb = useRef(onPhase);
  cb.current = onPhase;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => setVisible(es.some((e) => e.isIntersecting)), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const draw = (el: SVGSVGElement) => {
    const r = renderPlate(plate, elapsed.current, { partners, labels, prevLen: prevLen.current, uid });
    el.setAttribute('viewBox', r.viewBox);
    el.innerHTML = r.body;
    // 止まっている間は直前の「縮む／伸びる」を残す
    const sh = r.shortening ?? last.current.sh;
    if (r.cue !== last.current.cue || sh !== last.current.sh) { last.current = { cue: r.cue, sh }; cb.current?.(r.cue, sh); }
    prevLen.current = r.len;
  };

  // 止めているとき・設定を変えたとき
  useEffect(() => {
    const el = ref.current;
    if (el) draw(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plate, partners, labels]);

  useEffect(() => {
    if (!playing || !visible) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0, prev = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - prev < 1000 / fps) return;
      const dt = prev ? Math.min(0.2, (now - prev) / 1000) : 0;
      prev = now;
      elapsed.current += dt * speed;
      draw(el);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plate, playing, visible, speed, partners, labels, fps]);

  return <svg ref={ref} className={className} role="img" aria-label="筋肉の動き" preserveAspectRatio="xMidYMid meet" style={{ fontFamily: 'inherit' }} />;
}
