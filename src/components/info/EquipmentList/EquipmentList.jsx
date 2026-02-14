import React from 'react'

const EquipmentList = ({ equipment }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#00ff00'
      case 'in-use': return '#ffff00' 
      case 'maintenance': return '#ff0000'
      default: return '#94b9ff'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'available': return 'Доступно'
      case 'in-use': return 'Используется'
      case 'maintenance': return 'На обслуживании'
      default: return status
    }
  }

  return (
    <div className="equipment-list">
      <h3 className="equipment-list__title">ОБОРУДОВАНИЕ</h3>
      <div className="equipment-list__items">
        {equipment.map((item, index) => (
          <div key={index} className="equipment-list__item">
            <div className="equipment-list__info">
              <div className="equipment-list__name">{item.name}</div>
              <div className="equipment-list__quantity">Кол-во: {item.quantity}</div>
            </div>
            <div 
              className="equipment-list__status"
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

export default EquipmentList