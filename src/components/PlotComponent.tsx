import React, { useEffect, useRef, useState } from "react";
import Plotly from "plotly.js-dist-min";


interface PlotComponentProps {
  plotId: string;
  data: Plotly.Data[];
  layout: Partial<Plotly.Layout>;
  width?: number;
  height?: number;
}

const PlotComponent: React.FC<PlotComponentProps> = ({ plotId, data, layout, width, height }) => {
  const plotRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (plotRef.current) {
      try {
        const config = {
          displayModeBar: false,
          responsive: true,
        };
        Plotly.newPlot(plotRef.current, data, { ...layout, width, height }, config).catch((err) => {
          console.error("Error plotting:", err);
          setError("Failed to render plot");
        });
      } catch (err) {
        console.error("Error in plot component:", err);
        setError("Failed to render plot");
      }
    }
  }, [data, layout, width, height]);

  if (error) {
    return <div>Error: {error}</div>;
  }

  return <div id={plotId} ref={plotRef} style={{ width: '100%', height: '100%' }} />;
};

export default PlotComponent;