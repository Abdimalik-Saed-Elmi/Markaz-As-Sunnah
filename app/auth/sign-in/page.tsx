"use client";
import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { Label } from "@/components/ui/label";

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

                // ✅ Extract Lockout Time from Error Message
                const lockoutMatch = errorMessage.match(/(\d+) minutes/);
                if (lockoutMatch) {
                    const minutes = parseInt(lockoutMatch[1], 10);
                    setLockoutTime(minutes * 60); // Convert minutes to seconds
                }

                setError(errorMessage);
            } else {
                const redirectUrl = searchParams.get("callbackUrl") || "/dashboard/admin";
                console.log("✅ Redirecting to:", redirectUrl);

                router.push(redirectUrl);
                router.refresh(); // 🔄 Force session refresh to update UI
            }
        } catch (error) {
            console.error("🚨 Error during sign-in:", error);
            setError("An unexpected error occurred. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-6 sm:p-8 rounded-xl shadow-2xl">
                <div className="text-center">
                    <div className="flex justify-center mb-4 transform hover:scale-105 transition-transform duration-300">
                        <img
                            src="/logo.jpg"
                            alt="Logo"
                            className="h-32 w-auto drop-shadow-md"
                        />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">
                        Welcome Back
                    </h2>
                    <p className="text-sm text-gray-600 max-w-xs mx-auto">
                        Sign in to your account to access your dashboard and manage your logistics
                    </p>
                    <div className="mt-4 flex justify-center space-x-4">
                        <div className="h-1 w-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {lockoutTime !== null && (
                    <div className="bg-yellow-50 border border-yellow-200 text-yellow-600 px-4 py-3 rounded-lg">
                        {lockoutTime > 0
                            ? `Too many failed attempts. Please try again in ${Math.floor(lockoutTime / 60)} minutes and ${lockoutTime % 60} seconds.`
                            : "You can now try again."}
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email Address
                            </Label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    className="pl-10 block w-full"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={lockoutTime !== null}
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password
                            </Label>
                            <div className="mt-1 relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" />
                                </div>
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="pl-10 block w-full"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    disabled={lockoutTime !== null}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5 text-gray-400" />
                                    ) : (
                                        <Eye className="h-5 w-5 text-gray-400" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="text-right">
                        <Link href="/auth/forgot-password" className="text-sm text-blue-600 hover:underline">
                            Forgot your password?
                        </Link>
                    </div>

                    <div>
                        <Button type="submit" disabled={loading || lockoutTime !== null} className="w-full">
                            {loading ? "Signing in..." : "Sign in"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SignInPage;
