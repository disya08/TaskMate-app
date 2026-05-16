// TaskMate - Полная клиентская логика

let tasks = [];
let categories = ['Работа', 'Учеба', 'Личное', 'Дом'];
let currentFilter = 'all';

// Загрузка данных из localStorage
function loadData() {
    const storedTasks = localStorage.getItem('taskmate_tasks');
    const storedCategories = localStorage.getItem('taskmate_categories');
    
    if(storedTasks) {
        tasks = JSON.parse(storedTasks);
    } else {
        tasks = [
            { id: 1, title: "Сделать прототип TaskMate", category: "Работа", deadline: "2026-05-15", completed: false },
            { id: 2, title: "Купить продукты", category: "Личное", deadline: "2026-05-10", completed: false },
            { id: 3, title: "Подготовиться к экзамену", category: "Учеба", deadline: "2026-05-20", completed: true }
        ];
    }
    
    if(storedCategories) {
        categories = JSON.parse(storedCategories);
    }
    
    updateAll();
}

// Сохранение в localStorage
function saveData() {
    localStorage.setItem('taskmate_tasks', JSON.stringify(tasks));
    localStorage.setItem('taskmate_categories', JSON.stringify(categories));
}

// Обновление всего интерфейса
function updateAll() {
    updateStats();
    updateTaskList();
    updateAllTasksList();
    updateCategoriesList();
}

// Обновление статистики
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = tasks.filter(t => !t.completed).length;
    const today = new Date().toISOString().split('T')[0];
    const overdue = tasks.filter(t => !t.completed && t.deadline < today).length;
    
    document.getElementById('total-count').innerText = total;
    document.getElementById('completed-count').innerText = completed;
    document.getElementById('active-count').innerText = active;
    document.getElementById('overdue-count').innerText = overdue;
}

// Обновление списка актуальных задач (на главной)
function updateTaskList() {
    const activeTasks = tasks.filter(t => !t.completed);
    const listContainer = document.getElementById('task-list');
    
    if(listContainer) {
        if(activeTasks.length === 0) {
            listContainer.innerHTML = '<li style="text-align:center; color:#666;">✨ Все задачи выполнены! Отличная работа!</li>';
            return;
        }
        
        listContainer.innerHTML = activeTasks.map(task => `
            <li>
                <div class="task-info">
                    <div class="task-title">
                        ${escapeHtml(task.title)}
                        <span class="task-category">${escapeHtml(task.category)}</span>
                    </div>
                    <div class="task-deadline">📅 Дедлайн: ${task.deadline}</div>
                </div>
                <div class="task-actions">
                    <button onclick="toggleComplete(${task.id})">✅ Выполнить</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">🗑 Удалить</button>
                </div>
            </li>
        `).join('');
    }
}

// Обновление списка всех задач (с фильтрацией)
function updateAllTasksList() {
    let filteredTasks = tasks;
    
    if(currentFilter === 'active') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if(currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }
    
    const listContainer = document.getElementById('all-tasks-list');
    
    if(filteredTasks.length === 0) {
        listContainer.innerHTML = '<li style="text-align:center; color:#666;">Задач не найдено</li>';
        return;
    }
    
    listContainer.innerHTML = filteredTasks.map(task => `
        <li class="${task.completed ? 'completed-task' : ''}">
            <div class="task-info">
                <div class="task-title">
                    ${escapeHtml(task.title)}
                    <span class="task-category">${escapeHtml(task.category)}</span>
                </div>
                <div class="task-deadline">📅 Дедлайн: ${task.deadline}</div>
            </div>
            <div class="task-actions">
                <button onclick="toggleComplete(${task.id})">
                    ${task.completed ? '🔄 Вернуть' : '✅ Выполнить'}
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">🗑 Удалить</button>
            </div>
        </li>
    `).join('');
}

// Обновление списка категорий
function updateCategoriesList() {
    const listContainer = document.getElementById('categories-list');
    
    listContainer.innerHTML = categories.map(cat => `
        <li>
            <span>🏷️ ${escapeHtml(cat)}</span>
            <button class="delete-category" onclick="deleteCategory('${escapeHtml(cat)}')">Удалить</button>
        </li>
    `).join('');
    
    // Обновляем выпадающий список в форме
    const categorySelect = document.getElementById('task-category');
    if(categorySelect) {
        const currentValue = categorySelect.value;
        categorySelect.innerHTML = categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
        if(categories.includes(currentValue)) {
            categorySelect.value = currentValue;
        }
    }
}

