"use client";
import { useState } from "react";

/** The map ignores the mouse until it is clicked, so scrolling past it never shows Google's grey message. */
export default function MapFrame() {
  const [active, setActive] = useState(false);
  return (
    <div className="mapf" onMouseLeave={() => setActive(false)}>
      <iframe
        src="https://www.google.com/maps?q=Arquette%20Digital%2C%206th%20Main%20Rd%2C%20Anandnagar%2C%20Hebbal%2C%20Bengaluru%20560032&z=16&output=embed"
        title="Map to Arquette Digital, Hebbal"
        loading="lazy"
        inert={!active}
      />
      {!active && (
        <button type="button" onClick={() => setActive(true)}>
          <span>Use the map</span>
        </button>
      )}
    </div>
  );
}
