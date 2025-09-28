export class TaskPresenter {
    constructor(view, repository) {
        this.view = view;
        this.repository = repository;

        this.init();
    }

    async init() {
        try {
        const tasks = await this.repository.fetchTasks();
        this.view.renderTasks(tasks || []);
        } catch (err) {
        console.error("Error inicializando tareas:", err);
        }

        this.view.bindAddTask(this.handleAddTask.bind(this));
        this.view.bindDeleteTask(this.handleDeleteTask.bind(this));
        this.view.bindEditTask(this.handleEditTask.bind(this));
    }

    async handleAddTask(task) {
        const created = await this.repository.createTask(task);
        if (created) {
        if (Array.isArray(created)) {
            this.view.renderTasks(created);
        } else {
            this.view.appendTask(created);
        }
        }
    }

    async handleDeleteTask(id) {
        const ok = await this.repository.deleteTask(id);
        if (ok) this.view.removeTaskFromView(id);
    }

    async handleEditTask(id, updates) {
        const updated = await this.repository.updateTask(id, updates);
        if (updated) this.view.updateTaskInView(updated);
    }
}
