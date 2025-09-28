export class TaskView {
    constructor() {
        this.taskForm = document.getElementById('task-form');
        this.taskTitle = document.getElementById('task-title');
        this.taskDesc = document.getElementById('task-desc');
        this.tasksList = document.getElementById('tasks-list');
    }

    bindAddTask(handler) {
        this.taskForm.addEventListener('submit', e => {
        e.preventDefault();
        const title = this.taskTitle.value.trim();
        const description = this.taskDesc.value.trim();
        if (title) handler({ title, description });
        this.taskTitle.value = '';
        this.taskDesc.value = '';
        });
    }

    bindDeleteTask(handler) {
        this.tasksList.addEventListener('click', e => {
        if (e.target.dataset.action === 'delete') {
            handler(e.target.dataset.id);
        }
        });
    }

    bindEditTask(handler) {
        this.tasksList.addEventListener('click', e => {
        if (e.target.dataset.action === 'edit') {
            const id = e.target.dataset.id;
            const li = e.target.closest('li');
            const currentTitle = li.querySelector('h3').textContent;
            const nuevoTitulo = prompt("Nuevo título:", currentTitle);
            if (nuevoTitulo !== null) {
            handler(id, { title: nuevoTitulo });
            }
        }
        });
    }

    renderTasks(tasks) {
        this.tasksList.innerHTML = "";
        if (!tasks.length) {
        this.tasksList.innerHTML = "<li class='text-gray-500'>No hay tareas registradas</li>";
        return;
        }
        tasks.forEach(task => this.appendTask(task));
    }

    appendTask(task) {
        const li = document.createElement("li");
        li.className = "flex items-center justify-between bg-white shadow p-3 rounded";

        li.innerHTML = `
        <div>
            <h3 class="font-semibold">${this.escapeHTML(task.title)}</h3>
            <p class="text-sm text-gray-600">${this.escapeHTML(task.description || "")}</p>
        </div>
        <div class="flex gap-2">
            <button class="px-2 py-1 text-sm bg-blue-500 text-white rounded" 
            data-action="edit" data-id="${task.id}">Editar</button>
            <button class="px-2 py-1 text-sm bg-red-500 text-white rounded" 
            data-action="delete" data-id="${task.id}">Eliminar</button>
        </div>
        `;
        this.tasksList.appendChild(li);
    }

    updateTaskInView(task) {
        const li = this.tasksList.querySelector(`[data-id="${task.id}"]`)?.closest("li");
        if (li) li.querySelector("h3").textContent = task.title;
    }

    removeTaskFromView(id) {
        const li = this.tasksList.querySelector(`[data-id="${id}"]`)?.closest("li");
        if (li) li.remove();
    }

    escapeHTML(s = '') {
        return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
}
