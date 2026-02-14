import React from 'react'
import styles from './Classroom.module.css'

const Classroom = ({ number, isSelected, onClick, style }) => {
  return (
    <div 
      className={`${styles.classroom} ${isSelected ? styles['classroom--selected'] : ''}`}
      onClick={() => onClick(number)}
      style={style}
    >
      <span className={styles.classroom__number}>{number}</span>
      <div className={styles.classroom__highlight}></div>
    </div>
  )
}

export default Classroom