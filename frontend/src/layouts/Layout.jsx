import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
export default function Layout() {
  useLocation()
  const go = useNavigate()
  const logout = () => { localStorage.removeItem('token'); go('/login') }
  return <>
    <header className="border-b border-gray-100">
      <nav className="wrap flex flex-wrap items-center gap-6 py-5">
        <Link to="/" className="mr-auto text-2xl font-bold">InterviewMate <span className="text-brand">AI</span></Link>
        <Link to="/">Home</Link>
        <a href="/#features">Features</a>
        <a href="/#how">How It Works</a>
        <a href="/#pricing">Pricing</a>
        <Link to="/dashboard">Dashboard</Link>
        {localStorage.getItem('token') ? <button onClick={logout}>Log out</button> : <Link to="/login">Login</Link>}
      </nav>
    </header>
    <Outlet />
  </>
}
