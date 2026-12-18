import React, { useEffect, useMemo, useState } from "react";

export interface ReorderItem {
  id: string;
  src: string;
  caption?: string;
}

interface ReorderablePicturesProps {
  items: ReorderItem[];
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  // When false the "Principale" badge is hidden (for example when saved pictures come first).
  showMainBadge?: boolean;
}

/** Returns a copy of the list with one entry moved from one position to another. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const copy = list.slice();
  const removed = copy.splice(from, 1);
  copy.splice(to, 0, removed[0]);
  return copy;
}

/** Builds reorderable items (with preview URLs that are released afterwards) from selected files. */
export function useFileItems(files: File[]): ReorderItem[] {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  useEffect(() => {
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [urls]);

  return useMemo(() => {
    const seen: { [key: string]: number } = {};
    return files.map((file, index) => {
      const base = `${file.name}-${file.size}-${file.lastModified}`;
      seen[base] = (seen[base] || 0) + 1;
      return {
        id: `${base}-${seen[base]}`,
        src: urls[index],
        caption: `${(file.size / 1024 / 1024).toFixed(2)} Mo`,
      };
    });
  }, [files, urls]);
}

const arrowClass =
  "w-6 h-6 rounded-full bg-white border border-gray-300 text-gray-700 text-sm flex items-center justify-center shadow-sm hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed";

const ReorderablePictures: React.FC<ReorderablePicturesProps> = ({
  items,
  onMove,
  onRemove,
  showMainBadge = true,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  const endDrag = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div>
      {items.length > 1 && (
        <p className="text-sm text-gray-500 mt-2">
          Faites glisser les images ou utilisez les flèches pour choisir
          l’ordre.
          {showMainBadge
            ? " La première image est l’image principale."
            : " Elles sont ajoutées dans cet ordre, après les images déjà enregistrées."}
        </p>
      )}
      <div className="mt-2 flex flex-wrap">
        {items.map((item, index) => (
          <div
            key={item.id}
            draggable
            onDragStart={(e) => {
              setDragIndex(index);
              e.dataTransfer.effectAllowed = "move";
              try {
                e.dataTransfer.setData("text/plain", String(index));
              } catch (err) {
                // Some browsers refuse custom data; dragging still works through state.
              }
            }}
            onDragOver={(e) => {
              if (dragIndex === null) return;
              e.preventDefault();
              if (overIndex !== index) setOverIndex(index);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex !== null) onMove(dragIndex, index);
              endDrag();
            }}
            onDragEnd={endDrag}
            className={`mr-2 mb-2 relative cursor-move rounded-md ${
              dragIndex === index ? "opacity-40" : ""
            } ${
              overIndex === index && dragIndex !== null && dragIndex !== index
                ? "ring-2 ring-[#25aae1]"
                : ""
            }`}
          >
            <img
              src={item.src}
              alt={`Image ${index + 1}`}
              draggable={false}
              className="h-24 w-24 object-cover border rounded-md"
            />
            <span className="absolute top-0 left-0 bg-gray-800 text-white text-xs rounded-br-md rounded-tl-md px-1.5 py-0.5">
              {index + 1}
            </span>
            {showMainBadge && index === 0 && (
              <span className="absolute bottom-8 left-0 right-0 mx-1 bg-[#25aae1] text-white text-[10px] text-center rounded px-1">
                Principale
              </span>
            )}
            <button
              type="button"
              aria-label="Supprimer l’image"
              className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
              onClick={() => onRemove(index)}
            >
              ×
            </button>
            <div className="flex items-center justify-between mt-1">
              <button
                type="button"
                aria-label="Déplacer vers la gauche"
                className={arrowClass}
                disabled={index === 0}
                onClick={() => onMove(index, index - 1)}
              >
                ‹
              </button>
              {item.caption && (
                <span className="text-[10px] text-gray-500">{item.caption}</span>
              )}
              <button
                type="button"
                aria-label="Déplacer vers la droite"
                className={arrowClass}
                disabled={index === items.length - 1}
                onClick={() => onMove(index, index + 1)}
              >
                ›
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReorderablePictures;
