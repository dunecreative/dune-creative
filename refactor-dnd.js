const fs = require("fs");
const path = require("path");

const filePath = path.join(process.cwd(), "src/components/admin/AdminPortfolioManager.tsx");
let code = fs.readFileSync(filePath, "utf-8");

// 1. Add imports
const importsToAdd = `import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";\n`;

code = code.replace(
  `import { formatFileSize } from "@/lib/media";`,
  `import { formatFileSize } from "@/lib/media";\n${importsToAdd}`
);

// 2. Add Sortable components
const sortableComponents = `
function SortableMediaItem({
  item,
  project,
  saving,
  previewUrl,
  isCover,
  onTogglePublic,
  onSetCover,
  onDelete,
}: {
  item: MediaItem;
  project: Project;
  saving: boolean;
  previewUrl: string;
  isCover: boolean;
  onTogglePublic: (item: MediaItem) => void;
  onSetCover: (url: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={\`relative bg-zinc-900 border rounded-xl overflow-hidden group \${
        saving ? "opacity-50" : "border-white/10"
      } \${isCover ? "ring-2 ring-gold" : ""} \${isDragging ? "ring-2 ring-gold scale-[1.02]" : ""}\`}
    >
      <div className="relative h-40 w-full bg-black cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
        {item.type === "VIDEO" ? (
          <video src={previewUrl} className="w-full h-full object-cover pointer-events-none" preload="metadata" muted />
        ) : (
          <img src={previewUrl} alt="" className="w-full h-full object-cover pointer-events-none" />
        )}

        {/* Badges */}
        <div className="absolute top-1.5 left-1.5 flex gap-1 pointer-events-none">
          <span className={\`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider \${
            item.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
          }\`}>{item.isPublic ? "Public" : "Hidden"}</span>
        </div>
        <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white pointer-events-none">
          {item.type}
        </div>
        {isCover && (
          <div className="absolute bottom-1.5 left-1.5 bg-gold text-black text-[9px] font-bold px-1.5 py-0.5 uppercase pointer-events-none">Cover</div>
        )}

        {/* Hover actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onTogglePublic(item); }}
            disabled={saving}
            title={item.isPublic ? "Make Hidden" : "Make Public"}
            className="bg-white/10 hover:bg-white/30 text-white p-1.5 rounded-full transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {item.isPublic
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm-9.55-2.48A9.96 9.96 0 0112 7c2.52 0 4.83.93 6.55 2.45M2.45 9.55A9.96 9.96 0 0012 17c2.52 0 4.83-.93 6.55-2.45" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              }
            </svg>
          </button>
          {!isCover && (
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onSetCover(previewUrl); }}
              title="Set as Cover"
              className="bg-gold/80 hover:bg-gold text-black p-1.5 rounded-full transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          )}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            disabled={saving}
            className="bg-red-600/80 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      <div className="p-2 text-[10px] text-zinc-600 uppercase tracking-wider">
        {item.fileSize != null ? formatFileSize(item.fileSize) : ""}
      </div>
    </div>
  );
}

function SortableProjectCard({
  project,
  saving,
  onSelect,
  onTogglePublic,
  onDelete,
}: {
  project: Project;
  saving: boolean;
  onSelect: (project: Project) => void;
  onTogglePublic: (project: Project) => void;
  onDelete: (project: Project) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={\`bg-zinc-900 border rounded-xl overflow-hidden flex flex-col group transition-all \${
        saving ? "opacity-50 border-white/10" : isDragging ? "border-gold scale-[1.02]" : "border-white/10 hover:border-white/30"
      }\`}
    >
      {/* Cover */}
      <button
        className="relative h-52 w-full bg-zinc-800 overflow-hidden cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
        title="Drag to reorder"
      >
        {project.coverUrl ? (
          <img
            src={project.coverUrl}
            alt={project.name}
            className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-2 pointer-events-none">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs uppercase tracking-widest">No cover</span>
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-2 left-2 pointer-events-none">
          <span className={\`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider \${
            project.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
          }\`}>{project.isPublic ? "Public" : "Draft"}</span>
        </div>
        <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white pointer-events-none">
          {project._count.mediaItems} media
        </div>
      </button>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <p className="text-sm font-bold text-white truncate" title={project.name}>
          {project.name}
        </p>

        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={() => onSelect(project)}
            className="flex-1 py-2 text-[10px] font-bold uppercase tracking-widest border border-white/20 text-zinc-300 hover:bg-white hover:text-black transition-colors"
          >
            Upload Media
          </button>
          <button
            onClick={() => onTogglePublic(project)}
            disabled={saving}
            title={project.isPublic ? "Unpublish" : "Publish"}
            className={\`p-2 border transition-colors disabled:opacity-40 \${
              project.isPublic
                ? "border-green-500/50 text-green-400 hover:bg-green-500 hover:text-white"
                : "border-white/20 text-zinc-400 hover:bg-white hover:text-black"
            }\`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                project.isPublic
                  ? "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  : "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
              } />
            </svg>
          </button>
          <button
            onClick={() => onDelete(project)}
            disabled={saving}
            className="p-2 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-40"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────`;

