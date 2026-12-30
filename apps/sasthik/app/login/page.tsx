'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/authStore';
import { useCartStore } from '@/lib/stores/cartStore';
import { login as apiLogin, register as apiRegister } from '@/lib/api';
import Link from 'next/link';

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
});

type AuthForm = z.infer<typeof authSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, user, isLoggedIn } = useAuthStore();
  const { mergeGuestCart } = useCartStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
  } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: { name: '', email: '', password: '', phone: '' },
  });

  // Prevent wrong access: If already logged in, redirect based on role
  useEffect(() => {
    if (isLoggedIn && user) {
      if (redirectTo) {
        router.push(redirectTo as any);
      } else if (user.role === 'admin' || user.role === 'sales') {
        router.push(user.role === 'admin' ? '/admin/dashboard' : '/admin/products');
      } else {
        router.push('/');
      }
    }
  }, [isLoggedIn, user, router, redirectTo]);

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    clearErrors();
  };

  const onSubmit = async (data: AuthForm) => {
    try {
      if (isRegistering && !data.name) {
        setError('name', { message: 'Name is required to register' });
        return;
      }

      const response = isRegistering 
        ? await apiRegister({ name: data.name!, email: data.email, password: data.password, phone: data.phone || '' })
        : await apiLogin({ email: data.email, password: data.password });

      if (response.success && response.data) {
        const { token, user: userData } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        login(userData as any, token);
        
        // Merge guest cart items into user account
        await mergeGuestCart();

        if (userData.role === 'admin' || userData.role === 'sales') {
          // If staff tries to login here, redirect them to admin dashboard
          toast.success(`${userData.role.toUpperCase()} authenticated! Safeguarding to Admin Portal.`);
          router.push(userData.role === 'admin' ? '/admin/dashboard' : '/admin/products');
        } else if (redirectTo) {
          toast.success('Welcome back! Continuing to your destination.');
          router.push(redirectTo as any);
        } else {
          toast.success(isRegistering ? 'Account created! Welcome to Sashti Sparkle.' : 'Welcome back to Sashti Sparkle!');
          router.push('/');
        }
      } else {
        const msg = response.error?.message || response.message || 'Invalid credentials';
        setError('root', { message: msg });
        toast.error(msg);
      }
    } catch (err) {
      setError('root', { message: 'An error occurred during authentication' });
      toast.error('An error occurred. Is the backend server running?');
    }
  };

  return (
    <div className="min-h-screen bg-warm-alabaster flex flex-col items-center justify-center py-16 px-6">
      <div className="w-full max-w-xl bg-brand-cream border border-champagne-border rounded-3xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Brand Side (Desktop) */}
        <div className="hidden md:flex flex-col justify-center p-10 bg-brand-teal text-white w-[42%] text-center relative overflow-hidden">
           <h1 className="font-heading text-4xl font-semibold mb-5">Look Royal. <span className="italic font-medium text-rose-200">Pay Less.</span></h1>
           <div className="w-12 h-px bg-brand-rose-gold mx-auto mb-5" />
           <p className="text-xs font-body text-white/85 leading-relaxed tracking-[0.08em] uppercase mb-10">Heirloom Indian Jewellery for Every Occasion</p>
           
           <div className="flex flex-col gap-3 items-center">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase text-rose-200">
                 <ShieldCheck size={14} /> Secure Access
              </div>
           </div>
        </div>

        {/* Form Side */}
        <div className="flex-grow p-8 md:p-10 bg-warm-alabaster">
          <div className="mb-8 text-center md:text-left">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-1.5">
              {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-brand-rose-deep font-semibold tracking-[0.08em] uppercase">
              {isRegistering ? 'Join the Niralisai family' : 'Sign in to your account'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {isRegistering && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-2">Full Name</label>
                <input 
                  {...register('name')}
                  type="text" 
                  className="w-full p-3.5 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-teal transition-colors" 
                  placeholder="Enter your name" 
                />
                {errors.name && <p className="text-xs text-red-600 mt-1 font-medium">{errors.name.message}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-2">Email Address</label>
              <input 
                {...register('email')}
                type="email" 
                className="w-full p-3.5 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-teal transition-colors" 
                placeholder="your@email.com" 
              />
              {errors.email && <p className="text-xs text-red-600 mt-1 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-2">Password</label>
              <div className="relative">
                <input 
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'} 
                  className="w-full p-3.5 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-teal transition-colors pr-12" 
                  placeholder="••••••••" 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand-teal"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 mt-1 font-medium">{errors.password.message}</p>}
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-brand-teal text-white py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-teal-dark transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Processing...' : isRegistering ? 'Sign Up' : 'Sign In'}
              {!isSubmitting && <ArrowRight size={16} />}
            </button>

            <div className="text-center mt-8">
              <p className="text-xs text-gray-500 font-body">
                {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button 
                  type="button" 
                  onClick={toggleMode}
                  className="text-brand-rose-gold font-bold hover:text-brand-teal transition-colors"
                >
                  {isRegistering ? 'Sign In' : 'Create Account'}
                </button>
              </p>
            </div>
          </form>

          <div className="mt-12 flex items-center gap-4 text-center justify-center py-4 bg-teal-light/20 rounded-2xl border border-dashed border-teal-light">
             <Sparkles size={16} className="text-brand-rose-gold" />
             <p className="text-[10px] text-brand-teal font-bold tracking-widest uppercase">Member Exclusive Deals & Rewards</p>
          </div>
        </div>
      </div>
      
      <div className="mt-8">
         <Link href={"/" as any} className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hover:text-brand-teal transition-colors flex items-center gap-2">
           <ArrowRight size={14} className="rotate-180" /> Back to Shopping
         </Link>
      </div>
    </div>
  );
}
