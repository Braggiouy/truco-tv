import { init } from '@noriginmedia/norigin-spatial-navigation'
import { createRoot } from 'react-dom/client'
import '../client/base.css'
import './tv.css'
import { keepScreenOnLG } from './platform'
import { TvApp } from './TvApp'

init()
keepScreenOnLG()
createRoot(document.getElementById('root')!).render(<TvApp />)