code = code.replace(
  `// ─────────────────────────────────────────────\n// Project Media Panel`,
  `${sortableComponents}\n// Project Media Panel`
);

// 3. Add sensors & handleDragEnd to ProjectMediaPanel
const mediaPanelTop = `  const fileInputRef = useRef<HTMLInputElement>(null);`;
const mediaPanelAdditions = `
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);

    const newItems = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      sortOrder: index,
    }));

    setItems(newItems);

    try {
      await fetch("/api/media/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: newItems.map((item) => ({ id: item.id, sortOrder: item.sortOrder })),
        }),
      });
      showToast("Media reordered");
    } catch (err) {
      showToast("Reorder failed", "error");
    }
  };`;

code = code.replace(mediaPanelTop, mediaPanelTop + "\n" + mediaPanelAdditions);

// 4. Update the media grid in ProjectMediaPanel
const oldMediaGrid = `<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {items.map((item) => {
              const previewUrl = item.thumbnailUrl || item.url;
              const saving = savingIds.has(item.id);
              const isCover = project.coverUrl === previewUrl || project.coverUrl === item.url;
              return (
                <div
                  key={item.id}
                  className={\`relative bg-zinc-900 border rounded-xl overflow-hidden group \${saving ? "opacity-50" : "border-white/10"
                    } \${isCover ? "ring-2 ring-gold" : ""}\`}
                >
                  <div className="relative h-40 w-full bg-black">
                    {item.type === "VIDEO" ? (
                      <video src={previewUrl} className="w-full h-full object-cover" preload="metadata" muted />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewUrl} alt="" className="w-full h-full object-cover" />
                    )}

                    {/* Badges */}
                    <div className="absolute top-1.5 left-1.5 flex gap-1">
                      <span className={\`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider \${item.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
                        }\`}>{item.isPublic ? "Public" : "Hidden"}</span>
                    </div>
                    <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      {item.type}
                    </div>
                    {isCover && (
                      <div className="absolute bottom-1.5 left-1.5 bg-gold text-black text-[9px] font-bold px-1.5 py-0.5 uppercase">Cover</div>
                    )}

                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors" />
                    <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleTogglePublic(item)}
                        disabled={saving}
                        title={item.isPublic ? "Make Hidden" : "Make Public"}
                        className="bg-white/10 hover:bg-white/30 text-white p-1.5 rounded-full transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {item.isPublic
                            ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm-9.55-2.48A9.96 9.96 0 0112 7c2.52 0 4.83.93 6.55 2.45M2.45 9.55A9.96 9.96 0 0012 17c2.52 0 4.83-.93 6.55-2.45" />
                            : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          }
                        </svg>
                      </button>
                      {!isCover && (
                        <button
                          onClick={() => handleSetCover(previewUrl)}
                          title="Set as Cover"
                          className="bg-gold/80 hover:bg-gold text-black p-1.5 rounded-full transition-colors"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={saving}
                        className="bg-red-600/80 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="p-2 text-[10px] text-zinc-600 uppercase tracking-wider">
                    {item.fileSize != null ? formatFileSize(item.fileSize) : ""}
                  </div>
                </div>
              );
            })}
          </div>`;

