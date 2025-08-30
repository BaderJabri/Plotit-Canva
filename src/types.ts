import { Data, Layout } from "plotly.js";

export interface PlotData {
  plot: {
    data: Data[];
    layout: Partial<Layout>;
  };
}