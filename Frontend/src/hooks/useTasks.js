import { useState, useEffect, useCallback } from 'react';
import {
  getTasksRequest,
  createTaskRequest,
  updateTaskRequest,
  deleteTaskRequest,
} from '../api/taskApi';

export function useTasks(pageSize = 6) {
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = useCallback(
    async (targetPage = page) => {
      setLoading(true);
      setError('');
      try {
        const { data } = await getTasksRequest(targetPage, pageSize);
        setTasks(data.content || []);
        setPage(data.number ?? targetPage);
        setTotalPages(data.totalPages ?? 0);
        setTotalElements(data.totalElements ?? 0);
      } catch (err) {
        const message = err.response?.data?.error || 'Failed to load tasks.';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize]
  );

  useEffect(() => {
    fetchTasks(page);
  }, [fetchTasks, page]);

  const addTask = async (taskData) => {
    await createTaskRequest(taskData);
    await fetchTasks(0);
  };

  const editTask = async (id, taskData) => {
    await updateTaskRequest(id, taskData);
    await fetchTasks(page);
  };

  const removeTask = async (id) => {
    await deleteTaskRequest(id);
    const nextPage = tasks.length === 1 && page > 0 ? page - 1 : page;
    await fetchTasks(nextPage);
  };

  return {
    tasks,
    page,
    setPage,
    totalPages,
    totalElements,
    loading,
    error,
    refreshTasks: fetchTasks,
    addTask,
    editTask,
    removeTask,
  };
}