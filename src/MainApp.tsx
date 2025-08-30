import React, { useState } from "react";
import LandingPage from "./components/LandingPage";
import App from "./app";

const MainApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<"landing" | "plots">("landing");
  const [plotsData, setPlotsData] = useState<any>(null);

  const handlePlotsGenerated = (data: any) => {
    setPlotsData(data);
    setCurrentPage("plots");
  };

  const handleStartOver = () => {
    setCurrentPage("landing");
    setPlotsData(null);
  };

  return (
    <div>
      {currentPage === "landing" && (
        <LandingPage onPlotsGenerated={handlePlotsGenerated} />
      )}
      {currentPage === "plots" && plotsData && (
        <App plotsData={plotsData} onStartOver={handleStartOver} />
      )}
    </div>
  );
};

export default MainApp;