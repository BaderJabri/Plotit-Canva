import React from 'react';
import { Grid } from '@canva/app-ui-kit';

interface PlotThumbnailGridProps {
  plots: Array<{
    plot: {
      data: any[];
      layout: any;
    };
    thumbnail: string;
  }>;
  onSelectPlot: (plot: any, index: number) => void;
  selectedPlotIndex: number | null;
}

const PlotThumbnailGrid: React.FC<PlotThumbnailGridProps> = ({ plots, onSelectPlot, selectedPlotIndex }) => {
  return (
    <Grid columns={3} spacingX="1u" spacingY="1u">
      {plots.map((plot, index) => (
        <div
          key={index}
          onClick={() => onSelectPlot(plot, index)}
          style={{
            cursor: 'pointer',
            opacity: selectedPlotIndex === index ? '100%' : '50%',
            borderRadius: '0.5rem',
            transition: 'opacity 0.3s ease',
            outlineStyle: selectedPlotIndex === index ? 'solid' : 'none',
            outlineWidth: selectedPlotIndex === index ? '0.2rem' : 'none',
            outlineOffset: selectedPlotIndex === index ? '0.2rem' : 'none',
            width: '100%',
          }}
        >
          <div style={{ width: '100%', paddingBottom: '75%', position: 'relative', backgroundColor: '#f0f0f0' }}>
            {plot.thumbnail ? (
              <img
                src={plot.thumbnail}
                alt={`Plot ${index + 1}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
              />
            ) : (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '12px',
                color: '#666',
              }}>
                Thumbnail not available
              </div>
            )}
          </div>
        </div>
      ))}
    </Grid>
  );
};

export default PlotThumbnailGrid;