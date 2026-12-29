import { createRoot } from 'react-dom/client'
import '../client/base.css'
import { InstallApp } from './InstallApp'
import './install.css'

createRoot(document.getElementById('root')!).render(<InstallApp />)
