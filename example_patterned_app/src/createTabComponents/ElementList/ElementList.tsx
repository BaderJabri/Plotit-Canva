import { useContext } from "react";
import { AppStateContext, EditorElement } from "../../hooks/CreateTabState";
import "./ElementList.css";
import React from "react";
import clsx from "clsx";
import customStyles from "styles/custom.css";

export type ElementListProps = {};

export const ElementList: React.FC<ElementListProps> = (props) => {
  const context = useContext(AppStateContext)!;
  return (
    <div className="element-list">
      {context.appState.elements.map((element, index) => {
        return <Element element={element} key={index} />;
      })}
    </div>
  );
};

export type ElementProps = {
  element: EditorElement;
};

export const Element = (props: ElementProps) => {
  const context = useContext(AppStateContext)!;
  const { deleteElement, reorderElements, updateElementProperties } = context;
  const { element } = props;
  const { type } = element;
  const elements = context.appState.elements;
  const index = elements.findIndex((e) => e.id === element.id);
  return (
    <div
      className="element"
      style={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        placeItems: "center",
      }}
    >
      {type !== "image" ? (
        <div>
          {type} - {element.id.substring(0, 4)}
        </div>
      ) : null}
      {/* Opacity from 0-1 */}
      <input
        type="number"
        // style={{ width: "50px" }}
        className={clsx(customStyles.inputNumber)}
        min={0}
        max={1}
        step={0.01}
        value={element.opacity}
        style={{ justifySelf: "start", textAlign: "center" }}
        onChange={(event) => {
          const opacity = parseFloat(event.target.value);
          updateElementProperties(element.id, { opacity });
        }}
      />
      {type === "image" ? (
        <img
          src={element.imgElement?.src}
          width={40}
          height={40}
          style={{
            objectFit: "contain",
            justifySelf: "center",
            marginRight: "2rem",
          }}
          alt=""
        />
      ) : (
        <input
          type="color"
          value={element.color}
          style={{
            width: "60px",
            height: "60px",
          }}
          onChange={(event) => {
            const color = event.target.value;
            updateElementProperties(element.id, { color });
          }}
        />
      )}
      <div>
        {/*forward*/}
        <button
          disabled={index === 0}
          className={clsx(
            customStyles.createTabButtons,
            customStyles.createTabTinyButtons,
          )}
          onClick={() => {
            if (index === 0) return;
            reorderElements([
              ...elements.slice(0, index - 1),
              elements[index],
              elements[index - 1],
              ...elements.slice(index + 1),
            ]);
          }}
        >
          &uarr;
        </button>

        {/*Backward*/}
        <button
          disabled={index === elements.length - 1}
          className={clsx(
            customStyles.createTabButtons,
            customStyles.createTabTinyButtons,
          )}
          onClick={() => {
            if (index === elements.length - 1) return;
            reorderElements([
              ...elements.slice(0, index),
              elements[index + 1],
              elements[index],
              ...elements.slice(index + 2),
            ]);
          }}
        >
          &darr;
        </button>

        <button
          onClick={() => {
            deleteElement(element.id);
          }}
          className={clsx(
            customStyles.createTabButtons,
            customStyles.createTabTinyButtons,
          )}
        >
          X
        </button>
      </div>
    </div>
  );
};
