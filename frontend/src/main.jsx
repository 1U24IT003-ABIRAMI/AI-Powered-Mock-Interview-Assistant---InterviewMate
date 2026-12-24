import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './layouts/Layout'
import Landing from './pages/Landing'
import Setup from './pages/Setup'
import Auth from './pages/Auth'
import Room from './pages/Room'
import Report from './pages/Report'
import History from './pages/History'
import Dashboard from './pages/Dashboard'
import './index.css'
ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes><Route element={<Layout />}>
    <Route path="/" element={<Landing />} />
    <Route path="/setup" element={<Setup />} />
    <Route path="/login" element={<Auth key="in" />} />
    <Route path="/signup" element={<Auth key="up" signup />} />
    <Route path="/room" element={<Room />} />
    <Route path="/report/:id" element={<Report />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/history" element={<History />} />
  </Route></Routes></BrowserRouter>)
