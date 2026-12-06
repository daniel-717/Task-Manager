import React from 'react';
import { Calendar, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import { TaskStatus, TaskPriority } from '../types/enums';

const STATUS_STYLES = {
  [TaskStatus.TODO]: 'bg-slate-100 text-slate-700',
  [TaskStatus.IN_PROGRESS]: 'bg-amber-50 text-amber-700 border border-amber-200',
  [TaskStatus.COMPLETED]: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

const PRIORITY_STYLES = {
  [TaskPriority.LOW]: 'bg-slate-50 text-slate-600 border border-slate-200',
  [TaskPriority.MEDIUM]: 'bg-blue-50 text-blue-700 border border-blue-200',
  [TaskPriority.HIGH]: 'bg-orange-50 text-orange-700 border border-orange-200',
  [TaskPriority.URGENT]: 'bg-rose-50 text-rose-700 border border-rose-200',
};

export default function TaskCard({ task, onEdit, onDelete, onToggleComplete }) {
  const isCompleted = task.status === TaskStatus.COMPLETED;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-4 hover:border-slate-300 transition-colors">
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          title={isCompleted ? 'Mark as To Do' : 'Mark as Completed'}
          className="mt-0.5 text-slate-400 hover:text-blue-600 cursor-pointer shrink-0"
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        <div className="min-w-0">
          <h3
            className={`text-base font-medium ${
              isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-sm text-slate-600 break-words">
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className={`px-2 py-0.5 rounded-full ${STATUS_STYLES[task.status] || STATUS_STYLES[TaskStatus.TODO]}`}>
              {task.status.replace('_', ' ')}
            </span>

            <span className={`px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES[TaskPriority.MEDIUM]}`}>
              {task.priority}
            </span>

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                <Calendar className="w-3.5 h-3.5" />
                <span>{task.dueDate}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onEdit(task)}
          title="Edit task"
          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}