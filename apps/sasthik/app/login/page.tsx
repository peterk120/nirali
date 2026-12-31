'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Mail,
  Lock,
  User,
  Phone,
  Gem,
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/authStore';
import { login as apiLogin, register as apiRegister } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';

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

  const setMode = (registerMode: boolean) => {
    setIsRegistering(registerMode);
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
    <div className="min-h-[88vh] bg-warm-alabaster flex flex-col items-center justify-center py-10 md:py-16 px-4 sm:px-6 relative overflow-hidden">
      {/* Subtle Silk Ambient Background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 18% 20%, rgba(11, 59, 46, 0.05) 0%, transparent 45%), radial-gradient(circle at 82% 80%, rgba(154, 165, 177, 0.08) 0%, transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-5xl bg-warm-alabaster border border-silver-border rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-[0_24px_60px_-24px_rgba(17,28,26,0.14)]">
        {/* Editorial Luxury Showcase (Desktop) */}
        <div className="hidden md:flex flex-col justify-between p-10 lg:p-12 bg-brand-emerald text-white w-[45%] relative overflow-hidden">
          <Image
            src="/img/Complete_Bridal_Sets.jpeg"
            alt="Niralisai Bridal Jewellery"
            fill
            sizes="45vw"
            className="object-cover opacity-25 scale-105"
            priority
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(165deg, rgba(11,59,46,0.92) 0%, rgba(6,36,28,0.86) 55%, rgba(17,28,26,0.96) 100%)',
            }}
          />

          {/* Top Crest */}
          <div className="relative z-10 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full border border-brand-silver/40 flex items-center justify-center bg-white/5">
              <Gem size={14} className="text-brand-silver" />
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-silver-light font-semibold">
              Niralisai Atelier
            </span>
          </div>

          {/* Center Editorial Copy */}
          <div className="relative z-10 my-8">
            <h1 className="font-heading text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] mb-4">
              Heirloom Craft,{' '}
              <span className="italic font-normal text-silver-light block mt-1">
                Reserved For You.
              </span>
            </h1>
            <div className="w-12 h-px bg-brand-silver/60 mb-5" />
            <p className="text-xs font-body text-white/80 leading-relaxed max-w-xs">
              Access your saved bridal lookbook, track insured deliveries, and enjoy early previews of limited-edition drops.
            </p>
          </div>

          {/* Bottom Privileges */}
          <div className="relative z-10 space-y-2.5 pt-6 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-[11px] tracking-[0.08em] uppercase text-silver-light">
              <ShieldCheck size={14} className="text-brand-silver shrink-0" />
              <span>1-Micron Gold Plated · Hypoallergenic</span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] tracking-[0.08em] uppercase text-silver-light">
              <Sparkles size={14} className="text-brand-silver shrink-0" />
              <span>Velvet Keepsake Packaging</span>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="flex-grow p-6 sm:p-10 lg:p-12 bg-warm-alabaster flex flex-col justify-center">
          {/* Mobile Editorial Eyebrow */}
          <div className="md:hidden flex items-center justify-center gap-2 mb-4">
            <Gem size={14} className="text-brand-emerald" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-emerald">
              Niralisai Atelier
            </span>
          </div>

          <div className="mb-6 text-center md:text-left">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark mb-1.5">
              {isRegistering ? 'Create Your Account' : 'Welcome Back'}
            </h2>
            <p className="text-xs text-brand-silver-deep font-medium tracking-[0.06em] uppercase">
              {isRegistering
                ? 'Join for private previews & effortless checkout'
                : 'Sign in to view your wishlist & orders'}
            </p>
          </div>

          {/* Modern Segmented Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-full bg-brand-cream border border-silver-border mb-6">
            <button
              type="button"
              onClick={() => setMode(false)}
              className={`py-2.5 rounded-full text-xs font-semibold tracking-[0.08em] uppercase transition-all duration-200 ${
                !isRegistering
                  ? 'bg-brand-emerald text-white shadow-sm'
                  : 'text-brand-silver-deep hover:text-brand-dark'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode(true)}
              className={`py-2.5 rounded-full text-xs font-semibold tracking-[0.08em] uppercase transition-all duration-200 ${
                isRegistering
                  ? 'bg-brand-emerald text-white shadow-sm'
                  : 'text-brand-silver-deep hover:text-brand-dark'
              }`}
            >
              Create Account
            </button>
          </div>

          {errors.root?.message && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errors.root.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {isRegistering && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-brand-silver-deep tracking-[0.08em] uppercase mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep pointer-events-none"
                    />
                    <input
                      {...register('name')}
                      type="text"
                      className="w-full pl-10 pr-4 py-3 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald focus:bg-warm-alabaster transition-colors"
                      placeholder="Aaradhya Sharma"
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-red-600 mt-1 font-medium">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-brand-silver-deep tracking-[0.08em] uppercase mb-1.5">
                    Phone (Optional)
                  </label>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep pointer-events-none"
                    />
                    <input
                      {...register('phone')}
                      type="tel"
                      className="w-full pl-10 pr-4 py-3 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald focus:bg-warm-alabaster transition-colors"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-brand-silver-deep tracking-[0.08em] uppercase mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep pointer-events-none"
                />
                <input
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald focus:bg-warm-alabaster transition-colors"
                  placeholder="your@email.com"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-silver-deep tracking-[0.08em] uppercase mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep pointer-events-none"
                />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  className="w-full pl-10 pr-12 py-3.5 bg-brand-cream border border-silver-border rounded-xl font-body text-sm text-brand-dark outline-none focus:border-brand-emerald focus:bg-warm-alabaster transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep hover:text-brand-emerald transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group w-full bg-brand-emerald text-white py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-sm"
            >
              <span>
                {isSubmitting
                  ? 'Authenticating...'
                  : isRegistering
                  ? 'Create Member Account'
                  : 'Sign In to Atelier'}
              </span>
              {!isSubmitting && (
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="relative z-10 mt-6">
        <Link
          href="/"
          className="text-xs text-brand-silver-deep font-semibold uppercase tracking-[0.08em] hover:text-brand-emerald transition-colors flex items-center gap-2"
        >
          <ArrowRight size={14} className="rotate-180" /> Return to Collection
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
