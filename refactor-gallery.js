const fs = require('fs');

const path = "src/components/admin/AdminGalleryManager.tsx";
let code = fs.readFileSync(path, "utf-8");

// Add Lightbox import
code = code.replace(
  `import { formatFileSize } from "@/lib/media";`,
  `import { formatFileSize } from "@/lib/media";\nimport Lightbox, { LightboxMedia } from "../Lightbox";`
);

// Update SortableMediaItem props
code = code.replace(
  `function SortableMediaItem({
  item,
  onDelete,
  saving,
}: {
  item: MediaItem;
  onDelete: (id: string) => Promise<void>;
  saving: boolean;
}) {`,
  `function SortableMediaItem({
  item,
  onDelete,
  saving,
  isSelected,
  onToggleSelect,
  onPreview,
}: {
  item: MediaItem;
  onDelete: (id: string) => Promise<void>;
  saving: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onPreview: (id: string) => void;
}) {`
);

// Update SortableMediaItem dragging
code = code.replace(
  `<div
        className="relative h-52 w-full bg-black cursor-grab active:cursor-grabbing group/preview"
        {...attributes}
        {...listeners}
      >`,
  `<div
        className="relative h-52 w-full bg-black group/preview"
      >
        {/* Checkbox for bulk selection */}
        <div className="absolute top-2 left-2 z-20">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(item.id)}
            className="w-5 h-5 accent-gold cursor-pointer drop-shadow-md"
          />
        </div>
        
        {/* Drag handle */}
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 right-2 z-20 bg-black/60 p-1.5 rounded cursor-grab active:cursor-grabbing text-white/70 hover:text-white transition-colors"
          title="Drag to reorder"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </div>
        
        {/* Preview Button (Overlay) */}
        <div 
          onClick={() => onPreview(item.id)}
          className="absolute inset-0 z-10 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-opacity bg-black/40 cursor-pointer"
        >
          <div className="bg-white/20 p-3 rounded-full text-white backdrop-blur-sm">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        </div>`
);

// We need to move the type badge and favorite icon out of top-right since drag handle is there. Let's put them bottom-right.
code = code.replace(
  `<div className="absolute top-2 right-2 flex flex-col gap-1 items-end">`,
  `<div className="absolute bottom-2 right-2 flex flex-col gap-1 items-end pointer-events-none z-20">`
);

// Update AdminGalleryManager state
code = code.replace(
  `const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());`,
  `const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);`
);

// Add bulk delete handler and toggle selection handler
code = code.replace(
  `const handleDelete = async (id: string) => {`,
  `const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(\`Are you sure you want to delete \${selectedIds.size} item(s)?\\nThis cannot be undone.\`)) return;

    const idsToDelete = Array.from(selectedIds);
    setSavingIds((prev) => new Set([...prev, ...idsToDelete]));

    try {
      // Delete sequentially or Promise.all. Since we don't have a bulk delete endpoint, Promise.all is fine.
      await Promise.all(
        idsToDelete.map(id => fetch(\`/api/media/\${id}\`, { method: "DELETE" }))
      );
      setItems((prev) => prev.filter((i) => !selectedIds.has(i.id)));
      setSelectedIds(new Set());
    } catch (err) {
      console.error(err);
      alert("Some items failed to delete. Please refresh and try again.");
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        idsToDelete.forEach(id => next.delete(id));
        return next;
      });
    }
  };

  const handlePreview = (id: string) => {
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) setLightboxIndex(idx);
  };

  const handleDelete = async (id: string) => {`
);

// Render action bar
code = code.replace(
  `<div className="flex justify-end mb-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-zinc-400 hover:text-white transition-colors select-none">
              <input
                type="checkbox"
                checked={showFavoritesOnly}
                onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                className="w-4 h-4 accent-gold bg-black/50 border-white/10"
              />
              Show Favorites Only
            </label>
          </div>`,
  `<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 bg-zinc-900/50 p-4 border border-white/5 rounded-lg">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-zinc-300 hover:text-white transition-colors select-none">
                <input
                  type="checkbox"
                  checked={selectedIds.size === items.length && items.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 accent-gold bg-black/50 border-white/10"
                />
                Select All
              </label>
              {selectedIds.size > 0 && (
                <button
                  onClick={handleBulkDelete}
                  disabled={savingIds.size > 0}
                  className="text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                >
                  Delete Selected ({selectedIds.size})
                </button>
              )}
            </div>
            
            <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-zinc-400 hover:text-white transition-colors select-none">
              <input
                type="checkbox"
                checked={showFavoritesOnly}
                onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                className="w-4 h-4 accent-gold bg-black/50 border-white/10"
              />
              Show Favorites Only
            </label>
          </div>`
);

// Pass new props to SortableMediaItem
code = code.replace(
  `<SortableMediaItem
                    key={item.id}
                    item={item}
                    saving={savingIds.has(item.id)}
                    onDelete={handleDelete}
                  />`,
  `<SortableMediaItem
                    key={item.id}
                    item={item}
                    saving={savingIds.has(item.id)}
                    onDelete={handleDelete}
                    isSelected={selectedIds.has(item.id)}
                    onToggleSelect={toggleSelect}
                    onPreview={handlePreview}
                  />`
);

// Add Lightbox render block before closing tag
code = code.replace(
  `    </div>
  );
}`,
  `      {lightboxIndex !== null && (
        <Lightbox
          items={items.map((item) => ({
            id: item.id,
            url: adminImgUrl(item.id),
            type: item.type,
          }))}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIndex) => setLightboxIndex(newIndex)}
        />
      )}
    </div>
  );
}`
);

fs.writeFileSync(path, code);
console.log("Refactoring complete");
