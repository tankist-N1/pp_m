// API сервис для взаимодействия с бэкендом
const API_BASE_URL = 'http://localhost:5000';

export const apiService = {
  // Загрузка видео для обработки
  async uploadVideo(file, endpoint) {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ошибка ${response.status}: ${errorText}`);
      }
      
      // Определяем тип ответа
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else if (contentType && contentType.includes('video/')) {
        // Для видео возвращаем blob и URL
        const blob = await response.blob();
        const videoUrl = URL.createObjectURL(blob);
        return { 
          videoUrl, 
          blob, 
          filename: `processed_${file.name}` 
        };
      } else {
        // Для скачивания JSON файлов
        const blob = await response.blob();
        const text = await blob.text();
        try {
          return JSON.parse(text);
        } catch {
          return { raw: text, blob };
        }
      }
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Обработка видео (подсчет людей - вход/выход)
  async processCounterVideo(file) {
    return this.uploadVideo(file, '/process/counter');
  },

  // Обработка видео (заполненность - ROI видео)
  async processOccupancyVideo(file) {
    return this.uploadVideo(file, '/process/occupancy');
  },

  // Обработка видео (общая заполненность - JSON данные)
  async processOccupancyTotalVideo(file) {
    return this.uploadVideo(file, '/process/occupancy_total');
  },

  // Загрузка файла по URL
  async downloadFile(url, filename) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  }
};