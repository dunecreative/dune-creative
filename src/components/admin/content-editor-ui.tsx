"use client";

import React from "react";

export const inputClass =
  "w-full bg-black border border-white/10 px-4 py-3 text-sm text-white outline-none focus:border-gold";
export const textareaClass = `${inputClass} resize-y min-h-[100px]`;

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-2">
        {label}
      </label>
      {children}
      {hint && <p className="text-[10px] text-zinc-600 mt-1">{hint}</p>}
    </div>
  );
}

export function SaveButton({
  onClick,
  saving,
  label,
}: {
  onClick: () => void;
  saving: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      disabled={saving}
      onClick={onClick}
      className="px-8 py-3 bg-white text-black text-xs font-bold tracking-widest uppercase hover:bg-gold transition-colors disabled:opacity-50"
    >
      {saving ? "Saving…" : label}
    </button>
  );
}

interface CrudListEditorProps<T extends { id: string }> {
  items: T[];
  onChange: (items: T[]) => void;
  onAdd: () => void;
  addLabel: string;
  minItems?: number;
  renderItem: (item: T, index: number, update: (patch: Partial<T>) => void) => React.ReactNode;
}

export function CrudListEditor<T extends { id: string }>({
  items,
  onChange,
  onAdd,
  addLabel,
  minItems = 0,
  renderItem,
}: CrudListEditorProps<T>) {
  const updateItem = (index: number, patch: Partial<T>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  };

  const removeItem = (index: number) => {
    if (items.length <= minItems) return;
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.id} className="bg-zinc-900/50 border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">
              Item {index + 1}
            </span>
            {items.length > minItems && (
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-red-500 text-xs uppercase tracking-widest hover:text-red-400"
              >
                Remove
              </button>
            )}
          </div>
          {renderItem(item, index, (patch) => updateItem(index, patch))}
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="text-xs font-bold tracking-widest uppercase text-gold hover:text-white transition-colors"
      >
        {addLabel}
      </button>
    </div>
  );
}
