import { useState } from "react";
import { loadJSON, saveJSON } from "./storage";
import type { IdMeta } from "./pdf";

export function useIdMeta(): readonly [IdMeta, (m: IdMeta) => void] {
  const [meta, setMetaState] = useState<IdMeta>(() =>
    loadJSON<IdMeta>("id", { institution: "", professor: "", tema: "" })
  );
  const setMeta = (m: IdMeta) => {
    setMetaState(m);
    saveJSON("id", m);
  };
  return [meta, setMeta] as const;
}
