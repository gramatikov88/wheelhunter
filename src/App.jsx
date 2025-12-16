import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Collection from './pages/Collection';
import AddCar from './pages/AddCar';
import Feed from './pages/Feed';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';

const Layout = ({ children }) => {
  const location = useLocation();
  const hideNavRoutes = ['/login', '/register', '/'];
  const showNav = !hideNavRoutes.includes(location.pathname);

  return (
    <>
      <Navbar />
      <div className={showNav ? "pb-20" : ""}>
        {children}
      </div>
      {showNav && <BottomNav />}
    </>
  );
};

function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-dark-bg text-white">
      <h1 className="text-4xl md:text-6xl font-extrabold mb-4 text-white tracking-tighter text-center">
        WheelHunter
      </h1>
      <p className="text-gray-500 mb-12 max-w-lg text-center">
        The community for Hot Wheels collectors.
      </p>

      <div className="flex gap-6">
        <Link to="/login" className="px-8 py-3 bg-wheel-blue hover:bg-blue-600 rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-blue-900/40 transform hover:-translate-y-1">
          Login
        </Link>
        <Link to="/register" className="px-8 py-3 border-2 border-gray-700 hover:border-wheel-orange text-gray-300 hover:text-wheel-orange rounded-lg font-bold text-lg transition-all transform hover:-translate-y-1">
          Register
        </Link>
      </div>
    </div>
  );
}

import UserProfile from './pages/UserProfile';
import PostDetails from './pages/PostDetails';
import Search from './pages/Search';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/user/:id" element={<UserProfile />} />
          <Route path="/post/:id" element={<PostDetails />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/add-car" element={<AddCar />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
