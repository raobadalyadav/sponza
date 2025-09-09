import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, Key, AlertTriangle, Eye, FileCheck, Users, CheckCircle } from "lucide-react";

export default function SecurityPage() {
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
                Security at Sponza
              </Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
                Security at Sponza
              </h1>
              <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed px-4">
                Your data security is our top priority with enterprise-grade protection and compliance.
              </p>
            </div>
          </div>

          {/* Security Overview */}
          <Card className="mb-12 md:mb-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                  <Shield className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl">Security Overview</CardTitle>
                  <CardDescription className="text-sm md:text-base">
                    Our comprehensive security measures protect your data
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                <div className="p-4 md:p-6 bg-green-50/50 rounded-xl border border-green-200">
                  <h3 className="font-semibold text-base md:text-lg mb-4 flex items-center gap-2">
                    <CheckCircle className="h-4 md:h-5 w-4 md:w-5 text-green-600" />
                    Infrastructure Security
                  </h3>
                  <ul className="space-y-2 text-sm md:text-base text-gray-600">
                    <li>• AWS Cloud Infrastructure with 99.99% uptime</li>
                    <li>• Multi-region data replication</li>
                    <li>• DDoS protection and mitigation</li>
                    <li>• Regular security audits and penetration testing</li>
                    <li>• Automated threat detection and response</li>
                    <li>• 24/7 security monitoring</li>
                  </ul>
                </div>
                <div className="p-4 md:p-6 bg-blue-50/50 rounded-xl border border-blue-200">
                  <h3 className="font-semibold text-base md:text-lg mb-4 flex items-center gap-2">
                    <Key className="h-4 md:h-5 w-4 md:w-5 text-blue-600" />
                    Data Protection
                  </h3>
                  <ul className="space-y-2 text-sm md:text-base text-gray-600">
                    <li>• End-to-end encryption for all data in transit</li>
                    <li>• AES-256 encryption for data at rest</li>
                    <li>• Regular security backups</li>
                    <li>• Data retention policies</li>
                    <li>• GDPR and CCPA compliance</li>
                    <li>• SOC 2 Type II certified</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Authentication & Access Control */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Key className="h-6 w-6 text-blue-600" />
                <CardTitle>Authentication & Access Control</CardTitle>
              </div>
              <CardDescription>
                Multi-layered authentication and authorization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Multi-Factor Authentication</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• SMS verification</li>
                      <li>• Authenticator apps</li>
                      <li>• Hardware security keys</li>
                      <li>• Biometric authentication</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Role-Based Access</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Granular permissions</li>
                      <li>• Team-based access</li>
                      <li>• Audit logging</li>
                      <li>• Session management</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">API Security</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• API key management</li>
                      <li>• OAuth 2.0 support</li>
                      <li>• Rate limiting</li>
                      <li>• IP whitelisting</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Privacy */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Eye className="h-6 w-6 text-green-600" />
                <CardTitle>Data Privacy</CardTitle>
              </div>
              <CardDescription>
                How we protect and manage your data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4">Data Processing</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Data minimization principles</li>
                      <li>• Purpose limitation</li>
                      <li>• Data subject rights</li>
                      <li>• Privacy by design</li>
                      <li>• Regular privacy impact assessments</li>
                      <li>• Data processing agreements</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-4">Compliance</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• GDPR compliance</li>
                      <li>• CCPA/CPRA compliance</li>
                      <li>• ISO 27001 certified</li>
                      <li>• Regular compliance audits</li>
                      <li>• Data protection officer</li>
                      <li>• Privacy policy updates</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Best Practices */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <FileCheck className="h-6 w-6 text-orange-600" />
                <CardTitle>Security Best Practices</CardTitle>
              </div>
              <CardDescription>
                Guidelines for maintaining secure usage of our platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold mb-4">Account Security</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Use strong, unique passwords</li>
                      <li>• Enable MFA for all accounts</li>
                      <li>• Regularly review account activity</li>
                      <li>• Update security settings</li>
                      <li>• Monitor API key usage</li>
                      <li>• Report suspicious activity</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-4">Data Management</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Regular data backups</li>
                      <li>• Secure data sharing</li>
                      <li>• Data classification</li>
                      <li>• Access review procedures</li>
                      <li>• Secure file handling</li>
                      <li>• Data retention policies</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Incident Response */}
          <Card className="mb-12">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                <CardTitle>Incident Response</CardTitle>
              </div>
              <CardDescription>
                Our approach to security incidents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Detection</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• 24/7 monitoring</li>
                      <li>• Automated alerts</li>
                      <li>• Threat intelligence</li>
                      <li>• User reporting</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Response</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Dedicated response team</li>
                      <li>• Incident classification</li>
                      <li>• Containment procedures</li>
                      <li>• Communication protocols</li>
                    </ul>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Recovery</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• System restoration</li>
                      <li>• Data recovery</li>
                      <li>• Post-incident review</li>
                      <li>• Prevention measures</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Contact */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Users className="h-6 md:h-8 w-6 md:w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl md:text-2xl text-white">Security Contact</CardTitle>
                  <CardDescription className="text-sm md:text-base text-white/80">
                    How to reach our security team
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <div className="space-y-4 md:space-y-6">
                <p className="text-sm md:text-base text-white/90 leading-relaxed">
                  For security concerns, vulnerability reports, or security-related questions, please contact our security team:
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                    <h4 className="font-semibold mb-3 text-base md:text-lg">Security Team</h4>
                    <ul className="text-sm md:text-base text-white/80 space-y-2">
                      <li>• Email: security@sponza.in</li>
                      <li>• PGP Key: 0x1234567890ABCDEF</li>
                      <li>• Response time: 24 hours</li>
                    </ul>
                  </div>
                  <div className="p-4 md:p-6 bg-white/10 backdrop-blur-sm rounded-xl">
                    <h4 className="font-semibold mb-3 text-base md:text-lg">Bug Bounty Program</h4>
                    <ul className="text-sm md:text-base text-white/80 space-y-2">
                      <li>• Platform: HackerOne</li>
                      <li>• Rewards: Up to $10,000</li>
                      <li>• Scope: All production systems</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
