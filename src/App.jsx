
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import HomePage from "./pages/HomePage";
import ParticipantPage from "./pages/ParticipantPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route
          path="/spin"
          element={<ParticipantPage />}
        />

        <Route
          path="/admin"
          element={<AdminPage />}
        />

        <Route
          path="*"
          element={<HomePage />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
