import React, { useState } from 'react'
import MapComponent from '../../components/map/MapComponent/MapComponent'
import Button from '../../components/ui/Button/Button'
import styles from './MapPage.module.css'

const MapPage = ({ onNavigate }) => {
  const [selectedClassroom, setSelectedClassroom] = useState(null)

  const handleClassroomSelect = (classroomNumber) => {
    setSelectedClassroom(classroomNumber)
  }

  const handleConfirmSelection = () => {
    if (selectedClassroom) {
      onNavigate('monitoring')
    }
  }

  const handleBack = () => {
    onNavigate('home')
  }

  return (
    <div className="page active">
      <div className="page-header">
        <h2>ВЫБОР АУДИТОРИИ</h2>
        <p>Выберите аудиторию на карте МТУСИ</p>
      </div>
      
      <div className={styles.mapPage__container}>
        <MapComponent 
          selectedClassroom={selectedClassroom}
          onClassroomSelect={handleClassroomSelect}
        />
        
        <div className={styles.mapPage__controls}>
          <Button 
            variant="secondary"
            onClick={handleBack}
          >
            Назад
          </Button>
          
          <Button 
            variant="primary"
            onClick={handleConfirmSelection}
            disabled={!selectedClassroom}
          >
            Выбрать аудиторию
          </Button>
        </div>
        
        {selectedClassroom && (
          <div className={styles.mapPage__selection}>
            Выбрана аудитория: <strong>{selectedClassroom}</strong>
          </div>
        )}
      </div>
    </div>
  )
}

export default MapPage