import { useState } from 'react';
import { motion } from 'motion/react';

interface ChartDataPoint {
  month: string;
  downloads: number;
  earnings: number;
  views: number;
}

interface PerformanceChartsProps {
  data: ChartDataPoint[];
}

export function AnalyticsCharts({ data }: PerformanceChartsProps) {
  const [activeMetric, setActiveMetric] = useState<'earnings' | 'downloads' | 'views'>('earnings');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const maxValue = Math.max(...data.map(d => d[activeMetric])) || 1;

  // SVG dimensions
  const height = 180;
  const padding = 35;
  const bottomPadding = 25;
  // Dynamic width calculation
  const svgWidth = 500;
  
  // Calculate point coords
  const points = data.map((d, index) => {
    const x = padding + (index / (data.length - 1)) * (svgWidth - padding * 2);
    // Invert Y axis for SVG rendering
    const y = height - bottomPadding - (d[activeMetric] / maxValue) * (height - padding - bottomPadding);
    return { x, y, data: d };
  });

  // SVG Area path generator
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - bottomPadding} L ${points[0].x} ${height - bottomPadding} Z`;

  // Dynamic axis ticks
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(ratio => Math.round(ratio * maxValue));

  const getMetricLabel = () => {
    if (activeMetric === 'earnings') return 'Licensing Royalty Earnings ($)';
    if (activeMetric === 'downloads') return 'Downloads';
    return 'Total Asset Views';
  };

  const getMetricColor = () => {
    if (activeMetric === 'earnings') return { stroke: '#0ea5e9', fill: 'rgba(14, 165, 233, 0.1)', hoverBg: 'bg-sky-500' };
    if (activeMetric === 'downloads') return { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.1)', hoverBg: 'bg-emerald-500' };
    return { stroke: '#8b5cf6', fill: 'rgba(139, 92, 246, 0.1)', hoverBg: 'bg-violet-500' };
  };

  const color = getMetricColor();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-display font-semibold text-slate-100">Performance Trends</h3>
          <p className="text-xs text-slate-400 mt-0.5">Real-time telemetry reports of consumer behavior & payments</p>
        </div>
        <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs font-medium self-start sm:self-center">
          <button
            onClick={() => setActiveMetric('earnings')}
            className={`px-3 py-1.5 rounded-md transition-all ${activeMetric === 'earnings' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Earnings
          </button>
          <button
            onClick={() => setActiveMetric('downloads')}
            className={`px-3 py-1.5 rounded-md transition-all ${activeMetric === 'downloads' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Downloads
          </button>
          <button
            onClick={() => setActiveMetric('views')}
            className={`px-3 py-1.5 rounded-md transition-all ${activeMetric === 'views' ? 'bg-violet-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Views
          </button>
        </div>
      </div>

      <div className="relative flex flex-col md:flex-row gap-6 items-center">
        {/* Dynamic Graphic Container */}
        <div className="w-full flex-1 min-h-[180px] overflow-visible">
          <svg viewBox={`0 0 ${svgWidth} ${height}`} className="w-full h-full overflow-visible font-mono text-[9px] fill-slate-400">
            {/* Grid Lines */}
            {yTicks.map((tick, i) => {
              const y = height - bottomPadding - (tick / maxValue) * (height - padding - bottomPadding);
              return (
                <g key={i} className="opacity-40">
                  <line x1={padding} y1={y} x2={svgWidth - padding} y2={y} stroke="#334155" strokeWidth="0.5" strokeDasharray="3,3" />
                  <text x={padding - 5} y={y + 3} textAnchor="end">{activeMetric === 'earnings' ? `$${tick}` : tick}</text>
                </g>
              );
            })}

            {/* Horizontal timeline baseline */}
            <line x1={padding} y1={height - bottomPadding} x2={svgWidth - padding} y2={height - bottomPadding} stroke="#475569" strokeWidth="1" />

            {/* Area Path */}
            <motion.path
              d={areaPath}
              fill={color.fill}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            />

            {/* Line Path */}
            <motion.path
              d={linePath}
              fill="none"
              stroke={color.stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />

            {/* Dynamic Dot Indicators & Interactive hot-zones */}
            {points.map((p, index) => (
              <g key={index} className="overflow-visible">
                {/* Horizontal Tick Labels */}
                <text x={p.x} y={height - bottomPadding + 14} textAnchor="middle" className="font-semibold fill-slate-300">
                  {p.data.month}
                </text>

                {/* Point Circular Rings */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoveredIndex === index ? 6 : 4}
                  fill="#0f172a"
                  stroke={color.stroke}
                  strokeWidth="2"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />

                {/* Invisible larger hover zone for easier touch targeting */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="16"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              </g>
            ))}
          </svg>
        </div>

        {/* Dynamic Tooltip Info Sidepanel */}
        <div className="w-full md:w-48 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-center h-full min-h-[120px]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Selected Telemetry</span>
          <div className="mt-1">
            <h4 className="text-sm font-semibold text-slate-200">
              {hoveredIndex !== null ? `${data[hoveredIndex].month} 2026 Reporting` : 'Total Period Aggregated'}
            </h4>
            <div className="mt-2.5 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-slate-400">
                <span>Royalty:</span>
                <span className="font-mono text-sky-400 font-semibold">
                  ${hoveredIndex !== null 
                    ? data[hoveredIndex].earnings.toLocaleString('en-US', { minimumFractionDigits: 2 }) 
                    : data.reduce((s, x) => s + x.earnings, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Downloads:</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  {hoveredIndex !== null 
                    ? data[hoveredIndex].downloads.toLocaleString() 
                    : data.reduce((s, x) => s + x.downloads, 0).toLocaleString()} times
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Total Views:</span>
                <span className="font-mono text-violet-400 font-semibold">
                  {hoveredIndex !== null 
                    ? data[hoveredIndex].views.toLocaleString() 
                    : data.reduce((s, x) => s + x.views, 0).toLocaleString()} times
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
