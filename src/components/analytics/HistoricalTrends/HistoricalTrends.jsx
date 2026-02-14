import React from 'react'
import BarChart from "../../charts/BarChart/BarChart.jsx";

const HistoricalTrends = () => {
  // Данные по дням недели
  const weeklyData = [
    { day: 'Пн', usage: 65 },
    { day: 'Вт', usage: 72 },
    { day: 'Ср', usage: 68 },
    { day: 'Чт', usage: 75 },
    { day: 'Пт', usage: 80 },
    { day: 'Сб', usage: 35 },
    { day: 'Вс', usage: 15 }
  ]

  // Сравнительная аналитика
  const currentWeekAvg = 68
  const previousWeekAvg = 55
  const difference = currentWeekAvg - previousWeekAvg
  const trend = difference > 0 ? 'рост' : 'снижение'

  // Пиковые часы
  const peakHours = '14:00-16:00'

  return (
    <div className="historical-trends">
      <h3 className="historical-trends__title">📈 Сравнительная аналитика</h3>
      
      {/* Средняя загрузка по дням недели */}
      <div className="historical-trends__section">
        <h4 className="section-title">Средняя загрузка по дням недели</h4>
        <div className="chart-container">
          <BarChart data={weeklyData} />
        </div>
      </div>

      {/* Сравнение периодов */}
      <div className="historical-trends__section">
        <h4 className="section-title">Сравнение с предыдущим периодом</h4>
        <div className="comparison-cards">
          <div className="comparison-card">
            <div className="comparison-card__period">Эта неделя</div>
            <div className="comparison-card__value">{currentWeekAvg}%</div>
            <div className="comparison-card__trend up">
              ↗ {Math.abs(difference)}% {trend}
            </div>
          </div>
          
          <div className="comparison-card">
            <div className="comparison-card__period">Прошлая неделя</div>
            <div className="comparison-card__value">{previousWeekAvg}%</div>
            <div className="comparison-card__trend">
              База для сравнения
            </div>
          </div>
        </div>
      </div>

      {/* Дополнительная аналитика */}
      <div className="historical-trends__section">
        <h4 className="section-title">Ключевые метрики</h4>
        <div className="metrics-grid">
          <div className="metric-item">
            <div className="metric-item__icon">🕒</div>
            <div className="metric-item__content">
              <div className="metric-item__value">{peakHours}</div>
              <div className="metric-item__label">Пиковые часы</div>
            </div>
          </div>
          
          <div className="metric-item">
            <div className="metric-item__icon">📅</div>
            <div className="metric-item__content">
              <div className="metric-item__value">Пятница</div>
              <div className="metric-item__label">Самый загруженный день</div>
            </div>
          </div>
          
          <div className="metric-item">
            <div className="metric-item__icon">⚡</div>
            <div className="metric-item__content">
              <div className="metric-item__value">+23%</div>
              <div className="metric-item__label">Рост нагрузки за месяц</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HistoricalTrends