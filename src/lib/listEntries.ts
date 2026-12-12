import type { ReminderList } from "./models";
import { applyOrder } from "./ordering";

export const UPCOMING_ID = "upcoming";
export const UPCOMING_TITLE = "Upcoming";

/** a row in the lists pane, either a stored list or the built-in upcoming one */
export type ListEntry = { id: string; kind: "list"; list: ReminderList } | { id: typeof UPCOMING_ID; kind: "upcoming" };

/**
 * the lists with the upcoming row slotted in. its spot is saved in listOrder like any
 * list, as the id "upcoming", so every device agrees. until it's listed it sits under
 * inbox, or first when there's no inbox. clients that don't know the id skip it.
 * same rules as the phone app.
 */
export function listEntries(lists: ReminderList[], listOrder: string[] | undefined): ListEntry[] {
  const sorted = applyOrder(lists, (l) => l.id, listOrder, (a, b) => a.order - b.order);
  const stored: ListEntry[] = sorted.map((list) => ({ id: list.id, kind: "list", list }));
  const upcoming: ListEntry = { id: UPCOMING_ID, kind: "upcoming" };

  if (listOrder?.includes(UPCOMING_ID)) {
    // lists missing from the order keep their sorted position after the listed ones
    const position = new Map(stored.map((entry, index) => [entry.id, index]));
    return applyOrder(
      [...stored, upcoming],
      (e) => e.id,
      listOrder,
      (a, b) => (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0)
    );
  }
  const inbox = sorted.findIndex((l) => l.id === "inbox");
  return [...stored.slice(0, inbox + 1), upcoming, ...stored.slice(inbox + 1)];
}
