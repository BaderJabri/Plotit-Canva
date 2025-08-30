import { Size } from "../types";

export const createGuid = () => {
  return Math.random().toString(36).substr(2, 9);
};

export const downloadCanvas = (
  canvas: HTMLCanvasElement,
  filename: string,
  dimension: Size
) => {
  const link = document.createElement("a");
  link.download = filename;
  link.href = resizeImage(canvas, dimension);
  link.click();
};

export const resizeImage = (
  canvas: HTMLCanvasElement,
  dimension: Size
): string => {
  const c = document.createElement("canvas");
  c.width = dimension.width;
  c.height = dimension.height;

  c.getContext("2d")?.drawImage(
    canvas,
    0,
    0,
    canvas.width,
    canvas.height,
    0,
    0,
    dimension.width,
    dimension.height
  );

  return c.toDataURL("image/png");
};
