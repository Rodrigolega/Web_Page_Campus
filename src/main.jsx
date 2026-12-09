import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.jsx'
import { DemoProvider } from './data/DemoContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DemoProvider><App /></DemoProvider>
  </StrictMode>,
)
