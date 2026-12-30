import TodoItem from "@/ui/atoms/TodoItem/TodoItem.component";

export default function TodoItems({ todos, onToggleClick, onEditClick, onDeleteClick }) {
  return todos?.length ? (
    <ul className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          {...todo}
          onToggleClick={() => onToggleClick(todo)}
          onEditClick={() => onEditClick(todo)}
          onDeleteClick={() => onDeleteClick(todo.id)}
        />
      ))}
    </ul>
  ) : (
    <p className="py-6 text-center text-sm text-muted-foreground">Nothing to display here. Carry on.</p>
  );
}
