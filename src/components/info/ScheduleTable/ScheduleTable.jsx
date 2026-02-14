import React from 'react'

const ScheduleTable = ({ schedule }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#00ff00'
      case 'current': return '#0007fff'
      case 'upcoming': return '#94b9ff'
      case 'available': return '#555555'
      default: return '#94b9ff'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Завершено'
      case 'current': return 'Идёт сейчас'
      case 'upcoming': return 'Предстоит'
      case 'available': return 'Свободно'
      default: return status
    }
  }

  return (
    <div className="schedule-table">
      <h3 className="schedule-table__title">РАСПИСАНИЕ НА СЕГОДНЯ</h3>
      <div className="schedule-table__container">
        {schedule.map((item, index) => (
          <div key={index} className="schedule-table__row">
            <div className="schedule-table__time">
              {item.time}
            </div>
            <div className="schedule-table__content">
              <div className="schedule-table__subject">{item.subject}</div>
              <div className="schedule-table__teacher">{item.teacher}</div>
            </div>
            <div 
              className="schedule-table__status"
              style={{ color: getStatusColor(item.status) }}
            >
              {getStatusText(item.status)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ScheduleTable