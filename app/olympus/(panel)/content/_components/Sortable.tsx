"use client";
import { useId, type ReactNode } from "react";
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";

type Move = (from: number, to: number) => void;
type Tools = { grip: ReactNode; arrows: ReactNode };

export function Sortable({
  ids,
  move,
  label,
  children,
}: {
  ids: string[];
  move: Move;
  label: string;
  children: (index: number, tools: Tools) => ReactNode;
}) {
  const id = useId();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id)
          move(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="o-sort">
          {ids.map((id, i) => (
            <Row
              key={id}
              id={id}
              label={label + " " + (i + 1)}
              index={i}
              count={ids.length}
              move={move}
            >
              {(tools) => children(i, tools)}
            </Row>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function Row({
  id,
  index,
  count,
  move,
  label,
  children,
}: {
  id: string;
  index: number;
  count: number;
  move: Move;
  label: string;
  children: (tools: Tools) => ReactNode;
}) {
  const { listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  // The grip is for pointer gestures. Adjacent move buttons support keyboard and tap.
  const grip = (
    <span
      ref={setActivatorNodeRef}
      className="o-grip"
      aria-hidden
      title="Drag to reorder"
      {...listeners}
    >
      <GripVertical />
    </span>
  );
  const arrows = (
    <>
      <button
        type="button"
        className="o-icon"
        disabled={!index}
        aria-label={`Move ${label} up`}
        title="Move up"
        onClick={() => move(index, index - 1)}
      >
        <ArrowUp />
      </button>
      <button
        type="button"
        className="o-icon"
        disabled={index === count - 1}
        aria-label={`Move ${label} down`}
        title="Move down"
        onClick={() => move(index, index + 1)}
      >
        <ArrowDown />
      </button>
    </>
  );
  return (
    <div
      ref={setNodeRef}
      className={isDragging ? "o-moving" : ""}
      inert={isDragging}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {children({ grip, arrows })}
    </div>
  );
}
