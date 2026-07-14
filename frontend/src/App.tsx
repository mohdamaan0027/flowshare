import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/home/home";
import Dashboard from "./components/dashboard/dashboard";
import {KindeProvider} from "@kinde-oss/kinde-auth-react";
import Search from "./components/search/search";

function App() {

  const domain = 'https://alauth.kinde.com';
  const clientId = 'd8acd774d3fe4bb69dafb3f5d0e53525';

  return (
    <KindeProvider
    clientId= {clientId}
    domain= {domain}
    logoutUri='http://localhost:5173/home'
    redirectUri='http://localhost:5173/dashboard'
    >
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to='/home' replace/>}/>
          <Route path="/home" element={<Home/>}/>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path='/search' element={<Search/>}/>
        </Routes>
      </Router>
    </KindeProvider>
  )

}

export default App