const newMediaGrid = `<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((item) => {
                  const previewUrl = item.thumbnailUrl || item.url;
                  return (
                    <SortableMediaItem
                      key={item.id}
                      item={item}
                      project={project}
                      saving={savingIds.has(item.id)}
                      previewUrl={previewUrl}
                      isCover={project.coverUrl === previewUrl || project.coverUrl === item.url}
                      onTogglePublic={handleTogglePublic}
                      onSetCover={handleSetCover}
                      onDelete={handleDelete}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>`;

code = code.replace(oldMediaGrid, newMediaGrid);

// 5. Add sensors & handleDragEnd to AdminPortfolioManager
const adminManagerTop = `  const [savingId, setSavingId] = useState<string | null>(null);`;
const adminManagerAdditions = `
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEndProject = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = projects.findIndex((p) => p.id === active.id);
    const newIndex = projects.findIndex((p) => p.id === over.id);

    const newProjects = arrayMove(projects, oldIndex, newIndex).map((p, index) => ({
      ...p,
      sortOrder: index,
    }));

    setProjects(newProjects);

    try {
      await fetch("/api/projects/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: newProjects.map((p) => ({ id: p.id, sortOrder: p.sortOrder })),
        }),
      });
      showToast("Projects reordered");
    } catch (err) {
      showToast("Reorder failed", "error");
    }
  };`;

code = code.replace(adminManagerTop, adminManagerTop + "\n" + adminManagerAdditions);

// 6. Update the project grid in AdminPortfolioManager
const oldProjectGrid = `<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {cat.projects.map((project) => {
                    const saving = savingId === project.id;
                    return (
                      <div
                        key={project.id}
                        className={\`bg-zinc-900 border border-white/10 rounded-xl overflow-hidden flex flex-col group transition-all \${saving ? "opacity-50" : "hover:border-white/30"
                          }\`}
                      >
                        {/* Cover */}
                        <button
                          className="relative h-52 w-full bg-zinc-800 overflow-hidden cursor-pointer"
                          onClick={() => setSelectedProject(project)}
                          title="Manage media"
                        >
                          {project.coverUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={project.coverUrl}
                              alt={project.name}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-2">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span className="text-xs uppercase tracking-widest">No cover</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                            <span className="text-white text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 px-4 py-2">
                              Manage Media
                            </span>
                          </div>
                          {/* Badges */}
                          <div className="absolute top-2 left-2">
                            <span className={\`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider \${project.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
                              }\`}>{project.isPublic ? "Public" : "Draft"}</span>
                          </div>
                          <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                            {project._count.mediaItems} media
                          </div>
                        </button>

                        {/* Info */}
                        <div className="p-4 flex flex-col gap-3 flex-1">
                          <p className="text-sm font-bold text-white truncate" title={project.name}>
                            {project.name}
                          </p>

                          <div className="flex items-center gap-2 mt-auto">
                            <button
                              onClick={() => setSelectedProject(project)}
                              className="flex-1 py-2 text-[10px] font-bold uppercase tracking-widest border border-white/20 text-zinc-300 hover:bg-white hover:text-black transition-colors"
                            >
                              Upload Media
                            </button>
                            <button
                              onClick={() => handleTogglePublic(project)}
                              disabled={saving}
                              title={project.isPublic ? "Unpublish" : "Publish"}
                              className={\`p-2 border transition-colors disabled:opacity-40 \${project.isPublic
                                ? "border-green-500/50 text-green-400 hover:bg-green-500 hover:text-white"
                                : "border-white/20 text-zinc-400 hover:bg-white hover:text-black"
                                }\`}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                                  project.isPublic
                                    ? "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                    : "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                } />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(project)}
                              disabled={saving}
                              className="p-2 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-40"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>`;

const newProjectGrid = `<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndProject}>
                  <SortableContext items={cat.projects.map(p => p.id)} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {cat.projects.map((project) => (
                        <SortableProjectCard
                          key={project.id}
                          project={project}
                          saving={savingId === project.id}
                          onSelect={setSelectedProject}
                          onTogglePublic={handleTogglePublic}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>`;

code = code.replace(oldProjectGrid, newProjectGrid);

// 7. Remove "Drag-reorder coming soon" text
code = code.replace(
  `Click a project card to manage its media · Toggle visibility with the eye icon · Drag-reorder coming soon`,
  `Click a project card to manage its media · Toggle visibility with the eye icon · Drag to reorder`
);

fs.writeFileSync(filePath, code);
console.log("Refactoring complete");
