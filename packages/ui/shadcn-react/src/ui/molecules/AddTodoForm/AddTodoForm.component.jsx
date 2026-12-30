"use client";

import { useEffect, useState } from "react";
import Button from "@/ui/atoms/Button/Button.component";
import Input from "@/ui/atoms/Input/Input.component";

/** Adds a todo, or saves `todoValue` when there is one to edit. */
export default function AddTodoForm({
  buttonInfo = { label: "Add", variant: "primary" },
  placeholder,
  isLoading = false,
  onTodoAdd,
  onTodoUpdate,
  todoValue,
}) {
  const [inputValue, setInputValue] = useState(todoValue || "");

  useEffect(() => setInputValue(todoValue || ""), [todoValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    if (todoValue) {
      onTodoUpdate(inputValue);
    } else {
      onTodoAdd(inputValue);
    }
    setInputValue("");
  };

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <Input
        type="text"
        value={inputValue}
        disabled={isLoading}
        placeholder={placeholder}
        onChange={(e) => setInputValue(e.target.value)}
      />
      <Button type="submit" variant={buttonInfo.variant} isLoading={isLoading}>
        {buttonInfo.label}
      </Button>
    </form>
  );
}
