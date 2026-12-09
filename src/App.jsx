import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'


import { BrowserRouter, Routes, Route } from "react-router-dom";

import ParticipantPage from "./pages/ParticipantPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/spin" element={<ParticipantPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="*"
          element={
            <main>
              <h1>Spin & Match</h1>
              <p>Please use your personal invitation link.</p>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

