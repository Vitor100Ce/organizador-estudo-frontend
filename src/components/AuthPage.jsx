import { useState } from 'react'
import { request, setAuthToken } from '../api/client.js'
import Icon from './Icon.jsx'
import './AuthPage.css'

export default function AuthPage({ onAuthenticated, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isRegistering = mode === 'register'

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await request(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify({
          ...(isRegistering ? { password_confirmation: passwordConfirmation } : {}),
          username,
          password,
        }),
      })
      setAuthToken(response.token)
      onAuthenticated(response.user)
    } catch (submitError) {
      setError(submitError.message || 'Não foi possível acessar sua conta.')
    } finally {
      setLoading(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  return <main className="auth-screen">
    <button className="theme-toggle auth-theme-toggle" type="button" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'} aria-pressed={theme === 'dark'} title={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}><Icon name={theme === 'light' ? 'moon' : 'sun'} size={17}/></button>
    <section className="auth-card" aria-labelledby="auth-title">
      <a className="auth-brand" href="#inicio"><span className="auth-brand-icon">e</span>estuda<span>.</span></a>
      <div className="auth-intro">
        <small>SUA JORNADA DE APRENDIZADO</small>
        <h1 id="auth-title">{isRegistering ? 'Crie sua conta' : 'Bem-vindo de volta'}</h1>
        <p>{isRegistering ? 'Comece a organizar seus estudos em um só lugar.' : 'Entre para continuar acompanhando seus estudos.'}</p>
      </div>
      <div className="auth-tabs" role="tablist" aria-label="Acesso à conta">
        <button type="button" role="tab" aria-selected={!isRegistering} className={!isRegistering ? 'active' : ''} onClick={() => changeMode('login')}>Entrar</button>
        <button type="button" role="tab" aria-selected={isRegistering} className={isRegistering ? 'active' : ''} onClick={() => changeMode('register')}>Criar conta</button>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <label>Nome de usuário<input type="text" autoComplete="username" autoCapitalize="none" spellCheck="false" placeholder="Ex: vitor_estudos" value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} maxLength={30} pattern="[A-Za-z0-9_-]+" /></label>
        <small className="auth-hint">Use de 3 a 30 letras, números, hífen ou underline.</small>
        <label>Senha<input type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={isRegistering ? 8 : undefined} /></label>
        {isRegistering && <label>Confirme sua senha<input type="password" autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} required minLength={8} /></label>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Aguarde…' : isRegistering ? 'Criar conta' : 'Entrar'}</button>
      </form>
      <p className="auth-footnote">Seus dados de estudo ficam associados à sua conta.</p>
    </section>
  </main>
}
