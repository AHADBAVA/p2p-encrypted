import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ChatRoom from "./pages/ChatRoom";
import "./App.css";
import UserManual from "./pages/UserManual";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chat" element={<ChatRoom />} />
          <Route path="/manual" element={<UserManual />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
