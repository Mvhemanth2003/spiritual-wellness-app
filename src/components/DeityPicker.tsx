"use client";
import { deities, faceUrl, skyOf } from "@/data/library";
import type { DeityId } from "@/lib/api/types";
import { useMode } from "@/lib/theme";
import { Sheet } from "./Sheet";

export function Face({ id, size }: { id: DeityId; size: number }) {
  const mode = useMode();
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="face" style={{ width: size, height: size, background: skyOf(id, mode) }}><img src={faceUrl(id)} alt="" width={size} height={size} draggable={false} /></span>;
}

export function DeityPicker({ open, onClose, title, value, onChange }: { open: boolean; onClose(): void; title: string; value: DeityId; onChange(id: DeityId): void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="choices">
        {deities.map(({ id, name }) => (
          <button key={id} aria-pressed={id === value} onClick={() => (onChange(id), onClose())}><Face id={id} size={52} />{name}</button>
        ))}
      </div>
    </Sheet>
  );
}
