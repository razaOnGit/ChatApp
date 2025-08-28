import AuthLayout from '../components/auth/AuthLayout'
import RegisterForm from '../components/auth/RegisterForm'

const RegisterPage = () => {
  return (
    <AuthLayout 
      title="Create your account"
      subtitle="Join our chat community today!"
    >
      <RegisterForm />
    </AuthLayout>
  )
}

export default RegisterPage