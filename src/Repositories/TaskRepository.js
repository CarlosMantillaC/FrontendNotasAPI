const API_BASE = "https://todoapitest.juansegaliz.com/todos";

export class TaskRepository {
    async fetchTasks() {
        const resp = await fetch(API_BASE);
        const json = await resp.json();
        return this.extractData(json);
    }

    async createTask(task) {
        const resp = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
        });
        const json = await resp.json();
        return this.extractData(json);
    }

    async updateTask(id, task) {
        const resp = await fetch(`${API_BASE}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
        });
        const json = await resp.json();
        const data = this.extractData(json);
        return Array.isArray(data) ? data[0] : data;
    }

    async deleteTask(id) {
        try {
            const resp = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
            if (!resp.ok) return false;
            return true;
        } catch (err) {
            console.error("Error eliminando tarea:", err);
            return false;
        }
    }

    extractData(json) {
        if (!json) return null;
        if (Array.isArray(json.data)) return json.data;
        if (json.data !== undefined) return json.data;
        if (Array.isArray(json)) return json;
        return null;
    }
}
