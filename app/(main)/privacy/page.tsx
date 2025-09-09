import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, Eye, FileText, Users, Globe, Settings, Database, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16 relative">
            {/* Animated Background Elements */}
            <div className="absolute top-10 left-10 w-48 md:w-72 h-48 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute top-20 right-10 w-48 md:w-72 h-48 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            
            <div className="relative z-10">
              <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
                <Shield className="h-4 md:h-5 w-4 md:w-5 mr-2" />
                Privacy Policy
              </Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
                Privacy Policy
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed px-4">
                How we collect, use, and protect your personal information with transparency and care.
              </p>
            </div>
          </div>

          {/* Introduction */}
          <Card className="mb-12 md:mb-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                  <Shield className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl">Introduction</CardTitle>
                  <CardDescription className="text-sm md:text-base">
                    Last updated: January 15, 2024
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="space-y-4 md:space-y-6 text-gray-600">
                <p className="text-sm md:text-base leading-relaxed">
                  At Sponza, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the platform.
                </p>
                <p className="text-sm md:text-base leading-relaxed">
                  We reserve the right to make changes to this Privacy Policy at any time and for any reason. We will alert you about any changes by updating the "Last updated" date of this Privacy Policy. You are encouraged to periodically review this Privacy Policy to stay informed of updates.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Information We Collect */}
          <Card className="mb-12 md:mb-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-blue-100 to-teal-100 rounded-2xl flex items-center justify-center">
                  <Database className="h-6 md:h-8 w-6 md:w-8 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl">Information We Collect</CardTitle>
                  <CardDescription className="text-sm md:text-base">
                    Types of data we collect and how we collect it
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <div className="p-4 md:p-6 bg-blue-50/50 rounded-xl border border-blue-200">
                  <h3 className="font-semibold text-base md:text-lg mb-4">Personal Information</h3>
                  <ul className="space-y-2 text-sm md:text-base text-gray-600">
                    <li>• Name and contact information</li>
                    <li>• Account credentials</li>
                    <li>• Profile information</li>
                    <li>• Payment information</li>
                    <li>• Social media accounts</li>
                    <li>• Communication preferences</li>
                  </ul>
                </div>
                <div className="p-4 md:p-6 bg-teal-50/50 rounded-xl border border-teal-200">
                  <h3 className="font-semibold text-base md:text-lg mb-4">Usage Information</h3>
                  <ul className="space-y-2 text-sm md:text-base text-gray-600">
                    <li>• Platform activity logs</li>
                    <li>• Campaign performance data</li>
                    <li>• Device and browser information</li>
                    <li>• IP address and location data</li>
                    <li>• Cookies and similar technologies</li>
                    <li>• Analytics and metrics</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How We Use Your Information */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Settings className="h-6 w-6 text-green-600" />
                <CardTitle>How We Use Your Information</CardTitle>
              </div>
              <CardDescription>
                Purposes for which we process your data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Platform Operations</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Account management</li>
                    <li>• Campaign facilitation</li>
                    <li>• Payment processing</li>
                    <li>• Customer support</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Improvement & Analytics</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Platform optimization</li>
                    <li>• Performance analytics</li>
                    <li>• Feature development</li>
                    <li>• User experience</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Communication</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Service updates</li>
                    <li>• Marketing communications</li>
                    <li>• Campaign notifications</li>
                    <li>• Support messages</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Sharing & Disclosure */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Users className="h-6 w-6 text-orange-600" />
                <CardTitle>Data Sharing & Disclosure</CardTitle>
              </div>
              <CardDescription>
                How and when we share your information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4">Service Providers</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Cloud hosting services</li>
                      <li>• Payment processors</li>
                      <li>• Analytics providers</li>
                      <li>• Customer support tools</li>
                      <li>• Marketing platforms</li>
                      <li>• Security services</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-4">Legal Requirements</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Legal compliance</li>
                      <li>• Court orders</li>
                      <li>• Government requests</li>
                      <li>• Fraud prevention</li>
                      <li>• Terms enforcement</li>
                      <li>• Rights protection</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Your Rights */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Eye className="h-6 w-6 text-purple-600" />
                <CardTitle>Your Rights</CardTitle>
              </div>
              <CardDescription>
                Your rights regarding your personal data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Data Access & Control</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Access your personal data</li>
                    <li>• Correct inaccurate data</li>
                    <li>• Request data deletion</li>
                    <li>• Data portability</li>
                    <li>• Object to processing</li>
                    <li>• Withdraw consent</li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Privacy Preferences</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• Communication preferences</li>
                    <li>• Cookie settings</li>
                    <li>• Marketing opt-outs</li>
                    <li>• Profile visibility</li>
                    <li>• Data sharing controls</li>
                    <li>• Account settings</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* International Data Transfers */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Globe className="h-6 w-6 text-blue-600" />
                <CardTitle>International Data Transfers</CardTitle>
              </div>
              <CardDescription>
                How we handle data across borders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  We may transfer your personal information to countries other than your country of residence. These countries may have different data protection laws. We ensure appropriate safeguards are in place for such transfers, including:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Legal Frameworks</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Standard Contractual Clauses</li>
                      <li>• Binding Corporate Rules</li>
                      <li>• Adequacy Decisions</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Security Measures</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Encryption in transit</li>
                      <li>• Secure data centers</li>
                      <li>• Access controls</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Compliance</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• GDPR requirements</li>
                      <li>• Local regulations</li>
                      <li>• Industry standards</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Mail className="h-6 md:h-8 w-6 md:w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl text-white">Contact Information</CardTitle>
                  <CardDescription className="text-sm md:text-base text-white/80">
                    How to reach our privacy team
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="space-y-4 md:space-y-6">
                <p className="text-sm md:text-base text-white/90 leading-relaxed">
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                    <h4 className="font-semibold mb-3 text-base md:text-lg">Data Protection Officer</h4>
                    <ul className="text-sm md:text-base text-white/80 space-y-2">
                      <li>• Email: privacy@sponza.in</li>
                      <li>• Phone: +91 80000 00000</li>
                      <li>• Address: Mumbai, India</li>
                    </ul>
                  </div>
                  <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                    <h4 className="font-semibold mb-3 text-base md:text-lg">Data Subject Requests</h4>
                    <ul className="text-sm md:text-base text-white/80 space-y-2">
                      <li>• Request form: sponza.in/privacy/request</li>
                      <li>• Response time: 30 days</li>
                      <li>• Verification required</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
