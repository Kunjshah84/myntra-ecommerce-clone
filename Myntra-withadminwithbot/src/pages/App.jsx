
import '../index.css'
import {Outlet} from 'react-router-dom'
import Footer from './Footer'
import Header from './Header/Header'
import FloatingChat from '../components/ChatBot/FloatingChat'
function App() {
  return (
      <>
        <Header/>
        <Outlet/>
        <FloatingChat />
        <Footer />
      </>
  )
}

export default App
