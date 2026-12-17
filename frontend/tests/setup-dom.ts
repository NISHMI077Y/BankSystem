/**
 * Scratch test harness: installs a jsdom environment BEFORE React loads.
 * Not part of the application — run via tests/mfa-smoke.tsx.
 */
import { JSDOM } from "jsdom";

const dom = new JSDOM(
  '<!doctype html><html><body><div id="root"></div></body></html>',
  { url: "http://localhost/", pretendToBeVisual: true },
);

const g = globalThis as unknown as Record<string, unknown>;

g.window = dom.window;
g.document = dom.window.document;
Object.defineProperty(g, "navigator", {
  value: dom.window.navigator,
  configurable: true,
});
g.HTMLElement = dom.window.HTMLElement;
g.HTMLInputElement = dom.window.HTMLInputElement;
g.Element = dom.window.Element;
g.Node = dom.window.Node;
g.Event = dom.window.Event;
g.KeyboardEvent = dom.window.KeyboardEvent;
g.MouseEvent = dom.window.MouseEvent;
g.FocusEvent = dom.window.FocusEvent;
g.CustomEvent = dom.window.CustomEvent;
g.MutationObserver = dom.window.MutationObserver;
g.NodeFilter = dom.window.NodeFilter;
g.Text = dom.window.Text;
g.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
g.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
g.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
g.localStorage = dom.window.localStorage;
g.IS_REACT_ACT_ENVIRONMENT = true;

// jsdom does not implement ResizeObserver (needed by Radix + Recharts).
if (typeof g.ResizeObserver === "undefined") {
  g.ResizeObserver = class {
    private callback: ResizeObserverCallback;
    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }
    observe(target: Element) {
      queueMicrotask(() => {
        const rect = {
          width: 1000,
          height: 400,
          top: 0,
          left: 0,
          right: 1000,
          bottom: 400,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        };
        const boxSize = [{ inlineSize: 1000, blockSize: 400 }];
        this.callback(
          [
            {
              target,
              contentRect: rect,
              borderBoxSize: boxSize,
              contentBoxSize: boxSize,
              devicePixelContentBoxSize: boxSize,
            } as unknown as ResizeObserverEntry,
          ],
          this as unknown as ResizeObserver,
        );
      });
    }
    unobserve() {}
    disconnect() {}
  };
}

// jsdom reports 0 for layout metrics; give elements a plausible size so
// Recharts' ResponsiveContainer can render its chart.
Object.defineProperty(dom.window.HTMLElement.prototype, "offsetWidth", {
  get: () => 1000,
  configurable: true,
});
Object.defineProperty(dom.window.HTMLElement.prototype, "offsetHeight", {
  get: () => 400,
  configurable: true,
});
Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", {
  get: () => 1000,
  configurable: true,
});
Object.defineProperty(dom.window.HTMLElement.prototype, "clientHeight", {
  get: () => 400,
  configurable: true,
});

const originalGetBoundingClientRect =
  dom.window.Element.prototype.getBoundingClientRect;
dom.window.Element.prototype.getBoundingClientRect = function patchedRect() {
  const rect = originalGetBoundingClientRect.call(this);
  if (rect.width === 0 && rect.height === 0) {
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 1000,
      bottom: 400,
      width: 1000,
      height: 400,
      toJSON: () => ({}),
    } as DOMRect;
  }
  return rect;
};
