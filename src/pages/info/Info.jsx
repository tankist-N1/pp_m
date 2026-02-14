// src/pages/info/Info.jsx
import React, { useState, useEffect, useRef } from 'react';
import Button from '../../components/ui/Button/Button';
import styles from './Info.module.css';

const FRAMES_PER_MINUTE = 1800; // 30 FPS × 60 секунд = 1800 кадров/минута

const Info = ({ onNavigate }) => {
  const [jsonFiles, setJsonFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [rawData, setRawData] = useState(null);
  const [chartData, setChartData] = useState(null);
  const canvasRef = useRef(null);

  // Получаем список JSON файлов при загрузке компонента
  useEffect(() => {
    fetchJsonFiles();
  }, []);

  // Отрисовка графика после обновления данных
  useEffect(() => {
    if (canvasRef.current && chartData) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      // Очищаем canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const { labels, averages, maxValues, minValues } = chartData;
      
      // Если нет данных, выходим
      if (averages.length === 0) return;
      
      const padding = {
        top: 50,
        right: 40,
        bottom: 60,
        left: 70
      };
      
      const chartWidth = canvas.width - padding.left - padding.right;
      const chartHeight = canvas.height - padding.top - padding.bottom;
      
      // Находим максимальное значение для масштабирования
      const maxValue = Math.max(...maxValues, ...averages, ...minValues);
      const minValue = Math.min(...minValues);
      const range = maxValue - minValue;
      const scaleY = range > 0 ? chartHeight / (range * 1.2) : chartHeight; // 1.2 для отступов
      
      // Фон графика
      ctx.fillStyle = 'rgba(20, 20, 30, 0.5)';
      ctx.fillRect(padding.left, padding.top, chartWidth, chartHeight);
      
      // Рисуем сетку
      ctx.strokeStyle = 'rgba(77, 171, 247, 0.15)';
      ctx.lineWidth = 1;
      
      // Вертикальные линии сетки
      const gridLinesX = 10;
      for (let i = 0; i <= gridLinesX; i++) {
        const x = padding.left + (i * chartWidth / gridLinesX);
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, padding.top + chartHeight);
        ctx.stroke();
      }
      
      // Горизонтальные линии сетки
      const gridLinesY = 6;
      for (let i = 0; i <= gridLinesY; i++) {
        const value = minValue + (i * range / gridLinesY);
        const y = padding.top + chartHeight - ((value - minValue) * scaleY);
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();
      }
      
      // Рисуем оси
      ctx.strokeStyle = '#4dabf7';
      ctx.lineWidth = 2;
      
      // Ось Y
      ctx.beginPath();
      ctx.moveTo(padding.left, padding.top);
      ctx.lineTo(padding.left, padding.top + chartHeight);
      ctx.stroke();
      
      // Ось X
      ctx.beginPath();
      ctx.moveTo(padding.left, padding.top + chartHeight);
      ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
      ctx.stroke();
      
      // Подписи оси Y
      ctx.fillStyle = '#adb5bd';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      
      for (let i = 0; i <= gridLinesY; i++) {
        const value = Math.round(minValue + (i * range / gridLinesY));
        const y = padding.top + chartHeight - ((value - minValue) * scaleY);
        
        ctx.fillText(value.toString(), padding.left - 10, y);
      }
      
      // Подпись оси Y
      ctx.save();
      ctx.translate(padding.left - 40, padding.top + chartHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText('Количество людей', 0, 0);
      ctx.restore();
      
      // Подписи оси X
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const labelStep = Math.max(1, Math.floor(labels.length / Math.min(10, labels.length)));
      
      for (let i = 0; i < labels.length; i += labelStep) {
        const x = padding.left + (i * (chartWidth / (labels.length - 1)));
        ctx.fillText(labels[i], x, padding.top + chartHeight + 15);
      }
      
      // Подпись оси X
      ctx.fillText('Время (минуты)', padding.left + chartWidth / 2, padding.top + chartHeight + 40);
      
      // Функция для рисования линии с точками
      const drawLine = (data, color, lineWidth = 3, showPoints = true) => {
        if (data.length === 0) return;
        
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        
        const xStep = chartWidth / (data.length - 1);
        for (let i = 0; i < data.length; i++) {
          const x = padding.left + (i * xStep);
          const y = padding.top + chartHeight - ((data[i] - minValue) * scaleY);
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          
          // Рисуем точки
          if (showPoints) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.stroke();
      };
      
      // Рисуем область между min и max
      if (minValues.length > 0 && maxValues.length > 0) {
        ctx.fillStyle = 'rgba(77, 171, 247, 0.1)';
        ctx.beginPath();
        
        const xStep = chartWidth / (minValues.length - 1);
        
        // Верхняя граница (max)
        for (let i = 0; i < maxValues.length; i++) {
          const x = padding.left + (i * xStep);
          const y = padding.top + chartHeight - ((maxValues[i] - minValue) * scaleY);
          
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        // Нижняя граница (min) в обратном порядке
        for (let i = minValues.length - 1; i >= 0; i--) {
          const x = padding.left + (i * xStep);
          const y = padding.top + chartHeight - ((minValues[i] - minValue) * scaleY);
          ctx.lineTo(x, y);
        }
        
        ctx.closePath();
        ctx.fill();
      }
      
      // Рисуем линии
      drawLine(averages, '#4dabf7', 3, true); // Среднее - синий
      drawLine(maxValues, '#ff6b6b', 2, false); // Максимум - красный
      drawLine(minValues, '#51cf66', 2, false); // Минимум - зеленый
      
      // Легенда
      const legendY = 20;
      const legendX = padding.left + chartWidth - 200;
      
      const drawLegendItem = (text, color, yOffset) => {
        const y = legendY + yOffset;
        
        // Квадратик
        ctx.fillStyle = color;
        ctx.fillRect(legendX, y - 6, 12, 12);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(legendX, y - 6, 12, 12);
        
        // Текст
        ctx.fillStyle = '#e9ecef';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, legendX + 20, y);
      };
      
      drawLegendItem('Среднее количество', '#4dabf7', 0);
      drawLegendItem('Максимальное количество', '#ff6b6b', 25);
      drawLegendItem('Минимальное количество', '#51cf66', 50);
      
      // Заголовок
      ctx.fillStyle = '#f8f9fa';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`Динамика заполненности аудитории`, canvas.width / 2, 15);
      
      // Подзаголовок с именем файла
      ctx.fillStyle = '#adb5bd';
      ctx.font = '14px Arial';
      
      // Обрезаем слишком длинное имя файла
      const maxFilenameLength = 50;
      let displayFilename = selectedFile;
      if (selectedFile.length > maxFilenameLength) {
        displayFilename = '...' + selectedFile.slice(-maxFilenameLength);
      }
      
      ctx.fillText(`Файл: ${displayFilename}`, canvas.width / 2, 40);
      
      // Статистика на графике
      if (stats) {
        const statsX = padding.left + 10;
        let statsY = padding.top + 10;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(statsX, statsY, 180, 60);
        
        ctx.fillStyle = '#4dabf7';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Макс: ${stats.maxPeople} чел.`, statsX + 5, statsY + 20);
        ctx.fillText(`Мин: ${stats.minPeople} чел.`, statsX + 5, statsY + 35);
        ctx.fillText(`Среднее: ${stats.avgPeople} чел.`, statsX + 5, statsY + 50);
      }
    }
  }, [chartData, selectedFile, stats]);

  const fetchJsonFiles = async () => {
    setIsLoadingFiles(true);
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/api/json-files');
      if (!response.ok) throw new Error('Ошибка загрузки списка файлов');
      const data = await response.json();
      setJsonFiles(data.files || []);
      if (data.files.length === 0) {
        setError('Нет доступных JSON файлов для анализа');
      }
    } catch (err) {
      console.error('Ошибка:', err);
      setError('Не удалось загрузить список файлов. Проверьте подключение к серверу.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Функция для обработки JSON и преобразования данных в минутные интервалы
  const processDataForChart = (jsonData) => {
    if (!Array.isArray(jsonData) || jsonData.length === 0) {
      throw new Error('Данные имеют неверный формат или пусты');
    }

    const minuteData = [];
    let currentMinute = 0;
    let frameSum = 0;
    let frameCount = 0;
    let maxInCurrentMinute = -Infinity;
    let minInCurrentMinute = Infinity;

    jsonData.forEach((entry, index) => {
      // Извлекаем количество людей из разных возможных полей
      const count = entry.total_count !== undefined ? entry.total_count : 
                    entry.count !== undefined ? entry.count : 
                    entry.people_count !== undefined ? entry.people_count : 0;
      
      frameSum += count;
      frameCount++;
      
      maxInCurrentMinute = Math.max(maxInCurrentMinute, count);
      minInCurrentMinute = Math.min(minInCurrentMinute, count);

      if (frameCount >= FRAMES_PER_MINUTE || index === jsonData.length - 1) {
        const averageCount = Math.round(frameSum / frameCount);
        minuteData.push({
          minute: currentMinute,
          averageCount: averageCount,
          maxCount: maxInCurrentMinute,
          minCount: minInCurrentMinute,
          startFrame: index - frameCount + 1,
          endFrame: index
        });

        currentMinute++;
        frameSum = 0;
        frameCount = 0;
        maxInCurrentMinute = -Infinity;
        minInCurrentMinute = Infinity;
      }
    });

    return minuteData;
  };

  const handleStartAnalysis = async () => {
    if (!selectedFile) {
      setError('Выберите файл для анализа');
      return;
    }

    setIsLoading(true);
    setError('');
    setChartData(null);
    setStats(null);
    setRawData(null);

    try {
      // Загружаем JSON данные
      const response = await fetch(`http://127.0.0.1:8000/api/json-data/${selectedFile}`);
      if (!response.ok) {
        const fallbackResponse = await fetch(`http://127.0.0.1:8000/outputs/${selectedFile}`);
        if (!fallbackResponse.ok) {
          throw new Error(`Ошибка загрузки данных: ${response.status}`);
        }
        const jsonData = await fallbackResponse.json();
        processAndDisplayData(jsonData);
      } else {
        const jsonData = await response.json();
        processAndDisplayData(jsonData);
      }
    } catch (err) {
      console.error('Ошибка:', err);
      setError(`Ошибка при анализе: ${err.message}`);
      setIsLoading(false);
    }
  };

  const processAndDisplayData = (jsonData) => {
    try {
      setRawData(jsonData);
      
      const minuteData = processDataForChart(jsonData);

      const labels = minuteData.map(item => `${item.minute} мин`);
      const averages = minuteData.map(item => item.averageCount);
      const maxValues = minuteData.map(item => item.maxCount);
      const minValues = minuteData.map(item => item.minCount);

      setChartData({
        labels,
        averages,
        maxValues,
        minValues
      });

      // Считаем статистику
      const allCounts = jsonData.map(item => 
        item.total_count !== undefined ? item.total_count : 
        item.count !== undefined ? item.count : 
        item.people_count !== undefined ? item.people_count : 0
      );
      
      const stats = {
        totalMinutes: minuteData.length,
        totalFrames: jsonData.length,
        maxPeople: Math.max(...allCounts),
        minPeople: Math.min(...allCounts),
        avgPeople: Math.round(allCounts.reduce((a, b) => a + b, 0) / allCounts.length),
        peakMinute: minuteData.reduce((max, item) => item.averageCount > max.averageCount ? item : max, minuteData[0]),
        lowMinute: minuteData.reduce((min, item) => item.averageCount < min.averageCount ? item : min, minuteData[0]),
        totalPeopleSum: allCounts.reduce((a, b) => a + b, 0)
      };

      setStats(stats);
    } catch (err) {
      console.error('Ошибка обработки данных:', err);
      throw new Error(`Ошибка обработки данных: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToMonitoring = () => {
    onNavigate('monitoring');
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className={styles.infoPage}>
      <div className={styles.pageHeader}>
        <h2 className={styles.title}>АНАЛИЗ ДИНАМИКИ ЗАПОЛНЕННОСТИ</h2>
        <p className={styles.subtitle}>График по минутам • Статистика использования</p>
      </div>

      <div className={styles.container}>
        {/* Панель выбора файла */}
        <div className={styles.selectionPanel}>
          <div className={styles.selectionCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>
                <span className={styles.cardIcon}>📊</span>
                ВЫБОР ДАННЫХ ДЛЯ АНАЛИЗА
              </h3>
              <div className={styles.fileCounter}>
                {jsonFiles.length} файлов доступно
              </div>
            </div>
            
            <div className={styles.dropdownSection}>
              <label className={styles.dropdownLabel}>
                <span className={styles.labelIcon}>📁</span>
                Выберите обработанное видео (JSON):
              </label>
              <div className={styles.dropdownWrapper}>
                <select
                  className={styles.dropdown}
                  value={selectedFile}
                  onChange={(e) => setSelectedFile(e.target.value)}
                  disabled={isLoading || isLoadingFiles}
                >
                  <option value="">-- Выберите файл --</option>
                  {jsonFiles.map((file) => (
                    <option key={file.name} value={file.name}>
                      {file.name} ({formatFileSize(file.size)})
                    </option>
                  ))}
                </select>
                {isLoadingFiles && (
                  <div className={styles.loadingIndicator}>Загрузка...</div>
                )}
              </div>
              
              {selectedFile && (
                <div className={styles.selectedFileInfo}>
                  <span className={styles.fileInfoIcon}>✅</span>
                  Выбран: <strong>{selectedFile}</strong>
                </div>
              )}
            </div>

            <div className={styles.buttons}>
              <Button
                variant="secondary"
                onClick={handleBackToMonitoring}
                className={styles.backButton}
                disabled={isLoading}
              >
                ← Назад к мониторингу
              </Button>

              <Button
                variant="primary"
                onClick={handleStartAnalysis}
                disabled={!selectedFile || isLoading}
                className={styles.startButton}
              >
                {isLoading ? (
                  <>
                    <span className={styles.spinner}></span>
                    Обработка...
                  </>
                ) : (
                  '🚀 Начать анализ'
                )}
              </Button>

              <Button
                variant="secondary"
                onClick={fetchJsonFiles}
                disabled={isLoading}
                className={styles.refreshButton}
              >
                🔄 Обновить список
              </Button>
            </div>

            {/* Сообщение об ошибке */}
            {error && (
              <div className={styles.errorMessage}>
                <span className={styles.errorIcon}>⚠️</span>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* График и статистика */}
        <div className={styles.chartSection}>
          {chartData ? (
            <div className={styles.chartContent}>
              <div className={styles.chartContainer}>
                <canvas 
                  ref={canvasRef} 
                  width={800} 
                  height={500}
                  className={styles.chartCanvas}
                />
              </div>
              
              {stats && (
                <div className={styles.statsPanel}>
                  <div className={styles.statsHeader}>
                    <h3>
                      <span className={styles.statsIcon}>📈</span>
                      СТАТИСТИКА АНАЛИЗА
                    </h3>
                    <div className={styles.durationBadge}>
                      {stats.totalMinutes} мин
                    </div>
                  </div>
                  
                  <div className={styles.statsGrid}>
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>🕒</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Длительность анализа</div>
                        <div className={styles.statValue}>{stats.totalMinutes} минут</div>
                      </div>
                    </div>
                    
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>🎬</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Всего кадров</div>
                        <div className={styles.statValue}>{stats.totalFrames}</div>
                      </div>
                    </div>
                    
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>📊</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Среднее количество</div>
                        <div className={styles.statValue}>{stats.avgPeople} человек</div>
                      </div>
                    </div>
                    
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>⬆️</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Максимум людей</div>
                        <div className={styles.statValue}>
                          {stats.maxPeople} человек
                          {stats.peakMinute && (
                            <div className={styles.statSubtext}>
                              на {stats.peakMinute.minute} минуте
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>⬇️</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Минимум людей</div>
                        <div className={styles.statValue}>
                          {stats.minPeople} человек
                          {stats.lowMinute && (
                            <div className={styles.statSubtext}>
                              на {stats.lowMinute.minute} минуте
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className={styles.statItem}>
                      <div className={styles.statIcon}>🧮</div>
                      <div className={styles.statContent}>
                        <div className={styles.statLabel}>Общая сумма</div>
                        <div className={styles.statValue}>
                          {stats.totalPeopleSum} чел·кадров
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {rawData && (
                    <div className={styles.rawDataInfo}>
                      <div className={styles.rawDataTitle}>
                        <span className={styles.rawDataIcon}>🔍</span>
                        Исходные данные:
                      </div>
                      <div className={styles.rawDataStats}>
                        <span className={styles.rawDataStat}>
                          Кадров: {rawData.length}
                        </span>
                        <span className={styles.rawDataStat}>
                          Поля: {Object.keys(rawData[0] || {}).join(', ')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.placeholder}>
              <div className={styles.placeholderIcon}>📈</div>
              <div className={styles.placeholderTitle}>
                {isLoading ? 'Загрузка данных...' : 'График не построен'}
              </div>
              <div className={styles.placeholderText}>
                {selectedFile 
                  ? 'Нажмите "Начать анализ" для построения графика'
                  : 'Выберите JSON файл из списка выше для построения графика динамики заполненности'}
              </div>
              {!isLoading && (
                <div className={styles.placeholderHint}>
                  ⓘ Каждый JSON файл содержит данные подсчета людей по кадрам
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Info;