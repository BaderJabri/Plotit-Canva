import React, { useContext, useEffect } from "react";
import * as fabric from "fabric";
import { AppStateContext } from "../../../hooks/State";
import { MdFlip } from "react-icons/md";
import { GoMoveToTop } from "react-icons/go";
import actionMenuStyles from "./ActionMenu.css";
import clsx from "clsx";

export function ActionMenu(props: {
  visible: boolean;
  dismiss: () => void;
  object: fabric.Object | null;
}) {
  const { dispatch, ...context } = useContext(AppStateContext)!;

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
      if (!(e.target instanceof HTMLElement)) return;
      if (e.target.contains(e.target)) return;
      props.dismiss();
    };
    window.addEventListener("click", dismiss);
    return () => {
      window.removeEventListener("click", dismiss);
    };
  }, [props.visible, props.dismiss]);

  const elementId = props.object?.get("elementId");

  // Todo: Current inconsistencies between canvas selectedId and appState.selectedElementId

  if (!props.visible) return null;
  return (
    <div
      className={clsx(
        actionMenuStyles.coreCanvasActionMenuContainer,
        actionMenuStyles.coreFloatingCard
      )}
      style={{ pointerEvents: "auto" }}
    >
      <div
        className={clsx(actionMenuStyles.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          dispatch({
            type: "FLIP_SELECTED_ELEMENT",
            invertFlipX: true,
            invertFlipY: false,
          });
          props.dismiss();
        }}
      >
        <MdFlip size={32} />
        <div className={clsx(actionMenuStyles.coreCanvasActionMenuButtonLabel)}>
          Flip Horizontally
        </div>
      </div>
      <div
        className={clsx(actionMenuStyles.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          dispatch({
            type: "FLIP_SELECTED_ELEMENT",
            invertFlipX: false,
            invertFlipY: true,
          });
          props.dismiss();
        }}
      >
        <MdFlip
          size={32}
          style={{
            transform: "rotate(90deg)",
          }}
        />
        <div className={clsx(actionMenuStyles.coreCanvasActionMenuButtonLabel)}>
          Flip Vertically
        </div>
      </div>

      <div
        data-disabled={!context.canSendForwards}
        className={clsx(actionMenuStyles.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          dispatch({ type: "SEND_ELEMENT_FORWARDS" });
          props.dismiss();
        }}
      >
        <GoMoveToTop size={32} />
        <div className={clsx(actionMenuStyles.coreCanvasActionMenuButtonLabel)}>
          Bring Forward
        </div>
      </div>
      <div
        data-disabled={!context.canSendBackwards}
        className={clsx(actionMenuStyles.coreCanvasActionMenuButton)}
        onClick={(e) => {
          e.stopPropagation();
          if (!props.object) return;
          dispatch({ type: "SEND_ELEMENT_BACKWARDS" });
          props.dismiss();
        }}
      >
        <GoMoveToTop
          size={32}
          style={{
            transform: "rotate(180deg)",
          }}
        />
        <div className={clsx(actionMenuStyles.coreCanvasActionMenuButtonLabel)}>
          Send Backward
        </div>
      </div>
    </div>
  );
}
