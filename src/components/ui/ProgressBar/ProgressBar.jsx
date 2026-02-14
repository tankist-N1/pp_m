import React from 'react'

const ProgressBar = ({ percentage, color = '#0007FFF', height = 8 }) => {
  return (
    <div 
      className="progress-bar"
      style={{ height: `${height}px` }}
    >
      <div 
        className="progress-bar__fill"
        style={{ 
          width: `${percentage}%`,
          backgroundColor: color
        }}
      ></div>
      <div 
        className="progress-bar__glow"
        style={{ 
          width: `${percentage}%`,
          backgroundColor: color
        }}
      ></div>
    </div>
  )
}

export default ProgressBar