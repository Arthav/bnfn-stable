"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, GripVertical } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import styles from "./SmallWorksIndex.module.css";

type IndexProject = { id: string; title: string };

type SmallWorksIndexProps = {
  projects: readonly IndexProject[];
  activeProjectId: string;
  onSelect: (index: number) => void;
  onReorder: (activeId: string, overId: string) => void;
};

const findDropTarget: CollisionDetection = (options) =>
  options.pointerCoordinates ? pointerWithin(options) : closestCenter(options);

function ProjectRow({
  project,
  current,
  onSelect,
}: {
  project: IndexProject;
  current: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id });

  return (
    <li
      ref={setNodeRef}
      className={styles.row}
      data-dragging={isDragging || undefined}
      data-current={current || undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <button
        type="button"
        className={styles.project}
        aria-current={current || undefined}
        onClick={onSelect}
      >
        {project.title}
      </button>
      <button
        ref={setActivatorNodeRef}
        type="button"
        className={styles.handle}
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${project.title}`}
      >
        <GripVertical size={17} aria-hidden="true" />
      </button>
    </li>
  );
}

export default function SmallWorksIndex({
  projects,
  activeProjectId,
  onSelect,
  onReorder,
}: SmallWorksIndexProps) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const dragging = useRef(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const closeIndex = useCallback(() => {
    if (disclosure.current) disclosure.current.open = false;
    summary.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const details = disclosure.current;
    const trigger = summary.current;
    if (!details || !trigger) return;

    const viewport = window.visualViewport;
    const placePanel = () => {
      if (!details.open) return;

      const bounds = trigger.getBoundingClientRect();
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const above = bounds.top - viewportTop;
      const below = viewportBottom - bounds.bottom;
      details.dataset.placement = below > above ? "below" : "above";
      details.style.setProperty("--index-room", `${Math.max(above, below)}px`);
    };

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !dragging.current && details?.open) {
        event.stopPropagation();
        closeIndex();
      }
    }

    details.addEventListener("keydown", handleKeyDown);
    details.addEventListener("toggle", placePanel);
    window.addEventListener("scroll", placePanel, { passive: true });
    window.addEventListener("resize", placePanel);
    viewport?.addEventListener("resize", placePanel);
    viewport?.addEventListener("scroll", placePanel);

    return () => {
      details.removeEventListener("keydown", handleKeyDown);
      details.removeEventListener("toggle", placePanel);
      window.removeEventListener("scroll", placePanel);
      window.removeEventListener("resize", placePanel);
      viewport?.removeEventListener("resize", placePanel);
      viewport?.removeEventListener("scroll", placePanel);
    };
  }, [closeIndex]);

  const projectIds = projects.map(({ id }) => id);
  const projectName = (id: string | number) =>
    projects.find((project) => project.id === id)?.title ?? "Project";
  const position = (id: string | number) => projectIds.indexOf(String(id)) + 1;

  return (
    <details ref={disclosure} className={styles.index}>
      <summary ref={summary} className={styles.summary}>
        Project index
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div className={styles.panel}>
        <DndContext
          id="small-works-index"
          sensors={sensors}
          collisionDetection={findDropTarget}
          accessibility={{
            screenReaderInstructions: {
              draggable: "Press Space to pick up a project. Use the arrow keys to move it, Space to drop it, or Escape to cancel.",
            },
            announcements: {
              onDragStart: ({ active }) => `Picked up ${projectName(active.id)} at position ${position(active.id)}.`,
              onDragOver: ({ active, over }) =>
                over ? `${projectName(active.id)} moved to position ${position(over.id)}.` : undefined,
              onDragEnd: ({ active, over }) =>
                over
                  ? `Dropped ${projectName(active.id)} at position ${position(over.id)}.`
                  : `Returned ${projectName(active.id)} to its original position.`,
              onDragCancel: ({ active }) => `Reordering ${projectName(active.id)} was canceled.`,
            },
          }}
          onDragStart={() => {
            dragging.current = true;
          }}
          onDragCancel={() => {
            dragging.current = false;
          }}
          onDragEnd={({ active, over }) => {
            dragging.current = false;
            if (over && active.id !== over.id) {
              onReorder(String(active.id), String(over.id));
            }
          }}
        >
          <SortableContext items={projectIds} strategy={verticalListSortingStrategy}>
            <ol className={styles.list} aria-label="Small Works projects">
              {projects.map((project, index) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  current={project.id === activeProjectId}
                  onSelect={() => {
                    closeIndex();
                    onSelect(index);
                  }}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      </div>
    </details>
  );
}
