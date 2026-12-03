"use client";

import { useTransition } from "react";
import { deletePostAction } from "./actions";

export default function DeletePostButton({ id }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer définitivement cet article ? Cette action est irréversible.")) {
          startTransition(() => deletePostAction(id));
        }
      }}
      className="text-sm text-red-500 hover:underline disabled:opacity-50"
    >
      Supprimer
    </button>
  );
}
