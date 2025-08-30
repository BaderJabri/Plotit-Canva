import React, { useState, useEffect } from "react";
import { addNativeElement } from "@canva/design";
import PlotThumbnailGrid from "./components/PlotThumbnailGrid";
import ExpandedPlotPreview from "./components/ExpandedPlotPreview";
import Plotly from "plotly.js-dist-min";
import { Button } from "@canva/app-ui-kit";
import { Box, Rows } from "@canva/app-ui-kit";


interface AppProps {
  plotsData: any;
  onStartOver: () => void;
}

const App: React.FC<AppProps> = ({ plotsData, onStartOver }) => {
  const [plots, setPlots] = useState<any[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<any | null>(null);
  const [selectedPlotIndex, setSelectedPlotIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (plotsData && plotsData.plots) {
      generateThumbnails(plotsData.plots);
    }
  }, [plotsData]);

  const generateThumbnails = async (plotsArray: any[]) => {
    const plotsWithThumbnails = await Promise.all(
      plotsArray.map(async (plot, index) => {
        try {
          const tempDiv = document.createElement('div');
          tempDiv.style.width = '150px';
          tempDiv.style.height = '150px';
          document.body.appendChild(tempDiv);

          await Plotly.newPlot(tempDiv, plot.plot.data, {
            ...plot.plot.layout,
            width: 150,
            height: 150,
            margin: { l: 20, r: 20, t: 20, b: 20 },
            font: { size: 8 },
          }, { staticPlot: true });

          const thumbnailUrl = await Plotly.toImage(tempDiv, { format: 'png', width: 150, height: 150 });

          document.body.removeChild(tempDiv);

          return { ...plot, thumbnail: thumbnailUrl };
        } catch (err) {
          console.error(`Error generating thumbnail for plot ${index}:`, err);
          return { ...plot, thumbnail: '' };
        }
      })
    );
    setPlots(plotsWithThumbnails);
    
    // Set the first plot as the selected plot by default
    if (plotsWithThumbnails.length > 0) {
      setSelectedPlot(plotsWithThumbnails[0]);
      setSelectedPlotIndex(0);
    }
  };

  const handleSelectPlot = (plot: any, index: number) => {
    setSelectedPlot(plot);
    setSelectedPlotIndex(index);
    setError(null);
  };

  const handleAddToDesign = async (plot: any, zoom: number) => {
    try {
      const plotElement = document.getElementById("plotPreview");
      if (plotElement) {
        const dataUrl = await Plotly.toImage(plotElement, {
          format: "png",
          width: 800 * (zoom / 100),
          height: 600 * (zoom / 100),
        });

        await addNativeElement({
          type: "IMAGE",
          dataUrl,
        });
      } else {
        throw new Error("Plot element not found");
      }
    } catch (err) {
      console.error("Error adding plot to design:", err);
      setError("Failed to add plot to design. Please try again.");
    } 
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "97vh", padding: "1rem" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden"}}>
        <div style={{ flex: 1, minHeight: 0, marginBottom: "1rem" }}>
          {selectedPlot ? (
            <ExpandedPlotPreview plot={selectedPlot} onAddToCanvas={handleAddToDesign} />
          ) : (
            <div>Loading plots...</div>
          )}
          {error && <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>}
        </div>
        <div>
          {/* <h2>Plot Thumbnails</h2> */}
          <PlotThumbnailGrid
            plots={plots}
            onSelectPlot={handleSelectPlot}
            selectedPlotIndex={selectedPlotIndex}
          />
        </div>
        <div style={{ marginTop: "8px" }}>
          <Button
            variant="secondary"
            stretch={true}
            style={{
              maxWidth: "95%",
              marginInline: "auto",
            }}
            onClick={onStartOver}
          >
            Start over
          </Button>
        </div>
      </div>
    </div>
  );
};

export default App;