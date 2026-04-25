import React, { useState } from 'react';
import { useReminders } from '../context/ReminderContext';
import toast from 'react-hot-toast';

const ReminderSettings = () => {
  const { addReminder, reminders, deleteReminder, markReminderCompleted } = useReminders();
  const [reminderForm, setReminderForm] = useState({
    type: 'study',
    time: '',
    message: '',
    recurring: false,
  });

  const reminderTypes = [
    { value: 'study', label: 'Study Session', icon: '📚', description: 'Time for focused learning' },
    { value: 'break', label: 'Break Time', icon: '☕', description: 'Take a well-deserved break' },
    { value: 'review', label: 'Review Session', icon: '🔄', description: 'Review learned material' },
    { value: 'goal', label: 'Goal Check', icon: '🎯', description: 'Check your progress' },
    { value: 'streak', label: 'Streak Reminder', icon: '🔥', description: 'Maintain your learning streak' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!reminderForm.time) {
      toast.error('Please select a time for your reminder');
      return;
    }

    const selectedTime = new Date(reminderForm.time);
    const now = new Date();

    if (selectedTime <= now) {
      toast.error('Please select a future time for your reminder');
      return;
    }

    addReminder({
      type: reminderForm.type,
      time: reminderForm.time,
      message: reminderForm.message || null,
      recurring: reminderForm.recurring,
    });

    toast.success('Reminder set successfully!');

    // Reset form
    setReminderForm({
      type: 'study',
      time: '',
      message: '',
      recurring: false,
    });
  };

  const handleDelete = (id) => {
    deleteReminder(id);
    toast.success('Reminder deleted');
  };

  const handleComplete = (id) => {
    markReminderCompleted(id);
    toast.success('Reminder marked as completed');
  };

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleString();
  };

  const getTypeInfo = (type) => {
    return reminderTypes.find(t => t.value === type) || reminderTypes[0];
  };

  return (
    <div className="card">
      <h2 style={{ marginBottom: '24px', color: 'var(--text)' }}>🔔 Learning Reminders</h2>
      <p style={{ color: 'var(--text2)', marginBottom: '24px', fontSize: '14px' }}>
        Set gentle reminders to stay consistent with your learning goals. You'll get notifications even when you're not actively using the app.
      </p>

      {/* Add New Reminder Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div className="input-group">
            <label className="input-label">Reminder Type</label>
            <select
              className="input"
              value={reminderForm.type}
              onChange={(e) => setReminderForm(prev => ({ ...prev, type: e.target.value }))}
            >
              {reminderTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Time</label>
            <input
              type="datetime-local"
              className="input"
              value={reminderForm.time}
              onChange={(e) => setReminderForm(prev => ({ ...prev, time: e.target.value }))}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </div>
        </div>

        <div className="input-group" style={{ marginBottom: '16px' }}>
          <label className="input-label">Custom Message (Optional)</label>
          <input
            type="text"
            className="input"
            value={reminderForm.message}
            onChange={(e) => setReminderForm(prev => ({ ...prev, message: e.target.value }))}
            placeholder="Leave empty for default message"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <input
            type="checkbox"
            id="recurring"
            checked={reminderForm.recurring}
            onChange={(e) => setReminderForm(prev => ({ ...prev, recurring: e.target.checked }))}
            style={{ width: '16px', height: '16px' }}
          />
          <label htmlFor="recurring" style={{ fontSize: '14px', color: 'var(--text2)', margin: 0 }}>
            Make this a daily recurring reminder
          </label>
        </div>

        <button type="submit" className="btn btn-primary">
          Set Reminder
        </button>
      </form>

      {/* Active Reminders */}
      <div>
        <h3 style={{ marginBottom: '16px', color: 'var(--text)', fontSize: '18px' }}>
          Active Reminders ({reminders.filter(r => !r.completed).length})
        </h3>

        {reminders.filter(r => !r.completed).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏰</div>
            <p>No active reminders</p>
            <p style={{ fontSize: '14px' }}>Set your first reminder to stay on track!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {reminders
              .filter(r => !r.completed)
              .sort((a, b) => new Date(a.time) - new Date(b.time))
              .map(reminder => {
                const typeInfo = getTypeInfo(reminder.type);
                return (
                  <div
                    key={reminder.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px',
                      background: 'var(--bg2)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '24px' }}>{typeInfo.icon}</div>
                      <div>
                        <div style={{ fontWeight: '600', color: 'var(--text)', marginBottom: '4px' }}>
                          {typeInfo.label}
                        </div>
                        <div style={{ fontSize: '14px', color: 'var(--text2)' }}>
                          {formatTime(reminder.time)}
                        </div>
                        {reminder.message && (
                          <div style={{ fontSize: '13px', color: 'var(--text3)', marginTop: '4px' }}>
                            "{reminder.message}"
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleComplete(reminder.id)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        ✓ Complete
                      </button>
                      <button
                        onClick={() => handleDelete(reminder.id)}
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Completed Reminders */}
      {reminders.filter(r => r.completed).length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text)', fontSize: '16px' }}>
            Completed Reminders ({reminders.filter(r => r.completed).length})
          </h3>
          <div style={{ display: 'grid', gap: '8px' }}>
            {reminders
              .filter(r => r.completed)
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 5)
              .map(reminder => {
                const typeInfo = getTypeInfo(reminder.type);
                return (
                  <div
                    key={reminder.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      background: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      borderRadius: '6px',
                      opacity: 0.7,
                    }}
                  >
                    <div style={{ fontSize: '18px' }}>{typeInfo.icon}</div>
                    <div style={{ flex: 1, fontSize: '14px', color: 'var(--text2)' }}>
                      {typeInfo.label} - {formatTime(reminder.time)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--green)' }}>✓ Completed</div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Info Section */}
      <div
        style={{
          marginTop: '32px',
          padding: '20px',
          background: 'var(--bg3)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
        }}
      >
        <h4 style={{ margin: '0 0 12px 0', color: 'var(--text)', fontSize: '16px' }}>
          💡 How Reminders Work
        </h4>
        <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text2)', fontSize: '14px', lineHeight: '1.6' }}>
          <li><strong>Smart Notifications:</strong> Get gentle reminders even when the tab is not active</li>
          <li><strong>Browser Alerts:</strong> Desktop notifications when you switch tabs or minimize the window</li>
          <li><strong>Non-Distracting:</strong> Soft sounds and subtle visual cues to maintain focus</li>
          <li><strong>Persistent:</strong> Reminders stay active until completed or deleted</li>
          <li><strong>Local Storage:</strong> Your reminders are saved locally and persist across sessions</li>
        </ul>
      </div>
    </div>
  );
};

export default ReminderSettings;