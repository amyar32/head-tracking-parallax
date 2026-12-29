import GazePage from "../components/pages/GazePage";
import BalaBalaPage from "../components/pages/BalaBalaPage";
import RonaldoPage from "../components/pages/RonaldoPage";
import FlowerhornPage from "../components/pages/FlowerhornPage";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.pages}>
      <GazePage />
      <BalaBalaPage />
      <RonaldoPage />
      <FlowerhornPage />
    </main>
  );
}

