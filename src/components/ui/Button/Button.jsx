import React from 'react'
import styles from './Button.module.css'

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  disabled = false,
  type = 'button'
}) => {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[`button--${variant}`]} ${disabled ? styles['button--disabled'] : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className={styles.button__text}>{children}</span>
      <div className={styles.button__gradient}></div>
    </button>
  )
}

export default Button