import { getSingerResume, type ResumeEntry } from "../../../lib/data";

export const metadata = {
  title: "Singer Resume",
};

// Rebuilt daily, so a show moves from "Upcoming" into the table once its run
// is over.
export const revalidate = 86400;

export default function Page() {
  const resume = getSingerResume().sort((a, b) =>
    a.start_date > b.start_date ? -1 : 1,
  );
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = resume.filter((show) => show.end_date >= today).reverse();
  const past = resume.filter((show) => show.end_date < today);

  return (
    <div className="markdown">
      <h1>Singer Resume</h1>
      {upcoming.length > 0 && (
        <>
          <h2>Upcoming</h2>
          {upcoming.map((show) => (
            <div key={show.id} className="upcoming-show">
              <p className="upcoming-title">
                {show.character} in <i>{show.title}</i>
                {show.sung_in_translation ? "*" : ""}
              </p>
              <p className="upcoming-details">
                {show.company} · {formatRun(show)}
                {show.ticket_url != null && (
                  <>
                    {" · "}
                    <a href={show.ticket_url}>Details</a>
                  </>
                )}
              </p>
            </div>
          ))}
          <h2>Past</h2>
        </>
      )}
      <table className="resume">
        <thead>
          <tr>
            <th className="role">Role</th>
            <th className="title">Title</th>
            <th className="company">Company</th>
            <th className="year">Year</th>
          </tr>
        </thead>
        <tbody>
          {past.map((show) => {
            return (
              <tr key={show.id}>
                <td className="role">{show.character}</td>
                <td className="title">
                  <i>{show.title}</i>
                  {show.sung_in_translation ? "*" : ""}
                </td>
                <td className="company">{show.company}</td>
                <td className="year">{show.start_date.slice(0, 4)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="resume-note">* Sung in translation</p>
    </div>
  );
}

// "March 12–27, 2027", "February 26 – March 7, 2027" or "May 11, 2027". The
// dates are calendar days, so format them in UTC to keep them from shifting.
function formatRun(show: ResumeEntry): string {
  const start = new Date(show.start_date);
  const end = new Date(show.end_date);
  const month = (d: Date) =>
    d.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  const day = (d: Date) => d.getUTCDate();
  const year = end.getUTCFullYear();
  if (show.start_date === show.end_date) {
    return `${month(start)} ${day(start)}, ${year}`;
  }
  if (start.getUTCFullYear() !== year) {
    return `${month(start)} ${day(start)}, ${start.getUTCFullYear()} – ${month(end)} ${day(end)}, ${year}`;
  }
  if (start.getUTCMonth() === end.getUTCMonth()) {
    return `${month(start)} ${day(start)}–${day(end)}, ${year}`;
  }
  return `${month(start)} ${day(start)} – ${month(end)} ${day(end)}, ${year}`;
}
