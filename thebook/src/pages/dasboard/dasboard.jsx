import { useState } from 'preact/hooks';
import './das.css';

// Isi data tugas dan notifikasi di sini atau hubungkan ke API Django.
const INITIAL_TASKS = [];

const INITIAL_NOTIFICATIONS = [];

const PRIORITY_META = {
  high: { label: 'Tinggi', className: 'badge-high' },
  medium: { label: 'Sedang', className: 'badge-medium' },
  low: { label: 'Rendah', className: 'badge-low' },
};

function getDisplayName(userName, userEmail) {
  if (userName && userName.trim()) return userName.trim();
  if (userEmail && userEmail.includes('@')) {
    const rawName = userEmail.split('@')[0].replace(/[._-]+/g, ' ');
    return rawName.replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return 'Teknisi';
}

export function Dashboard({ userName, userEmail, onNavigate }) {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [taskFilter, setTaskFilter] = useState('all');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const technicianName = getDisplayName(userName, userEmail);

  const toggleTaskStatus = (taskId) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notifId ? { ...item, read: true } : item
      )
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const filteredTasks = tasks.filter((task) => {
    if (taskFilter === 'active') return !task.completed;
    if (taskFilter === 'completed') return task.completed;
    return true;
  });

  const activeTaskCount = tasks.filter((task) => !task.completed).length;
  const completedTaskCount = tasks.length - activeTaskCount;
  const unreadNotifCount = notifications.filter((item) => !item.read).length;

  return (
    <section class="dashboard-page">
      <header class="welcome-header">
        <div>
          <h1 class="welcome-title">Selamat datang, {technicianName}</h1>
          <p class="welcome-subtitle">
            Anda memiliki {activeTaskCount} tugas aktif dan {unreadNotifCount} notifikasi belum dibaca dari Super Admin.
          </p>
        </div>

        <div class="filter-tabs" role="navigation" aria-label="Menu Ruang Kerja">
          <button
            type="button"
            class="filter-tab active"
            onClick={() => onNavigate?.('dashboard')}
          >
            Beranda
          </button>
          <button
            type="button"
            class="filter-tab"
            onClick={() => onNavigate?.('desa')}
          >
            Desa
          </button>
        </div>
      </header>

      <section class="start-guide" aria-label="Panduan memulai">
        <h2 class="start-guide-title">Hal yang bisa dimulai sekarang</h2>
        <div class="start-steps">
          <div class="start-step-card">
            <span class="step-number">Langkah 1</span>
            <span class="step-title">Cek Notifikasi Super Admin</span>
            <p class="step-desc">Baca instruksi atau perubahan prioritas terbaru sebelum mulai bekerja.</p>
          </div>
          <div class="start-step-card">
            <span class="step-number">Langkah 2</span>
            <span class="step-title">Kerjakan Tugas Prioritas Tinggi</span>
            <p class="step-desc">Fokus pada daftar tugas bertanda Tinggi agar tenggat waktu tetap terjaga.</p>
          </div>
          <div class="start-step-card">
            <span class="step-number">Langkah 3</span>
            <span class="step-title">Tandai Tugas Selesai</span>
            <p class="step-desc">Centang tugas yang telah dikerjakan agar progres harian tercatat rapi.</p>
          </div>
        </div>
      </section>

      <div class="dashboard-grid">
        <div class="panel-card">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Daftar Tugas</h2>
              <p class="panel-subtitle">{activeTaskCount} belum selesai, {completedTaskCount} selesai</p>
            </div>

            <div class="filter-tabs" role="group" aria-label="Filter status tugas">
              <button
                type="button"
                class={`filter-tab ${taskFilter === 'all' ? 'active' : ''}`}
                aria-pressed={taskFilter === 'all'}
                onClick={() => setTaskFilter('all')}
              >
                Semua ({tasks.length})
              </button>
              <button
                type="button"
                class={`filter-tab ${taskFilter === 'active' ? 'active' : ''}`}
                aria-pressed={taskFilter === 'active'}
                onClick={() => setTaskFilter('active')}
              >
                Aktif ({activeTaskCount})
              </button>
              <button
                type="button"
                class={`filter-tab ${taskFilter === 'completed' ? 'active' : ''}`}
                aria-pressed={taskFilter === 'completed'}
                onClick={() => setTaskFilter('completed')}
              >
                Selesai ({completedTaskCount})
              </button>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div class="empty-state">
              Belum ada tugas saat ini.
            </div>
          ) : (
            <div class="task-list">
              {filteredTasks.map((task) => {
                const priorityInfo = PRIORITY_META[task.priority] || PRIORITY_META.medium;
                return (
                  <article
                    key={task.id}
                    class={`task-card ${task.completed ? 'completed' : ''}`}
                  >
                    <div class="task-top">
                      <label class="task-label">
                        <input
                          type="checkbox"
                          class="task-checkbox"
                          checked={task.completed}
                          onChange={() => toggleTaskStatus(task.id)}
                        />
                        <span class="task-title">{task.title}</span>
                      </label>
                      <span class={`badge ${priorityInfo.className}`}>
                        {priorityInfo.label}
                      </span>
                    </div>

                    <p class="task-desc">{task.description}</p>

                    <div class="task-meta">
                      <span>Tenggat: {task.dueDate}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div class="panel-card">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Notifikasi Super Admin</h2>
              <p class="panel-subtitle">{unreadNotifCount} pesan belum dibaca</p>
            </div>
            {unreadNotifCount > 0 && (
              <button
                type="button"
                class="notif-action-btn"
                onClick={markAllNotificationsRead}
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div class="empty-state">
              Belum ada notifikasi dari Super Admin.
            </div>
          ) : (
            <div class="notif-list">
              {notifications.map((item) => (
                <article
                  key={item.id}
                  class={`notif-card ${item.read ? '' : 'unread'}`}
                >
                  <div class="notif-top">
                    <span class="notif-sender">{item.sender}</span>
                    <span class="notif-time">{item.time}</span>
                  </div>

                  <h3 class="notif-title">{item.title}</h3>
                  <p class="notif-message">{item.message}</p>

                  <div class="notif-footer">
                    <span class="badge badge-info">{item.category}</span>
                    {!item.read && (
                      <button
                        type="button"
                        class="notif-action-btn"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        Tandai dibaca
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}