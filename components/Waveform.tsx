import React from 'react';

interface WaveformProps {
  data: Uint8Array;
}

const Waveform: React.FC<WaveformProps> = ({ data }) => {
  const width = 200; // SVG width
  const height = 30; // SVG height
  const barWidth = 2;
  const barSpacing = 1;
  
  if (!data || data.length === 0) {
    return null;
  }

  // We might get more data points than we can fit. Let's sample them.
  const numBars = Math.floor(width / (barWidth + barSpacing));
  const step = Math.max(1, Math.floor(data.length / numBars));
  
  const bars = [];
  for (let i = 0; i < numBars; i++) {
    // Average a chunk of data for a smoother look
    const slice = data.slice(i * step, (i + 1) * step);
    const avg = slice.reduce((a, b) => a + b, 0) / slice.length || 0;
    
    // Scale the bar height. Give a minimum height so it's always visible.
    const barHeight = Math.max(1, (avg / 255) * height);
    
    bars.push({
      x: i * (barWidth + barSpacing),
      y: (height - barHeight) / 2, // Center the bar vertically
      height: barHeight,
    });
  }

  return (
    <svg width={width} height={height} className="absolute inset-y-0 left-1/2 -translate-x-1/2 pointer-events-none">
      {bars.map((bar, index) => (
        <rect
          key={index}
          x={bar.x}
          y={bar.y}
          width={barWidth}
          height={bar.height}
          fill="currentColor"
          className="text-emerald-500 transition-all duration-75 ease-out"
          rx="1" // Rounded corners
        />
      ))}
    </svg>
  );
};

export default Waveform;