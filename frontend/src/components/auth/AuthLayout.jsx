const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]]">
      
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-lime-700">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-center text-sm text-gray-500">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

export default AuthLayout