export type StoredScheme = "light" | "dark" | null;
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";

export function readStoredScheme(storage?: Storage): StoredScheme {
  try {
    const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store) return null;
    const raw = store.getItem(STORAGE_KEY);
    return raw === "light" || raw === "dark" ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredScheme(value: StoredScheme, storage?: Storage): void {
  try {
    const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store) return;
    if (value === null) {
      store.removeItem(STORAGE_KEY);
    } else {
      store.setItem(STORAGE_KEY, value);
    }
  } catch {
    // Blocked storage still keeps in-memory DOM theme functional.
  }
}

export function resolveEffectiveTheme(stored: StoredScheme): ResolvedTheme {
  return stored ?? "dark";
}

export function resolveNextStoredScheme(currentRendered: ResolvedTheme): ResolvedTheme {
  return currentRendered === "dark" ? "light" : "dark";
}

export function applyColorSchemeDocument(
  stored: StoredScheme,
  doc: Document = document
): ResolvedTheme {
  const effective = resolveEffectiveTheme(stored);
  const meta = doc.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", effective);
  }
  doc.documentElement.classList.toggle("dark", effective === "dark");
  return effective;
}
