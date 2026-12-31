import { useLayoutEffect, useRef } from "react";

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

/** The static boot screen in index.html is also the route transition layer.
 * Let cached navigations paint immediately. Wait for visible media, never
 * for below-the-fold lazy images, and recover from a stalled request. */
export default function Splash({ path }: { path: string }) {
  const first = useRef(true);
  useLayoutEffect(() => {
    const curtain = document.getElementById("cq-boot")!;
    const root = document.getElementById("root")!;
    const initial = first.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stopped = false;
    let visibleSince = initial ? performance.now() : 0;
    const show = () => {
      visibleSince = performance.now();
      curtain.classList.remove("ready");
      curtain.removeAttribute("aria-hidden");
    };
    root.setAttribute("inert", "");
    root.setAttribute("aria-busy", "true");
    const slow = initial ? 0 : window.setTimeout(show, 170);
    let finish = 0;
    function reveal() {
      if (stopped) return;
      stopped = true;
      clearTimeout(slow);
      clearTimeout(timeout);
      first.current = false;
      curtain.classList.add("ready");
      curtain.setAttribute("aria-hidden", "true");
      root.removeAttribute("inert");
      root.removeAttribute("aria-busy");
      window.dispatchEvent(new Event("cq:ready"));
    }
    const timeout = window.setTimeout(reveal, 6000);
    async function prepare() {
      await frame();
      if (stopped) return;
      const images = Array.from(root.querySelectorAll("img")).filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.width && rect.bottom >= 0 && rect.top <= innerHeight;
      });
      await Promise.allSettled([document.fonts.ready, ...images.map(image => image.decode())]);
      await frame();
      if (stopped) return;
      const minimum = reduced ? 0 : initial ? 620 : 260;
      finish = window.setTimeout(reveal, visibleSince ? Math.max(0, minimum - (performance.now() - visibleSince)) : 0);
    }
    void prepare();
    return () => {
      stopped = true;
      [slow, timeout, finish].forEach(clearTimeout);
    };
  }, [path]);
  return null;
}
