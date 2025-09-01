import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../context/AuthContext'
import Button from '../common/Button'
import Input from '../common/Input'
import toast from 'react-hot-toast'

const LoginForm = () => {
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const result = await login(data)
      if (result.success) {
        toast.success('Login successful!')
        navigate('/chat')
      } else {
        toast.error(result.error || 'Login failed')
      }
    } catch (error) {
      toast.error('An error occurred during login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className=" md:flex  ">
      <div class="absolute inset-0 -z-10 h-[150%] w-[150%] items-center px-5 py-24 bg-[#000000] bg-[radial-gradient(#ffffff33_1px,#00091d_1px)] bg-[size:20px_20px]"></div>
      
      {/* Left Side */}
      <div className="w-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex flex-col justify-between items-center  pl-5 pr-3 ">
        {/* Top Logo / Image */}
        <img width="200px" src="/man.gif" alt="Brand" className="rounded-full border-2 border-black p-2 mt-10 bg-slate-300" />
        <div className="flex-1 flex items-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Welcome Back!</h1>
            <p className="text-white/90 text-lg">Sign in to continue to your account</p>
          </div>
        </div>

        {/* Bottom Arrow Button */}
        <button onClick={handleSubmit(onSubmit)} className="mb-10 bg-white p-3 m-3  rounded-full shadow-lg hover:scale-105 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>

      {/* Right Side - Form */}
      <div className=" p-4 flex justify-center items-center bg-yellow-500 "  >
        <div className="bg-slate-300 p-6 rounded-2xl shadow-lg w-[400px]">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Sign In</h2>
          
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <Input
                label="Email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address'
                  }
                })}
                error={errors.email?.message}
              />
              
              <Input
                label="Password"
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
                error={errors.password?.message}
              />
            </div>

            <div>
              <Button
                type="submit"
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2.5 font-medium rounded-lg transition-colors"
                loading={loading}
              >
                Sign in
              </Button>
            </div>

            <div className="text-center">
              <span className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/register" className="font-medium text-yellow-600 hover:text-yellow-700">
                <button type="button" class="text-white bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">Sign Up</button>
                </Link>
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginForm