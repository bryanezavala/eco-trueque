"use client";

import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  action: (formData: FormData) => void;
  confirmMessage: string;
  className?: string;
  title?: string;
}

export default function DeleteButton({ action, confirmMessage, className, title }: DeleteButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmMessage)) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className={className}
        title={title}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}
