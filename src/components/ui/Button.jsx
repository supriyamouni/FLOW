import React from 'react'

const variants = {
  primary: 'bg-navy-700 hover:bg-navy-900 text-white shadow-sm',
  danger:  'bg-red-600 hover:bg-red-700 text-white shadow-sm',
  warning: 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm',
  success: 'bg-green-600 hover:bg-green-700 text-white shadow-sm',
  outline: 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 shadow-sm',
  ghost:   'bg-transparent hover:bg-gray-100 text-gray-600',
  blush:   'bg-blush-300 hover:bg-blush-400 text-gray-900 shadow-sm',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm rounded-xl',
  xl: 'px-8 py-3.5 text-base rounded-xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  icon,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {icon && !loading && <span>{icon}</span>}
      {children}
    </button>
  )
}
