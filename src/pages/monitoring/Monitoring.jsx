import React, { useState, useRef } from 'react'
import VideoPlayer from '../../components/monitoring/VideoPlayer/VideoPlayer'
import Button from '../../components/ui/Button/Button'
import styles from './Monitoring.module.css'

const Monitoring = ({ onNavigate }) => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingResult, setProcessingResult] = useState(null)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)
  
  const [processedVideoUrl, setProcessedVideoUrl] = useState(null);
  const [peopleCount, setPeopleCount] = useState(0);
  const videoRef = useRef(null);
  const counterDataRef = useRef([]);
  const intervalRef = useRef(null);
  const MAX_PEOPLE = 30; // вместимость аудитории

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверка формата MP4
      if (!file.name.toLowerCase().endsWith('.mp4')) {
        setError('Пожалуйста, выберите файл в формате MP4');
        return;
      }
      setSelectedFile(file);
      setError(null);
      setProcessingResult(null);
    }
  };

  const handleProcessVideo = async () => {
    if (!selectedFile) {
      setError('Пожалуйста, сначала выберите видео файл');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setProcessedVideoUrl(null);
    setPeopleCount(0);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      // 1) обработка ROI -> видео
      const videoResp = await fetch("http://127.0.0.1:8000/process/occupancy", {
        method: "POST",
        body: formData,
      });
      
      if (!videoResp.ok) throw new Error("Ошибка обработки видео");
      const videoData = await videoResp.json();
      
      const videoUrl = videoData.video_url?.startsWith("http")
        ? videoData.video_url
        : `http://127.0.0.1:8000${videoData.video_url}`;
      setProcessedVideoUrl(videoUrl);

      // 2) обработка подсчёта -> json
      const counterResp = await fetch("http://127.0.0.1:8000/process/occupancy_total", {
        method: "POST",
        body: formData,
      });
      
      if (!counterResp.ok) throw new Error("Ошибка обработки счетчика");
      const counterData = await counterResp.json();
      
      const jsonUrl = counterData.json_path?.startsWith("http")
        ? counterData.json_path
        : `http://127.0.0.1:8000${counterData.json_path}`;

      const counterJson = await fetch(jsonUrl);
      const counterResult = await counterJson.json();
      counterDataRef.current = counterResult || [];
      
      // Устанавливаем результат обработки
      setProcessingResult({
        type: 'occupancy',
        data: videoData,
        fileName: selectedFile.name,
        timestamp: new Date().toLocaleString()
      });

    } catch (err) {
      console.error('Ошибка обработки:', err);
      setError(`Ошибка: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartVideo = () => {
    if (!videoRef.current || counterDataRef.current.length === 0) return;

    videoRef.current.currentTime = 0;
    videoRef.current.play();

    let frameIndex = 0;
    const fps = 30; // используем 30 кадров в секунду для плавности
    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      if (frameIndex >= counterDataRef.current.length || videoRef.current.paused) {
        clearInterval(intervalRef.current);
        return;
      }
      
      const entry = counterDataRef.current[frameIndex] || {};
      const c = entry.total_count ?? entry.count ?? 0;
      setPeopleCount(Math.max(0, Math.min(MAX_PEOPLE, c)));
      frameIndex++;
    }, 1000 / fps);
  };

  const getBarColor = (count) => {
    const percentage = (count / MAX_PEOPLE) * 100;
    if (percentage < 50) return '#00ff00';      // зеленый
    if (percentage < 80) return '#ffff00';      // желтый
    return '#ff0000';                           // красный
  };

  const handleGoToInfo = () => {
    // Переход на страницу анализа данных
    onNavigate('info');
  }

  const handleBackToMap = () => {
    // Переход на страницу карты
    onNavigate('map');
  }

  // Очистка выбора
  const handleClearSelection = () => {
    setSelectedFile(null);
    setProcessingResult(null);
    setError(null);
    setProcessedVideoUrl(null);
    setPeopleCount(0);
    clearInterval(intervalRef.current);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <div className="page active">
      <div className="page-header">
        <h2>МОНИТОРИНГ АУДИТОРИИ</h2>
        <p>Загрузка и обработка видео • Анализ заполненности</p>
      </div>
      
      <div className={styles.monitoring__container}>
        {/* Панель загрузки */}
        <div className={styles.uploadPanel}>
          <div className={styles.uploadCard}>
            <h3 className={styles.uploadCard__title}>📤 ЗАГРУЗКА ВИДЕО</h3>
            
            {/* Скрытый input для выбора файла */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".mp4,video/mp4"
              style={{ display: 'none' }}
            />
            
            <div className={styles.fileSection}>
              {selectedFile ? (
                <div className={styles.selectedFile}>
                  <div className={styles.fileInfo}>
                    <span className={styles.fileIcon}>📁</span>
                    <div className={styles.fileDetails}>
                      <div className={styles.fileName}>{selectedFile.name}</div>
                      <div className={styles.fileSize}>
                        Размер: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  <button 
                    className={styles.clearButton}
                    onClick={handleClearSelection}
                    disabled={isProcessing}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className={styles.noFile}>
                  <span className={styles.noFileIcon}>📹</span>
                  <div className={styles.noFileText}>Видео не выбрано</div>
                </div>
              )}
            </div>

            <div className={styles.buttons}>
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className={styles.selectButton}
              >
                {selectedFile ? 'Выбрать другой файл' : 'Выбрать видео (MP4)'}
              </Button>

              <Button
                variant="primary"
                onClick={handleProcessVideo}
                disabled={!selectedFile || isProcessing}
                className={styles.processButton}
              >
                {isProcessing ? '⏳ Обработка...' : '🚀 Обработать видео'}
              </Button>
              
              <Button
                variant="primary"
                onClick={handleStartVideo}
                disabled={!processedVideoUrl || counterDataRef.current.length === 0 || isProcessing}
                className={styles.processButton}
              >
                ▶️ Запустить счетчик
              </Button>
            </div>

            {/* Сообщение об ошибке */}
            {error && (
              <div className={styles.errorMessage}>
                ⚠️ {error}
              </div>
            )}

            {/* Информация о результате */}
            {processingResult && !isProcessing && (
              <div className={styles.resultInfo}>
                <div className={styles.successBadge}>✅ Видео успешно обработано</div>
                <div className={styles.resultDetails}>
                  <p><strong>Файл:</strong> {processingResult.fileName}</p>
                  <p><strong>Завершено:</strong> {processingResult.timestamp}</p>
                  <p><strong>Статус:</strong> <span className={styles.statusSuccess}>Готово к запуску</span></p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.monitoring__content}>
          {/* Видео плеер */}
          <div className={styles.monitoring__videoSection}>
            <div className="video-player-container">
              <div className="relative" style={{ width: "640px", height: "360px" }}>
                {processedVideoUrl ? (
                  <video
                    ref={videoRef}
                    src={processedVideoUrl}
                    controls
                    style={{ 
                      width: "100%", 
                      height: "100%", 
                      objectFit: "contain", 
                      backgroundColor: "#000",
                      borderRadius: "15px",
                      border: "2px solid rgba(148, 185, 255, 0.4)"
                    }}
                  />
                ) : (
                  <VideoPlayer 
                    selectedFile={selectedFile}
                    processingResult={processingResult}
                    isProcessing={isProcessing}
                  />
                )}
              </div>
            </div>
          </div>
          
          {/* Счетчик заполненности */}
          <div className={styles.monitoring__statsSection}>
            <div className="occupancy-counter-wrapper">
              <div className="card" style={{ padding: "30px", textAlign: "center" }}>
                <div className="text-2xl font-bold mb-4" style={{ 
                  color: "var(--text-primary)",
                  fontSize: "24px",
                  fontWeight: "700" 
                }}>
                  Мест занято: <span style={{ color: getBarColor(peopleCount) }}>{peopleCount}</span>
                </div>
                
                <div style={{ width: "100%", marginBottom: "20px" }}>
                  <div style={{ 
                    height: "20px", 
                    background: "rgba(255, 255, 255, 0.1)", 
                    borderRadius: "10px", 
                    position: "relative", 
                    overflow: "hidden" 
                  }}>
                    <div
                      style={{
                        width: `${(peopleCount / MAX_PEOPLE) * 100}%`,
                        height: "100%",
                        background: getBarColor(peopleCount),
                        transition: "width 0.25s ease, background 0.25s ease",
                        borderRadius: "10px"
                      }}
                    />
                  </div>
                  
                  {/* Метки */}
                  <div style={{ 
                    display: "flex", 
                    justifyContent: "space-between",
                    marginTop: "10px"
                  }}>
                    {[0, Math.floor(MAX_PEOPLE/2), MAX_PEOPLE].map((value) => (
                      <div key={value} style={{ fontSize: "12px", color: "var(--light-electric)" }}>
                        {value}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div style={{ 
                  fontSize: "14px", 
                  color: "var(--text-secondary)",
                  marginTop: "10px" 
                }}>
                  Вместимость: {MAX_PEOPLE} мест
                </div>
              </div>
            </div>
            
            <div className={styles.monitoring__additionalInfo}>
              <div className={styles.infoCard}>
                <div className={styles.infoCard__icon}>📊</div>
                <div className={styles.infoCard__content}>
                  <div className={styles.infoCard__title}>СТАТИСТИКА ОБРАБОТКИ</div>
                  <div className={styles.infoCard__items}>
                    <div className={styles.infoCard__item}>
                      <span>Статус:</span>
                      <strong>
                        {isProcessing ? '⏳ Обработка' : 
                         processedVideoUrl ? '✅ Готово' : '🟡 Ожидание'}
                      </strong>
                    </div>
                    <div className={styles.infoCard__item}>
                      <span>Текущее количество:</span>
                      <strong style={{ color: getBarColor(peopleCount) }}>
                        {peopleCount} человек
                      </strong>
                    </div>
                    <div className={styles.infoCard__item}>
                      <span>Заполненность:</span>
                      <strong>{Math.round((peopleCount / MAX_PEOPLE) * 100)}%</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Кнопки управления */}
        <div className={styles.monitoring__controls}>
          <Button 
            variant="secondary"
            onClick={handleBackToMap}
          >
            ← Назад к карте
          </Button>
          
          <Button 
            variant="primary"
            onClick={handleGoToInfo}
          >
            📊 Анализ данных →
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Monitoring