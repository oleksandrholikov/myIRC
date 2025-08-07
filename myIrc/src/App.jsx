import "./App.css";
import io from "socket.io-client";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { IndexPage } from "./Components/Pages/Index";
import { Home } from "./Components/Pages/Home";
import { AuthContextProvier } from "./hook/UserContexe.jsx";
import ProtectedRoute  from './Components/ProtectedRoute.jsx'

function App(){
    return (
    <AuthContextProvier>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthContextProvier>

  );
}


export default App;
