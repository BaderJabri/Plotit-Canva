import { Placements, Size, offset } from "../Engine/types";

export const CONFIG = {
  SNAPPING_ENABLED: true,
  SNAPPING_DISTANCE: 10,
  SNAPPING_GUIDELINES_COLOR: "rgba(255,0,241,1)",
  MAX_REPEAT_CANVAS_RESOLUTION: {
    width: 10000,
    height: 10000,
  },
  MIN_REPEAT_CANVAS_RESOLUTION: {
    width: 100,
    height: 100,
  },
  STARTING_REPEAT_CANVAS_RESOLUTION: {
    width: 310,
    height: 300,
  } as Size,
  STARTING_CORE_CANVAS_SIZE: {
    x: 300,
    y: 300,
  },
  TILABLE_FINAL_RESOLUTION: {
    width: 1024,
    height: 1024,
  },
};
export const TILABLE_CANVAS_CONSTANTS = {
  zoom: 1,
  pan: {
    x: 0,
    y: 0,
  },
  previewZoom: 1,
  parentZoom: 1,
};

// Top Google Fonts
export const FONT_FAMILY = [
  "Open Sans",
  "Pixelify Sans",
  "Lato",
  "Roboto",
  "Montserrat",
  "Raleway",
] as const;

export const FONT_SIZES = [
  10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 80, 88, 96,
] as const;
export const PLACEMENTS: Placements[] = ["full-drop", "half-drop", "brick"];
