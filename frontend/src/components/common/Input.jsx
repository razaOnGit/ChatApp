import { forwardRef } from 'react'

const Input = forwardRef(({ 
  label, 
  error, 
  className = '', 
  ...props 
}, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={`
          appearance-none relative block w-full px-3 py-2 border 
          ${error ? 'border-red-300' : 'border-gray-300'} 
          placeholder-gray-500 text-gray-900 rounded-md 
          focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 
          focus:z-10 sm:text-sm ${className}
        `}
        {...props}
      />
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input