document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    // --- Elements ---
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const dayNameEl = document.getElementById('day-name');
    const fullDateEl = document.getElementById('full-date');
    const completedCountEl = document.getElementById('completed-count');
    const totalCountEl = document.getElementById('total-count');
    const progressFillEl = document.getElementById('progress-fill');
    const emptyStateEl = document.getElementById('empty-state');

    // --- Date Initialization ---
    const updateDate = () => {
        const date = new Date();
        const options = { weekday: 'long' };
        dayNameEl.textContent = date.toLocaleDateString('en-US', options);
        fullDateEl.textContent = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    };
    updateDate();

    // --- Functions ---

    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
        render();
    };

    const addTodo = () => {
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        todos.unshift(newTodo);
        todoInput.value = '';
        saveTodos();
    };

    const toggleTodo = (id) => {
        todos = todos.map(todo =>
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
    };

    const deleteTodo = (id) => {
        // Animation before delete
        const item = document.querySelector(`[data-id="${id}"]`);
        if (item) {
            item.style.transform = 'translateX(100px)';
            item.style.opacity = '0';
        }

        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
        }, 300);
    };

    const updateProgress = () => {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;

        totalCountEl.textContent = total;
        completedCountEl.textContent = completed;

        const percent = total === 0 ? 0 : (completed / total) * 100;
        progressFillEl.style.width = `${percent}%`;

        // Toggle Empty State
        if (total === 0) {
            emptyStateEl.style.display = 'block';
        } else {
            emptyStateEl.style.display = 'none';
        }
    };

    const createTodoElement = (todo) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', todo.id);

        li.innerHTML = `
            <div class="checkbox">
                <i class="fa-solid fa-check"></i>
            </div>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn">
                <i class="fa-regular fa-trash-can"></i>
            </button>
        `;

        // Event Listeners for click on item (toggle)
        li.addEventListener('click', (e) => {
            // Don't toggle if delete button was clicked
            if (e.target.closest('.delete-btn')) return;
            toggleTodo(todo.id);
        });

        // Event Listener for delete
        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTodo(todo.id);
        });

        return li;
    };

    const render = () => {
        todoList.innerHTML = '';
        todos.forEach(todo => {
            todoList.appendChild(createTodoElement(todo));
        });
        updateProgress();
    };

    // Helper to prevent XSS
    const escapeHtml = (unsafe) => {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    // --- Event Listeners ---

    addBtn.addEventListener('click', addTodo);

    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    // Initial Render
    render();
});