// Добавление задачи
function addTask(title, category, deadline) {
    if(!title.trim()) {
        document.getElementById('form-error').innerText = 'Введите название задачи!';
        return false;
    }
    
    if(!deadline) {
        document.getElementById('form-error').innerText = 'Выберите дату выполнения!';
        return false;
    }
    
    const newId = Date.now();
    tasks.push({
        id: newId,
        title: title.trim(),
        category: category,
        deadline: deadline,
        completed: false
    });
    
    saveData();
    updateAll();
    document.getElementById('form-error').innerText = '';
    return true;
}

// Переключение статуса задачи
window.toggleComplete = function(id) {
    const task = tasks.find(t => t.id === id);
    if(task) {
        task.completed = !task.completed;
        saveData();
        updateAll();
    }
}

// Удаление задачи
window.deleteTask = function(id) {
    if(confirm('Удалить задачу?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveData();
        updateAll();
    }
}

// Добавление категории
function addCategory(categoryName) {
    if(!categoryName.trim()) {
        alert('Введите название категории');
        return false;
    }
    
    if(categories.includes(categoryName.trim())) {
        alert('Такая категория уже существует');
        return false;
    }
    
    categories.push(categoryName.trim());
    saveData();
    updateAll();
    return true;
}

// Удаление категории
window.deleteCategory = function(categoryName) {
    const tasksWithCategory = tasks.filter(t => t.category === categoryName);
    
    if(tasksWithCategory.length > 0) {
        if(!confirm(`В категории "${categoryName}" есть задачи. Удалить категорию? Задачи перейдут в "Личное".`)) {
            return;
        }
        tasks.forEach(t => {
            if(t.category === categoryName) {
                t.category = 'Личное';
            }
        });
    }
    
    categories = categories.filter(c => c !== categoryName);
    saveData();
    updateAll();
}

// Защита от XSS
function escapeHtml(str) {
    if(!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if(m === '&') return '&amp;';
        if(m === '<') return '&lt;';
        if(m === '>') return '&gt;';
        return m;
    });
}

// Навигация между страницами (переключение вкладок)
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');
            
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            pages.forEach(page => page.classList.remove('active-page'));
            
            if(pageId === 'dashboard') {
                document.getElementById('dashboard-page').classList.add('active-page');
            } else if(pageId === 'tasks') {
                document.getElementById('tasks-page').classList.add('active-page');
            } else if(pageId === 'categories') {
                document.getElementById('categories-page').classList.add('active-page');
            } else if(pageId === 'profile') {
                document.getElementById('profile-page').classList.add('active-page');
            }
        });
    });
}

// Настройка фильтров
function setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentFilter = btn.getAttribute('data-filter');
            updateAllTasksList();
        });
    });
}

// Обработчики событий
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupNavigation();
    setupFilters();
    
    // Форма добавления задачи
    const taskForm = document.getElementById('task-form');
    if(taskForm) {
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('task-title').value;
            const category = document.getElementById('task-category').value;
            const deadline = document.getElementById('task-deadline').value;
            
            if(addTask(title, category, deadline)) {
                taskForm.reset();
            }
        });
    }
    
    // Добавление категории
    const addCategoryBtn = document.getElementById('add-category-btn');
    if(addCategoryBtn) {
        addCategoryBtn.addEventListener('click', () => {
            const newCategory = document.getElementById('new-category-name').value;
            if(addCategory(newCategory)) {
                document.getElementById('new-category-name').value = '';
            }
        });
    }
    
    // Редактирование профиля
    const editProfileBtn = document.getElementById('edit-profile-btn');
    if(editProfileBtn) {
        editProfileBtn.addEventListener('click', () => {
            const newName = prompt('Введите ваше имя:', document.getElementById('profile-name').innerText);
            if(newName && newName.trim()) {
                document.getElementById('profile-name').innerText = newName.trim();
            }
        });
    }
});