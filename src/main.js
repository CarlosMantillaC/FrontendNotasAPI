import './style.css';
import { TaskRepository } from './Repositories/TaskRepository.js';
import { TaskView } from './Views/TaskView.js';
import { TaskPresenter } from './Presenters/TaskPresenter.js';

console.log("main.js cargado ✅");

const repository = new TaskRepository();
const view = new TaskView();
const presenter = new TaskPresenter(view, repository);
