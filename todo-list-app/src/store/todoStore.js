import { create } from 'zustand';
import { api } from '../lib/api';

const useTodoStore = create((set, get) => ({
  todos: [],
  loading: false,

  loadTodos: async () => {
    set({ loading: true });
    try {
      const data = await api.getTodos();
      set({ todos: data, loading: false });
    } catch (e) {
      console.error(e);
      set({ loading: false });
      throw e;
    }
  },

  addTodo: async (title) => {
    const todo = await api.createTodo(title);
    set({ todos: [...get().todos,todo] });
    return todo;
  },

  editTodoTitle: async (id, title) => {
    const updated = await api.updateTodoTitle(id, title);
    set({
      todos: get().todos.map(t => t.id === id ? updated : t),
    });
    return updated;
  },

  deleteTodo: async (id) => {
    await api.deleteTodo(id);
    set({ todos: get().todos.filter(t => t.id !== id) });
  },

  addItem: async (todoId, name) => {
    const item = await api.addItem(todoId, name);
    set({
      todos: get().todos.map(t => t.id === todoId ? { ...t, items: [...t.items, item] } : t),
    });
    return item;
  },

  editItem: async (todoId, itemId, name) => {
    const updatedItem = await api.updateItem(todoId, itemId, name);
    set({
      todos: get().todos.map(t =>
        t.id === todoId
          ? { ...t, items: t.items.map(i => i.id === itemId ? updatedItem : i) }
          : t
      ),
    });
    return updatedItem;
  },

  toggleItem: async (todoId, itemId) => {
    const toggled = await api.toggleItem(todoId, itemId);
    set({
      todos: get().todos.map(t =>
        t.id === todoId
          ? { ...t, items: t.items.map(i => i.id === itemId ? toggled : i) }
          : t
      ),
    });
    return toggled;
  },

  deleteItem: async (todoId, itemId) => {
    await api.deleteItem(todoId, itemId);
    set({
      todos: get().todos.map(t =>
        t.id === todoId
          ? { ...t, items: t.items.filter(i => i.id !== itemId) }
          : t
      ),
    });
  },

  getTodoById: (id) => get().todos.find(t => t.id === id),
}));

export default useTodoStore;
