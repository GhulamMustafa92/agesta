import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import AuthContext from "./context/authContext";
import ShopContext from "./context/shopContext.jsx";
import { Provider } from "react-redux";
import {store} from './redux/store.js'
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthContext>
      <ShopContext>
         <Provider store={store}>
        <App />
        </Provider>
      </ShopContext>
    </AuthContext>
  </StrictMode>,
);
