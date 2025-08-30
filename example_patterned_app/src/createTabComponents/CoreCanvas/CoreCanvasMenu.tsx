import React, { useContext, useEffect, useState } from "react";
import * as fabric from "fabric";
import { useForceUpdate } from "../../hooks/useForceUpdate";
import { AppStateContext } from "../../hooks/CreateTabState";

type CoreCanvasMenuProps = {
  canvas: fabric.Canvas | null;
  children: (object: fabric.Object) => React.ReactNode;
  onChangeSelection: () => void;
  actionMenu: React.ReactNode | null;
  positionX: "center";
  positionY: "top";
  offsetX: number;
  offsetY: number;
};

export const CoreCanvasMenu = (props: CoreCanvasMenuProps) => {
  const [visible, setVisible] = useState(false);
  const forceUpdate = useForceUpdate();
  const appContext = useContext(AppStateContext)!;
  useEffect(() => {
    const canvas = props.canvas;
    if (!canvas) {
      return;
    }

    canvas.on("selection:created", (e) => {
      const selectedElement = (e.selected[0] as any).elementId;
      props.onChangeSelection();
      appContext.appState.selectedElementId = selectedElement;
    });
    canvas.on("selection:updated", (e) => {
      const selectedElement = (e.selected[0] as any).elementId;
      props.onChangeSelection();
      appContext.appState.selectedElementId = selectedElement;
    });
    canvas.on("selection:cleared", props.onChangeSelection);

    canvas.on("selection:created", showDeleteButton);
    canvas.on("selection:created", forceUpdate);
    canvas.on("selection:updated", forceUpdate);
    canvas.on("selection:cleared", hideDeleteButton);
    function hideDeleteButton() {
      setVisible(false);
    }
    function showDeleteButton() {
      setVisible(true);
    }

    function checkStatusOnMouseDown() {
      if (!canvas?.getActiveObject()) {
        setVisible(false);
      } else {
        setVisible(true);
      }
    }
    canvas.on("mouse:down", checkStatusOnMouseDown);

    canvas.on("object:modified", showDeleteButton);
    canvas.on("object:scaling", hideDeleteButton);
    canvas.on("object:moving", hideDeleteButton);
    canvas.on("object:rotating", hideDeleteButton);

    return () => {
      canvas.off("selection:created", props.onChangeSelection);
      canvas.off("selection:updated", props.onChangeSelection);
      canvas.off("selection:cleared", props.onChangeSelection);

      canvas.off("selection:created", showDeleteButton);
      canvas.off("selection:created", forceUpdate);
      canvas.off("selection:updated", forceUpdate);
      canvas.off("selection:cleared", hideDeleteButton);

      canvas.off("mouse:down", checkStatusOnMouseDown);

      canvas.off("object:modified", showDeleteButton);
      canvas.off("object:scaling", hideDeleteButton);
      canvas.off("object:moving", hideDeleteButton);
      canvas.off("object:rotating", hideDeleteButton);
    };
  }, [props.canvas, visible, forceUpdate, props.onChangeSelection]);

  const activeObject = props.canvas?.getActiveObject();
  if (!visible || !activeObject) return null;

  const boundingRect = activeObject.getBoundingRect();
  const bottom = boundingRect.top + boundingRect.height;
  /*TODO: Position to update top & left action menu*/
  const position = {
    left: boundingRect.left + boundingRect.width / 2 + props.offsetX,
    top: boundingRect.top + props.offsetY / 2,
  };
  if (bottom < 100) {
    position.top = boundingRect.top + boundingRect.height - props.offsetY;
  }

  forceMenuInCoreCanvas(position, appContext.appState.patternOffset, {
    top: 20,
    left: 65,
    right: 55,
    bottom: 0,
  });

  return (
    <div
      className=""
      style={{
        position: "absolute",
        top: `calc(${position.top}px - 4px)`,
        left: position.left,
        transform: `translate(-50%, -50%))`,
        pointerEvents: "none",
        display: visible ? "block" : "none",
      }}
    >
      {props.children(activeObject)}
      {props.actionMenu}
    </div>
  );
};

function forceMenuInCoreCanvas(
  position: { top: number; left: number },
  canvasSize: { x: number; y: number },
  offesets: { top: number; left: number; right: number; bottom: number },
) {
  if (position.top < 0) {
    position.top = offesets.top;
  }
  if (position.top > canvasSize.y) {
    position.top = canvasSize.y - offesets.bottom;
  }
  if (position.left < 60) {
    position.left = offesets.left;
  }
  if (position.left > canvasSize.x - 60) {
    position.left = canvasSize.x - offesets.right;
  }
}
