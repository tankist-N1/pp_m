import React from 'react'
import Classroom from '../Classroom/Classroom'
import styles from './MapComponent.module.css'

const MapComponent = ({ selectedClassroom, onClassroomSelect }) => {
  // Данные аудиторий - позиции на карте
  const classrooms = [
    { number: '301', top: '20%', left: '30%' },
    { number: '302', top: '20%', left: '45%' },
    { number: '303', top: '20%', left: '60%' },
    { number: '415', top: '50%', left: '40%' },
    { number: '416', top: '50%', left: '55%' },
    { number: '201', top: '70%', left: '35%' },
    { number: '202', top: '70%', left: '50%' }
  ]

  return (
    <div className={styles.map}>
      <div className={styles.map__container}>
        {/* Здание МТУСИ */}
        <div className={styles.building}>
          <div className={styles.building__main}></div>
          <div className={styles.building__wing}></div>
          <div className={styles.building__entrance}></div>
        </div>

        {/* Аудитории */}
        {classrooms.map((classroom) => (
          <Classroom
            key={classroom.number}
            number={classroom.number}
            isSelected={selectedClassroom === classroom.number}
            onClick={onClassroomSelect}
            style={{
              top: classroom.top,
              left: classroom.left
            }}
          />
        ))}

        {/* Легенда и подписи */}
        <div className={styles.corridor}></div>
        <div className={styles.stairs}></div>
        
        <div className={styles.label} style={{ top: '10%', left: '40%' }}>
          Главный корпус
        </div>
        <div className={styles.floor} style={{ top: '15%', left: '10%' }}>
          3 этаж
        </div>
        <div className={styles.floor} style={{ top: '45%', left: '10%' }}>
          4 этаж
        </div>
        <div className={styles.floor} style={{ top: '65%', left: '10%' }}>
          2 этаж
        </div>
      </div>
    </div>
  )
}

export default MapComponent