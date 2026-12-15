import { getSingerResume, type ResumeEntry } from "../../../lib/data";
import PhotoCarousel, { type Photo } from "./PhotoCarousel";

// Stage photos, newest first. The older ones are the photos from the singer
// page's earlier (2014–2020) carousel; Papageno, Ottone and Edward are from
// the full-size originals in the photo archive, resized to 1600px, and the
// Pirate King is still the 700×465 copy that page served. The carousel crops
// every photo to 3:2 so captions don't jump between slides.
const PHOTOS: Photo[] = [
  {
    src: "/images/singer/tosca.jpg",
    width: 2048,
    height: 1536,
    alt: "Jordan as Angelotti in a ragged brown coat, sprawled on the altar steps of a church set, with Castel Sant’Angelo painted behind him.",
    caption: (
      <>
        Angelotti in <i>Tosca</i>, Cinnabar Theater/Pocket Opera, 2023
      </>
    ),
  },
  {
    src: "/images/singer/pirate-king.jpg",
    width: 700,
    height: 465,
    alt: "Jordan as the Pirate King in a red coat and skull-and-crossbones hat, between two other cast members on a seaside set.",
    caption: (
      <>
        Pirate King in <i>Pirates of Penzance</i>, Lyric Theatre San Jose, 2012
      </>
    ),
    credit: "Bob March",
  },
  {
    src: "/images/singer/edward.jpg",
    width: 1600,
    height: 1064,
    alt: "Jordan as Edward, seated in dim amber light, looking down.",
    caption: (
      <>
        Edward in <i>The Witching Hour and a Half</i>, Miscreant’s Cabaret, 2009
      </>
    ),
    credit: "Cody Giannotti",
  },
  {
    src: "/images/singer/papageno.jpg",
    width: 1600,
    height: 1070,
    alt: "Jordan as Papageno in a coat of bright feathers and an eggshell cap, sitting cross-legged behind a small chest on a dark stage.",
    caption: (
      <>
        Papageno in <i>Die Zauberflöte</i>, San Francisco State University, 2005
      </>
    ),
  },
  {
    src: "/images/singer/ottone.jpg",
    width: 1600,
    height: 1070,
    alt: "Jordan as Ottone in a waistcoat and tie, shouting as a pillow flies past in a blur, in front of a red curtain.",
    caption: (
      <>
        Ottone in <i>L’Incoronazione di Poppea</i>, San Francisco State
        University, 2005
      </>
    ),
  },
];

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
      <PhotoCarousel photos={PHOTOS} />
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
