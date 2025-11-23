import { useEffect, useRef } from 'react';
import type { StarSystem } from '../../types/sector';

interface SystemTooltipProps {
  system: StarSystem | null;
  position: { x: number; y: number } | null;
}

export default function SystemTooltip({ system, position }: SystemTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tooltipRef.current || !position) return;

    // Position tooltip relative to viewport, avoiding edges
    const tooltip = tooltipRef.current;
    const rect = tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = position.x + 15; // Offset from cursor
    let top = position.y - 10;

    // Adjust if tooltip would go off right edge
    if (left + rect.width > viewportWidth) {
      left = position.x - rect.width - 15; // Show on left side instead
    }

    // Adjust if tooltip would go off bottom edge
    if (top + rect.height > viewportHeight) {
      top = position.y - rect.height - 10; // Show above cursor
    }

    // Adjust if tooltip would go off top edge
    if (top < 0) {
      top = 10;
    }

    // Adjust if tooltip would go off left edge
    if (left < 0) {
      left = 10;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }, [position]);

  if (!system || !position) return null;

  return (
    <div
      ref={tooltipRef}
      style={{
        position: 'fixed',
        pointerEvents: 'none',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        color: '#fff',
        padding: '8px 12px',
        borderRadius: '4px',
        fontSize: '12px',
        fontFamily: 'sans-serif',
        zIndex: 1000,
        border: '1px solid #555',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
        maxWidth: '200px',
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{system.name}</div>
      <div style={{ fontSize: '11px', color: '#ccc' }}>
        {system.primaryWorld.atmosphere} • TL{system.primaryWorld.techLevel}
      </div>
    </div>
  );
}

