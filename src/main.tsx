import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// DM Sans is bundled with the site, so no request goes to Google Fonts.
import '@fontsource-variable/dm-sans/opsz.css'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
