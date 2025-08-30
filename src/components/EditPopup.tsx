import React, { useState, useEffect } from 'react';
import { Layout } from 'plotly.js';
import { Flyout, Button, Box } from '@canva/app-ui-kit';

interface EditPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (updates: Partial<Layout>, traceUpdates: any) => void;
  graphProperties: any;
}

const EditPopup: React.FC<EditPopupProps> = ({ isOpen, onClose, onApply, graphProperties }) => {
  const [title, setTitle] = useState(graphProperties.title || '');
  const [titleSize, setTitleSize] = useState(graphProperties.titleFont?.size || 17);
  const [titleColor, setTitleColor] = useState(graphProperties.titleFont?.color || '#000000');
  const [plotBackgroundColor, setPlotBackgroundColor] = useState(graphProperties.plotBackgroundColor || '#CED4DD');
  const [paperBackgroundColor, setPaperBackgroundColor] = useState(graphProperties.paperBackgroundColor || '#ffffff');
  const [componentColor, setComponentColor] = useState(graphProperties.componentColor || '#5963E1');
  const [componentOpacity, setComponentOpacity] = useState(graphProperties.componentOpacity !== undefined ? graphProperties.componentOpacity : 1);
  const [isPlotBackgroundClear, setIsPlotBackgroundClear] = useState(false);
  const [isGraphBackgroundClear, setIsGraphBackgroundClear] = useState(false);

  const [xAxisTitle, setXAxisTitle] = useState(graphProperties.xaxis?.title?.text || '');
  const [xAxisTitleSize, setXAxisTitleSize] = useState(graphProperties.xaxis?.title?.font?.size || 14);
  const [xAxisTitleColor, setXAxisTitleColor] = useState(graphProperties.xaxis?.title?.font?.color || '#000000');
  const [yAxisTitle, setYAxisTitle] = useState(graphProperties.yaxis?.title?.text || '');
  const [yAxisTitleSize, setYAxisTitleSize] = useState(graphProperties.yaxis?.title?.font?.size || 14);
  const [yAxisTitleColor, setYAxisTitleColor] = useState(graphProperties.yaxis?.title?.font?.color || '#000000');

  useEffect(() => {
    setTitle(graphProperties.title || '');
    setTitleSize(graphProperties.titleFont?.size || 18);
    setTitleColor(graphProperties.titleFont?.color || '#000000');
    setPlotBackgroundColor(graphProperties.plotBackgroundColor || '#CED4DD');
    setPaperBackgroundColor(graphProperties.paperBackgroundColor || '#ffffff');
    setComponentColor(graphProperties.componentColor || '#5963E1');
    setComponentOpacity(graphProperties.componentOpacity !== undefined ? graphProperties.componentOpacity : 1);
    setIsPlotBackgroundClear(false);
    setIsGraphBackgroundClear(false);
    setXAxisTitle(graphProperties.xaxis?.title?.text || '');
    setXAxisTitleSize(graphProperties.xaxis?.title?.font?.size || 14);
    setXAxisTitleColor(graphProperties.xaxis?.title?.font?.color || '#000000');
    setYAxisTitle(graphProperties.yaxis?.title?.text || '');
    setYAxisTitleSize(graphProperties.yaxis?.title?.font?.size || 14);
    setYAxisTitleColor(graphProperties.yaxis?.title?.font?.color || '#000000');
  }, [graphProperties]);

  const handleApply = () => {
    const updates: Partial<Layout> = {
      title: {
        text: title,
        font: {
          size: titleSize,
          color: titleColor,
        },
      },
      plot_bgcolor: isPlotBackgroundClear ? 'rgba(0,0,0,0)' : plotBackgroundColor,
      paper_bgcolor: isGraphBackgroundClear ? 'rgba(0,0,0,0)' : paperBackgroundColor,
    };

    if (graphProperties.graphType !== 'pie') {
      updates.xaxis = {
        ...graphProperties.xaxis,
        title: {
          text: xAxisTitle,
          font: {
            size: xAxisTitleSize,
            color: xAxisTitleColor,
          },
        },
      };
      updates.yaxis = {
        ...graphProperties.yaxis,
        title: {
          text: yAxisTitle,
          font: {
            size: yAxisTitleSize,
            color: yAxisTitleColor,
          },
        },
      };
    }

    const traceUpdates = {
      marker: {
        color: componentColor,
        opacity: componentOpacity,
      },
      line: {
        color: componentColor,
        opacity: componentOpacity,
      },
    };

    onApply(updates, traceUpdates);
    onClose();
  };

  const renderContent = () => (
    <div>
      <div style={{margin:'0.5rem'}}>
        <label>Title: </label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} style={{width: '100%'}} />
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>Title Size: </label>
        <input type="number" value={titleSize} onChange={(e) => setTitleSize(Number(e.target.value))} style={{width: '100%'}} />
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>Title Color: </label>
        <br/>
        <input type="color" value={titleColor} onChange={(e) => setTitleColor(e.target.value)} />
      </div>
      {graphProperties.graphType !== 'pie' && (
        <>
          <div style={{margin:'0.5rem'}}>
            <label>X-Axis Title: </label>
            <input type="text" value={xAxisTitle} onChange={(e) => setXAxisTitle(e.target.value)} style={{width: '100%'}}/>
          </div>
          <div style={{margin:'0.5rem'}}>
            <label>X-Axis Title Size: </label>
            <input type="number" value={xAxisTitleSize} onChange={(e) => setXAxisTitleSize(Number(e.target.value))} style={{width: '100%'}} />
          </div>
          <div style={{margin:'0.5rem'}}>
            <label>X-Axis Title Color: </label>
            <br/>
            <input type="color" value={xAxisTitleColor} onChange={(e) => setXAxisTitleColor(e.target.value)} />
          </div>
          <div style={{margin:'0.5rem'}}>
            <label>Y-Axis Title: </label>
            <input type="text" value={yAxisTitle} onChange={(e) => setYAxisTitle(e.target.value)} style={{width: '100%'}} />
          </div>
          <div style={{margin:'0.5rem'}}>
            <label>Y-Axis Title Size: </label>
            <input type="number" value={yAxisTitleSize} onChange={(e) => setYAxisTitleSize(Number(e.target.value))} style={{width: '100%'}} />
          </div>
          <div style={{margin:'0.5rem'}}>
            <label>Y-Axis Title Color: </label>
            <br/>
            <input type="color" value={yAxisTitleColor} onChange={(e) => setYAxisTitleColor(e.target.value)} />
          </div>
        </>
      )}
      <div style={{margin:'0.5rem'}}>
        <label>Plot Area Background Color: </label>
        <br/>
        <input type="color" value={plotBackgroundColor} onChange={(e) => setPlotBackgroundColor(e.target.value)} disabled={isPlotBackgroundClear} />
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>
          <input
            type="checkbox"
            checked={isPlotBackgroundClear}
            onChange={(e) => setIsPlotBackgroundClear(e.target.checked)}
          />
          Clear Plot Area Background
        </label>
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>Graph Background Color: </label>
        <br/>
        <input type="color" value={paperBackgroundColor} onChange={(e) => setPaperBackgroundColor(e.target.value)} disabled={isGraphBackgroundClear} />
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>
          <input
            type="checkbox"
            checked={isGraphBackgroundClear}
            onChange={(e) => setIsGraphBackgroundClear(e.target.checked)}
          />
          Clear Graph Background
        </label>
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>Component Color:</label>
        <br/>
        <input type="color" value={componentColor} onChange={(e) => setComponentColor(e.target.value)} />
      </div>
      <div style={{margin:'0.5rem'}}>
        <label>Component Opacity:</label>
        <br/>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={componentOpacity}
          onChange={(e) => setComponentOpacity(Number(e.target.value))}
          style={{ width: '100%' }} // Adjust the width as needed
        />
      </div>
    </div>
  );

  return (
    <Flyout
      open={isOpen}
      onRequestClose={onClose}
      placement="top-center"
      width="32u"
      title="Edit Graph"
      trigger={<div />} // Add an empty trigger element
      footer={
        <Box padding="2u" justifyContent='center' alignItems='center'>
          <Button onClick={handleApply} variant="primary" alignment='center' >
            Apply
          </Button>
          <Button onClick={onClose} variant="secondary" alignment='center' >
            Cancel
          </Button>
        </Box>
      }
    >
      <Box padding="2u">
        {renderContent()}
      </Box>
    </Flyout>
  );
};

export default EditPopup;
