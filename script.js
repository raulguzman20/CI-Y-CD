// Seleccionar elementos del DOM
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTask');
const taskList = document.getElementById('taskList');
const filters = document.querySelectorAll('.filter');
const clearCompletedBtn = document.getElementById('clearCompleted');
const clearAllBtn = document.getElementById('clearAll');

// Cargar tareas desde localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Función para guardar tareas en localStorage
const saveTasks = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

// Función para crear una nueva tarea
const createTask = (taskText, completed = false, id = Date.now()) => {
    return { id, text: taskText, completed };
};

// Función para añadir una tarea a la lista
const addTask = () => {
    const taskText = taskInput.value.trim();
    
    if (!taskText) return;
    
    // Crear nueva tarea y añadirla al array
    const newTask = createTask(taskText);
    tasks.push(newTask);
    
    // Guardar y renderizar
    saveTasks();
    renderTasks();
    
    // Limpiar input
    taskInput.value = '';
    taskInput.focus();
};

// Función para eliminar una tarea
const deleteTask = (taskId) => {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
};

// Función para editar una tarea
const editTask = (taskId, newText) => {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, text: newText };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
};

// Función para cambiar el estado de una tarea (completada/pendiente)
const toggleTaskStatus = (taskId) => {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    saveTasks();
    renderTasks();
};

// Función para renderizar las tareas según el filtro actual
const renderTasks = () => {
    // Limpiar lista
    taskList.innerHTML = '';
    
    // Filtrar tareas según el filtro actual
    let filteredTasks = [];
    
    if (currentFilter === 'all') {
        filteredTasks = tasks;
    } else if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Si no hay tareas, mostrar mensaje
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'task empty-message';
        emptyMessage.textContent = 'No hay tareas';
        taskList.appendChild(emptyMessage);
        return;
    }
    
    // Renderizar cada tarea
    filteredTasks.forEach(task => {
        const taskElement = document.createElement('li');
        taskElement.className = `task ${task.completed ? 'completed' : ''}`;
        taskElement.innerHTML = `
            <span class="task-text">${task.text}</span>
            <div class="task-actions">
                <button class="edit-btn">✏️</button>
                <button class="delete-btn">🗑️</button>
            </div>
        `;
        
        // Evento para marcar como completada/pendiente
        taskElement.querySelector('.task-text').addEventListener('click', () => {
            toggleTaskStatus(task.id);
        });
        
        // Evento para eliminar
        taskElement.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTask(task.id);
        });
        
        // Evento para editar
        taskElement.querySelector('.edit-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const newText = prompt('Editar tarea:', task.text);
            if (newText !== null && newText.trim() !== '') {
                editTask(task.id, newText.trim());
            }
        });
        
        taskList.appendChild(taskElement);
    });
};

// Función para cambiar el filtro activo
const changeFilter = (filter) => {
    currentFilter = filter;
    
    // Actualizar clase activa en filtros
    filters.forEach(f => {
        if (f.id === filter) {
            f.classList.add('active');
        } else {
            f.classList.remove('active');
        }
    });
    
    renderTasks();
};

// Función para eliminar tareas completadas
const clearCompleted = () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
};

// Función para eliminar todas las tareas
const clearAll = () => {
    if (confirm('¿Estás seguro de que quieres eliminar todas las tareas?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
};

// Event Listeners
addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

filters.forEach(filter => {
    filter.addEventListener('click', () => {
        changeFilter(filter.id);
    });
});

clearCompletedBtn.addEventListener('click', clearCompleted);
clearAllBtn.addEventListener('click', clearAll);

// Inicializar la aplicación
renderTasks();