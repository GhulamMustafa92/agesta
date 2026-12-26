import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Add from './pages/Add'
import List from './pages/List'
import Order from './pages/Orders'
import Login from './pages/Login'
import Setting from './pages/Setting'

function App() {
  const { pathname } = useLocation()

  return (
    <>
      {pathname !== "/login" && <Navbar />}
      <Routes>
        
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin" element={<Home />} />
        <Route path="/add" element={<Add />} />
        <Route path="/list" element={<List />} />
        <Route path="/order" element={<Order />} />
        <Route path="/login" element={<Login />} />
        <Route path="/setting" element={<Setting />} />
        
      </Routes>
   
    </>
  )
}

export default App