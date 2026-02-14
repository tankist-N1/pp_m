import { useState } from "react";
import Monitoring from "../monitoring/Monitoring";
import Info from "../info/Info";
import MapPage from "../mappage/MapPage";
import "../../styles/main.css";

export default function Dashboard() {
  const [currentPage, setCurrentPage] = useState('monitoring'); // начальная страница

  // Функции навигации
  const navigateTo = (page) => {
    setCurrentPage(page);
  };

  // Рендер текущей страницы
  const renderPage = () => {
    switch (currentPage) {
      case 'map':
        return <MapPage onNavigate={navigateTo} />;
      case 'monitoring':
        return <Monitoring onNavigate={navigateTo} />;
      case 'info':
        return <Info onNavigate={navigateTo} />;
      default:
        return <Monitoring onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="dashboard">
      {/* Навигационная панель */}
      <nav className="dashboard-nav">
        <div className="nav-logo">МТУСИ МОНИТОРИНГ</div>
        <div className="nav-links">
          <button 
            className={`nav-link ${currentPage === 'map' ? 'active' : ''}`}
            onClick={() => navigateTo('map')}
          >
            🗺️ Карта
          </button>
          <button 
            className={`nav-link ${currentPage === 'monitoring' ? 'active' : ''}`}
            onClick={() => navigateTo('monitoring')}
          >
            📹 Мониторинг
          </button>
          <button 
            className={`nav-link ${currentPage === 'info' ? 'active' : ''}`}
            onClick={() => navigateTo('info')}
          >
            📊 Анализ данных
          </button>
        </div>
      </nav>

      {/* Контент страницы */}
      <main className="dashboard-content">
        {renderPage()}
      </main>
    </div>
  );
}