import "./index.css";
import Navbar from "./components/Navbar";
import UnusedModal from "./components/UnusedModal";
import { formatTitle, unusedHelper } from "./utils";

export function App({ itemId }) {
  const heading = formatTitle("Home");
  return (
    <div>
      <Navbar title={heading} />
      <img src="/logo-main.png" alt="Main Logo" />
      <img src={`/images/${itemId}.png`} alt="Dynamic Item" />
    </div>
  );
}
