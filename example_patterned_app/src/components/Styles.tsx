import * as React from "react";

/*Styles*/
import clsx from "clsx";
import styles from "../../styles/components.css";

/*Types*/
interface StylesProps {
  setStyle: React.Dispatch<React.SetStateAction<string>>;
}

export const Styles = ({ setStyle }: StylesProps) => {
  const [selectedStyle, setSelectedStyle] = React.useState<string | null>(null);

  /*Temp style*/
  const patternStyles = [
    {
      name: "1",
      imgUrl: "https://placehold.co/200x200/red/white",
    },
    {
      name: "2",
      imgUrl: "https://placehold.co/200x200/orange/white",
    },
    {
      name: "3",
      imgUrl: "https://placehold.co/200x200/black/gray",
    },
    {
      name: "4",
      imgUrl: "https://placehold.co/200x200/green/white",
    },
    {
      name: "5",
      imgUrl: "https://placehold.co/200x200/black/red",
    },
  ];

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <div className={clsx(styles.thumbnailGrid)}>
        {patternStyles.map((style) => (
          <img
            key={style.name}
            src={style.imgUrl}
            alt={style.name}
            style={{
              borderRadius: "0.5rem",
              opacity: selectedStyle === style.name ? "100%" : "50%",
              transition: "opacity 0.3s ease",
            }}
            onClick={() => {
              setStyle(style.name);
              setSelectedStyle(style.name);
            }}
          />
        ))}
      </div>
    </div>
  );
};
