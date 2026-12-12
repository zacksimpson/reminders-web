import { describe, expect, it } from "vitest";
import type { ReminderList } from "./models";
import { listEntries } from "./listEntries";

const list = (id: string, order: number): ReminderList => ({
  id, title: id, createdAt: 0, order, updatedAt: 0, deleted: false,
});
const lists = [list("inbox", 0), list("work", 1), list("home", 2)];
const ids = (order: string[] | undefined, l = lists) => listEntries(l, order).map((e) => e.id);

describe("listEntries", () => {
  it("sits under inbox by default", () => {
    expect(ids(undefined)).toEqual(["inbox", "upcoming", "work", "home"]);
    expect(ids(["inbox", "work", "home"])).toEqual(["inbox", "upcoming", "work", "home"]);
  });

  it("sits under inbox even when inbox moved", () => {
    expect(ids(["work", "inbox", "home"])).toEqual(["work", "inbox", "upcoming", "home"]);
  });

  it("is first by default when there is no inbox", () => {
    expect(ids(undefined, [list("work", 0)])).toEqual(["upcoming", "work"]);
  });

  it("follows its place in the saved order", () => {
    expect(ids(["inbox", "work", "upcoming", "home"])).toEqual(["inbox", "work", "upcoming", "home"]);
    expect(ids(["upcoming", "inbox", "work", "home"])).toEqual(["upcoming", "inbox", "work", "home"]);
    expect(ids(["inbox", "work", "home", "upcoming"])).toEqual(["inbox", "work", "home", "upcoming"]);
  });

  it("puts lists missing from the order after the listed ones", () => {
    expect(ids(["inbox", "upcoming"])).toEqual(["inbox", "upcoming", "work", "home"]);
  });

  it("skips deleted lists in the order", () => {
    expect(ids(["gone", "inbox", "upcoming", "work", "home"])).toEqual(["inbox", "upcoming", "work", "home"]);
  });
});
