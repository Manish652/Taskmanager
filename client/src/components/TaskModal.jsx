import { useState, useEffect } from 'react';
import { X, Save, Calendar, AlignLeft, Tag, Flag } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, onSubmit, task = null, loading = false }) => {
  const isEditing = !!task;
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm({
        title: task?.title || '',
        description: task?.description || '',
        priority: task?.priority || 'medium',
        dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
      });
      setErrors({});
    }
  }, [isOpen, task]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Task title is required';
    else if (form.title.trim().length < 2) e.title = 'Title must be at least 2 characters';
    if (form.description.length > 500) e.description = 'Description cannot exceed 500 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ title: form.title.trim(), description: form.description.trim(), priority: form.priority, dueDate: form.dueDate || null });
  };

  if (!isOpen) return null;

  const priorityColors = { low: '#94a3b8', medium: '#60a5fa', high: '#f87171' };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {isEditing ? '✏️ Edit Task' : '✨ New Task'}
          </h2>
          <button onClick={onClose} className="btn btn-secondary btn-icon" style={{ padding: '8px' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">
                <Tag size={13} style={{ display: 'inline', marginRight: '5px' }} />Title *
              </label>
              <input
                id="task-title"
                className={`form-input ${errors.title ? 'error' : ''}`}
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="What needs to be done?"
                autoFocus
                maxLength={100}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">
                <AlignLeft size={13} style={{ display: 'inline', marginRight: '5px' }} />Description
              </label>
              <textarea
                id="task-desc"
                className={`form-input ${errors.description ? 'error' : ''}`}
                style={{ resize: 'vertical', minHeight: '90px' }}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add details about this task..."
                maxLength={500}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {errors.description && <span className="form-error">{errors.description}</span>}
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{form.description.length}/500</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">
                  <Flag size={13} style={{ display: 'inline', marginRight: '5px' }} />Priority
                </label>
                <select id="task-priority" className="filter-select" style={{ width: '100%' }} name="priority" value={form.priority} onChange={handleChange}>
                  <option value="low">🔵 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-due">
                  <Calendar size={13} style={{ display: 'inline', marginRight: '5px' }} />Due Date
                </label>
                <input
                  id="task-due"
                  className="form-input"
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>

            {/* Priority preview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: priorityColors[form.priority] }} />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {form.priority.charAt(0).toUpperCase() + form.priority.slice(1)} priority task
                {form.dueDate && ` · Due ${new Date(form.dueDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 2, justifyContent: 'center' }}>
                {loading ? <><div className="spinner" style={{ width: '16px', height: '16px' }} /> Saving...</> : <><Save size={15} /> {isEditing ? 'Save Changes' : 'Create Task'}</>}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
