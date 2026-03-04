import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Vibration,
  SafeAreaView,
  Platform,
  Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Animatable from 'react-native-animatable';

// npx expo start --tunnel --clear
const WORK_TIME = 25 * 60; 
const BREAK_TIME = 5 * 60;  


const TWO_CANDIDATES = [
  "Цымук Никита", "Цымук Никита","Цымук Никита", "Цымук Никита","Цымук Никита","Аношко Макар","Пышко Егор", "Шульпин Иван", "Ковалевич Артем", "Земцов Анатолий", "Пучинский Антон"
];

// Мотивирующие сообщения
const MOTIVATIONAL_MESSAGES = [
  "💪 Ты справишься, это всего лишь оценка!",
  "💪 Можно и еще раз нажать!",
  "💪 Можно и еще раз нажать!",
  "🔥 Только ♂вперед♂!",
  "🚀 Космическая продуктивность♂♂♂!",
  "💡 Гениально!",
  "♂ Ты в яблочко!",
  "🌈 Продолжай в том же духе!",
  "⚡ Заряжайся позитивом, влепи всем Н и иди домой!"
];

export default function App() {
  const [isWorking, setIsWorking] = useState(true);
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [currentVictim, setCurrentVictim] = useState('');
  const [motivationMessage, setMotivationMessage] = useState('');
  const [showTwoModal, setShowTwoModal] = useState(false);
  const [twoHistory, setTwoHistory] = useState([]);
  const intervalRef = useRef(null);

  // Форматирование времени
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Выбор случайного сообщения
  const getRandomMotivation = () => {
    return MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
  };

  // Выбор случайной жертвы
  const getRandomVictim = () => {
    return TWO_CANDIDATES[Math.floor(Math.random() * TWO_CANDIDATES.length)];
  };

  // Показать сообщение о двойке
  const showTwoMessage = () => {
    const victim = getRandomVictim();
    setCurrentVictim(victim);
    setMotivationMessage(getRandomMotivation());
    setShowTwoModal(true);
    
    setTwoHistory(prev => {
      const newHistory = [...prev, {
        id: Date.now(),
        victim: victim,
        time: new Date().toLocaleTimeString(),
      }];
      return newHistory.slice(-5);
    });
    
    Vibration.vibrate([500, 200, 500]);
  };

  // Автоматическая двойка каждые 30 секунд
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      const timer = setInterval(() => {
        showTwoMessage();
      }, 30000);

      return () => clearInterval(timer);
    }
  }, [isActive]);

  // Управление таймером
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      Vibration.vibrate(1000);
      setIsWorking(!isWorking);
      setTimeLeft(isWorking ? BREAK_TIME : WORK_TIME);
      setIsActive(false);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft, isWorking]);

  const resetTimer = () => {
    setIsActive(false);
    setIsWorking(true);
    setTimeLeft(WORK_TIME);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
    if (!isActive) {
      setMotivationMessage(getRandomMotivation());
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      


      <Modal
        animationType="fade"
        transparent={true}
        visible={showTwoModal}
        onRequestClose={() => setShowTwoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animatable.View 
            animation="bounceIn" 
            duration={1000}
            style={styles.modalContent}
          >
            <Text style={styles.modalTitle}>⚠️ ВНИМАНИЕ! ⚠️</Text>
            <Animatable.Text 
              animation="pulse" 
              iterationCount="infinite"
              style={styles.victimText}
            >
              {currentVictim}
            </Animatable.Text>
            <Text style={styles.modalSubtitle}>ПОСТАВИТЬ 2 !!!</Text>
            <Text style={styles.modalMessage}>{motivationMessage}</Text>
            
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowTwoModal(false)}
            >
              <Text style={styles.modalButtonText}>👌 Принято</Text>
            </TouchableOpacity>
          </Animatable.View>
        </View>
      </Modal>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.modeText}>
            {isWorking ? ' РАБОТА' : '☕ ОТДЫХ'}
          </Text>
        </View>

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.button, isActive ? styles.buttonPause : styles.buttonStart]}
            onPress={toggleTimer}>
            <Text style={styles.buttonText}>
              {isActive ? '⏸️ ПАУЗА' : '▶️ СТАРТ'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonReset]}
            onPress={resetTimer}>
            <Text style={styles.buttonText}>🔄 СБРОС</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.twoButton}
          onPress={showTwoMessage}
        >
          <Text style={styles.twoButtonText}>🎯 КОМУ ПОСТАВИТЬ 2?</Text>
        </TouchableOpacity>

        {twoHistory.length > 0 && (
          <View style={styles.historyContainer}>
            <Text style={styles.historyTitle}>📋 Последние:</Text>
            {twoHistory.map((item, index) => (
              <View key={item.id} style={styles.historyItem}>
                <Text style={styles.historyVictim}>{item.victim}</Text>
                <Text style={styles.historyTime}>{item.time}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  devInfo: {
    backgroundColor: '#4630eb',
    padding: 15,
    alignItems: 'center',
  },
  devText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  qrNote: {
    color: '#ffd700',
    fontSize: 14,
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  modeText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timerText: {
    fontSize: 82,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 15,
    minWidth: 130,
    alignItems: 'center',
    elevation: 3,
  },
  buttonStart: {
    backgroundColor: '#27ae60',
  },
  buttonPause: {
    backgroundColor: '#f39c12',
  },
  buttonReset: {
    backgroundColor: '#e74c3c',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  twoButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginVertical: 20,
  },
  twoButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  historyContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  historyVictim: {
    color: '#e74c3c',
    fontWeight: '500',
  },
  historyTime: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 30,
    alignItems: 'center',
    maxWidth: '80%',
    borderWidth: 3,
    borderColor: '#e74c3c',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 15,
  },
  victimText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 15,
  },
  modalMessage: {
    fontSize: 18,
    color: '#27ae60',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 25,
    minWidth: 120,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 18,
  },
});