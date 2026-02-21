// Franklin Planner - Core Logic

document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const dateDisplay = document.getElementById('date-display');
    const timeDisplay = document.getElementById('time-display');
    const missionInput = document.getElementById('mission-input');
    const journalInput = document.getElementById('journal-input');
    const taskInput = document.getElementById('task-input');
    const prioritySelect = document.getElementById('priority-select');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');

    // State
    let state = {
        mission: '',
        journal: '',
        tasks: []
    };

    // Initialize
    const init = () => {
        loadData();
        updateDateTime();
        setInterval(updateDateTime, 1000);
        renderTasks();

        // Populate inputs from state
        missionInput.value = state.mission;
        journalInput.value = state.journal;
    };

    // Date & Time
    const updateDateTime = () => {
        const now = new Date();
        const options = { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' };
        dateDisplay.textContent = now.toLocaleDateString('ko-KR', options);
        timeDisplay.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    // Data Management
    const loadData = () => {
        const saved = localStorage.getItem('franklin_state');
        if (saved) {
            state = JSON.parse(saved);
        }
    };

    const saveData = () => {
        localStorage.setItem('franklin_state', JSON.stringify(state));
    };

    // Task Functions
    const addTask = () => {
        const text = taskInput.value.trim();
        if (!text) return;

        const priorityGroup = prioritySelect.value; // A, B, or C

        // Simple heuristic: count existing tasks in this group for numbering
        const groupTasks = state.tasks.filter(t => t.priority.startsWith(priorityGroup));
        const priorityLabel = `${priorityGroup}${groupTasks.length + 1}`;

        const newTask = {
            id: Date.now(),
            text,
            priority: priorityLabel,
            completed: false
        };

        state.tasks.push(newTask);
        state.tasks.sort(sortTasks);
        taskInput.value = '';
        saveData();
        renderTasks();
    };

    const sortTasks = (a, b) => {
        // Sort by Priority Group (A > B > C)
        if (a.priority[0] !== b.priority[0]) {
            return a.priority[0].localeCompare(b.priority[0]);
        }
        // Then by number (A1 before A2)
        return parseInt(a.priority.slice(1)) - parseInt(b.priority.slice(1));
    };

    const toggleTask = (id) => {
        state.tasks = state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveData();
        renderTasks();
    };

    const deleteTask = (id) => {
        state.tasks = state.tasks.filter(t => t.id !== id);
        // Re-number priorities in groups
        const prioritized = { 'A': 1, 'B': 1, 'C': 1 };
        state.tasks.sort(sortTasks).forEach(t => {
            const group = t.priority[0];
            t.priority = `${group}${prioritized[group]++}`;
        });
        saveData();
        renderTasks();
    };

    const renderTasks = () => {
        taskList.innerHTML = '';
        state.tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-priority', task.priority);

            li.innerHTML = `
                <span class="task-priority">${task.priority}</span>
                <span class="task-text">${task.text}</span>
                <button class="delete-task" title="Delete task">&times;</button>
            `;

            li.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-task')) {
                    deleteTask(task.id);
                } else {
                    toggleTask(task.id);
                }
            });

            taskList.appendChild(li);
        });
    };

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });

    missionInput.addEventListener('input', (e) => {
        state.mission = e.target.value;
        saveData();
    });

    journalInput.addEventListener('input', (e) => {
        state.journal = e.target.value;
        saveData();
    });

    // Start
    init();
});
