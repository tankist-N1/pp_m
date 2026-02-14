import React, { useState, useEffect } from 'react'
import ProgressBar from '../../ui/ProgressBar/ProgressBar'
import styles from './OccupancyCounter.module.css'

const OccupancyCounter = ({ processingResult, isProcessing, selectedFile }) => {
  const [occupancy, setOccupancy] = useState(0)
  const [capacity] = useState(30)

  // Статичные данные (так как occupancy_processor не возвращает счетчик)
  useEffect(() => {
    if (processingResult) {
      // occupancy_processor.py только обрабатывает видео, не считает людей
      // Здесь можно было бы использовать occupancy_counter_processor.py
      // Но по ТЗ только occupancy_processor.py
      setOccupancy(15) // Примерное значение
    } else {
      setOccupancy(0)
    }
  }, [processingResult])

  // Определяем цвет индикатора
  const getOccupancyColor = () => {
    const percentage = (occupancy / capacity) * 100
    if (percentage < 50) return '#00ff00'
    if (percentage < 80) return '#ffff00'
    return '#ff0000'
  }

  const getOccupancyStatus = () => {
    const percentage = (occupancy / capacity) * 100
    if (percentage < 30) return 'Свободно'
    if (percentage < 70) return 'Умеренная загрузка'
    return 'Заполнено'
  }

  return (
    <div className={styles.occupancyCounter}>
      <div className={styles.occupancyCounter__header}>
        <div className={styles.occupancyCounter__icon}>👥</div>
        <div className={styles.occupancyCounter__title}>
          {selectedFile ? 'РЕЗУЛЬТАТЫ АНАЛИЗА' : 'ЛЮДЕЙ В АУДИТОРИИ'}
        </div>
      </div>
      
      <div className={styles.occupancyCounter__main}>
        <div className={styles.occupancyCounter__number} style={{ color: getOccupancyColor() }}>
          {isProcessing ? '...' : occupancy}
        </div>
        <div className={styles.occupancyCounter__label}>из {capacity}</div>
      </div>

      <ProgressBar 
        percentage={(occupancy / capacity) * 100}
        color={getOccupancyColor()}
        height={8}
      />

      <div className={styles.occupancyCounter__status} style={{ color: getOccupancyColor() }}>
        {isProcessing ? 'Обработка...' : getOccupancyStatus()}
      </div>

      <div className={styles.occupancyCounter__details}>
        <div className={styles.occupancyCounter__detail}>
          <span>Заполненность:</span>
          <strong>{isProcessing ? '...' : Math.round((occupancy / capacity) * 100)}%</strong>
        </div>
        <div className={styles.occupancyCounter__detail}>
          <span>Свободно:</span>
          <strong>{isProcessing ? '...' : capacity - occupancy} мест</strong>
        </div>
      </div>

      {processingResult && (
        <div className={styles.resultNote}>
          <p>⚠️ occupancy_processor.py только обрабатывает видео с детекцией людей</p>
          <p>Для подсчета количества используйте другие эндпоинты</p>
        </div>
      )}
    </div>
  )
}

export default OccupancyCounter