import React from 'react'
import LineChart from '../../charts/LineChart/LineChart'
import BarChart from "../../charts/BarChart/BarChart";

const TodayOverview = () => {
  // Данные для графика за сегодня
  const todayData = [
    { time: '9:00', people: 5 },
    { time: '10:00', people: 12 },
    { time: '11:00', people: 18 },
    { time: '12:00', people: 8 },
    { time: '13:00', people: 3 },
    { time: '14:00', people: 22 },
    { time: '15:00', people: 28 },
    { time: '16:00', people: 25 },
    { time: '17:00', people: 15 },
    { time: '18:00', people: 7 }
  ]

  const peakLoad = Math.max(...todayData.map(item => item.people))
  const peakTime = todayData.find(item => item.people === peakLoad).time
  const totalVisitors = 156 // Уникальные посетители
  const totalTraffic = 289 // Общая проходимость

  return (
    <div className="today-overview">
      <h3 className="today-overview__title">📊 История за сегодня</h3>
      
      {/* График загрузки по часам */}
      <div className="today-overview__chart">
        <LineChart data={todayData} />
      </div>

      {/* Ключевые цифры */}
      <div className="today-overview__stats">
        <div className="stat-card">
          <div className="stat-card__icon">📈</div>
          <div className="stat-card__content">
            <div className="stat-card__value">{peakLoad} чел.</div>
            <div className="stat-card__label">Пиковая загрузка</div>
            <div className="stat-card__subtext">в {peakTime}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon">👥</div>
          <div className="stat-card__content">
            <div className="stat-card__value">{totalVisitors}</div>
            <div className="stat-card__label">Всего посетителей</div>
            <div className="stat-card__subtext">уникальные визиты</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon">🚶</div>
          <div className="stat-card__content">
            <div className="stat-card__value">{totalTraffic}</div>
            <div className="stat-card__label">Общая проходимость</div>
            <div className="stat-card__subtext">входы/выходы</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TodayOverview