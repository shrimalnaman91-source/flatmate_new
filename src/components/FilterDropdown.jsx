import React, { useEffect, useRef } from 'react';

/**
 * Lightweight popover that closes on outside click and Escape.
 * Anchored to its trigger via CSS (absolute positioning on .filter-pill wrapper).
 */
export default function FilterDropdown({ children, onClose, align = 'left' }) {
  const ref = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.parentElement.contains(e.target)) {
        onClose();
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    // Delay attachment so the click that opened us doesn't close us
    const t = setTimeout(() => {
      document.addEventListener('mousedown', onDocClick);
      document.addEventListener('keydown', onKey);
    }, 0);
    return () => {
      clearTimeout(t);
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="dropdown" ref={ref} style={align === 'right' ? { right: 0, left: 'auto' } : undefined}>
      {children}
    </div>
  );
}
