'use client';

import { useEffect } from 'react';
import disableDevtool from 'disable-devtool';

export default function DevToolsProtection() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;

    let triggered = false;
    let debuggerInterval: any = null;

    // 🔴 Start aggressive debugger loop (only after detection)
    const startDebuggerLoop = () => {
      if (debuggerInterval) return;

      debuggerInterval = setInterval(() => {
        Function('debugger')();
      }, 100);
    };

    // 🔴 Main protection trigger
    const triggerProtection = () => {
      if (triggered) return;
      triggered = true;

      console.clear();

      // Start debugger spam
      startDebuggerLoop();

      // Blur + disable interaction
      document.body.style.filter = 'blur(10px)';
      document.body.style.pointerEvents = 'none';
      document.body.style.overflow = 'hidden';

      // Overlay message
      if (!document.getElementById('devtools-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'devtools-overlay';

        overlay.innerHTML = `
          <div style="text-align:center;">
            <h1 style="font-size:28px; margin-bottom:10px;">⚠️ Access Restricted</h1>
            <p style="font-size:18px;">
              Inspecting this website is not allowed.
            </p>
          </div>
        `;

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

        document.body.appendChild(overlay);
      }
    };

    // 🧠 1. Timing-based detection
    const detectDebuggerDelay = () => {
      const start = performance.now();

      debugger;

      const end = performance.now();

      if (end - start > 100) {
        triggerProtection();
      }
    };

    // 🧠 2. Window size detection
    const detectWindowDiff = () => {
      if (
        window.outerWidth - window.innerWidth > 160 ||
        window.outerHeight - window.innerHeight > 160
      ) {
        triggerProtection();
      }
    };

    // 🧠 3. Console trap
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

    // 🧠 4. Keyboard detection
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

    // 📦 5. disable-devtool integration
    disableDevtool({
      ondevtoolopen: () => {
        triggerProtection();
      },
      clearLog: true,
      disableSelect: true,
      disableCopy: true,
      disableCut: true,
      interval: 1000,
    });

    // 🔁 Intervals (balanced)
    const interval1 = setInterval(detectDebuggerDelay, 2000);
    const interval2 = setInterval(detectWindowDiff, 1000);
    const interval3 = setInterval(consoleTrap, 3000);

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(interval1);
      clearInterval(interval2);
      clearInterval(interval3);
      document.removeEventListener('keydown', handleKeyDown);

      if (debuggerInterval) clearInterval(debuggerInterval);
    };
  }, []);

  return null;
}