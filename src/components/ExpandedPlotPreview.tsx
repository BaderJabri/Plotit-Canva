import React, { useState, useEffect } from 'react';
import { Button, Slider, Rows } from '@canva/app-ui-kit';
import { FiMinus, FiPlus } from 'react-icons/fi';
import PlotComponent from './PlotComponent';
import EditPopup from './EditPopup';

interface ExpandedPlotPreviewProps {
  plot: {
    plot: {
      data: any[];
      layout: any;
    };
  };
  onAddToCanvas: (plot: any, zoom: number) => void;
}

const ExpandedPlotPreview: React.FC<ExpandedPlotPreviewProps> = ({ plot, onAddToCanvas }) => {
  const [zoom, setZoom] = useState(100);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [error, setError] = useState<string | null>(null);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [currentPlot, setCurrentPlot] = useState(plot);

  useEffect(() => {
    const updateDimensions = () => {
      const container = document.getElementById('plotPreviewContainer');
      if (container) {
        setDimensions({
          width: container.clientWidth,
          height: container.clientHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    setCurrentPlot(plot);
  }, [plot]);

  const handleScaleChange = (newZoom: number) => {
    setZoom(newZoom);
  };

  const handleAddToCanvas = () => {
    try {
      onAddToCanvas(currentPlot, zoom);
    } catch (err) {
      console.error("Error adding plot to canvas:", err);
      setError("Failed to add plot to canvas");
    }
  };

  const handleEdit = () => {
    setIsEditPopupOpen(true);
  };

  const handleApplyEdit = (updates: any, traceUpdates: any) => {
    const newPlot = {
      ...currentPlot,
      plot: {
        ...currentPlot.plot,
        layout: { ...currentPlot.plot.layout, ...updates },
        data: currentPlot.plot.data.map(trace => ({
          ...trace,
          marker: { ...trace.marker, ...traceUpdates.marker },
          line: { ...trace.line, ...traceUpdates.line },
        })),
      },
    };
    setCurrentPlot(newPlot);
    setIsEditPopupOpen(false);
  };

  return (
    <div style={{ width: '100%', maxWidth: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div id="plotPreviewContainer" style={{ flex: 1, minHeight: 0 }}>
        <PlotComponent
          plotId="plotPreview"
          data={currentPlot.plot.data}
          layout={{
            ...currentPlot.plot.layout,
            autosize: true,
          }}
          width={dimensions.width}
          height={dimensions.height}
        />
      </div>
      
      <div style={{padding: '2px'}}>
      </div>

      <Rows
        align="stretch"
        spacing="3u"
      >
        <Button variant="secondary" onClick={handleEdit}>
          Edit
        </Button>
      </Rows>
      <div style={{padding: '2px'}}>
      </div>
      <Rows
        align="stretch"
        spacing="3u"
      >
        <Button variant="primary" onClick={handleAddToCanvas}>
          Add to design
        </Button>
      </Rows>

      {error && <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>}

      <EditPopup
        isOpen={isEditPopupOpen}
        onClose={() => setIsEditPopupOpen(false)}
        onApply={handleApplyEdit}
        graphProperties={{
          graphType: currentPlot.plot.data[0].type,
          title: currentPlot.plot.layout.title?.text || '',
          titleFont: currentPlot.plot.layout.title?.font || {},
          plotBackgroundColor: currentPlot.plot.layout.plot_bgcolor || '#ffffff',
          paperBackgroundColor: currentPlot.plot.layout.paper_bgcolor || '#ffffff',
          xaxis: currentPlot.plot.layout.xaxis || {},
          yaxis: currentPlot.plot.layout.yaxis || {},
          componentColor: currentPlot.plot.data[0].marker?.color || currentPlot.plot.data[0].line?.color || '#000000',
          componentOpacity: currentPlot.plot.data[0].marker?.opacity || currentPlot.plot.data[0].line?.opacity || 1,
        }}
      />
    </div>
  );
};

export default ExpandedPlotPreview;