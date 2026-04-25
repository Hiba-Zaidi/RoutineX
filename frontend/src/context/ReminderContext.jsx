import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

const ReminderContext = createContext();

export const useReminders = () => {
  const context = useContext(ReminderContext);
  if (!context) {
    throw new Error('useReminders must be used within a ReminderProvider');
  }
  return context;
};

export const ReminderProvider = ({ children }) => {
  const [reminders, setReminders] = useState([]);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const intervalRef = useRef(null);
  const notificationRef = useRef(null);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Handle tab visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      setIsTabVisible(isVisible);

      if (!isVisible) {
        // Tab became hidden - check for due reminders
        checkDueReminders();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [reminders]);

  // Check for due reminders
  const checkDueReminders = () => {
    const now = new Date();
    const dueReminders = reminders.filter(reminder => {
      const reminderTime = new Date(reminder.time);
      return reminderTime <= now && !reminder.completed;
    });

    dueReminders.forEach(reminder => {
      showReminderNotification(reminder);
    });
  };

  // Show reminder notification
  const showReminderNotification = (reminder) => {
    const message = reminder.message || getDefaultMessage(reminder.type);

    // Show toast notification
    toast(message, {
      duration: 6000,
      icon: getReminderIcon(reminder.type),
      style: {
        background: '#1a1a24',
        color: '#f0f0f8',
        border: '1px solid #2a2a38',
        fontSize: '14px',
        fontWeight: '500',
      },
    });

    // Show browser notification if tab is not visible
    if (!isTabVisible && 'Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification('RoutineX Reminder', {
        body: message,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: `reminder-${reminder.id}`,
        requireInteraction: true,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
        markReminderCompleted(reminder.id);
      };

      // Auto-close after 10 seconds
      setTimeout(() => notification.close(), 10000);
    }

    // Play gentle notification sound (if supported)
    playNotificationSound();
  };

  // Get default message for reminder type
  const getDefaultMessage = (type) => {
    const messages = {
      study: '📚 Time for your study session! Stay consistent with your learning goals.',
      break: '☕ Take a short break. You\'ve earned it! Stretch and refresh.',
      review: '🔄 Review what you\'ve learned today. Repetition builds mastery.',
      goal: '🎯 Check your progress. Are you on track with your learning goals?',
      streak: '🔥 Don\'t break your learning streak! Even 10 minutes counts.',
    };
    return messages[type] || '⏰ It\'s time for your learning reminder!';
  };

  // Get icon for reminder type
  const getReminderIcon = (type) => {
    const icons = {
      study: '📚',
      break: '☕',
      review: '🔄',
      goal: '🎯',
      streak: '🔥',
    };
    return icons[type] || '⏰';
  };

  // Play gentle notification sound
  const playNotificationSound = () => {
    try {
      // Create a gentle notification sound using Web Audio API
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      // Fallback: no sound if Web Audio API is not supported
      console.log('Audio notification not supported');
    }
  };

  // Add a new reminder
  const addReminder = (reminder) => {
    const newReminder = {
      id: Date.now().toString(),
      ...reminder,
      completed: false,
      createdAt: new Date(),
    };

    setReminders(prev => [...prev, newReminder]);

    // Schedule the reminder
    scheduleReminder(newReminder);

    return newReminder.id;
  };

  // Schedule a reminder
  const scheduleReminder = (reminder) => {
    const now = new Date();
    const reminderTime = new Date(reminder.time);
    const delay = reminderTime - now;

    if (delay > 0) {
      setTimeout(() => {
        showReminderNotification(reminder);
      }, delay);
    } else if (delay > -60000) { // Within the last minute
      // Show immediately if it's very close to the reminder time
      showReminderNotification(reminder);
    }
  };

  // Mark reminder as completed
  const markReminderCompleted = (id) => {
    setReminders(prev =>
      prev.map(reminder =>
        reminder.id === id ? { ...reminder, completed: true } : reminder
      )
    );
  };

  // Delete a reminder
  const deleteReminder = (id) => {
    setReminders(prev => prev.filter(reminder => reminder.id !== id));
  };

  // Get active reminders
  const getActiveReminders = () => {
    return reminders.filter(reminder => !reminder.completed);
  };

  // Start periodic check for reminders (every minute)
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      checkDueReminders();
    }, 60000); // Check every minute

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [reminders]);

  // Load reminders from localStorage on mount
  useEffect(() => {
    const savedReminders = localStorage.getItem('routinex-reminders');
    if (savedReminders) {
      try {
        const parsed = JSON.parse(savedReminders);
        setReminders(parsed);
        // Re-schedule all active reminders
        parsed.forEach(reminder => {
          if (!reminder.completed) {
            scheduleReminder(reminder);
          }
        });
      } catch (error) {
        console.error('Error loading reminders:', error);
      }
    }
  }, []);

  // Save reminders to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('routinex-reminders', JSON.stringify(reminders));
  }, [reminders]);

  const value = {
    reminders,
    addReminder,
    deleteReminder,
    markReminderCompleted,
    getActiveReminders,
    isTabVisible,
  };

  return (
    <ReminderContext.Provider value={value}>
      {children}
    </ReminderContext.Provider>
  );
};