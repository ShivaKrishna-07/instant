import React from "react";

function Input({ name, label, type, state, setState }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-semibold text-ink-soft px-1">
          {name}
        </label>
      )}
      <div>
        <input
          type={type}
          name={name}
          id={name}
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="bg-muted text-start text-foreground font-medium rounded-xl px-4 h-11 w-full border border-transparent transition-[background-color,box-shadow,border-color] duration-200 focus:outline-none focus:bg-card focus:border-brand/40 focus:ring-4 focus:ring-brand/10"
        />
      </div>
    </div>
  );
}

export default Input;
