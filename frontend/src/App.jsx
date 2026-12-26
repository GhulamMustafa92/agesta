
import React from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Footer from './components/Footer';
import Contact from './components/Contact';
import Notfound from './components/Notfound';
import Collection from './components/Collection';
import Cart from "./components/Cart";

import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import About from './components/About';
import CollectionDetail from './components/CollectionDetail';
import AdminLogin from './pages/AdminLogin';

function AppRoutes() {
  const { pathname } = useLocation();
  const isAdminLogin = pathname === '/admin-login';

  return (
    <>
      {!isAdminLogin && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/about"element={<About/>}/>
        <Route path="/collection/:id" element={<CollectionDetail/>}/>
        <Route path="/cart" element={<Cart />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="*" element={<Notfound />} />
      </Routes>

      {!isAdminLogin && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
