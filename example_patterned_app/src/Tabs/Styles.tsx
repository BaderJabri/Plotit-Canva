/*
 * React components
 * */
import React, { useContext } from "react";

/*
 * Canva ui kit
 * */
import { ArrowLeftIcon, Text } from "@canva/app-ui-kit";

/*
 * Constants
 * */
import { Styles as StylesData } from "../constants";

/*
 * Context
 * */
import { TabsContext } from "../context/tabs.context";
import { ImagesContext } from "../context/images.context";

/*
 * Libs
 * */
import clsx from "clsx";

/*
 * Styles
 * */
import customStyles from "../../styles/custom.css";

export const Styles = () => {
  // Tabs
  const { setActive } = useContext(TabsContext);

  // Styles
  const { setStyleName } = useContext(ImagesContext);

  const handleStyleSelect = (style: any) => {
    setStyleName(style.styleName);
    setActive("generate");
    return;
  };

  return (
    <div>
      {/*Header*/}
      <div
        style={{ marginTop: "0.5rem", display: "flex", alignItems: "center" }}
      >
        <div
          style={{ marginRight: "0.5rem", cursor: "pointer" }}
          onClick={() => {
            setActive("generate");
          }}
        >
          <ArrowLeftIcon />
        </div>
        <div>
          <Text variant="bold" size="large">
            Styles
          </Text>
        </div>
      </div>

      {/* Styles */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridGap: "1rem",
          marginTop: "1rem",
        }}
      >
        {StylesData.map((style, index) => (
          <div
            key={index}
            onClick={() => handleStyleSelect(style)}
            className={clsx(customStyles.styleElement)}
          >
            <img
              src={style.styleImage}
              alt={style.styleName}
              style={{
                height: "96px",
                width: "96px",
              }}
              className={clsx(customStyles.styleImage)}
            />

            <Text alignment="center" variant="bold">
              {style.styleName}
            </Text>
          </div>
        ))}
      </div>
    </div>
  );
};
