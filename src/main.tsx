import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { store } from "./store.ts";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <Toaster
      position="top-center"
      gutter={10}
      containerStyle={{ top: "calc(var(--lm-header-height) + 0.75rem)" }}
      toastOptions={{
        duration: 3200,
        className:
          "!rounded-xl !border !border-line !bg-surface !px-4 !py-3 !text-sm !font-medium !text-primary !shadow-lg",
        success: { iconTheme: { primary: "rgb(22 145 106)", secondary: "#fff" } },
        error: { iconTheme: { primary: "rgb(199 55 65)", secondary: "#fff" } },
        loading: { iconTheme: { primary: "rgb(67 56 232)", secondary: "#fff" } },
      }}
    />
    <App />
  </Provider>
);
