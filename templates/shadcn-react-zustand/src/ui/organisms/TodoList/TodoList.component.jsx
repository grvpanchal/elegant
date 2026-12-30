import Alert from "@/ui/atoms/Alert/Alert.component";
import AddTodoForm from "@/ui/molecules/AddTodoForm/AddTodoForm.component";
import TodoItems from "@/ui/molecules/TodoItems/TodoItems.component";
import Skeleton from "@/ui/skeletons/Skeleton/Skeleton.component";

export default function TodoList({ todoData, events }) {
  const editedText = todoData.currentTodoItem.text || "";
  return (
    <section aria-label="Todos" className="flex flex-col gap-4">
      {todoData.error ? <Alert variant="error" show message={todoData.error} /> : null}
      <AddTodoForm
        todoValue={editedText}
        onTodoAdd={events.onTodoCreate}
        onTodoUpdate={events.onTodoUpdate}
        placeholder="Add your task"
        isLoading={todoData.isActionLoading}
        buttonInfo={{ label: editedText ? "Save" : "Add", variant: "primary" }}
      />
      {todoData.isContentLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton height="46px" />
          <Skeleton height="46px" />
          <Skeleton height="46px" />
        </div>
      ) : (
        <TodoItems
          todos={todoData.todoItems}
          onToggleClick={events.onTodoToggleUpdate}
          onEditClick={events.onTodoEdit}
          onDeleteClick={events.onTodoDelete}
        />
      )}
    </section>
  );
}
