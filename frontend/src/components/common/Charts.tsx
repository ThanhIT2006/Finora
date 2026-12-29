import React from 'react';
import { formatCompactMillion, formatCurrencyVND } from '../../utils/format';

interface BarSeriesItem {
  label: string;
  income: number;
  expense: number;
  highlight?: boolean;
}

interface GroupedBarChartProps {
  items: BarSeriesItem[];
  ariaLabel: string;
}

export const GroupedBarChart: React.FC<GroupedBarChartProps> = ({ items, ariaLabel }) => {
  const maxVal = Math.max(
    1_000_000,
    ...items.flatMap((i) => [i.income, i.expense]),
  );
  // Round up nice ceiling in millions
  const ceilMillions = Math.ceil((maxVal / 1_000_000) / 5) * 5 || 5;
  const maxScale = ceilMillions * 1_000_000;

  const chartTop = 20;
  const chartBottom = 188;
  const chartHeight = chartBottom - chartTop;
  const chartLeft = 48;
  const chartRight = 620;
  const groupWidth = (chartRight - chartLeft) / Math.max(items.length, 1);

  const ticks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 640 218" className="w-full h-56 min-w-[360px]" role="img" aria-label={ariaLabel}>
        {ticks.map((ratio) => {
          const y = chartBottom - ratio * chartHeight;
          const labelVal = Math.round((ceilMillions * ratio) * 10) / 10;
          return (
            <g key={ratio}>
              <line
                x1={chartLeft}
                y1={y}
                x2={chartRight}
                y2={y}
                stroke={ratio === 0 ? '#CBD5D0' : '#E5EBE8'}
                strokeDasharray={ratio === 0 ? undefined : '4 4'}
              />
              <text x={chartLeft - 8} y={y + 4} textAnchor="end" fill="#5A6B63" fontSize="11">
                {ratio === 0 ? '0' : `${labelVal.toLocaleString('vi-VN')}tr`}
              </text>
            </g>
          );
        })}

        {items.map((item, idx) => {
          const centerX = chartLeft + groupWidth * (idx + 0.5);
          const barW = Math.min(24, Math.max(12, groupWidth * 0.24));
          const gap = 4;
          const incH = Math.max(item.income > 0 ? 3 : 0, (item.income / maxScale) * chartHeight);
          const expH = Math.max(item.expense > 0 ? 3 : 0, (item.expense / maxScale) * chartHeight);

          return (
            <g key={item.label}>
              <rect
                x={centerX - barW - gap / 2}
                y={chartBottom - incH}
                width={barW}
                height={incH}
                rx="4"
                fill="#123D36"
              >
                <title>{`${item.label} • Thu nhập: ${formatCurrencyVND(item.income)}`}</title>
              </rect>
              <rect
                x={centerX + gap / 2}
                y={chartBottom - expH}
                width={barW}
                height={expH}
                rx="4"
                fill="#16A085"
              >
                <title>{`${item.label} • Chi tiêu: ${formatCurrencyVND(item.expense)}`}</title>
              </rect>
              <text
                x={centerX}
                y={208}
                textAnchor="middle"
                fill={item.highlight ? '#172B26' : '#5A6B63'}
                fontWeight={item.highlight ? '600' : '400'}
                fontSize="12"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface DonutSegment {
  label: string;
  amount: number;
  sharePercent: number;
  color: string;
}

interface ExpenseDonutChartProps {
  segments: DonutSegment[];
  totalExpense: number;
  size?: number;
}

export const ExpenseDonutChart: React.FC<ExpenseDonutChartProps> = ({
  segments,
  totalExpense,
  size = 176,
}) => {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  return (
    <svg
      viewBox="0 0 180 180"
      style={{ width: size, height: size }}
      className="shrink-0"
      role="img"
      aria-label="Biểu đồ cơ cấu chi tiêu theo danh mục"
    >
      <circle cx="90" cy="90" r={radius} fill="none" stroke="#EFF3F1" strokeWidth="24" />
      {totalExpense > 0 &&
        segments.map((seg) => {
          const segLen = (seg.sharePercent / 100) * circumference;
          const offset = -accumulated;
          accumulated += segLen;
          return (
            <circle
              key={seg.label}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="24"
              strokeDasharray={`${segLen} ${circumference}`}
              strokeDashoffset={offset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${seg.label}: ${formatCurrencyVND(seg.amount)} (${seg.sharePercent}%)`}</title>
            </circle>
          );
        })}
      <text x="90" y="85" textAnchor="middle" fill="#5A6B63" fontSize="11">
        Tổng chi
      </text>
      <text x="90" y="105" textAnchor="middle" fill="#172B26" fontSize="14" fontWeight="700">
        {totalExpense > 0 ? formatCompactMillion(totalExpense) : '0đ'}
      </text>
    </svg>
  );
};
