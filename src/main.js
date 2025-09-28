// /src/main.js
import './style.css'

const API_BASE = 'https://todoapitest.juansegaliz.com/todos';

console.log('main.js cargado ✅');

const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-desc');
const tasksList = document.getElementById('tasks-list');

console.log('Elementos del DOM:', { taskForm, taskTitle, taskDesc, tasksList });

// seguridad: si alguno falta, lo avisamos y detenemos (esto evita errores silenciosos)
if (!tasksList || !taskForm || !taskTitle || !taskDesc) {
  console.error('Falta algún elemento del DOM. Revisa que los ids coincidan en el HTML.');
}

// Cargar tareas al inicio
window.addEventListener('DOMContentLoaded', fetchTasks);

// Crear tarea
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  const description = taskDesc.value.trim();
  if (!title) return;

  createTask({ title, description }).then((created) => {
    if (created) {
      // si la API devuelve solo el recurso creado lo agregamos; si devuelve array lo renderizamos
      if (Array.isArray(created)) {
        renderTasks(created);
      } else {
        appendTask(created);
      }
    }
  });

  taskTitle.value = '';
  taskDesc.value = '';
});

/* ---------------------------
   Nuevo fetchTasks + helpers
   --------------------------- */

function isSuccessJson(json) {
  if (!json) return false;
  const codeNum = Number(json.code);
  if (!Number.isNaN(codeNum) && (codeNum === 0 || codeNum === 200)) return true;
  // fallback: si hay data explícita lo consideramos éxito
  return json.data !== undefined;
}

function extractData(json) {
  if (!json) return null;
  if (Array.isArray(json.data)) return json.data;
  if (json.data !== undefined) return json.data;
  // si la respuesta ya es un array de primer nivel
  if (Array.isArray(json)) return json;
  return null;
}

async function fetchTasks() {
  try {
    console.log('fetchTasks -> GET', API_BASE);
    const resp = await fetch(API_BASE);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    console.log('Respuesta GET /todos:', json);

    // Usamos extractData para obtener el array si existe
    const data = extractData(json);
    if (Array.isArray(data)) {
      renderTasks(data);
      return;
    }

    // Si isSuccessJson pero data es un objeto único lo normalizamos a array
    if (isSuccessJson(json) && data) {
      if (!Array.isArray(data)) {
        renderTasks([data]);
      } else {
        renderTasks(data);
      }
      return;
    }

    // último recurso: mensaje de "no tasks"
    tasksList.innerHTML = "<li class='text-red-500'>No hay tareas para mostrar</li>";
    console.warn('Formato inesperado de la respuesta:', json);
  } catch (err) {
    console.error("Error al cargar tareas:", err);
    tasksList.innerHTML = "<li class='text-red-500'>Error cargando tareas. Mira la consola.</li>";
  }
}

/* ---------------------------
   CRUD robusto (create/update/delete)
   --------------------------- */

async function createTask(payload) {
  try {
    console.log('createTask ->', payload);
    const resp = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    console.log('createTask resp:', json);
    const data = extractData(json);
    return data ?? null;
  } catch (err) {
    console.error('createTask error:', err);
    return null;
  }
}

async function updateTask(id, payload) {
  try {
    if (typeof id === 'undefined' || id === null) {
      console.warn('updateTask: id inválido', id);
      return null;
    }
    console.log('updateTask ->', id, payload);
    const resp = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT', // o PATCH según tu API
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      console.warn('updateTask HTTP', resp.status);
      return null;
    }
    const json = await resp.json();
    console.log('updateTask resp:', json);
    const data = extractData(json);
    // si la API devuelve array con un solo elemento, devolver el primer objeto
    if (Array.isArray(data)) return data[0] ?? null;
    return data ?? null;
  } catch (err) {
    console.error('updateTask error:', err);
    return null;
  }
}

async function deleteTask(id) {
  try {
    if (typeof id === 'undefined' || id === null) {
      console.warn('deleteTask: id inválido', id);
      return false;
    }
    console.log('deleteTask ->', id);
    const resp = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!resp.ok) {
      console.warn('deleteTask HTTP', resp.status);
      return false;
    }
    const json = await resp.json();
    console.log('deleteTask resp:', json);
    // consideramos éxito si la respuesta tiene code 0/200 o data definida
    return isSuccessJson(json);
  } catch (err) {
    console.error('deleteTask error:', err);
    return false;
  }
}

/* ---------------------------
   Renderizado en el DOM
   --------------------------- */

function renderTasks(tasks) {
  console.log("renderTasks -> cantidad:", tasks.length);
  tasksList.innerHTML = ""; // limpiar lista

  if (!tasks.length) {
    tasksList.innerHTML = "<li class='text-gray-500'>No hay tareas registradas</li>";
    return;
  }

  tasks.forEach(task => {
    appendTask(task);
  });
}

function appendTask(task) {
  if (!task || !task.id) {
    console.warn("appendTask: tarea inválida", task);
    return;
  }

  const li = document.createElement("li");
  li.className = "flex items-center justify-between bg-white shadow p-3 rounded";

  li.innerHTML = `
    <div>
      <h3 class="font-semibold">${escapeHTML(task.title)}</h3>
      <p class="text-sm text-gray-600">${escapeHTML(task.description || "")}</p>
    </div>
    <div class="flex gap-2">
      <button class="px-2 py-1 text-sm bg-blue-500 text-white rounded" data-action="edit">Editar</button>
      <button class="px-2 py-1 text-sm bg-red-500 text-white rounded" data-action="delete">Eliminar</button>
    </div>
  `;

  // acciones
  li.querySelector('[data-action="delete"]').addEventListener('click', async () => {
    if (confirm("¿Eliminar esta tarea?")) {
      const ok = await deleteTask(task.id);
      if (ok) li.remove();
    }
  });

  li.querySelector('[data-action="edit"]').addEventListener('click', async () => {
    const nuevoTitulo = prompt("Nuevo título:", task.title);
    if (nuevoTitulo !== null) {
      const updated = await updateTask(task.id, {
        ...task,
        title: nuevoTitulo
      });
      if (updated) {
        li.querySelector("h3").textContent = updated.title;
      }
    }
  });

  tasksList.appendChild(li);
}

/* ---------------------------
   Helpers
   --------------------------- */
function escapeHTML(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
