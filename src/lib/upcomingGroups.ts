import type { Task } from "./models";
import { compareTasksByDateThenTime, formatISODate, isOverdue, parseDateStr } from "./dateTime";

/** a labeled run of tasks on the upcoming screen, showYear adds the year to each row's date */
export interface UpcomingGroup {
  title: string;
  tasks: Task[];
  showYear: boolean;
}

// weeks that get their own header after the per-day ones
const WEEK_GROUPS = 3;

const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toDate(dateStr: string): Date {
  const { y, mo, d } = parseDateStr(dateStr);
  return new Date(y, mo - 1, d);
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

// weeks start on sunday
function weekStart(date: Date): Date {
  return addDays(date, -date.getDay());
}

function weekLabel(start: Date): string {
  const end = addDays(start, 6);
  const endText =
    end.getMonth() === start.getMonth() ? `${end.getDate()}` : `${FULL_MONTHS[end.getMonth()]} ${end.getDate()}`;
  return `${FULL_MONTHS[start.getMonth()]} ${start.getDate()} – ${endText}`;
}

/**
 * every open dated task grouped for the upcoming screen: one overdue group (only when
 * showOverdue), then a header per day for at least the next 7 days, then per week for
 * a few weeks, then per month through the end of next year (next year's carry the year),
 * then per year. same rules as the phone app.
 */
export function upcomingGroups(
  tasks: Task[],
  today: Date,
  showOverdue: boolean,
  isPastDue: (task: Task) => boolean = isOverdue
): UpcomingGroup[] {
  const dated = tasks.filter((t) => !t.completed && !t.deleted && t.date);
  const late = dated.filter(isPastDue);
  const rest = dated.filter((t) => !isPastDue(t));

  const groups: UpcomingGroup[] = [];
  if (showOverdue && late.length > 0) {
    groups.push({ title: "Overdue", tasks: [...late].sort(compareTasksByDateThenTime), showYear: false });
  }

  const todayStr = formatISODate(today);
  const tomorrowStr = formatISODate(addDays(today, 1));
  // day headers run to the end of the week that holds today + 7
  const daysEnd = formatISODate(addDays(weekStart(addDays(today, 7)), 6));
  const weeksEnd = formatISODate(addDays(toDate(daysEnd), WEEK_GROUPS * 7));

  function label(dateStr: string): string {
    const date = toDate(dateStr);
    if (dateStr === todayStr) return "Today";
    if (dateStr === tomorrowStr) return "Tomorrow";
    if (dateStr <= daysEnd) {
      return `${WEEKDAYS[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
    }
    if (dateStr <= weeksEnd) return weekLabel(weekStart(date));
    if (date.getFullYear() === today.getFullYear()) return FULL_MONTHS[date.getMonth()];
    if (date.getFullYear() === today.getFullYear() + 1) return `${FULL_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
    return `${date.getFullYear()}`;
  }

  // sorted by date, so a label never comes back after changing
  for (const task of [...rest].sort(compareTasksByDateThenTime)) {
    const title = label(task.date!);
    const last = groups[groups.length - 1];
    if (last && last.title === title && title !== "Overdue") {
      last.tasks.push(task);
    } else {
      groups.push({ title, tasks: [task], showYear: toDate(task.date!).getFullYear() > today.getFullYear() + 1 });
    }
  }
  return groups;
}
