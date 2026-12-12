import { useEffect, useState } from "react";
import type { ReminderList, Task } from "./lib/models";
import { isTypingTarget } from "./lib/keyboardUtils";
import { upcomingGroups } from "./lib/upcomingGroups";
import { UPCOMING_TITLE } from "./lib/listEntries";
import { TaskRow } from "./TaskListPane";
import { BackButton } from "./BackButton";
import { ScrollPane } from "./ScrollPane";
import { PlusIcon } from "./icons";

const styles = {
  pane: { padding: "30px 52px 30px 24px" },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 26,
  },
  headerTitle: { fontSize: 32, fontWeight: 400 },
  addButton: { display: "flex" },
  headerMobile: {
    textAlign: "center" as const,
    fontSize: 23,
    marginBottom: 26,
    position: "relative" as const,
  },
  backButtonMobile: { position: "absolute" as const, left: 0, top: 3 },
  addButtonMobile: { position: "absolute" as const, right: 0, top: 3 },
  // plain white and smaller than a task title, so sections read as labels
  groupHeader: { fontSize: 15, padding: "26px 0 4px" },
  firstGroupHeader: { fontSize: 15, padding: "0 0 4px" },
  empty: { fontSize: 19, marginTop: 40, textAlign: "left" as const },
  emptyMobile: { fontSize: 19, marginTop: 40, textAlign: "center" as const },
};

export function UpcomingPane({
  uid,
  lists,
  tasks,
  showOverdue,
  selectedTaskId,
  onSelectTask,
  onAddTask,
  onBack,
}: {
  uid: string;
  lists: ReminderList[];
  tasks: Task[];
  showOverdue: boolean;
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onAddTask: () => void;
  onBack?: () => void;
}) {
  // re-render every minute so a task can flip to overdue and the day can roll over
  const [, forceTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const groups = upcomingGroups(tasks, new Date(), showOverdue);
  const navigable = groups.flatMap((g) => g.tasks);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        onAddTask();
        return;
      }
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      if (navigable.length === 0) return;
      e.preventDefault();
      const currentIndex = navigable.findIndex((t) => t.id === selectedTaskId);
      const nextIndex =
        currentIndex === -1
          ? 0
          : e.key === "ArrowDown"
            ? Math.min(currentIndex + 1, navigable.length - 1)
            : Math.max(currentIndex - 1, 0);
      onSelectTask(navigable[nextIndex].id);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const listById = (id: string) => lists.find((l) => l.id === id);

  return (
    <ScrollPane style={styles.pane}>
      {onBack ? (
        <div style={styles.headerMobile}>
          <BackButton onBack={onBack} style={styles.backButtonMobile} />
          {UPCOMING_TITLE}
          <button type="button" style={styles.addButtonMobile} aria-label="Add task" onClick={onAddTask}>
            <PlusIcon size={22} />
          </button>
        </div>
      ) : (
        <div style={styles.headerRow}>
          <div style={styles.headerTitle}>{UPCOMING_TITLE}</div>
          <button type="button" style={styles.addButton} aria-label="Add task" onClick={onAddTask}>
            <PlusIcon size={22} />
          </button>
        </div>
      )}

      {groups.length === 0 && <div style={onBack ? styles.emptyMobile : styles.empty}>no upcoming tasks</div>}

      {groups.map((group, index) => (
        <div key={group.title}>
          <div style={index === 0 ? styles.firstGroupHeader : styles.groupHeader}>{group.title}</div>
          {group.tasks.map((task) => {
            const list = listById(task.listId);
            return list ? (
              <TaskRow
                key={task.id}
                uid={uid}
                task={task}
                list={list}
                selected={task.id === selectedTaskId}
                onSelect={() => onSelectTask(task.id)}
                showYear={group.showYear}
              />
            ) : null;
          })}
        </div>
      ))}
    </ScrollPane>
  );
}
