import { Trash2, Edit2, Calendar, Check, Clock, AlertCircle } from 'lucide-react';

const priorityConfig = {
  low:    { label: 'Low',    className: 'badge-low',    dot: '#94a3b8' },
  medium: { label: 'Medium', className: 'badge-medium', dot: '#60a5fa' },
  high:   { label: 'High',   className: 'badge-high',   dot: '#f87171' },
};

const TaskCard = ({ task, onEdit, onDelete, onToggle, style }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status === 'pending';
  const p = priorityConfig[task.priority] || priorityConfig.medium;

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className={`task-card animate-fade-in ${task.status === 'completed' ? 'completed' : ''}`} style={style}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        {/* Custom checkbox */}
        <button
          id={`toggle-task-${task._id}`}
          onClick={() => onToggle(task._id)}
          className={`checkbox-custom ${task.status === 'completed' ? 'checked' : ''}`}
          title={task.status === 'completed' ? 'Mark as pending' : 'Mark as completed'}
          style={{ marginTop: '2px' }}
        >
          {task.status === 'completed' && <Check size={12} color="white" strokeWidth={3} />}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
            <h3 style={{
              fontSize: '15px',
              fontWeight: '600',
              color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)',
              textDecoration: task.status === 'completed' ? 'line-through' : 'none',
              lineHeight: '1.4',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}>
              {task.title}
            </h3>
          </div>

          {task.description && (
            <p style={{
              fontSize: '13px',
              color: 'var(--text-muted)',
              lineHeight: '1.5',
              marginBottom: '10px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}>
              {task.description}
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            <span className={`badge ${p.className}`}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: p.dot, display: 'inline-block' }} />
              {p.label}
            </span>
            <span className={`badge ${task.status === 'completed' ? 'badge-completed' : 'badge-pending'}`}>
              {task.status === 'completed' ? <Check size={11} /> : <Clock size={11} />}
              {task.status === 'completed' ? 'Completed' : 'Pending'}
            </span>
            {task.dueDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: isOverdue ? 'var(--danger)' : 'var(--text-muted)' }}>
                {isOverdue ? <AlertCircle size={12} /> : <Calendar size={12} />}
                {formatDate(task.dueDate)}
                {isOverdue && ' · Overdue'}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                id={`edit-task-${task._id}`}
                onClick={() => onEdit(task)}
                className="btn btn-secondary btn-sm btn-icon"
                title="Edit task"
              >
                <Edit2 size={14} />
              </button>
              <button
                id={`delete-task-${task._id}`}
                onClick={() => onDelete(task._id)}
                className="btn btn-danger btn-sm btn-icon"
                title="Delete task"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
