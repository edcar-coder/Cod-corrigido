// Aguarda o DOM estar completamente carregado antes de executar o script
document.addEventListener('DOMContentLoaded', () => {

    // Seleção de elementos do DOM
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskListElement = document.getElementById('task-list');
    const completedListElement = document.getElementById('completed-list');
    const pendingCountElement = document.getElementById('pending-count');
    const completedCountElement = document.getElementById('completed-count');
    const clearAllBtn = document.getElementById('clear-all-btn');

    // Estado da aplicação: carrega tarefas do localStorage ou inicializa um array vazio
    let taskList = JSON.parse(localStorage.getItem('tasks')) || [];

    // Função para salvar as tarefas no localStorage
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(taskList));
    };

    // Função principal para renderizar as tarefas na tela
    const renderTasks = () => {
        // Limpa as listas atuais para evitar duplicação
        taskListElement.innerHTML = '';
        completedListElement.innerHTML = '';

        // Filtra tarefas pendentes e concluídas
        const pendingTasks = taskList.filter(task => !task.completed);
        const completedTasks = taskList.filter(task => task.completed);

        // Renderiza cada lista
        pendingTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            taskListElement.appendChild(taskElement);
        });

        completedTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            completedListElement.appendChild(taskElement);
        });

        updateTaskCount();
        saveTasks();
    };

    // Função para criar o elemento HTML de uma tarefa
    const createTaskElement = (task) => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.dataset.id = task.id; // Usa data-id para identificar a tarefa
        if (task.completed) {
            li.classList.add('completed');
        }

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text; // Usar textContent previne XSS

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        const toggleButton = document.createElement('button');
        toggleButton.textContent = task.completed ? 'Desfazer' : 'Concluir';
        toggleButton.addEventListener('click', () => toggleTask(task.id));

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Excluir';
        deleteButton.className = 'danger-btn';
        deleteButton.addEventListener('click', () => deleteTask(task.id));
        
        actionsDiv.appendChild(toggleButton);
        actionsDiv.appendChild(deleteButton);
        li.appendChild(textSpan);
        li.appendChild(actionsDiv);

        return li;
    };

    // Função para adicionar uma nova tarefa
    const addTask = (event) => {
        event.preventDefault(); // Previne o recarregamento da página

        const taskText = taskInput.value.trim();

        if (taskText === '') {
            alert('Por favor, digite uma tarefa.');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };

        taskList.push(newTask);
        taskInput.value = '';
        taskInput.focus();

        renderTasks();
    };

    // Função para marcar/desmarcar uma tarefa como concluída
    const toggleTask = (taskId) => {
        const task = taskList.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            renderTasks();
        }
    };

    // Função para excluir uma tarefa
    const deleteTask = (taskId) => {
        taskList = taskList.filter(t => t.id !== taskId);
        renderTasks();
    };

    // Função para limpar todas as tarefas
    const clearAllTasks = () => {
        if (taskList.length === 0) {
            alert("Não há tarefas para limpar.");
            return;
        }

        const confirmed = confirm('Você tem certeza que deseja limpar TODAS as tarefas? Esta ação não pode ser desfeita.');
        if (confirmed) {
            taskList = [];
            renderTasks();
        }
    };

    // Função para atualizar a contagem de tarefas
    const updateTaskCount = () => {
        const pendingCount = taskList.filter(t => !t.completed).length;
        const completedCount = taskList.filter(t => t.completed).length;

        pendingCountElement.textContent = pendingCount;
        completedCountElement.textContent = completedCount;
    };

    // Adiciona os event listeners aos elementos
    taskForm.addEventListener('submit', addTask);
    clearAllBtn.addEventListener('click', clearAllTasks);

    // Renderiza as tarefas existentes ao carregar a página
    renderTasks();
});