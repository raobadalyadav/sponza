import { Metadata, Viewport } from "next";
import { generateMetadata, generateViewport } from "@/lib/metadata";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Shield, Users, TrendingUp } from "lucide-react";

export const viewport = generateViewport();

export const metadata: Metadata = generateMetadata({
  title: "Authentication",
  description: "Secure authentication for Sponza's influencer marketing platform. Sign in, register, or reset your password.",
  keywords: [
    "login",
    "sign up",
    "register",
    "password reset",
    "authentication",
    "account security",
    "influencer platform login",
  ],
  noIndex: true,
});

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Mobile Header */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between p-4 border-b bg-white/80 backdrop-blur-sm">
          <Link href="/" className="flex items-center space-x-2">
            <Image
              src="/logo.png"
              alt="Sponza"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Sponza
            </span>
          </Link>
          <Link 
            href="/" 
            className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to home
          </Link>
        </div>
      </div>

      <div className="min-h-screen lg:grid lg:grid-cols-2">
        {/* Left Panel - Enhanced */}
        <div className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
          {/* Background with overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-purple-700 to-blue-700" />
          <div className="absolute inset-0 bg-black/20" />
          
          {/* Decorative elements */}
          <div className="absolute top-20 right-20 w-32 h-32 bg-white/10 rounded-full blur-xl" />
          <div className="absolute bottom-40 left-20 w-24 h-24 bg-blue-400/20 rounded-full blur-lg" />
          
          {/* Header */}
          <div className="relative z-20">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="p-2 bg-white/10 rounded-xl group-hover:bg-white/20 transition-colors">
                <Image
                  src="/logo-white.png"
                  alt="Sponza"
                  width={32}
                  height={32}
                  className="rounded-lg"
                />
              </div>
              <span className="text-2xl font-bold">Sponza</span>
            </Link>
          </div>

          {/* Content */}
          <div className="relative z-20 space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl font-bold leading-tight">
                Connect with the right
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  influencers
                </span>
              </h1>
              <p className="text-lg text-purple-100 leading-relaxed">
                Join thousands of brands and creators building authentic partnerships on Sponza.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-lg">
                  <Shield className="h-5 w-5" />
                </div>
                <span className="text-purple-100">Secure & trusted platform</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-lg">
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-purple-100">10,000+ active creators</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-lg">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <span className="text-purple-100">AI-powered matching</span>
              </div>
            </div>
          </div>

          {/* Testimonial */}
          <div className="relative z-20">
            <blockquote className="space-y-4">
              <p className="text-lg italic text-purple-100">
                "Sponza transformed our influencer marketing. We've seen 3x better ROI and found amazing creators we never would have discovered otherwise."
              </p>
              <footer className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center text-sm font-bold text-purple-900">
                  SD
                </div>
                <div>
                  <div className="font-medium">Sofia Davis</div>
                  <div className="text-sm text-purple-200">Marketing Director, TechCorp</div>
                </div>
              </footer>
            </blockquote>
          </div>
        </div>

        {/* Right Panel - Form Container */}
        <div className="flex items-center justify-center p-4 lg:p-8">
          <div className="w-full max-w-md space-y-6">
            {/* Back to home link for desktop */}
            <div className="hidden lg:block">
              <Link 
                href="/" 
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors group"
              >
                <ArrowLeft className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                Back to home
              </Link>
            </div>
            
            {/* Form container with enhanced styling */}
            <div className="bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl p-6 lg:p-8 shadow-xl">
              {children}
            </div>
            
            {/* Footer */}
            <div className="text-center text-xs text-muted-foreground">
              <p>Protected by industry-standard encryption</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
