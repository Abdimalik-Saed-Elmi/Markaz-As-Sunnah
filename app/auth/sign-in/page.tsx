"use client";
import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { Label } from "@/components/ui/label";
import Image from "next/image";

// Logo brand colors
const colors = {
  navy: "#1D3B6C",
  navyLight: "#2A4A7A",
  green: "#2E7D32",
  greenLight: "#4CAF50",
  greenBright: "#81C784",
  cream: "#F5F7FA",
  white: "#FFFFFF",
  textOnNavy: "rgba(255,255,255,0.95)",
  textMuted: "#5C6B7A",
};

const SignInPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [error, setError] = useState<string | null>(null);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (lockoutTime !== null) {
      const interval = setInterval(() => {
        const timeLeft = lockoutTime - 1;
        if (timeLeft <= 0) {
          setLockoutTime(null);
        } else {
          setLockoutTime(timeLeft);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [lockoutTime]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLockoutTime(null);

    if (loading) return;
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn("credentials", { email, password, redirect: false });

      if (result?.error) {
        setLoading(false);
        const errorMessage = result.error;
        const lockoutMatch = errorMessage.match(/(\d+) minutes/);
        if (lockoutMatch) {
          const minutes = parseInt(lockoutMatch[1], 10);
          setLockoutTime(minutes * 60);
        }
        setError(errorMessage);
      } else {
        const callbackUrl = searchParams.get("callbackUrl");
        const redirectUrl = callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/dashboard";
        router.push(redirectUrl);
        router.refresh();
      }
    } catch (err) {
      console.error("Error during sign-in:", err);
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Brand with large logo */}
      <div
        className="hidden lg:flex lg:w-[44%] flex-col justify-between items-center p-10 xl:p-14 relative overflow-hidden"
        style={{ backgroundColor: colors.navy }}
      >
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/10 to-transparent" />
        <div className="relative z-10 w-full flex justify-start">
          <span className="text-lg font-semibold tracking-tight" style={{ color: colors.textOnNavy }}>
            RIDWAN FOUNDATION
          </span>
        </div>
        <div className="relative z-10 flex flex-col items-center justify-center flex-1 w-full">
          <Image
            src="/logo.jpeg"
            alt="RIDWAN FOUNDATION"
            width={220}
            height={220}
            className="w-60 xl:w-80 h-auto max-w-[80%] drop-shadow-2xl"
            priority
          />
          <h1 className="text-2xl xl:text-3xl font-bold tracking-tight mt-8 text-center" style={{ color: colors.textOnNavy }}>
            RIDWAN FOUNDATION - مركز السنة
          </h1>
          <p className="text-sm mt-2 opacity-90 text-center max-w-xs" style={{ color: colors.textOnNavy }}>
            Sign in to access your dashboard
          </p>
          <div className="flex gap-2 mt-4">
            <div className="h-1 w-12 rounded-full" style={{ backgroundColor: colors.green }} />
            <div className="h-1 w-8 rounded-full opacity-60" style={{ backgroundColor: colors.greenBright }} />
          </div>
        </div>
        <p className="relative z-10 text-sm opacity-70 text-center" style={{ color: colors.textOnNavy }}>
          Book and Sunnah upon the understanding of the Pious Predecessors.
        </p>
      </div>

      {/* Right panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#F8FAFC]">
        <div className="w-full max-w-[420px]">
          {/* Logo on mobile */}
          <div className="lg:hidden flex justify-center mb-8">
            <Image
              width={140}
              height={140}
              src="/logo.jpeg"
              alt="RIDWAN FOUNDATION"
              className="h-28 w-auto drop-shadow-lg"
            />
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/60 border border-gray-100 overflow-hidden">
            <div
              className="px-8 py-6 text-center lg:rounded-t-2xl"
              style={{ backgroundColor: colors.navy }}
            >
              <div className="hidden lg:block mx-auto mb-3">
                <Image
                  width={80}
                  height={80}
                  src="/logo.jpeg"
                  alt="Logo"
                  className="h-20 w-auto mx-auto drop-shadow-md"
                />
              </div>
              <h2 className="text-xl font-bold tracking-tight" style={{ color: colors.textOnNavy }}>
                Welcome back
              </h2>
              <p className="text-sm mt-1 opacity-90" style={{ color: colors.textOnNavy }}>
                Sign in to your account
              </p>
            </div>

            <div className="p-8 pt-6">
              {error && (
                <div
                  className="mb-6 px-4 py-3 rounded-xl text-sm font-medium border"
                  style={{ backgroundColor: "#FEF2F2", borderColor: "#FECACA", color: "#B91C1C" }}
                >
                  {error}
                </div>
              )}

              {lockoutTime !== null && (
                <div
                  className="mb-6 px-4 py-3 rounded-xl text-sm border"
                  style={{ backgroundColor: "#FFFBEB", borderColor: "#FDE68A", color: "#92400E" }}
                >
                  {lockoutTime > 0
                    ? `Too many failed attempts. Try again in ${Math.floor(lockoutTime / 60)}m ${lockoutTime % 60}s.`
                    : "You can try again now."}
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold" style={{ color: colors.navy }}>
                    Email address
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5" style={{ color: colors.textMuted }} />
                    </div>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="pl-10 h-11 rounded-xl border-gray-200 focus:border-[#2E7D32] focus:ring-2 focus:ring-[#2E7D32]/20 transition-colors"
                      placeholder="you@school.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={lockoutTime !== null}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold" style={{ color: colors.navy }}>
                    Password
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5" style={{ color: colors.textMuted }} />
                    </div>
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      className="pl-10 pr-10 h-11 rounded-xl border-gray-200 focus:border-[#2E7D32] focus:ring-2 focus:ring-[#2E7D32]/20 transition-colors"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={lockoutTime !== null}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center rounded-r-xl"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" style={{ color: colors.textMuted }} />
                      ) : (
                        <Eye className="h-5 w-5" style={{ color: colors.textMuted }} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <Link
                    href="/auth/forgot-password"
                    className="text-sm font-medium hover:underline transition-opacity"
                    style={{ color: colors.navy }}
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  disabled={loading || lockoutTime !== null}
                  className="w-full h-11 rounded-xl font-semibold text-white shadow-md hover:opacity-95 transition-all duration-200"
                  style={{ backgroundColor: colors.green }}
                >
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>
            </div>
          </div>

          <p className="mt-6 text-center text-sm" style={{ color: colors.textMuted }}>
            Secure access for staff and administrators.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
