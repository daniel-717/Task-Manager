package dev.spring.TodoApplication.service;

import dev.spring.TodoApplication.dto.TaskCreateRequest;
import dev.spring.TodoApplication.dto.TaskResponse;
import dev.spring.TodoApplication.dto.TaskUpdateRequest;
import dev.spring.TodoApplication.entity.Task;
import dev.spring.TodoApplication.entity.User;
import dev.spring.TodoApplication.enums.TaskPriority;
import dev.spring.TodoApplication.enums.TaskStatus;
import dev.spring.TodoApplication.exception.ResourceNotFoundException;
import dev.spring.TodoApplication.exception.UnauthorizedAccessException;
import dev.spring.TodoApplication.repository.TaskRepository;
import dev.spring.TodoApplication.repository.UserRepository;
import java.time.LocalDateTime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TaskResponse createTask(TaskCreateRequest request) {
        User currentUser = getCurrentUser();
        TaskStatus resolvedStatus = request.getStatus() != null ? request.getStatus() : TaskStatus.TODO;
        TaskPriority resolvedPriority = request.getPriority() != null ? request.getPriority() : TaskPriority.MEDIUM;
        LocalDateTime now = LocalDateTime.now();

        Task task = Task.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .status(resolvedStatus)
                .priority(resolvedPriority)
                .dueDate(request.getDueDate())
                .createdAt(now)
                .completedAt(resolvedStatus == TaskStatus.COMPLETED ? now : null)
                .user(currentUser)
                .build();

        Task saved = taskRepository.save(task);
        return toResponse(saved);
    }

    public Page<TaskResponse> getAllTasks(Pageable pageable) {
        User currentUser = getCurrentUser();
        return taskRepository.findByUserId(currentUser.getId(), pageable)
                .map(this::toResponse);
    }

    public TaskResponse getTaskById(Long id) {
        User currentUser = getCurrentUser();
        Task task = findOwnedTaskOrThrow(id, currentUser.getId());
        return toResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskUpdateRequest request) {
        User currentUser = getCurrentUser();
        Task existing = findOwnedTaskOrThrow(id, currentUser.getId());

        existing.setTitle(request.getTitle().trim());
        existing.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        existing.setDueDate(request.getDueDate());

        if (request.getPriority() != null) {
            existing.setPriority(request.getPriority());
        }

        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
            if (request.getStatus() == TaskStatus.COMPLETED) {
                if (existing.getCompletedAt() == null) {
                    existing.setCompletedAt(LocalDateTime.now());
                }
            } else {
                existing.setCompletedAt(null);
            }
        }

        Task updated = taskRepository.save(existing);
        return toResponse(updated);
    }

    @Transactional
    public void deleteTask(Long id) {
        User currentUser = getCurrentUser();
        Task existing = findOwnedTaskOrThrow(id, currentUser.getId());
        taskRepository.delete(existing);
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedAccessException("Authenticated user not found in security context");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private Task findOwnedTaskOrThrow(Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));

        if (!task.getUser().getId().equals(userId)) {
            throw new UnauthorizedAccessException("You do not have permission to access task id: " + taskId);
        }

        return task;
    }

    private TaskResponse toResponse(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .priority(task.getPriority())
                .dueDate(task.getDueDate())
                .createdAt(task.getCreatedAt())
                .completedAt(task.getCompletedAt())
                .build();
    }
}