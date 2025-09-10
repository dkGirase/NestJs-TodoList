import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import useTodoStore from "../store/todoStore";
import TodoCard from "../components/TodoCard";


export default function TodoDetails() {
  const { id } = useParams();
  const { todos, loadTodos } = useTodoStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ensureTodos = async () => {
      if (todos.length === 0) {
        await loadTodos();   // fetch from backend
      }
      setLoading(false);
    };
    ensureTodos();
  }, [todos.length, loadTodos]);

  const todo = useTodoStore.getState().todos.find(
    (t) => t.id === id
  );

  if (loading) return <p className="text-center text-gray-500">Loading todo...</p>;
  if (!todo) return <p className="text-center text-gray-500">Todo not found.</p>;

  return (
    <div className="flex justify-center items-center h-screen">
      <TodoCard todo={todo} isStandalone />
    </div>
  );
}
