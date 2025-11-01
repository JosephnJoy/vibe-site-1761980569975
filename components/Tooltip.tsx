
import React from 'react';
import type { TooltipData } from '../types';

interface TooltipProps {
  tooltipData: TooltipData | null;
}

const Tooltip: React.FC<TooltipProps> = ({ tooltipData }) => {
  if (!tooltipData) {
    return null;
  }

  const { x, y, content } = tooltipData;

  const style: React.CSSProperties = {
    position: 'absolute',
    transform: `translate(${x}px, ${y}px)`,
    transition: 'opacity 0.2s',
    pointerEvents: 'none',
  };

  return (
    <div
      style={style}
      className="bg-gray-900 bg-opacity-80 backdrop-blur-sm text-white p-3 rounded-lg shadow-2xl border border-gray-700 max-w-xs text-sm"
    >
      {content}
    </div>
  );
};

export default Tooltip;
