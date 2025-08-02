import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import Link from "next/link";
import MobileMenu from "./_components/MobileMenu";
import UserDropdown from "./_components/UserDropdown";
import { 
  BarChart3, 
  Bell,
  MessageCircle,
  Sparkles,
  GraduationCap
} from 'lucide-react';

export default async function StudentLayout({ children }: { children: React.ReactNode; }) {
  const session = await getServerSession(AuthOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  if ((session.user.role as string) !== "student") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Super Awesome Header */}
      <header className="bg-[#28a745] text-white shadow-2xl relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-20 left-1/2 w-60 h-60 bg-white/5 rounded-full blur-2xl animate-pulse delay-500"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Enhanced Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg border border-white/30">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-bounce"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Student Portal
                </h1>
                <p className="text-xs text-white/80 font-medium">Welcome to your academic journey</p>
              </div>
            </div>

            {/* Enhanced Desktop Menu Items */}
            <nav className="hidden lg:flex items-center space-x-1">
              <Link href="/dashboard/student" className="group relative px-6 py-3 text-white/90 hover:text-white font-medium transition-all duration-300 rounded-xl hover:bg-white/10 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 group-hover:animate-spin" />
                  <span>Dashboard</span>
                </div>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300"></div>
              </Link>
              
              <Link href="#" className="group relative px-6 py-3 text-white/90 hover:text-white font-medium transition-all duration-300 rounded-xl hover:bg-white/10 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Finance</span>
                </div>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300"></div>
              </Link>
              
              <Link href="/dashboard/student/results" className="group relative px-6 py-3 text-white/90 hover:text-white font-medium transition-all duration-300 rounded-xl hover:bg-white/10 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <GraduationCap className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  <span>Academics</span>
                </div>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300"></div>
              </Link>
              
              <Link href="#" className="group relative px-6 py-3 text-white/90 hover:text-white font-medium transition-all duration-300 rounded-xl hover:bg-white/10 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-4 h-4 group-hover:animate-pulse" />
                  <span>Student Messages</span>
                </div>
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300"></div>
              </Link>
            </nav>

            {/* Enhanced User Menu and Mobile Menu Button */}
            <div className="flex items-center space-x-4">
              {/* Enhanced Notification Bell */}
              <button className="relative p-3 text-white/90 hover:text-white transition-all duration-300 hover:bg-white/10 rounded-xl backdrop-blur-sm group">
                <Bell className="w-5 h-5 group-hover:animate-bounce" />
                <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              </button>
              
              {/* User Dropdown Component */}
              <UserDropdown />

              {/* Mobile Menu Component */}
              <MobileMenu />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
} 