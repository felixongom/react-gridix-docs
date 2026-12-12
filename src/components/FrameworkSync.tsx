"use client";
// Placed on the pages of one framework: opening such a page switches the React / Vue switch to that framework,
// so the sidebar and the install command match the page you are reading.
import { useEffect } from "react";
import type { FrameworkId } from "../lib/frameworks";
import { setFramework } from "../lib/framework";

export function FrameworkSync({ id }: { id: FrameworkId }) {
  useEffect(() => {
    setFramework(id);
  }, [id]);
  return null;
}
