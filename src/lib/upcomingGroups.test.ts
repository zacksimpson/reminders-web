import { describe, expect, it } from "vitest";
import type { Task } from "./models";
import { upcomingGroups } from "./upcomingGroups";

// a saturday
const today = new Date(2026, 2, 14);

function task(id: string, date: string | undefined, o: Partial<Task> = {}): Task {
  return {
    id, title: id, listId: "inbox", date, subtasks: [], completed: false,
    createdAt: 0, order: 0, updatedAt: 0, deleted: false, ...o,
  };
}

function groups(tasks: Task[], showOverdue = true, now = today) {
  const nowStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return upcomingGroups(tasks, now, showOverdue, (t) => t.date! < nowStr);
}
const titles = (tasks: Task[], showOverdue = true, now = today) => groups(tasks, showOverdue, now).map((g) => g.title);

describe("upcomingGroups", () => {
  it("has no groups without dated tasks", () => {
    expect(groups([task("a", undefined), task("b", undefined)])).toEqual([]);
  });

  it("runs from overdue through days, weeks, months and years", () => {
    const tasks = [
      task("a", "2026-03-09"), task("b", "2026-03-14"), task("c", "2026-03-15"),
      task("d", "2026-03-16"), task("e", "2026-03-21"), task("f", "2026-03-22"),
      task("g", "2026-03-29"), task("h", "2026-04-21"), task("i", "2026-12-31"),
      task("j", "2027-02-03"), task("k", "2028-05-01"),
    ];
    expect(titles(tasks)).toEqual([
      "Overdue", "Today", "Tomorrow", "Monday, Mar 16", "Saturday, Mar 21",
      "March 22 – 28", "March 29 – April 4", "April", "December", "February 2027", "2028",
    ]);
  });

  it("hides overdue when the today setting hides it", () => {
    expect(titles([task("a", "2026-03-09"), task("b", "2026-03-14")], false)).toEqual(["Today"]);
  });

  it("leaves out completed, deleted and undated tasks", () => {
    const got = groups([
      task("done", "2026-03-15", { completed: true }),
      task("gone", "2026-03-15", { deleted: true }),
      task("none", undefined),
      task("kept", "2026-03-15"),
    ]);
    expect(got).toHaveLength(1);
    expect(got[0].tasks.map((t) => t.id)).toEqual(["kept"]);
  });

  it("sorts same day tasks untimed first then by time", () => {
    const got = groups([
      task("late", "2026-03-15", { time: "18:00" }),
      task("none", "2026-03-15"),
      task("early", "2026-03-15", { time: "08:00" }),
    ]);
    expect(got[0].tasks.map((t) => t.id)).toEqual(["none", "early", "late"]);
  });

  it("starts weeks on sunday", () => {
    expect(titles([task("a", "2026-03-22")])).toEqual(["March 22 – 28"]);
    expect(titles([task("a", "2026-03-28")])).toEqual(["March 22 – 28"]);
    expect(titles([task("a", "2026-03-29")])).toEqual(["March 29 – April 4"]);
  });

  it("covers at least seven days ahead on any weekday", () => {
    const monday = new Date(2026, 2, 16);
    expect(titles([task("a", "2026-03-28")], true, monday)).toEqual(["Saturday, Mar 28"]);
    expect(titles([task("a", "2026-03-29")], true, monday)).toEqual(["March 29 – April 4"]);
  });

  it("lets a week cross into the next year", () => {
    const december = new Date(2026, 11, 12);
    const got = groups([task("a", "2026-12-27"), task("b", "2027-01-02"), task("c", "2027-01-20")], true, december);
    expect(got.map((g) => g.title)).toEqual(["December 27 – January 2", "January 2027"]);
    expect(got.map((g) => g.showYear)).toEqual([false, false]);
  });

  it("only shows the year on rows in year groups", () => {
    const got = groups([task("a", "2026-12-31"), task("b", "2027-02-03"), task("c", "2028-02-03")]);
    expect(got.map((g) => g.title)).toEqual(["December", "February 2027", "2028"]);
    expect(got.map((g) => g.showYear)).toEqual([false, false, true]);
  });
});
