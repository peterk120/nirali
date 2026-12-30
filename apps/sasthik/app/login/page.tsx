'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/authStore';
import { login as apiLogin, register as apiRegister } from '@/lib/api';
import Link from 'next/link';

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
});

type AuthForm = z.infer<typeof authSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, user, isLoggedIn } = useAuthStore();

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
    setIsRegistering((prev) => !prev);
    clearErrors();
  };

  const onSubmit = async (data: AuthForm) => {
    try {
      if (isRegistering && !data.name?.trim()) {
        setError('name', { message: 'Full name is required to register' });
        return;
      }

      const response = isRegistering
        ? await apiRegister({
            name: data.name!.trim(),
            email: data.email.trim(),
            password: data.password,
            phone: data.phone?.trim() || '',
          })
        : await apiLogin({ email: data.email.trim(), password: data.password });

      if (response.success && response.data) {
        const { token, user: userData } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        // login() automatically merges guest cart & wishlist
        login(userData as any, token);

        if (userData.role === 'admin' || userData.role === 'sales') {
          toast.success(`${userData.role.toUpperCase()} authenticated! Opening Admin Portal.`);
          router.push(userData.role === 'admin' ? '/admin/dashboard' : '/admin/products');
        } else if (redirectTo) {
          toast.success('Welcome back! Continuing to checkout.');
          router.push(redirectTo as any);
        } else {
          toast.success(
            isRegistering
              ? 'Account created! Welcome to Niralisai Jewels.'
              : 'Welcome back to Niralisai Jewels!'
          );
          router.push('/');
        }
      } else {
        const msg = response.error?.message || response.message || 'Invalid credentials';
        setError('root', { message: msg });
        toast.error(msg);
      }
    } catch {
      setError('root', { message: 'Could not connect to server. Please try again.' });
      toast.error('An error occurred. Is the backend server running?');
    }
  };

  return (
    <div className="min-h-[85vh] bg-warm-alabaster flex flex-col items-center justify-center py-10 md:py-14 px-6">
      <div className="w-full max-w-4xl bg-brand-cream border border-silver-border rounded-3xl overflow-hidden flex flex-col md:flex-row">
        {/* Brand Side (Desktop) */}
        <div className="hidden md:flex flex-col justify-center p-10 lg:p-12 bg-brand-emerald text-white w-[42%] text-center relative overflow-hidden">
          <span className="text-xs uppercase tracking-[0.08em] text-emerald-medium font-semibold mb-4">
            Niralisai Jewels
          </span>
          <h1 className="font-heading text-4xl lg:text-5xl font-semibold mb-5 leading-tight">
            Look Royal. <span className="italic font-medium text-silver-light">Pay Less.</span>
          </h1>
          <div className="w-12 h-px bg-brand-silver mx-auto mb-5" />
          <p className="text-xs font-body text-white/85 leading-relaxed tracking-[0.08em] uppercase mb-10">
            Heirloom Indian Jewellery for Every Occasion
          </p>

          <div className="flex flex-col gap-3 items-center">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] uppercase text-emerald-medium">
              <ShieldCheck size={15} /> Secure Member Access
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="flex-grow p-7 sm:p-10 lg:p-12 bg-warm-alabaster">
          <div className="mb-7 text-center md:text-left">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-1.5">
              {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-brand-silver-deep font-semibold tracking-[0.08em] uppercase">
              {isRegistering ? 'Join the Niralisai family' : 'Sign in to your account'}
            </p>
          </div>

          {errors.root?.message && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errors.root.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {isRegistering && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                    Full Name
                  </label>
                  <input
                    {...register('name')}
                    type="text"
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald transition-colors"
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1 font-medium">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    {...register('phone')}
                    type="tel"
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald transition-colors"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                Email Address
              </label>
              <input
                {...register('email')}
                type="email"
                className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald transition-colors"
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 tracking-[0.08em] uppercase mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald transition-colors pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-brand-emerald"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-emerald text-white py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isSubmitting ? 'Processing...' : isRegistering ? 'Create Account' : 'Sign In'}
              {!isSubmitting && <ArrowRight size={16} />}
            </button>

            <div className="text-center pt-3">
              <p className="text-xs text-gray-600 font-body">
                {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  type="button"
                  onClick={toggleMode}
                  className="text-brand-emerald font-semibold hover:underline"
                >
                  {isRegistering ? 'Sign In' : 'Create Account'}
                </button>
              </p>
            </div>
          </form>

          <div className="mt-8 flex items-center gap-3 text-center justify-center py-3.5 bg-brand-cream rounded-xl border border-silver-border">
            <Sparkles size={15} className="text-brand-emerald" />
            <p className="text-xs text-brand-dark font-semibold tracking-[0.08em] uppercase">
              Member Exclusive Privileges &amp; Fast Checkout
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Link
          href="/"
          className="text-xs text-gray-600 font-semibold uppercase tracking-[0.08em] hover:text-brand-emerald transition-colors flex items-center gap-2"
        >
          <ArrowRight size={14} className="rotate-180" /> Back to Shopping
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] bg-warm-alabaster flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-emerald" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
