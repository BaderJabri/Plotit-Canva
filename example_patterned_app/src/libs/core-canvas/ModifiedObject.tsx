import * as fabric from "fabric";
import { EditorElement } from "../../hooks/CreateTabState";

export class ModifiedObject {
  constructor(
    private canvas: fabric.Canvas,
    private updateElementProperties: (
      id: string,
      properties: Partial<EditorElement>,
      setSelection?: boolean,
    ) => void,
  ) {
    this.bindFuntions();
  }

  bindFuntions() {
    this.onModified = this.onModified.bind(this);
  }

  initEvents() {
    this.canvas.on("object:modified", this.onModified);
  }

  disposeEvents() {
    this.canvas.off("object:modified", this.onModified);
  }

  onModified() {
    const selectedObject = this.canvas.getActiveObject();
    const id = selectedObject?.get("elementId");
    if (!id || !selectedObject) return;
    this.updateElementProperties(
      id,
      {
        position: {
          top: selectedObject.top ?? 1,
          left: selectedObject.left ?? 1,
        },
        size: {
          width:
            (selectedObject.width ?? 1) * (selectedObject.scaleX ?? 1) ?? 1,
          height:
            (selectedObject.height ?? 1) * (selectedObject.scaleY ?? 1) ?? 1,
        },
        rotation: selectedObject.angle ?? 0,
      },
      true,
    );
    // ... modified handling code ...
  }
}
