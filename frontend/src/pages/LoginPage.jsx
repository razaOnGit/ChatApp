import AuthLayout from '../components/auth/AuthLayout'
import LoginForm from '../components/auth/LoginForm'

const LoginPage = () => {
  return (
    <AuthLayout 
      title="Sign in to your account"
      subtitle="Welcome back! Please sign in to continue."
    >
    
      <LoginForm />
    </AuthLayout>
  )
}

export default LoginPage