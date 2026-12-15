// app/Dropdown.js
"use client"; // This makes it a Client Component
import { useRouter } from "next/navigation";

export default function SortSelect({ currentParam }) {
  const router = useRouter();

  const handleChange = (event) => {
    const value = event.target.value;

    // Update the search parameter
    const params = new URLSearchParams(window.location.search);
    params.set("sort", value);

    // Push the updated URL
    router.push(`?${params.toString()}`);
  };

  return (
    <select
      value={currentParam}
      onChange={handleChange}
      // Styled in styles/globals.css alongside the search input.
      className="sort-select"
    >
      <option
        value="best"
        style={{
          appearance: "none",
          background: "white",
        }}
      >
        Best match
      </option>
      <option
        value="latest"
        style={{
          appearance: "none",
          background: "white",
        }}
      >
        Latest
      </option>
    </select>
  );
}
