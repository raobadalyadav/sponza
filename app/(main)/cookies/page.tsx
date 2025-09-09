"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Cookie, Shield, Settings, Info, CheckCircle, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

export default function CookiePolicyPage() {
  const [cookieSettings, setCookieSettings] = useState({
    essential: true,
    analytics: false,
    marketing: false,
    preferences: false
  })

  const handleSavePreferences = () => {
    // In a real app, you would save these preferences to localStorage or send to server
    localStorage.setItem('cookiePreferences', JSON.stringify(cookieSettings))
    toast.success('Cookie preferences saved successfully!')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
              <Cookie className="h-4 md:h-5 w-4 md:w-5 mr-2" />
              Cookie Policy
            </Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
              Cookie Policy
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed px-4">
              Learn about how we use cookies and manage your preferences for a personalized experience.
            </p>
          </div>

          {/* Cookie Settings */}
          <Card className="mb-12 md:mb-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                  <Settings className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl">Cookie Settings</CardTitle>
                  <CardDescription className="text-sm md:text-base">Manage your cookie preferences</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="space-y-6 md:space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 md:p-6 bg-green-50/50 rounded-xl border border-green-200">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Label className="text-base md:text-lg font-semibold">Essential Cookies</Label>
                      <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">Required</Badge>
                    </div>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      Required for the website to function properly. Cannot be disabled.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch disabled checked className="data-[state=checked]:bg-green-600" />
                    <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-600" />
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 md:p-6 bg-blue-50/50 rounded-xl border border-blue-200">
                  <div className="flex-1">
                    <Label className="text-base md:text-lg font-semibold">Analytics Cookies</Label>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed mt-2">
                      Help us understand how visitors interact with our website.
                    </p>
                  </div>
                  <Switch 
                    checked={cookieSettings.analytics}
                    onCheckedChange={(checked) => setCookieSettings(prev => ({ ...prev, analytics: checked }))}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 md:p-6 bg-orange-50/50 rounded-xl border border-orange-200">
                  <div className="flex-1">
                    <Label className="text-base md:text-lg font-semibold">Marketing Cookies</Label>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed mt-2">
                      Used to track visitors across websites for marketing purposes.
                    </p>
                  </div>
                  <Switch 
                    checked={cookieSettings.marketing}
                    onCheckedChange={(checked) => setCookieSettings(prev => ({ ...prev, marketing: checked }))}
                    className="data-[state=checked]:bg-orange-600"
                  />
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 md:p-6 bg-purple-50/50 rounded-xl border border-purple-200">
                  <div className="flex-1">
                    <Label className="text-base md:text-lg font-semibold">Preference Cookies</Label>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed mt-2">
                      Remember your settings and preferences for a better experience.
                    </p>
                  </div>
                  <Switch 
                    checked={cookieSettings.preferences}
                    onCheckedChange={(checked) => setCookieSettings(prev => ({ ...prev, preferences: checked }))}
                    className="data-[state=checked]:bg-purple-600"
                  />
                </div>
              </div>
              <div className="mt-6 md:mt-8 flex flex-col sm:flex-row gap-3 sm:justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setCookieSettings({ essential: true, analytics: false, marketing: false, preferences: false })}
                  className="bg-white/50 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                >
                  Reset to Default
                </Button>
                <Button 
                  onClick={handleSavePreferences}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cookie Types */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 mb-12 md:mb-16">
            <Card className="border-0 shadow-xl bg-white/60 backdrop-blur-sm">
              <CardHeader className="p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-blue-100 to-teal-100 rounded-2xl flex items-center justify-center">
                    <Cookie className="h-6 md:h-8 w-6 md:w-8 text-blue-600" />
                  </div>
                  <CardTitle className="text-xl md:text-2xl">Types of Cookies We Use</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 pt-0">
                <div className="space-y-6">
                  <div className="p-4 bg-green-50/50 rounded-xl border border-green-200">
                    <h3 className="font-semibold mb-2 text-base md:text-lg flex items-center gap-2">
                      <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-600" />
                      Essential Cookies
                    </h3>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      These cookies are necessary for the website to function properly. They enable basic functions like
                      page navigation and access to secure areas.
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200">
                    <h3 className="font-semibold mb-2 text-base md:text-lg">Analytics Cookies</h3>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      Help us understand how visitors interact with our website by collecting and reporting information
                      anonymously.
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-200">
                    <h3 className="font-semibold mb-2 text-base md:text-lg">Marketing Cookies</h3>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      Used to track visitors across websites to display relevant advertisements.
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-200">
                    <h3 className="font-semibold mb-2 text-base md:text-lg">Preference Cookies</h3>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      Enable the website to remember information that changes the way the website behaves or looks.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-white/60 backdrop-blur-sm">
              <CardHeader className="p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center">
                    <Shield className="h-6 md:h-8 w-6 md:w-8 text-green-600" />
                  </div>
                  <CardTitle className="text-xl md:text-2xl">Your Privacy Rights</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 pt-0">
                <div className="space-y-4 md:space-y-6">
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                    Under data protection laws, you have rights including:
                  </p>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      'Your right of access',
                      'Your right to rectification', 
                      'Your right to erasure',
                      'Your right to restrict processing',
                      'Your right to data portability',
                      'Your right to object'
                    ].map((right, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-green-50/50 rounded-lg border border-green-200">
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <span className="text-sm md:text-base text-gray-700">{right}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200">
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                      You can exercise these rights by contacting our Data Protection Officer at{' '}
                      <a href="mailto:privacy@sponza.in" className="text-blue-600 hover:text-blue-700 font-medium">
                        privacy@sponza.in
                      </a>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Information */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Info className="h-6 md:h-8 w-6 md:w-8 text-white" />
                </div>
                <CardTitle className="text-xl md:text-2xl text-white">Additional Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="space-y-4 md:space-y-6 text-sm md:text-base text-white/90">
                <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-300 flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      We may update this Cookie Policy from time to time to reflect changes in our practices or for other
                      operational, legal, or regulatory reasons. Please visit this Cookie Policy regularly to stay informed
                      about our use of cookies and related technologies.
                    </p>
                  </div>
                </div>
                <p className="leading-relaxed">
                  The date at the top of this Cookie Policy indicates when it was last updated. Your continued use of our
                  website after any such changes constitutes your acceptance of the new Cookie Policy.
                </p>
                <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                  <p className="leading-relaxed">
                    If you have any questions about our use of cookies or other technologies, please contact us at{' '}
                    <a href="mailto:privacy@sponza.in" className="text-white font-semibold hover:text-white/80 underline">
                      privacy@sponza.in
                    </a>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
