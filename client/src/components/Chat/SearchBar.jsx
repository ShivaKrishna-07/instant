import React, { useEffect, useRef, useState } from "react";
import { MdKeyboardArrowDown, MdKeyboardArrowUp, MdClose } from "react-icons/md";

function SearchBar({ visible, onClose, onSearchChange, count, index, onNext, onPrev, value }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (visible) {
      inputRef.current?.focus();
    }
  }, [visible]);

  return (
    <div
      className={`absolute left-4 right-4 top-[68px] transition-transform duration-150 ${
        visible
          ? "translate-y-0 pointer-events-auto opacity-100"
          : "-translate-y-4 pointer-events-none opacity-0"
      }`}
      style={{ zIndex: 9999 }}
    >
      <div className="bg-card rounded-2xl px-3 py-2 flex items-center gap-2 shadow-lift-soft">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (e.shiftKey) onPrev();
              else onNext();
            }
          }}
          placeholder="Search messages..."
          className="flex-1 h-9 rounded-full bg-muted outline-none text-foreground font-medium placeholder:text-faint px-4"
        />
        <div className="flex items-center gap-1">
          <button onClick={onPrev} className="press p-1 hover:bg-muted rounded-full cursor-pointer" title="Previous result">
            <MdKeyboardArrowUp className="text-ink-soft text-xl" />
          </button>
          <button onClick={onNext} className="press p-1 hover:bg-muted rounded-full cursor-pointer" title="Next result">
            <MdKeyboardArrowDown className="text-ink-soft text-xl" />
          </button>
        </div>
        <div className="text-muted-foreground text-sm font-semibold tabular-nums px-2">{count > 0 ? `${index + 1} of ${count}` : "0 of 0"}</div>
        <button onClick={onClose} className="press ml-1 p-1.5 bg-muted hover:bg-accent rounded-full cursor-pointer" title="Close search">
          <MdClose className="text-ink-soft" />
        </button>
      </div>
    </div>
  );
}

export default SearchBar;
