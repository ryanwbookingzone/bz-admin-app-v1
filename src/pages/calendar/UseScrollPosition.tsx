import { useRef, useEffect, useLayoutEffect } from "react";
// import { _ } from "@/helper/index";
const isBrowser = typeof window !== `undefined`;

function getScrollPosition({ element, useWindow }) {
  if (!isBrowser) return { x: 0, y: 0 };

  const target = element ? element.current : document.body;
  const position = target.getBoundingClientRect();
  let header = document.getElementById("header") ? document.getElementById("header").offsetHeight : 0;
//   let tracker = document.getElementById("tracker") ? document.getElementById("tracker").offsetHeight : 0;
  let scrollHeight = document.getElementById("bz-calendar-h") ? document.getElementById("bz-calendar-h").scrollHeight : 0;
  let totalHeight = header + scrollHeight;
  const windowHeight = totalHeight - document.documentElement.clientHeight;
  let percentage = parseInt(((window.scrollY / windowHeight)*100).toFixed(2));
  return useWindow
    ? { x: window.scrollX, y: window.scrollY, percentage:  percentage > 100 ? 100 : percentage }
    : { x: position.left, y: position.top, percentage:  percentage > 100 ? 100 : percentage };
}

export function useScrollPosition(effect, deps, element, useWindow, wait?: false) {
  const position = useRef(getScrollPosition({ element, useWindow }));

  let throttleTimeout = null;

  const callBack = () => {
    const currPos = getScrollPosition({ element, useWindow });
    effect({ prevPos: position.current, currPos });
    position.current = currPos;
    throttleTimeout = null;
  };

  useLayoutEffect(() => {
    const handleScroll = () => {
      if (wait) {
        if (throttleTimeout === null) {
          throttleTimeout = setTimeout(callBack, wait);
        }
      } else {
        callBack();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, deps);
}