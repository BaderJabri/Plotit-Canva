import React from "react";

export const DummyLoadingCards = () => {
  const len = 50;
  const loadingCards: any = [];

  const cardStyle = {
    maxHeight: "150px",
    height: "100%",
    width: "100%",
    background: "#424344",
  };

  for (let i = 0; i < len; i++) {
    loadingCards.push(<div key={i} style={cardStyle}></div>);
  }

  return <div>{loadingCards}</div>;
};
