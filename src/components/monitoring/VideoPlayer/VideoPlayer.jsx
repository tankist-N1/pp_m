import React, { useState, useEffect } from 'react'
import styles from './VideoPlayer.module.css'

const VideoPlayer = ({ selectedFile, processingResult, isProcessing }) => {
  const [videoUrl, setVideoUrl] = useState(null)

  useEffect(() => {
    // Если есть обработанное видео, загружаем его
    if (processingResult && processingResult.data && processingResult.data.download_url) {
      const loadProcessedVideo = async () => {
        try {
          const response = await fetch(`http://localhost:5000${processingResult.data.download_url}`)
          if (response.ok) {
            const blob = await response.blob()
            const url = URL.createObjectURL(blob)
            setVideoUrl(url)
          }
        } catch (err) {
          console.error('Ошибка загрузки видео:', err)
        }
      }
      loadProcessedVideo()
    }
    // Если просто выбран файл, создаем превью
    else if (selectedFile) {
      const url = URL.createObjectURL(selectedFile)
      setVideoUrl(url)
      
      return () => {
        URL.revokeObjectURL(url)
      }
    } else {
      setVideoUrl(null)
    }
  }, [selectedFile, processingResult])

  // Очистка URL при размонтировании
  useEffect(() => {
    return () => {
      if (videoUrl && videoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(videoUrl)
      }
    }
  }, [videoUrl])

  return (
    <div className={styles.videoPlayer}>
      <div className={styles.videoPlayer__container}>
        {videoUrl ? (
          <video
            src={videoUrl}
            controls
            className={styles.videoPlayer__video}
          >
            Ваш браузер не поддерживает видео.
          </video>
        ) : (
          <div className={styles.videoPlayer__placeholder}>
            <div className={styles.videoPlayer__icon}>
              {isProcessing ? '⏳' : '📹'}
            </div>
            <div className={styles.videoPlayer__text}>
              {isProcessing ? 'ИДЁТ ОБРАБОТКА ВИДЕО' : 
               processingResult ? 'ОБРАБОТКА ЗАВЕРШЕНА' : 
               'ВИДЕОНАБЛЮДЕНИЕ АУДИТОРИИ'}
            </div>
            <div className={styles.videoPlayer__status}>
              {isProcessing ? '• Обработка •' : 
               processingResult ? '• Готово к просмотру •' : 
               '• Загрузите MP4 видео •'}
            </div>
          </div>
        )}
        
        <div className={styles.videoPlayer__overlay}>
          <div className={styles.videoPlayer__timestamp}>
            {new Date().toLocaleTimeString()}
          </div>
          <div className={styles.videoPlayer__badge}>
            {processingResult ? '✅ ОБРАБОТАНО' : 'МТУСИ'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default VideoPlayer