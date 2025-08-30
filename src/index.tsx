import { AppUiProvider } from "@canva/app-ui-kit";
import { createRoot } from "react-dom/client";
import MainApp from "./MainApp";
import "@canva/app-ui-kit/styles.css";

const root = createRoot(document.getElementById("root") as Element);
function render() {
  root.render(
    <AppUiProvider>
      <MainApp />
    </AppUiProvider>
  );
}

render();

if (module.hot) {
  module.hot.accept("./MainApp", render);
}

export default MainApp;
