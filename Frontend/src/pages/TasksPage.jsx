import React, { useState } from 'react';
import { Plus, ClipboardList, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useTasks } from '../hooks/useTasks';
import { TaskStatus } from '../types/enums';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import PaginationBar from '../components/PaginationBar';

export default function TasksPage() {
  const {
    tasks,
    page,
    setPage,
    totalPages,
    totalElements,
    loading,
    error,
    addTask,
    editTask,
    removeTask,
  } = useTasks(6);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingTask) {
        await editTask(editingTask.id, formData);
        toast.success('Task updated');
      } else {
        await addTask(formData);
        toast.success('Task created');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Could not save task';
      toast.error(msg);
      throw err;
    }
  };

  const handleDelete = async (taskId) => {
    try {
      await removeTask(taskId);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not delete task');
    }
  };

  const handleToggleComplete = async (task) => {
    const nextStatus =
      task.status === TaskStatus.COMPLETED ? TaskStatus.TODO : TaskStatus.COMPLETED;
    try {
      await editTask(task.id, {
        title: task.title,
        description: task.description,
        status: nextStatus,
        priority: task.priority,
        dueDate: task.dueDate,
      });
      toast.success(
        nextStatus === TaskStatus.COMPLETED ? 'Task completed' : 'Task reopened'
      );
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not update status');
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Tasks</h1>
          <p className="text-sm text-slate-500">
            {totalElements} {totalElements === 1 ? 'task' : 'tasks'} total
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {loading && tasks.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin mb-2" />
          <span className="text-sm">Loading tasks...</span>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg p-4">
          {error}
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h2 className="text-base font-medium text-slate-800">No tasks yet</h2>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            Create your first task to get started.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onToggleComplete={handleToggleComplete}
            />
          ))}
        </div>
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setPage}
      />

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleFormSubmit}
        initialTask={editingTask}
      />
    </main>
  );
}