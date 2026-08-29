import { PRESETS, getPreset } from "./presets.js";
import { INFO_ROUTES } from "./pageContent.js";

export const RESIZER_ROUTES = PRESETS.map((preset) => ({
  path: `/resizer/${preset.slug}/`,
  presetId: preset.id,
  title: `KbSnap.in - ${preset.exam} ${preset.document} Resizer`,
}));

export function getRouteForPath(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  if (INFO_ROUTES[normalizedPath]) return { path: normalizedPath, ...INFO_ROUTES[normalizedPath] };
  const route = RESIZER_ROUTES.find((item) => item.path.replace(/\/+$/, "") === normalizedPath);
  if (!route) return null;
  return { ...route, preset: getPreset(route.presetId) };
}
