import React, { useCallback, useReducer, useState } from "react";
import { createGuid } from "../libs/utils";
import * as fabric from "fabric";
import { Placements as Placement, Position, Size, offset } from "../types";

export type EditorElement = {
  id: string;
  imgElement: HTMLImageElement | null;
  fabricObject?: fabric.Object;
  rotation: number;
  size: Size;
  position: Position;
  flipX: boolean;
  flipY: boolean;
  type: "rect" | "circle" | "image";
  color: string;
  opacity: number;
};
export const PLACEMENTS: Placement[] = ["full-drop", "half-drop", "brick"];

export type AppState = {
  elements: EditorElement[];
  selectedElementId: string | null;
  backgroundColor: string;
  patternOffset: offset;
  placement: Placement;
  debug: boolean;
  maxLimitOfObjectSize: number;
};

function useInitialState() {
  const [appState, setAppState] = useState<AppState>({
    elements: [],
    selectedElementId: null,
    backgroundColor: "#ffffff",
    patternOffset: {
      x: 300,
      y: 300,
    },
    placement: "full-drop",
    debug: false,
    maxLimitOfObjectSize: 1,
  });
  return { appState, setAppState };
}

type UndoRedoState = {
  past: AppState[];
  present: AppState;
  future: AppState[];
};

type Action =
  | { type: "SET"; newState: AppState }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "ADD_ELEMENT"; element: EditorElement }
  | { type: "DELETE_ELEMENT"; id: string }
  | {
      type: "REORDER_ELEMENTS";
      elements: EditorElement[];
      selectedElement: string;
    }
  | { type: "SELECT_ELEMENT"; id: string };

function undoRedoReducer(state: UndoRedoState, action: Action): UndoRedoState {
  switch (action.type) {
    case "UNDO":
      const [newPresent, ...newPast] = state.past;
      return {
        past: newPast,
        present: newPresent,
        future: [state.present, ...state.future],
      };
    case "REDO":
      const [nextPresent, ...newFuture] = state.future;
      return {
        past: [state.present, ...state.past],
        present: nextPresent,
        future: newFuture,
      };
    case "SET":
      return {
        past: [state.present, ...state.past],
        present: action.newState,
        future: [],
      };
    case "ADD_ELEMENT":
      return {
        past: [state.present, ...state.past],
        present: {
          ...state.present,
          elements: [...state.present.elements, action.element],
          selectedElementId: action.element.id,
        },
        future: [],
      };
    case "DELETE_ELEMENT":
      return {
        past: [state.present, ...state.past],
        present: {
          ...state.present,
          elements: state.present.elements.filter((e) => e.id !== action.id),
        },
        future: [],
      };

    case "REORDER_ELEMENTS":
      return {
        past: [state.present, ...state.past],
        present: {
          ...state.present,
          elements: action.elements,
          selectedElementId: action.selectedElement,
        },
        future: [],
      };

    case "SELECT_ELEMENT":
      return {
        past: [state.present, ...state.past],
        present: {
          ...state.present,
          selectedElementId: action.id,
        },
        future: [],
      };

    default:
      return state;
  }
}

function useUndoRedoState(): {
  appState: AppState;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  setAppState: (state: AppState) => void;
  addElement: (element: EditorElement) => void;
  deleteElement: (id: string) => void;
  reorderElements: (
    elements: EditorElement[],
    selectedElementId: string
  ) => void;
} {
  const initialState: UndoRedoState = {
    past: [],
    present: {
      elements: [],
      selectedElementId: null,
      backgroundColor: "#ffffff",
      patternOffset: {
        x: 300,
        y: 300,
      },
      placement: "full-drop",
      debug: false,
      maxLimitOfObjectSize: 1,
    },
    future: [],
  };

  const [state, dispatch] = useReducer(undoRedoReducer, initialState);

  const canUndo = state.past.length !== 0;
  const canRedo = state.future.length !== 0;

  const undo = useCallback(() => {
    if (canUndo) {
      dispatch({ type: "UNDO" });
    }
  }, [canUndo]);

  const redo = useCallback(() => {
    if (canRedo) {
      dispatch({ type: "REDO" });
    }
  }, [canRedo]);

  const setAppState = useCallback((newState: AppState) => {
    dispatch({ type: "SET", newState });
  }, []);

  const addElement = useCallback((element: EditorElement) => {
    dispatch({ type: "ADD_ELEMENT", element });
  }, []);
  const deleteElement = useCallback((id: string) => {
    dispatch({ type: "DELETE_ELEMENT", id });
  }, []);

  const reorderElements = useCallback(
    (elements: EditorElement[], selectedElementId: string) => {
      dispatch({
        type: "REORDER_ELEMENTS",
        elements,
        selectedElement: selectedElementId,
      });
    },
    []
  );

  return {
    undo,
    redo,
    canUndo,
    canRedo,
    setAppState,
    addElement,
    deleteElement,
    appState: state.present,
    reorderElements,
  };
}

