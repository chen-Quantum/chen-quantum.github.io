/** Compare calendar dates in the event's local timezone, including the full event day. */
export function isUpcomingEvent(
  event: { status: "upcoming" | "past"; date: Date; dateConfirmed: boolean },
  now = new Date(),
) {
  if (event.status !== "upcoming" || !event.dateConfirmed) return false;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return event.date.toISOString().slice(0, 10) >= today;
}
export function eventAnnouncementLabel(
  status: "confirmed" | "save-the-date" | "planned",
) {
  return status === "save-the-date"
    ? "Save the date"
    : status === "planned"
      ? "Planned"
      : "Upcoming";
}

// A Journal Club meeting and a QTC seminar belong to different series.
// A provisional date alone is not evidence that a meeting took place.
export function latestCommunityEvents(
  events: import("astro:content").CollectionEntry<"communityEvents">[],
) {
  const archive = events
    .filter(({ data }) =>
      data.status === "past" && data.dateConfirmed && data.announcementStatus === "confirmed"
    )
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const seminar = archive.find(({ data }) =>
    data.partners.includes("QTC") && !/journal club/i.test(data.title)
  );
  const club = archive.find(({ data }) => /journal club/i.test(data.title));
  return [seminar, club].filter((entry) => entry !== undefined);
}
