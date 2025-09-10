import { useEffect, useState } from "react";
import useTodoStore from "../store/todoStore";
import AddTodoModal from "../components/AddTodoModal";
import TodoCard from "../components/TodoCard";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Home() {
  const { todos, loading, loadTodos } = useTodoStore();
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadTodos().catch(err => toast.error(err.message));
  }, [loadTodos]);

  return (
    <div className="min-h-screen p-6">
      <h1 className="fixed top-0 left-1/2 transform -translate-x-1/2 text-2xl font-bold text-center bg-white w-full py-4 shadow z-50">
        Todo List App
      </h1>

      <div className="pt-20 flex justify-end items-center">
        <Button onClick={() => setShowModal(true)}>+ New</Button>
      </div>

      {loading ? (
        <p className="text-center mt-6">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
          {todos.map(todo => <TodoCard key={todo.id} todo={todo} />)}
        </div>
      )}

      {showModal && <AddTodoModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
