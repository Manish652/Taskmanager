import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Filter, LogOut, CheckSquare, LayoutDashboard,
  ListTodo, CheckCheck, Clock, ChevronLeft, ChevronRight,
  SortAsc, SortDesc, Menu, X, User, Trash2
} from 'lucide-react';
import { tasksAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const LIMIT = 9;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalTasks: 0 });
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Delete confirm
  const [deleteId, setDeleteId] = useState(null);

  // Debounce search
  const searchTimer = useRef(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
  }, [search]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT, sortBy, sortOrder };
      if (debouncedSearch) params.search = debouncedSearch;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const res = await tasksAPI.getAll(params);
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
      setStats(res.data.stats);
    } catch {
      toast('Failed to load tasks.', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, priorityFilter, sortBy, sortOrder]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleCreate = async (data) => {
    setModalLoading(true);
    try {
      await tasksAPI.create(data);
      toast('Task created! ✅', 'success');
      setModalOpen(false);
      setPage(1);
      fetchTasks();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to create task.', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setModalLoading(true);
    try {
      await tasksAPI.update(editingTask._id, data);
      toast('Task updated! ✏️', 'success');
      setModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update task.', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await tasksAPI.toggle(id);
      setTasks(prev => prev.map(t => t._id === id ? res.data.task : t));
      // Refresh stats
      fetchTasks();
      toast(res.data.message, 'success');
    } catch {
      toast('Failed to update task status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await tasksAPI.delete(id);
      toast('Task deleted.', 'success');
      setDeleteId(null);
      if (tasks.length === 1 && page > 1) setPage(p => p - 1);
      else fetchTasks();
    } catch {
      toast('Failed to delete task.', 'error');
    }
  };

  const openEditModal = (task) => { setEditingTask(task); setModalOpen(true); };
  const openCreateModal = () => { setEditingTask(null); setModalOpen(true); };

  const handleLogout = () => { logout(); navigate('/login'); toast('Logged out. See you soon! 👋', 'info'); };

  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  // NavItems
  const navItems = [
    { id: 'all', label: 'All Tasks', icon: LayoutDashboard, filter: '' },
    { id: 'pending', label: 'Pending', icon: Clock, filter: 'pending' },
    { id: 'completed', label: 'Completed', icon: CheckCheck, filter: 'completed' },
  ];

  const Sidebar = () => (
    <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
      <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckSquare size={18} color="white" />
          </div>
          <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>TaskFlow</span>
        </div>
      </div>

      <div style={{ padding: '12px 12px', flex: 1, overflowY: 'auto' }}>
        <p style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 4px', marginBottom: '8px' }}>Navigation</p>
        {navItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-nav-item ${statusFilter === item.filter && !item.sub ? 'active' : ''} ${item.id === 'all' && statusFilter === '' ? 'active' : ''}`}
            onClick={() => { setStatusFilter(item.filter); setPage(1); setSidebarOpen(false); }}
          >
            <item.icon size={17} />
            {item.label}
            <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>
              {item.id === 'all' ? stats.total : item.id === 'pending' ? stats.pending : stats.completed}
            </span>
          </button>
        ))}

        <div className="divider" style={{ margin: '12px 0' }} />
        <p style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 4px', marginBottom: '8px' }}>Progress</p>
        <div style={{ padding: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Completion</span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-light)' }}>{completionPct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${completionPct}%` }} />
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
            {stats.completed} of {stats.total} tasks done
          </p>
        </div>
      </div>

      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', borderRadius: '10px', background: 'var(--bg-glass)', marginBottom: '8px' }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <User size={16} color="white" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="sidebar-nav-item" style={{ color: 'var(--danger)', width: '100%' }}>
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Sidebar />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, backdropFilter: 'blur(2px)' }} />
      )}

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: '260px', padding: '28px 32px', maxWidth: '100%', overflowX: 'hidden' }}>
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="btn btn-secondary btn-icon" onClick={() => setSidebarOpen(p => !p)} style={{ display: 'none' }} id="menu-btn">
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)' }}>
                {statusFilter === 'pending' ? '⏳ Pending Tasks' : statusFilter === 'completed' ? '✅ Completed Tasks' : '🗂️ My Dashboard'}
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <button id="create-task-btn" onClick={openCreateModal} className="btn btn-primary">
            <Plus size={18} /> New Task
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: 'Total Tasks', value: stats.total, icon: ListTodo, color: '#7c3aed' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: '#f59e0b' },
            { label: 'Completed', value: stats.completed, icon: CheckCheck, color: '#10b981' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>{s.label}</span>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${s.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <s.icon size={18} color={s.color} />
                </div>
              </div>
              <p style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters bar */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="task-search"
              className="search-input"
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
                <X size={14} />
              </button>
            )}
          </div>

          <select id="status-filter" className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>

          <select id="priority-filter" className="filter-select" value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}>
            <option value="">All Priority</option>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🔵 Low</option>
          </select>

          <select id="sort-select" className="filter-select" value={`${sortBy}-${sortOrder}`} onChange={e => { const [b, o] = e.target.value.split('-'); setSortBy(b); setSortOrder(o); setPage(1); }}>
            <option value="createdAt-desc">Newest first</option>
            <option value="createdAt-asc">Oldest first</option>
            <option value="title-asc">Title A→Z</option>
            <option value="title-desc">Title Z→A</option>
            <option value="dueDate-asc">Due date soon</option>
          </select>
        </div>

        {/* Tasks grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} style={{ borderRadius: '14px', border: '1px solid var(--border)', padding: '18px', background: 'var(--bg-card)' }}>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <div className="skeleton" style={{ width: '20px', height: '20px', borderRadius: '6px', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ height: '16px', width: '70%', marginBottom: '8px' }} />
                    <div className="skeleton" style={{ height: '12px', width: '90%', marginBottom: '4px' }} />
                    <div className="skeleton" style={{ height: '12px', width: '60%' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <div className="skeleton" style={{ height: '22px', width: '60px', borderRadius: '20px' }} />
                  <div className="skeleton" style={{ height: '22px', width: '75px', borderRadius: '20px' }} />
                </div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div style={{ width: '72px', height: '72px', borderRadius: '20px', background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ListTodo size={32} color="var(--accent-light)" />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '6px' }}>No tasks found</h3>
              <p style={{ fontSize: '14px' }}>{search || statusFilter || priorityFilter ? 'Try adjusting your filters.' : 'Create your first task to get started!'}</p>
            </div>
            {!search && !statusFilter && !priorityFilter && (
              <button onClick={openCreateModal} className="btn btn-primary">
                <Plus size={16} /> Create Task
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
            {tasks.map((task, i) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={openEditModal}
                onDelete={(id) => setDeleteId(id)}
                onToggle={handleToggle}
                style={{ animationDelay: `${i * 0.04}s` }}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && !loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
            <button
              id="prev-page-btn"
              className="btn btn-secondary btn-sm"
              onClick={() => setPage(p => p - 1)}
              disabled={!pagination.hasPrevPage}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            {[...Array(pagination.totalPages)].map((_, i) => (
              <button
                key={i}
                id={`page-btn-${i + 1}`}
                className="btn btn-sm"
                onClick={() => setPage(i + 1)}
                style={{
                  background: page === i + 1 ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'var(--bg-glass)',
                  color: page === i + 1 ? 'white' : 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                  fontWeight: page === i + 1 ? '700' : '500',
                  minWidth: '36px',
                  justifyContent: 'center',
                }}
              >
                {i + 1}
              </button>
            ))}
            <button
              id="next-page-btn"
              className="btn btn-secondary btn-sm"
              onClick={() => setPage(p => p + 1)}
              disabled={!pagination.hasNextPage}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}

        {pagination.totalTasks > 0 && !loading && (
          <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)', marginTop: '12px' }}>
            Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, pagination.totalTasks)} of {pagination.totalTasks} tasks
          </p>
        )}
      </main>

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        task={editingTask}
        loading={modalLoading}
      />

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: '380px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={24} color="var(--danger)" />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>Delete Task?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
              This action cannot be undone. The task will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button id="cancel-delete-btn" onClick={() => setDeleteId(null)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button id="confirm-delete-btn" onClick={() => handleDelete(deleteId)} className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }}>
                <Trash2 size={15} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
