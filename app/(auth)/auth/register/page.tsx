"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Eye, EyeOff, Building2, Gift, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"

import { Icons } from "@/components/icons"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [inviteCode, setInviteCode] = useState("")
  const [inviteInfo, setInviteInfo] = useState<any>(null)
  const [isValidatingInvite, setIsValidatingInvite] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState("")
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    agreeToTerms: false,
  })

  useEffect(() => {
    // Get URL parameters
    const invite = searchParams.get("invite")
    const role = searchParams.get("role")
    const plan = searchParams.get("plan")

    // Set invite code if provided
    if (invite) {
      setInviteCode(invite)
      validateInviteCode(invite)
    }

    // Set role if provided in URL
    if (role && (role === "brand" || role === "influencer")) {
      setFormData((prev) => ({ ...prev, role }))
    }

    // Set plan if provided
    if (plan) {
      setSelectedPlan(plan)
    }
  }, [searchParams])

  const validateInviteCode = async (code: string) => {
    if (!code.trim()) {
      setInviteInfo(null)
      return
    }

    setIsValidatingInvite(true)
    try {
      const response = await fetch(`/api/invitations/validate?code=${encodeURIComponent(code)}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setInviteInfo(data.invitation)
        // Set role from invitation if available
        if (data.invitation.metadata?.role) {
          setFormData((prev) => ({ ...prev, role: data.invitation.metadata.role }))
        }
        // Set email from invitation if available
        if (data.invitation.inviteeEmail) {
          setFormData((prev) => ({ ...prev, email: data.invitation.inviteeEmail }))
        }
        setError("")
      } else {
        setInviteInfo(null)
        if (code.trim()) {
          setError(data.error || "Invalid invitation code")
        }
      }
    } catch (error) {
      console.error("Failed to validate invite code:", error)
      setInviteInfo(null)
      if (code.trim()) {
        setError("Failed to validate invitation code")
      }
    } finally {
      setIsValidatingInvite(false)
    }
  }

  const checkPasswordStrength = (password: string) => {
    let strength = 0
    if (password.length >= 8) strength += 25
    if (/[A-Z]/.test(password)) strength += 25
    if (/[a-z]/.test(password)) strength += 25
    if (/[0-9]/.test(password)) strength += 25
    setPasswordStrength(strength)
  }

  const getPasswordStrengthText = (strength: number) => {
    if (strength <= 25) return "Weak"
    if (strength <= 50) return "Fair"
    if (strength <= 75) return "Good"
    return "Strong"
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError("")

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (passwordStrength < 50) {
      setError("Please choose a stronger password")
      setIsLoading(false)
      return
    }

    if (!formData.role && !inviteInfo?.metadata?.role) {
      setError("Please select your role")
      setIsLoading(false)
      return
    }

    if (!formData.agreeToTerms) {
      setError("Please agree to the terms and conditions")
      setIsLoading(false)
      return
    }

    try {
      const registrationData = {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role || inviteInfo?.metadata?.role || "influencer",
        inviteCode: inviteCode || undefined,
        plan: selectedPlan || undefined,
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registrationData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Registration failed")
      }

      if (data.invitation) {
        toast.success(`Welcome! You were invited by ${data.invitation.inviterName}`)
      } else {
        toast.success("Registration successful!")
      }

      // Redirect based on user role
      const userRole = data.user.role
      if (userRole === "brand") {
        router.push("/dashboard/brand")
      } else if (userRole === "influencer") {
        router.push("/dashboard/influencer")
      } else if (userRole === "admin") {
        router.push("/dashboard/admin")
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      setError(error.message)
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const planInfo = {
    starter: { name: "Starter Plan", description: "Free forever with basic features" },
    professional: { name: "Professional Plan", description: "Advanced features for growing businesses" },
    enterprise: { name: "Enterprise Plan", description: "Custom solutions for large organizations" },
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
        <div className="space-y-2">
          {inviteInfo ? (
            <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg">
              <Gift className="h-4 w-4" />
              <span className="text-sm font-medium">
                You've been invited by {inviteInfo.inviterName}!
              </span>
            </div>
          ) : selectedPlan ? (
            <div className="flex items-center justify-center gap-2 text-blue-600 bg-blue-50 p-3 rounded-lg">
              <Badge variant="outline" className="text-blue-600 border-blue-200">
                {planInfo[selectedPlan as keyof typeof planInfo]?.name || selectedPlan}
              </Badge>
              <span className="text-sm">
                {planInfo[selectedPlan as keyof typeof planInfo]?.description}
              </span>
            </div>
          ) : (
            <p className="text-muted-foreground">
              Get started with Sponza today
            </p>
          )}
        </div>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <Alert variant="destructive" className="border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {inviteInfo && (
          <Alert className="border-green-200 bg-green-50">
            <Gift className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Using invitation code: <strong>{inviteCode}</strong>
              {inviteInfo.metadata?.role && (
                <span>
                  {" "}
                  for <strong>{inviteInfo.metadata.role}</strong> role
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}

        {selectedPlan && (
          <Alert className="border-blue-200 bg-blue-50">
            <AlertDescription className="text-blue-800">
              You'll be registered for the{" "}
              <strong>{planInfo[selectedPlan as keyof typeof planInfo]?.name || selectedPlan}</strong> plan
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {!inviteCode && (
            <div className="space-y-2">
              <Label htmlFor="inviteCode" className="text-sm font-medium">
                Invitation Code <span className="text-gray-400">(Optional)</span>
              </Label>
              <div className="relative">
                <Input
                  id="inviteCode"
                  placeholder="Enter invitation code"
                  value={inviteCode}
                  onChange={(e) => {
                    const code = e.target.value
                    setInviteCode(code)
                    validateInviteCode(code)
                  }}
                  disabled={isLoading}
                  className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
                />
                {isValidatingInvite && (
                  <Icons.spinner className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-purple-600" />
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium">
                Full Name
              </Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                disabled={isLoading}
                className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={isLoading || (inviteInfo?.inviteeEmail && formData.email === inviteInfo.inviteeEmail)}
                className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value })
                    checkPasswordStrength(e.target.value)
                  }}
                  required
                  disabled={isLoading}
                  className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-11 px-3 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  disabled={isLoading}
                  className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-11 px-3 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-500" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {formData.password && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Password strength:</span>
                <span
                  className={
                    passwordStrength >= 75
                      ? "text-green-600 font-medium"
                      : passwordStrength >= 50
                        ? "text-yellow-600 font-medium"
                        : "text-red-600 font-medium"
                  }
                >
                  {getPasswordStrengthText(passwordStrength)}
                </span>
              </div>
              <Progress 
                value={passwordStrength} 
                className="h-2"
              />
              <p className="text-xs text-gray-500">
                Use 8+ characters with uppercase, lowercase, and numbers for a strong password.
              </p>
            </div>
          )}

          {!inviteInfo?.metadata?.role && !searchParams.get("role") && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">I am a</Label>
              <RadioGroup
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <Label
                  htmlFor="brand"
                  className={`flex items-center space-x-3 rounded-lg border-2 bg-white/50 p-4 hover:bg-white/80 cursor-pointer transition-all ${
                    formData.role === "brand" 
                      ? "border-purple-500 bg-purple-50 ring-2 ring-purple-500/20" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <RadioGroupItem value="brand" id="brand" className="sr-only" />
                  <div className={`p-2 rounded-lg ${
                    formData.role === "brand" ? "bg-purple-100" : "bg-gray-100"
                  }`}>
                    <Building2 className={`h-5 w-5 ${
                      formData.role === "brand" ? "text-purple-600" : "text-gray-600"
                    }`} />
                  </div>
                  <div>
                    <div className="font-medium">Brand</div>
                    <div className="text-sm text-gray-500">Find and work with creators</div>
                  </div>
                </Label>
                <Label
                  htmlFor="influencer"
                  className={`flex items-center space-x-3 rounded-lg border-2 bg-white/50 p-4 hover:bg-white/80 cursor-pointer transition-all ${
                    formData.role === "influencer" 
                      ? "border-purple-500 bg-purple-50 ring-2 ring-purple-500/20" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <RadioGroupItem value="influencer" id="influencer" className="sr-only" />
                  <div className={`p-2 rounded-lg ${
                    formData.role === "influencer" ? "bg-purple-100" : "bg-gray-100"
                  }`}>
                    <User className={`h-5 w-5 ${
                      formData.role === "influencer" ? "text-purple-600" : "text-gray-600"
                    }`} />
                  </div>
                  <div>
                    <div className="font-medium">Creator</div>
                    <div className="text-sm text-gray-500">Monetize your content</div>
                  </div>
                </Label>
              </RadioGroup>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
            <Checkbox
              id="terms"
              checked={formData.agreeToTerms}
              onCheckedChange={(checked) => setFormData({ ...formData, agreeToTerms: checked as boolean })}
              disabled={isLoading}
              className="mt-0.5 border-gray-300 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
            />
            <Label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed">
              I agree to Sponza's{" "}
              <Link href="/terms" className="text-purple-600 hover:text-purple-700 font-medium">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-purple-600 hover:text-purple-700 font-medium">
                Privacy Policy
              </Link>
            </Label>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
            disabled={isLoading}
          >
            {isLoading && <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Creating account..." : "Create Account"}
          </Button>
        </div>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-500">Already have an account?</span>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/auth/login"
          className="inline-flex items-center justify-center w-full h-11 border border-gray-200 bg-white hover:bg-gray-50 text-gray-900 font-medium rounded-md transition-colors"
        >
          Sign in instead
        </Link>
      </div>
    </div>
  )
}
