"use client";

export default function WorkspacesError({ reset }: { reset: () => void }) {
  return (
    <div className="m-auto p-6 text-center">
      <p role="alert">Could not load this page.</p>
      <button onClick={reset} className="mt-3 cursor-pointer text-sky-400 hover:underline">Try again</button>
    </div>
  );
}
