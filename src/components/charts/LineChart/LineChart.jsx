import React from 'react'

const LineChart = ({ data, width = 600, height = 200 }) => {
  const maxPeople = Math.max(...data.map(item => item.people))
  const minPeople = Math.min(...data.map(item => item.people))
  
  // Функции для преобразования координат
  const getX = (index) => (index / (data.length - 1)) * (width - 40) + 20
  const getY = (people) => height - 40 - ((people - minPeople) / (maxPeople - minPeople || 1)) * (height - 60)

  // Создаем точки для линии
  const points = data.map((item, index) => 
    `${getX(index)},${getY(item.people)}`
  ).join(' ')

  return (
    <div className="line-chart">
      <svg width={width} height={height} className="line-chart__svg">
        {/* Сетка */}
        <defs>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(148, 185, 255, 0.1)" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Оси */}
        <line x1="20" y1="20" x2="20" y2={height - 20} stroke="rgba(148, 185, 255, 0.5)" strokeWidth="1" />
        <line x1="20" y1={height - 20} x2={width - 20} y2={height - 20} stroke="rgba(148, 185, 255, 0.5)" strokeWidth="1" />
        
        {/* Линия графика */}
        <polyline
          fill="none"
          stroke="var(--electric-blue)"
          strokeWidth="3"
          points={points}
          className="line-chart__line"
        />
        
        {/* Точки на графике */}
        {data.map((item, index) => (
          <g key={index}>
            <circle
              cx={getX(index)}
              cy={getY(item.people)}
              r="4"
              fill="var(--electric-blue)"
              className="line-chart__point"
            />
            <text
              x={getX(index)}
              y={height - 5}
              textAnchor="middle"
              fill="var(--light-electric)"
              fontSize="10"
              className="line-chart__label"
            >
              {item.time}
            </text>
            <text
              x={getX(index)}
              y={getY(item.people) - 10}
              textAnchor="middle"
              fill="var(--white)"
              fontSize="10"
              className="line-chart__value"
            >
              {item.people}
            </text>
          </g>
        ))}
        
        {/* Подписи осей */}
        <text x="10" y="30" fill="var(--light-electric)" fontSize="10" textAnchor="middle" transform="rotate(-90 10,30)">
          Люди
        </text>
        <text x={width / 2} y={height - 5} fill="var(--light-electric)" fontSize="10" textAnchor="middle">
          Время
        </text>
      </svg>
    </div>
  )
}

export default LineChart