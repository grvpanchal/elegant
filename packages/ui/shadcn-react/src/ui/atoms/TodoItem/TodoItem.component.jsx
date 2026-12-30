import { cn } from "cn";
import { Checkbox } from "@/ui/shadcn/checkbox";
import { Item, ItemActions } from "@/ui/shadcn/item";
import { Label } from "@/ui/shadcn/label";
import IconButton from "@/ui/atoms/IconButton/IconButton.component";

export default function TodoItem({ id, text, completed = false, onToggleClick, onEditClick, onDeleteClick }) {
  const checkboxId = `checkbox${id}`;
  return (
    <Item variant="outline" className="flex-nowrap py-1.5" render={<li />}>
      <Checkbox id={checkboxId} checked={completed} onCheckedChange={() => onToggleClick()} />
      <Label
        htmlFor={checkboxId}
        className={cn("min-w-0 flex-1 py-1 leading-snug font-normal wrap-anywhere", completed && "text-muted-foreground line-through")}
      >
        {text}
      </Label>
      <ItemActions className="gap-0">
        <IconButton alt={`edit ${text}`} iconName="edit" onClick={onEditClick} />
        <IconButton alt={`remove ${text}`} iconName="trash-2" onClick={onDeleteClick} />
      </ItemActions>
    </Item>
  );
}
