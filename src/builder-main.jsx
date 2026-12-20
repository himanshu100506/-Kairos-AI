import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import Builder from './pages/Builder.jsx'

hydrateRoot(document.getElementById('root'),
  <StrictMode>
    <Builder />
  </StrictMode>,
)
