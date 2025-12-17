import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
// 1. این خط را اضافه کنید:
import { BrowserRouter } from 'react-router-dom'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 2. تگ BrowserRouter را اینجا اضافه کنید که App را بغل کند */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)