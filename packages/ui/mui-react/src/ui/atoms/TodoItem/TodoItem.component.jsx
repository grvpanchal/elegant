import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import ListItem from "@mui/material/ListItem";
import Typography from "@mui/material/Typography";
import IconButton from "@/ui/atoms/IconButton/IconButton.component";

export default function TodoItem({ text, completed = false, onToggleClick, onEditClick, onDeleteClick }) {
  return (
    <ListItem disablePadding sx={{ px: 1, py: 0.5 }}>
      <FormControlLabel
        control={<Checkbox checked={completed} onChange={() => onToggleClick()} />}
        label={
          <Typography
            component="span"
            sx={{ overflowWrap: "anywhere", ...(completed && { color: "text.secondary", textDecoration: "line-through" }) }}
          >
            {text}
          </Typography>
        }
        sx={{ flexGrow: 1, minWidth: 0, m: 0 }}
      />
      <IconButton alt={`edit ${text}`} iconName="edit" onClick={onEditClick} />
      <IconButton alt={`remove ${text}`} iconName="trash-2" onClick={onDeleteClick} />
    </ListItem>
  );
}
