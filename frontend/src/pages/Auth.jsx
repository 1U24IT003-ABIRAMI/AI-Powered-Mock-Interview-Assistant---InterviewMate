import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
export default function Auth({ signup }) {
  const [error, setError] = useState('')
  const go = useNavigate()
  const submit = async e => {
    e.preventDefault()
    try {
      const { token } = await api(signup ? '/auth/signup' : '/auth/login', Object.fromEntries(new FormData(e.target)))
      localStorage.setItem('token', token)
      go('/setup')
    } catch (err) { setError(err.message) }
  }
  return <main className="wrap max-w-md py-10">
    <h1 className="h2">{signup ? 'Create account' : 'Log in'}</h1>
    <form onSubmit={submit} className="grid gap-4">
      {signup && <label>Name<input className="field" name="name" required /></label>}
      <label>Email<input className="field" name="email" type="email" required /></label>
      <label>Password (8+ characters)<input className="field" name="password" type="password" minLength="8" required /></label>
      <button className="btn">{signup ? 'Sign up' : 'Log in'}</button>
    </form>
    {error && <p role="alert" className="mt-3 text-red-600">{error}</p>}
    <Link className="mt-4 block underline" to={signup ? '/login' : '/signup'}>{signup ? 'I already have an account' : 'Create a new account'}</Link>
  </main>
}
