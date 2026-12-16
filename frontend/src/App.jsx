import { Route, Routes, BrowserRouter } from 'react-router-dom'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Admin from './pages/Admin'
import Navbar from './components/Navbar'
import Reservation from './pages/Reservation'
import AllContext from './context/AllContext'
import Signup from './pages/Signup'
import Login from './pages/Login'

export default function App() {


	return <>
		<AllContext>
			<BrowserRouter>
				<Navbar />
				<Routes>
					<Route path='/' Component={Home} />
					<Route path='/menu' Component={Menu} />
					<Route path='/reserve' Component={Reservation} />
					<Route path='/login' Component={Login} />
					<Route path='/signup' Component={Signup} />
					<Route path='/admin' Component={Admin} />
				</Routes>
			</BrowserRouter>
		</AllContext>
	</>
}
