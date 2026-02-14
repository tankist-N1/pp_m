import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/main.css";

export default function Home() {
  const navigate = useNavigate();

  const goToDashboard = () => {
    navigate("/dashboard");
  };

  return (
    <div className="home-page">
      <motion.h1
        className="home-title"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        Мониторинг аудиторий
      </motion.h1>

      <motion.button
        className="home-button"
        onClick={goToDashboard}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Начать
      </motion.button>
    </div>
  );
}
