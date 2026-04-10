'use client';

import { useEffect } from 'react';

export default function DevToolsProtection() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;

    let triggered = false;

    const triggerProtection = () => {
      if (triggered) return;
      triggered = true;

      console.clear();

      // Blur + block interaction
      document.body.style.filter = 'blur(8px)';
      document.body.style.pointerEvents = 'none';

      // Overlay (safe, non-breaking)
      if (!document.getElementById('devtools-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'devtools-overlay';
        overlay.innerText = 'Inspection is not allowed';
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.background = 'black';
        overlay.style.color = 'white';
        overlay.style.display = 'flex';
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';
        overlay.style.zIndex = '999999';
        overlay.style.fontSize = '20px';

        document.body.appendChild(overlay);
      }
    };

    // 🔍 1. Timing-based debugger detection
    const detectDebuggerDelay = () => {
      const start = performance.now();
      debugger;
      const end = performance.now();

      if (end - start > 100) {
        triggerProtection();
      }
    };

    // 🔍 2. Window size detection
    const detectWindowDiff = () => {
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;

      if (widthDiff > 160 || heightDiff > 160) {
        triggerProtection();
      }
    };

    // 🔍 3. Console trap
    const consoleTrap = () => {
      const element = new Image();

      Object.defineProperty(element, 'id', {
        get: function () {
          triggerProtection();
          return '';
        },
      });

      console.log('%c', element);
    };

    // 🔍 4. Keyboard detection
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (
        key === 'f12' ||
        (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (e.ctrlKey && key === 'u')
      ) {
        triggerProtection();
      }
    };

    // 🔁 Intervals (balanced for performance)
    const interval1 = setInterval(detectDebuggerDelay, 2000);
    const interval2 = setInterval(detectWindowDiff, 1000);
    const interval3 = setInterval(consoleTrap, 3000);

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(interval1);
      clearInterval(interval2);
      clearInterval(interval3);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}