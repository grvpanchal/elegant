import List from "@mui/material/List";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TodoItem from "@/ui/atoms/TodoItem/TodoItem.component";

export default function TodoItems({ todos, onToggleClick, onEditClick, onDeleteClick }) {
  return todos?.length ? (
    <Paper variant="outlined">
      <List disablePadding sx={{ "& > li + li": { borderTop: 1, borderColor: "divider" } }}>
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            {...todo}
            onToggleClick={() => onToggleClick(todo)}
            onEditClick={() => onEditClick(todo)}
            onDeleteClick={() => onDeleteClick(todo.id)}
          />
        ))}
      </List>
    </Paper>
  ) : (
    <Typography align="center" sx={{ py: 3, color: "text.secondary" }}>
      Nothing to display here. Carry on.
    </Typography>
  );
}
