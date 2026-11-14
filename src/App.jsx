import { Routes, Route, Link } from 'react-router-dom'
import { useState, useEffect, lazy, Suspense } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { ServiceHistoryProvider } from './context/ServiceHistoryContext'

const Home = lazy(() => import('./pages/Home'))
const MotorDetail = lazy(() => import('./pages/MotorDetail'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light'
  })

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <ServiceHistoryProvider>
      <div className="min-h-screen flex flex-col transition-colors duration-300 bg-canvas text-body">
      {/* Header - 64px tall editorial nav */}
      <header className="glass sticky top-0 z-50 h-[64px] flex items-center">
        <div className="w-full max-w-lg mx-auto px-lg flex items-center justify-between">
          <Link to="/" className="flex items-center gap-sm cursor-pointer hover:opacity-90 transition-opacity">
            {/* Logo Icon - Premium brand identity, aligned with favicon.svg */}
            <div className="w-9 h-9 rounded-md bg-black flex items-center justify-center shadow-sm p-[3px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 392 392" fill="none" className="w-full h-full">
                <path fillRule="evenodd" clipRule="evenodd" d="M184.932 79C173.916 79 164.521 86.956 162.707 97.804L160.569 110.668C160.328 112.108 159.187 113.788 157 114.844C152.884 116.821 148.924 119.107 145.155 121.684C143.161 123.064 141.142 123.196 139.749 122.68L127.531 118.096C122.536 116.227 117.039 116.189 112.019 117.988C106.999 119.788 102.781 123.309 100.116 127.924L89.0389 147.088C86.373 151.7 85.4314 157.108 86.3817 162.348C87.332 167.589 90.1126 172.323 94.2289 175.708L104.32 184.012C105.462 184.948 106.363 186.76 106.17 189.172C105.828 193.722 105.828 198.29 106.17 202.84C106.351 205.24 105.462 207.064 104.332 208L94.2289 216.304C90.1126 219.689 87.332 224.423 86.3817 229.664C85.4314 234.904 86.373 240.312 89.0389 244.924L100.116 264.088C102.782 268.701 107.001 272.219 112.021 274.017C117.042 275.814 122.537 275.774 127.531 273.904L139.773 269.32C141.154 268.804 143.173 268.948 145.179 270.304C148.927 272.872 152.88 275.164 157.012 277.144C159.199 278.2 160.34 279.88 160.581 281.344L162.719 294.196C164.533 305.044 173.928 313 184.944 313H207.098C218.102 313 227.509 305.044 229.323 294.196L231.461 281.332C231.702 279.892 232.831 278.212 235.03 277.144C239.162 275.164 243.115 272.872 246.863 270.304C248.869 268.936 250.888 268.804 252.269 269.32L264.523 273.904C269.515 275.767 275.006 275.801 280.021 274.002C285.036 272.203 289.25 268.686 291.914 264.076L303.003 244.912C305.669 240.3 306.611 234.892 305.66 229.652C304.71 224.411 301.929 219.677 297.813 216.292L287.722 207.988C286.58 207.052 285.679 205.24 285.872 202.828C286.213 198.278 286.213 193.71 285.872 189.16C285.679 186.76 286.58 184.936 287.71 184L297.801 175.696C306.307 168.712 308.505 156.616 303.003 147.076L291.926 127.912C289.26 123.299 285.041 119.781 280.021 117.983C275 116.186 269.505 116.226 264.511 118.096L252.257 122.68C250.888 123.196 248.869 123.052 246.863 121.684C243.098 119.108 239.142 116.821 235.03 114.844C232.831 113.8 231.702 112.12 231.461 110.668L229.311 97.804C228.435 92.5488 225.72 87.7746 221.65 84.3312C217.58 80.8878 212.419 78.9987 207.086 79H184.944H184.932ZM196.009 241C207.957 241 219.416 236.259 227.865 227.82C236.314 219.381 241.06 207.935 241.06 196C241.06 184.065 236.314 172.619 227.865 164.18C219.416 155.741 207.957 151 196.009 151C184.061 151 172.602 155.741 164.153 164.18C155.704 172.619 150.958 184.065 150.958 196C150.958 207.935 155.704 219.381 164.153 227.82C172.602 236.259 184.061 241 196.009 241Z" fill="currentColor" className="text-signature-coral" />
                <g opacity="0.5" filter="url(#header-logo-filter)">
                  <path fillRule="evenodd" clipRule="evenodd" d="M144.992 180.019C144.99 172.833 146.671 165.747 149.901 159.328C153.131 152.909 157.82 147.336 163.592 143.055C169.364 138.774 176.058 135.905 183.138 134.677C190.219 133.449 197.488 133.896 204.365 135.984C205.451 136.313 206.434 136.918 207.218 137.74C208.001 138.562 208.558 139.574 208.834 140.675C209.11 141.776 209.097 142.931 208.794 144.025C208.491 145.12 207.91 146.117 207.107 146.92L178.013 176.006C178.565 180.168 180.431 184.191 183.63 187.389C186.829 190.588 190.851 192.454 195.023 192.998L224.1 163.912C224.903 163.11 225.901 162.529 226.995 162.226C228.09 161.923 229.244 161.909 230.345 162.186C231.447 162.462 232.458 163.019 233.28 163.802C234.102 164.585 234.707 165.568 235.037 166.655C237.221 173.849 237.609 181.468 236.167 188.846C234.725 196.224 231.497 203.136 226.765 208.978C222.033 214.819 215.942 219.413 209.025 222.356C202.107 225.299 194.573 226.502 187.083 225.86C178.162 225.106 170.695 226.736 166.848 231.416L104.189 307.525C101.624 310.625 98.4388 313.155 94.8389 314.954C91.2389 316.752 87.3031 317.779 83.2835 317.968C79.2638 318.157 75.2489 317.505 71.4958 316.054C67.7427 314.602 64.3342 312.382 61.4884 309.537C58.6426 306.692 56.4223 303.284 54.9697 299.531C53.5171 295.779 52.8642 291.764 53.0527 287.744C53.2413 283.725 54.2672 279.789 56.0648 276.189C57.8623 272.588 60.3919 269.403 63.4915 266.837L139.594 204.171C144.265 200.315 145.903 192.857 145.15 183.936C145.042 182.633 144.99 181.327 144.992 180.019ZM75.9094 288.465C75.9094 286.722 76.6018 285.05 77.8344 283.817C79.067 282.585 80.7388 281.892 82.482 281.892H82.5521C84.2953 281.892 85.967 282.585 87.1996 283.817C88.4322 285.05 89.1247 286.722 89.1247 288.465V288.535C89.1247 290.278 88.4322 291.95 87.1996 293.182C85.967 294.415 84.2953 295.107 82.5521 295.107H82.482C80.7388 295.107 79.067 294.415 77.8344 293.182C76.6018 291.95 75.9094 290.278 75.9094 288.535V288.465Z" fill="black" />
                </g>
                <path fillRule="evenodd" clipRule="evenodd" d="M148.992 197.019C148.99 189.833 150.671 182.747 153.901 176.328C157.131 169.909 161.82 164.336 167.592 160.055C173.364 155.774 180.058 152.905 187.138 151.677C194.219 150.449 201.488 150.896 208.365 152.984C209.451 153.313 210.434 153.918 211.218 154.74C212.001 155.562 212.558 156.574 212.834 157.675C213.11 158.776 213.097 159.931 212.794 161.025C212.491 162.12 211.91 163.117 211.107 163.92L182.013 193.006C182.565 197.168 184.431 201.191 187.63 204.389C190.829 207.588 194.851 209.454 199.023 209.998L228.1 180.912C228.903 180.11 229.901 179.529 230.995 179.226C232.09 178.923 233.244 178.909 234.345 179.186C235.447 179.462 236.458 180.019 237.28 180.802C238.102 181.585 238.707 182.568 239.037 183.655C241.221 190.849 241.609 198.468 240.167 205.846C238.725 213.224 235.497 220.136 230.765 225.978C226.033 231.819 219.942 236.413 213.025 239.356C206.107 242.299 198.573 243.502 191.083 242.86C182.162 242.106 174.695 243.736 170.848 248.416L108.189 324.525C105.624 327.625 102.439 330.155 98.8389 331.954C95.2389 333.752 91.3031 334.779 87.2835 334.968C83.2638 335.157 79.2489 334.505 75.4958 333.054C71.7427 331.602 68.3342 329.382 65.4884 326.537C62.6426 323.692 60.4223 320.284 58.9697 316.531C57.5171 312.779 56.8642 308.764 57.0527 304.744C57.2413 300.725 58.2672 296.789 60.0648 293.189C61.8623 289.588 64.3919 286.403 67.4915 283.837L143.594 221.171C148.265 217.315 149.903 209.857 149.15 200.936C149.042 199.633 148.99 198.327 148.992 197.019ZM79.9094 305.465C79.9094 303.722 80.6018 302.05 81.8344 300.817C83.067 299.585 84.7388 298.892 86.482 298.892H86.5521C88.2953 298.892 89.967 299.585 91.1996 300.817C92.4322 302.05 93.1247 303.722 93.1247 305.465V305.535C93.1247 307.278 92.4322 308.95 91.1996 310.182C89.967 311.415 88.2953 312.107 86.5521 312.107H86.482C84.7388 312.107 83.067 311.415 81.8344 310.182C80.6018 308.95 79.9094 307.278 79.9094 305.535V305.465Z" fill="white" />
                <defs>
                  <filter id="header-logo-filter" x="29.021" y="110" width="232" height="232" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
                    <feGaussianBlur stdDeviation="12" result="effect1_foregroundBlur_2691_6"/>
                  </filter>
                </defs>
              </svg>
            </div>
            <div>
              <h1 className="text-label-md font-semibold text-ink leading-none">
                Motorku
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-widest text-muted mt-0.5">PANDUAN SERVIS MOTOR</p>
            </div>
          </Link>

          {/* Theme Toggle Button - Circular Icon Style */}
          <button 
            onClick={toggleTheme}
            className="btn-icon-circular w-9 h-9 cursor-pointer hover:scale-105 active:scale-95 transition-all"
            aria-label={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === 'light' ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"/>
                <path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Suspense fallback={
          <div className="max-w-lg mx-auto px-lg py-xl flex flex-col items-center justify-center gap-md">
            <div className="w-10 h-10 rounded-full border-4 border-hairline border-t-primary animate-spin"></div>
          </div>
        }>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/detail" element={<MotorDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </Suspense>
      </main>

      {/* Footer - Minimal Editorial style */}
      <footer className="border-t border-hairline py-xl mt-auto bg-surface-soft">
        <div className="max-w-lg mx-auto px-lg text-center">
          <p className="text-caption font-medium text-muted">
            © 2026 Motorku — Data bersifat panduan umum.
          </p>
          <p className="text-[11px] text-muted/80 mt-xs">
            Dibuat untuk membantu perawatan motor kamu agar tetap prima.
          </p>
        </div>
      </footer>
        <Analytics />
      </div>
    </ServiceHistoryProvider>
  )
}

export default App