// function useUndoRedoState() {
//     const [states, setStates] = useState<AppState[]>([{
//         elements: [],
//         selectedElementId: null,
//         backgroundColor: "#ffffff",
//         patternOffset: {
//             x: 300,
//             y: 300,
//         },
//         placement: 'full-drop',
//         debug: false,
//         maxLimitOfObjectSize: 1,
//     }])
//     const [index, setIndex] = useState<number>(0)

//     const undo = useCallback(() => {
//         setIndex((index) => Math.max(index - 1, 0))
//     }, [])
//     const redo = useCallback(() => {
//         if (index < states.length - 1) {
//             setIndex(index + 1)
//         }
//     }, [index, states.length])

//     const canRedo = index < states.length - 1;
//     const canUndo = index > 0;
//     const appState = states[index];
//     const setAppState = useCallback((state: AppState) => {
//         setStates((states) => {
//             const newStates = [...states.slice(0, index + 1), state];
//             setIndex(newStates.length - 1);
//             return newStates;
//         })
//     }
//         , [index])

//     return { undo, redo, canUndo, canRedo, setAppState, appState }

// }

export function useAppState() {
  const {
    appState,
    setAppState,
    addElement,
    deleteElement,
    canRedo,
    canUndo,
    undo,
    redo,
    reorderElements,
  } = useUndoRedoState();

  const addRect = useCallback(() => {
    const newElement: EditorElement = {
      id: createGuid(),
      imgElement: null,
      size: {
        width: 40,
        height: 40,
      },
      position: {
        top: 100,
        left: 100,
      },
      flipX: false,
      flipY: false,
      rotation: 0,
      type: "rect",
      color: "#FF5C5C",
      opacity: 1,
    };
    addElement(newElement);
  }, [addElement]);

  const addCircle = useCallback(() => {
    const newElement: EditorElement = {
      id: createGuid(),
      imgElement: null,
      size: {
        width: 40,
        height: 40,
      },
      position: {
        top: 100,
        left: 100,
      },
      flipX: false,
      flipY: false,
      rotation: 0,
      type: "circle",
      color: "#00B4DB",
      opacity: 1,
    };
    addElement(newElement);
  }, [addElement]);

  const addImage = useCallback(
    (imgElement: HTMLImageElement, id: string) => {
      const newElement: EditorElement = {
        id,
        imgElement,
        size: {
          width: imgElement.width,
          height: imgElement.height,
        },
        position: {
          top: 100,
          left: 100,
        },
        flipX: false,
        flipY: false,
        rotation: 0,
        type: "image",
        color: "#333",
        opacity: 1,
      };
      addElement(newElement);
    },
    [addElement]
  );

  const updateElementProperties = useCallback(
    (
      id: string,
      properties: Partial<EditorElement>,
      setSelection?: boolean
    ) => {
      const elements = appState.elements.map((e) => {
        if (e.type === "image" && properties.size) {
          e.imgElement!.width = properties.size.width;
          e.imgElement!.height = properties.size.height;
        }
        if (e.id === id) {
          if (properties.size) {
            const currentSize = e.size;
            const currentAspectRatio = currentSize.width / currentSize.height;
            const newAspectRatio =
              properties.size.width / properties.size.height;
            const maxSize = {
              width: appState.patternOffset.x * appState.maxLimitOfObjectSize,
              height: appState.patternOffset.y * appState.maxLimitOfObjectSize,
            };
            if (currentAspectRatio !== newAspectRatio) {
              properties.size.width = Math.min(
                properties.size.width,
                maxSize.width
              );
              properties.size.height = Math.min(
                properties.size.height,
                maxSize.height
              );
            } else {
              const aspectRatio =
                properties.size.width / properties.size.height;
              if (properties.size.width > maxSize.width) {
                properties.size.width = maxSize.width;
                properties.size.height = properties.size.width / aspectRatio;
              } else if (properties.size.height > maxSize.height) {
                properties.size.height = maxSize.height;
                properties.size.width = properties.size.height * aspectRatio;
              }
            }
          }

          return {
            ...e,
            ...properties,
          };
        }
        return e;
      });
      setAppState({
        ...appState,
        ...(setSelection ? { selectedElementId: id } : {}),
        elements,
      });
    },
    [appState, setAppState]
  );

  const selectElement = useCallback(
    (id: string) => {
      if (appState.selectedElementId === id) return;
      setAppState({
        ...appState,
        selectedElementId: id,
      });
    },
    [appState, setAppState]
  );

  const toggleFlipX = useCallback(
    (id: string) => {
      updateElementProperties(
        id,
        {
          flipX: !appState.elements.find((e) => e.id === id)!.flipX,
        },
        true
      );
    },
    [appState, updateElementProperties]
  );
  const toggleFlipY = useCallback(
    (id: string) => {
      updateElementProperties(
        id,
        {
          flipY: !appState.elements.find((e) => e.id === id)!.flipY,
        },
        true
      );
    },
    [appState, updateElementProperties]
  );

  const duplicateElement = useCallback(
    (id: string) => {
      const element = appState.elements.find((e) => e.id === id)!;
      const newElement: EditorElement = {
        ...element,
        id: createGuid(),
        position: {
          top: element.position.top + 10,
          left: element.position.left + 10,
        },
      };
      addElement(newElement);
    },
    [addElement, appState.elements]
  );

  const sendElementBackwards = useCallback(
    (id: string) => {
      const elements = [...appState.elements];
      const idx = elements.findIndex((e) => e.id === id);
      if (idx === -1) return;
      if (idx === 0) return;
      const [element] = elements.splice(idx, 1);
      elements.splice(idx - 1, 0, element);
      reorderElements(elements, id);
    },
    [appState.elements, reorderElements]
  );

  const sendElementForwards = useCallback(
    (id: string) => {
      const elements = [...appState.elements];
      const idx = elements.findIndex((e) => e.id === id);
      if (idx === -1) return;
      if (idx === elements.length - 1) return;
      const [element] = elements.splice(idx, 1);
      elements.splice(idx + 1, 0, element);
      reorderElements(elements, id);
    },
    [appState.elements, reorderElements]
  );

  const canSendBackwards = useCallback(
    (id: string) => {
      const elements = [...appState.elements];
      const idx = elements.findIndex((e) => e.id === id);
      return idx > 0;
    },
    [appState.elements]
  );

  const canSendForwards = useCallback(
    (id: string) => {
      const elements = [...appState.elements];
      const idx = elements.findIndex((e) => e.id === id);
      return idx < elements.length - 1;
    },
    [appState.elements]
  );

  return {
    appState,
    addRect,
    addCircle,
    duplicateElement,
    addImage,
    deleteElement,
    reorderElements,
    selectElement,
    updateElementProperties,
    setAppState,
    canRedo,
    canUndo,
    undo,
    redo,
    toggleFlipX,
    toggleFlipY,
    sendElementBackwards,
    sendElementForwards,
    canSendBackwards,
    canSendForwards,
  };
}

// const defaultAppState: AppState = {
//     elements: [],
//     selectedElementId: null,
//     backgroundColor: "#fff",
//     patternOffset: {
//         x: 300,
//         y: 300,
//     },
//     placement: 'full-drop',
//     debug: false,
// }
export const AppStateContext = React.createContext<ReturnType<
  typeof useAppState
> | null>(null);
export const AppStateProvider = AppStateContext.Provider;
