import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

// One scroll or swipe moves one screen and holds there, the same for every section and every step of "How we work".
// If the page is moved another way (scrollbar, keyboard) and rests in between, it glides on to the nearest one.
export default function settle(lenis: Lenis) {
  let timer = 0, rest = scrollY, touching = false, moving = false, lastWheel = 0, lastSize = 0, startY = 0, swiped = false;
  let target = 0, pos = 0, speed = 0, movedAt = -1e4;

  // The scroll positions at which a section sits properly on screen.
  const stops = () => {
    const sections = innerWidth > 860 ? "#top, #sell, #about, #why, #contact, #agent" : "#top, #sell, #about, #why, #contact > *, #agent";
    const list = [...document.querySelectorAll(sections)].map((el) => el.getBoundingClientRect().top + scrollY);
    const pin = ScrollTrigger.getAll().find((t) => t.pin);
    // Each step of the pinned section is a stop of its own.
    if (pin) for (let i = 0; i < 4; i++) list.push(pin.start + ((pin.end - pin.start) * i) / 3);
    const max = document.documentElement.scrollHeight - innerHeight;
    list.push(max);
    return { list: list.map((y) => Math.round(Math.min(y, max))).sort((a, b) => a - b), pin };
  };

  const go = () => {
    // Leave the page alone under a finger or while someone is typing.
    if (moving || touching || document.activeElement?.matches("input, textarea")) return;
    const y = scrollY, h = innerHeight;
    const { list, pin } = stops();
    const moved = y - rest;
    rest = y;
    // "How we work" settles on its own steps.
    if (pin && y > pin.start + 2 && y < pin.end - 2) return;
    let to = list.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
    // After a real push, carry on the way it was going instead of falling back.
    if (Math.abs(moved) > h * 0.1) {
      const ahead = moved > 0 ? list.find((s) => s >= y - 2) : [...list].reverse().find((s) => s <= y + 2);
      if (ahead !== undefined && Math.abs(ahead - y) < h * 0.85) to = ahead;
    }
    // Far from every stop means reading something taller than the screen.
    if (Math.abs(to - y) < 2 || Math.abs(to - y) > h * 0.85) return;
    glide(to);
  };

  // The glide is a spring: it eases away, eases in to land, and a further push just moves the landing point
  // without stopping the page first. SPRING sets how quick it is.
  const SPRING = 7;
  const step = (_: number, ms: number) => {
    const dt = Math.min(ms, 50) / 1000;
    speed += (SPRING * SPRING * (target - pos) - 2 * SPRING * speed) * dt;
    pos += speed * dt;
    const landed = Math.abs(target - pos) < 0.6 && Math.abs(speed) < 12;
    lenis.scrollTo(landed ? target : pos, { immediate: true, force: true });
    if (landed) halt();
  };
  const halt = () => { gsap.ticker.remove(step); moving = false; speed = 0; };
  const glide = (to: number) => {
    target = rest = to;
    if (!moving) { pos = scrollY; speed = 0; moving = true; gsap.ticker.add(step); }
  };

  // Go one stop up or down. Content taller than the screen is passed a screenful at a time.
  const move = (dir: number) => {
    // While gliding, a new push counts on from where the page is heading.
    const y = moving ? target : scrollY, h = innerHeight;
    movedAt = performance.now();
    const { list } = stops();
    const next = dir > 0 ? list.find((s) => s > y + 4) : [...list].reverse().find((s) => s < y - 4);
    if (next === undefined) return;
    glide(Math.abs(next - y) > h * 1.05 ? y + dir * h * 0.85 : next);
  };

  // Pinch-zoomed pages and open keyboards keep the browser's own scrolling.
  const free = () => (visualViewport?.scale ?? 1) > 1.01 || !!document.activeElement?.matches("input, textarea");

  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || (visualViewport?.scale ?? 1) > 1.01) return;
    e.preventDefault();
    // When the push happened, not when a busy page got round to it, so one push is never counted twice.
    const now = e.timeStamp, size = Math.abs(e.deltaY);
    // A trackpad keeps sending a fading tail: a new push is one after a pause, or one that suddenly grows.
    const fresh = now - lastWheel > 140 || (size > 30 && size > lastSize * 1.5);
    lastWheel = now;
    lastSize = size;
    // A trackpad speeds up over its first moments, so one swipe may only count once in that time.
    if (fresh && size > 3 && performance.now() - movedAt > 450) move(Math.sign(e.deltaY));
  };
  const touchStart = (e: TouchEvent) => { touching = true; swiped = false; startY = e.touches[0].clientY; clearTimeout(timer); };
  const touchMove = (e: TouchEvent) => {
    if (e.touches.length > 1 || free()) return;
    if (e.cancelable) e.preventDefault();
    const dragged = startY - e.touches[0].clientY;
    if (!swiped && Math.abs(dragged) > 36) { swiped = true; move(Math.sign(dragged)); }
  };

  const wait = () => { clearTimeout(timer); timer = window.setTimeout(go, 180); };
  const up = () => { touching = false; wait(); };
  // A menu or page link takes over from any glide in progress.
  const link = (e: MouseEvent) => { if ((e.target as Element).closest('a[href^="#"]')) halt(); };
  addEventListener("click", link, true);
  addEventListener("scroll", wait, { passive: true });
  addEventListener("touchstart", touchStart, { passive: true });
  addEventListener("touchmove", touchMove, { passive: false });
  addEventListener("wheel", wheel, { passive: false });
  addEventListener("touchend", up, { passive: true });
  addEventListener("touchcancel", up, { passive: true });
  return () => {
    clearTimeout(timer);
    halt();
    removeEventListener("click", link, true);
    removeEventListener("scroll", wait);
    removeEventListener("touchstart", touchStart);
    removeEventListener("touchmove", touchMove);
    removeEventListener("wheel", wheel);
    removeEventListener("touchend", up);
    removeEventListener("touchcancel", up);
  };
}
