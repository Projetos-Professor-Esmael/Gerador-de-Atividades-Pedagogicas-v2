import { loadStr, saveStr } from "./storage";

const HIDE_KEY = "hideFeedback";

export function shouldAskFeedback(): boolean {
  return loadStr(HIDE_KEY, "") !== "1";
}

export function hideFeedbackForever(): void {
  saveStr(HIDE_KEY, "1");
}

export function askFeedback(): void {
  if (!shouldAskFeedback()) return;
  window.dispatchEvent(new CustomEvent("cp:ask-feedback"));
}
