import React, { useState, useEffect } from 'react';

interface LoginPageProps {
  onLoginSuccess?: () => void;
  onSignupSuccess?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onSignupSuccess }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    termsAccepted: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Clear errors after animation
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const timeout = setTimeout(() => {
        setErrors({});
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [errors]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setFormData({
      username: '',
      name: '',
      email: '',
      password: '',
      termsAccepted: false,
    });
    setErrors({});
    setIsLoading(false);
    setIsSuccess(false);
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: boolean } = {};
    let isValid = true;

    if (formData.username.trim() === '') {
      newErrors.username = true;
      isValid = false;
    }

    if (!isLoginMode) {
      if (formData.name.trim() === '') {
        newErrors.name = true;
        isValid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = true;
        isValid = false;
      }

      if (!formData.termsAccepted) {
        newErrors.terms = true;
        isValid = false;
      }
    }

    if (formData.password.length < 5) {
      newErrors.password = true;
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (isLoginMode) {
      // Check credentials for login
      if (formData.username.trim() === 'admin' && formData.password === 'admin') {
        setIsLoading(true);
        setTimeout(() => {
          setIsSuccess(true);
          setTimeout(() => {
            if (onLoginSuccess) {
              onLoginSuccess();
            } else if (window.electronAPI) {
              window.electronAPI.send('login-success');
            }
          }, 800);
        }, 1000);
      } else {
        setErrors({ username: true, password: true });
      }
    } else {
      // Signup mode
      setIsLoading(true);
      setTimeout(() => {
        setIsSuccess(true);
        setTimeout(() => {
          if (onSignupSuccess) {
            onSignupSuccess();
          } else if (window.electronAPI) {
            window.electronAPI.send('signup-success');
          }
        }, 800);
      }, 1000);
    }
  };

  const handleWindowControl = (action: string) => {
    if (window.electronAPI) {
      window.electronAPI.send(action);
    }
  };

  const getInputClassName = (fieldName: string) => {
    const baseClass = "w-full px-4 py-3 border rounded-full text-sm outline-none transition-all duration-300";
    if (errors[fieldName]) {
      return `${baseClass} border-[#536dfe] animate-pulse-border`;
    }
    return `${baseClass} border-gray-200 focus:border-[#536dfe]`;
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex justify-center items-center p-5 relative font-[Poppins]">
      {/* Drag region for window dragging */}
      <div className="fixed top-0 left-0 right-[120px] h-10 [-webkit-app-region:drag]" />

      {/* Window Controls */}
      <div className="fixed top-4 right-4 flex gap-2 z-[1000] [-webkit-app-region:no-drag]">
        <button
          onClick={() => handleWindowControl('minimize-main-window')}
          className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 flex items-center justify-center transition-all duration-200"
          title="Minimize"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
        <button
          onClick={() => handleWindowControl('maximize-main-window')}
          className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 flex items-center justify-center transition-all duration-200"
          title="Maximize"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          </svg>
        </button>
        <button
          onClick={() => handleWindowControl('close-main-window')}
          className="w-8 h-8 rounded-full bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-500 flex items-center justify-center transition-all duration-200"
          title="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Main Container */}
      <div className="flex w-[1000px] max-w-full min-h-[650px] bg-white rounded-[50px] overflow-hidden p-2.5 shadow-[0_12px_60px_rgba(0,0,0,0.1),0_4px_20px_rgba(0,0,0,0.05)] border border-black/5 hover:shadow-[0_16px_80px_rgba(0,0,0,0.12),0_6px_24px_rgba(0,0,0,0.06)] transition-shadow duration-400">
        {/* Left Section */}
        <div className="flex-1 bg-white relative rounded-[50px] p-10 flex flex-col justify-between text-gray-800 overflow-hidden min-h-[600px]">
          {/* Decorative blurs */}
          <div className="absolute -top-[50px] -right-[50px] w-[300px] h-[300px] bg-[rgba(83,109,254,0.1)] blur-[80px] opacity-60 rounded-full z-[1]" />
          <div className="absolute bottom-[50px] -left-[50px] w-[200px] h-[200px] bg-[rgba(83,109,254,0.1)] blur-[60px] opacity-80 rounded-full z-[1]" />

          {/* Loader */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] flex justify-center items-center blur-[40px]">
            <span className="overflow-hidden relative text-transparent inline-block w-20 h-20 bg-[rgb(59,79,207)] rounded-full shadow-[white_0_0_75px_0,#485_-60px_-60px_0_20px,#485_60px_-60px_0_20px,#485_60px_60px_0_20px,#485_-60px_60px_0_20px] animate-flower-loader origin-center">
              Loading...
            </span>
          </div>

          <div className="relative z-[3]">
            <h1 className="text-[42px] leading-tight font-medium text-gray-800">
              Speed up your work<br />with our Pathway App
            </h1>
          </div>

          <div className="relative z-[3]">
            <p className="text-sm mb-4 opacity-80 text-gray-800">Happy by</p>
            <div className="flex gap-5 items-center">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-xl opacity-80 text-gray-800">
                  {i % 2 === 0 ? (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section (Form) */}
        <div className="flex-1 px-[60px] py-10 flex flex-col justify-center min-h-full">
          <h2 className="text-[28px] text-gray-900 mb-2">
            {isLoginMode ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            {isLoginMode
              ? 'Please log in to your account to continue.'
              : 'Please fill in your information to create an account.'}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-5">
              <label htmlFor="username" className="block text-xs font-semibold text-gray-900 mb-1.5">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Your Username"
                autoComplete="username"
                value={formData.username}
                onChange={handleInputChange}
                className={getInputClassName('username')}
              />
            </div>

            {!isLoginMode && (
              <>
                <div className="mb-5">
                  <label htmlFor="name" className="block text-xs font-semibold text-gray-900 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your Name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={getInputClassName('name')}
                  />
                </div>

                <div className="mb-5">
                  <label htmlFor="email" className="block text-xs font-semibold text-gray-900 mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="yourbusiness@mail.com"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={getInputClassName('email')}
                  />
                </div>
              </>
            )}

            <div className="mb-5 relative">
              <label htmlFor="password" className="block text-xs font-semibold text-gray-900 mb-1.5">
                Password
              </label>
              {isLoginMode && (
                <a href="#" className="absolute right-0 top-0 text-xs text-[#536dfe] font-semibold hover:underline">
                  Forgot Password?
                </a>
              )}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  placeholder="* * * * * * * *"
                  autoComplete={isLoginMode ? 'current-password' : 'new-password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  className={getInputClassName('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {!isLoginMode && (
              <div className="mt-4 mb-6">
                <div className={`flex items-center transition-all duration-300 ${errors.terms ? 'text-[#536dfe] font-semibold animate-pulse-border rounded px-1' : ''}`}>
                  <input
                    type="checkbox"
                    id="terms"
                    name="termsAccepted"
                    checked={formData.termsAccepted}
                    onChange={handleInputChange}
                    className="mr-2 accent-[#536dfe] cursor-pointer"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600 cursor-pointer">
                    I agree to the <a href="#" className="text-gray-800 underline">Terms & Privacy</a>
                  </label>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full text-white border-none py-3 rounded-full text-base font-medium cursor-pointer transition-all duration-300 relative overflow-hidden flex items-center justify-center gap-2 ${isSuccess
                ? 'bg-green-500'
                : 'bg-[#536dfe] hover:bg-[#3730a3]'
                } ${isLoading ? 'opacity-80 cursor-not-allowed' : ''}`}
            >
              {isLoading && (
                <span className="w-[18px] h-[18px] border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              <span className={isLoading ? 'opacity-70' : ''}>
                {isSuccess ? 'Success!' : isLoginMode ? 'Log in' : 'Sign up'}
              </span>
            </button>
          </form>

          <div className="flex justify-center mt-5 text-sm text-gray-600">
            <span>{isLoginMode ? "Don't have an account?" : 'Already have an account?'}</span>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                toggleMode();
              }}
              className="text-[#536dfe] font-semibold ml-1 hover:underline"
            >
              {isLoginMode ? 'Sign up' : 'Log in'}
            </a>
          </div>
        </div>
      </div>

      {/* Custom styles for animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap');

        .font-\\[Poppins\\] {
          font-family: 'Poppins', sans-serif;
        }

        @keyframes flower-loader {
          0% {
            transform: rotate(0deg) scale(1);
            box-shadow: white 0 0 75px 0, #485 -60px -60px 0 20px, #485 60px -60px 0 20px, #485 60px 60px 0 20px, #485 -60px 60px 0 20px;
          }
          25% {
            transform: rotate(540deg) scale(1.1);
            box-shadow: white 0 0 90px 0, #485 60px 60px 0 20px, #485 -60px 60px 0 20px, #485 -60px -60px 0 20px, #485 60px -60px 0 20px;
          }
          50% {
            transform: rotate(1080deg) scale(1);
            box-shadow: white 0 0 75px 0, #485 60px 60px 0 20px, #485 -60px 60px 0 20px, #485 -60px -60px 0 20px, #485 60px -60px 0 20px;
          }
          75% {
            transform: rotate(1620deg) scale(0.9);
            box-shadow: white 0 0 60px 0, #485 -60px -60px 0 20px, #485 60px -60px 0 20px, #485 60px 60px 0 20px, #485 -60px 60px 0 20px;
          }
          100% {
            transform: rotate(2160deg) scale(1);
            box-shadow: white 0 0 75px 0, #485 -60px -60px 0 20px, #485 60px -60px 0 20px, #485 60px 60px 0 20px, #485 -60px 60px 0 20px;
          }
        }

        .animate-flower-loader {
          animation: flower-loader 20s infinite cubic-bezier(0.445, 0.05, 0.55, 0.95);
        }

        @keyframes pulse-border {
          0% {
            border-color: #536dfe;
            box-shadow: 0 0 0 0 rgba(83, 109, 254, 0.8);
          }
          50% {
            border-color: #3730a3;
            box-shadow: 0 0 10px 4px rgba(83, 109, 254, 0);
          }
          100% {
            border-color: #536dfe;
            box-shadow: 0 0 0 0 rgba(83, 109, 254, 0);
          }
        }

        .animate-pulse-border {
          animation: pulse-border 0.5s ease-in-out 2;
        }
      `}</style>
    </div>
  );
};

// Add global type declaration for electronAPI
declare global {
  interface Window {
    electronAPI?: {
      send: (channel: string, data?: unknown) => void;
      invoke: (channel: string, data?: unknown) => Promise<unknown>;
      on: (channel: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}

export default LoginPage;
