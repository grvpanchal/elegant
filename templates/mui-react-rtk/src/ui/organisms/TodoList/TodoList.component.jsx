import Stack from "@mui/material/Stack";
import Alert from "@/ui/atoms/Alert/Alert.component";
import AddTodoForm from "@/ui/molecules/AddTodoForm/AddTodoForm.component";
import TodoItems from "@/ui/molecules/TodoItems/TodoItems.component";
import Skeleton from "@/ui/skeletons/Skeleton/Skeleton.component";

export default function TodoList({ todoData, events }) {
  const editedText = todoData.currentTodoItem.text || "";
  return (
    <Stack component="section" aria-label="Todos" sx={{ gap: 2 }}>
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
        <Stack sx={{ gap: 1 }}>
          <Skeleton height="50px" />
          <Skeleton height="50px" />
          <Skeleton height="50px" />
        </Stack>
      ) : (
        <TodoItems
          todos={todoData.todoItems}
          onToggleClick={events.onTodoToggleUpdate}
          onEditClick={events.onTodoEdit}
          onDeleteClick={events.onTodoDelete}
        />
      )}
    </Stack>
  );
}
