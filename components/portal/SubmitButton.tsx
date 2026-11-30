"use client";

import { useFormStatus } from "react-dom";

/** A submit button that disables itself and swaps its text while the form's action runs. */
export default function SubmitButton({
  children,
  pendingText = "Working...",
  className,
  name,
  value,
  confirm,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className: string;
  name?: string;
  value?: string;
  /** Asks before submitting, for actions that can't be undone. */
  confirm?: string;
}) {
  const { pending, data } = useFormStatus();
  // Forms with several buttons: only the one that was pressed says it's working.
  const pressed = pending && (!name || data?.get(name) === value);
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pressed ? pendingText : children}
    </button>
  );
}
