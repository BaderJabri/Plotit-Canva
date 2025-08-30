import * as fabric from "fabric";
// @ts-ignore
import { AppStateContext } from "../../hooks/CreateTabState";
import { useContext, useEffect } from "react";
import { MdFlip } from "react-icons/md";
import { GoMoveToTop } from "react-icons/go";
import React from "react";
import clsx from "clsx";
import customStyle from "styles/custom.css";

export function ActionMenu(props: {
  visible: boolean;
  dismiss: () => void;
  object: fabric.Object | null;
}) {
  const context = useContext(AppStateContext)!;

  // should dismiss on click outside
  // Strategy: Add click listener to window, check if click is inside the box
  // window.addEventListener('click', function (e) {
  //     if (document.getElementById('clickbox').contains(e.target)) {
  //         // Clicked in box
  //     } else {
  //         // Clicked outside the box
  //     }
  // });

  useEffect(() => {
    if (!props.visible) return;
    const dismiss = (e: MouseEvent) => {
      if (!e.target) return;
      // @ts-ignore
      if (!(e.target instanceof HTMLElement)) return;
      // @ts-ignore
      if (e.target.contains(e.target)) return;
      props.dismiss();
    };
    // @ts-ignore
    window.addEventListener("click", dismiss);
    return () => {
      // @ts-ignore
      window.removeEventListener("click", dismiss);
    };
  }, [props.visible, props.dismiss]);

  const elementId = props.object?.get("elementId");

  if (!props.visible) return null;
  return (
    <div
      className={clsx(
        customStyle.coreCanvasActionMenuContainer,
        customStyle.coreFloatingCard,
      )}
      style={{ pointerEvents: "auto" }}
    >
      <div
        className={clsx(customStyle.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          context.toggleFlipX(elementId);
          props.dismiss();
        }}
      >
        <MdFlip size={32} />
        <div className={clsx(customStyle.coreCanvasActionMenuButtonLabel)}>
          Flip Horizontally
        </div>
      </div>
      <div
        className={clsx(customStyle.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          context.toggleFlipY(elementId);
          props.dismiss();
        }}
      >
        <MdFlip
          size={32}
          style={{
            transform: "rotate(90deg)",
          }}
        />
        <div className={clsx(customStyle.coreCanvasActionMenuButtonLabel)}>
          Flip Vertically
        </div>
      </div>

      <div
        data-disabled={!context.canSendForwards(elementId)}
        className={clsx(customStyle.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          if (context.canSendForwards(elementId))
            context.sendElementForwards(elementId);
          props.dismiss();
        }}
      >
        <GoMoveToTop size={32} />
        <div className={clsx(customStyle.coreCanvasActionMenuButtonLabel)}>
          Bring forward
        </div>
      </div>
      <div
        data-disabled={!context.canSendBackwards(elementId)}
        className={clsx(customStyle.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          if (context.canSendBackwards(elementId))
            context.sendElementBackwards(elementId);
          props.dismiss();
        }}
      >
        <GoMoveToTop
          size={32}
          style={{
            transform: "rotate(180deg)",
          }}
        />
        <div className={clsx(customStyle.coreCanvasActionMenuButtonLabel)}>
          Send backward
        </div>
      </div>
    </div>
  );
}
