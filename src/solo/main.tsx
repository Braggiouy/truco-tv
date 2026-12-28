import { createRoot } from 'react-dom/client'
import '../client/base.css'
import { SoloApp } from './SoloApp'
import './solo.css'

createRoot(document.getElementById('root')!).render(<SoloApp />)
