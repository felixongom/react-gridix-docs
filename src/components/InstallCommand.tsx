"use client";
// The "npm install" line with a copy button. It follows the framework switch (react-gridix now; vue-gridix when Vue ships).
import { useState } from "react";
import { FRAMEWORKS } from "../lib/frameworks";
import { useFramework } from "../lib/framework";

export function InstallCommand() {
  const id = useFramework();
  const [done, setDone] = useState(false);
  const cmd = (FRAMEWORKS.find((f) => f.id === id) ?? FRAMEWORKS[0]).install;
  return (
    <span className="install">
      <code>{cmd}</code>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(cmd).then(() => {
            setDone(true);
            window.setTimeout(() => setDone(false), 1500);
          });
        }}
      >
        {done ? "Copied" : "Copy"}
      </button>
    </span>
  );
}
