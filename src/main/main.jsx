import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ThemePreferenceProvider } from '@/theme/index.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemePreferenceProvider>
      <App />
    </ThemePreferenceProvider>
  </StrictMode>,
)
