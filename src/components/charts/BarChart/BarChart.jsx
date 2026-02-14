import React from 'react';
import styles from './BarChart.module.css';

const BarChart = ({ data, width = 500, height = 200 }) => {
  const maxUsage = Math.max(...data.map(item => item.usage));
  const barWidth = (width - 100) / data.length;
  const barHeight = height - 60;

  return (
    <div className={styles.chart}>
      <svg width={width} height={height} className={styles.svg}>
        {/* Сетка */}
        <defs>
          <pattern id="bargrid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(148, 185, 255, 0.1)" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bargrid)" />
        
        {/* Столбцы */}
        {data.map((item, index) => {
          const barX = 50 + index * barWidth;
          const barY = height - 30 - (item.usage / maxUsage) * barHeight;
          const barHeightValue = (item.usage / maxUsage) * barHeight;
          
          return (
            <g key={index} className={styles.group}>
              <rect
                x={barX}
                y={barY}
                width={barWidth - 10}
                height={barHeightValue}
                fill="var(--electric-blue)"
                className={styles.bar}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
              <text
                x={barX + (barWidth - 10) / 2}
                y={height - 10}
                textAnchor="middle"
                fill="var(--light-electric)"
                fontSize="12"
                className={styles.label}
              >
                {item.day}
              </text>
              <text
                x={barX + (barWidth - 10) / 2}
                y={barY - 5}
                textAnchor="middle"
                fill="var(--white)"
                fontSize="10"
                className={styles.value}
              >
                {item.usage}%
              </text>
            </g>
          );
        })}
        
        {/* Ось Y */}
        <line x1="40" y1="20" x2="40" y2={height - 30} stroke="rgba(148, 185, 255, 0.5)" strokeWidth="1" />
        <text x="20" y={height / 2} fill="var(--light-electric)" fontSize="10" textAnchor="middle" transform={`rotate(-90 20,${height / 2})`}>
          Загрузка (%)
        </text>
      </svg>
    </div>
  );
};

export default BarChart;