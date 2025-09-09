import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Search, Book, Users, CreditCard, Shield, MessageSquare } from "lucide-react"

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Help Center
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 px-4">
              Find answers to common questions and learn how to use Sponza effectively
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 md:h-5 md:w-5" />
              <Input
                placeholder="Search for help..."
                className="pl-10 py-4 md:py-6 text-base md:text-lg bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group bg-white/60 backdrop-blur-sm border-0 shadow-md">
              <CardHeader className="p-4 md:p-6 text-center">
                <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-3 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                  <Book className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                </div>
                <CardTitle className="text-lg md:text-xl">Getting Started</CardTitle>
                <CardDescription className="text-sm md:text-base">Learn the basics of Sponza</CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group bg-white/60 backdrop-blur-sm border-0 shadow-md">
              <CardHeader className="p-4 md:p-6 text-center">
                <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-3 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Users className="h-6 md:h-8 w-6 md:w-8 text-blue-600" />
                </div>
                <CardTitle className="text-lg md:text-xl">Account & Profile</CardTitle>
                <CardDescription className="text-sm md:text-base">Manage your account settings</CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer group bg-white/60 backdrop-blur-sm border-0 shadow-md">
              <CardHeader className="p-4 md:p-6 text-center">
                <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-3 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                  <CreditCard className="h-6 md:h-8 w-6 md:w-8 text-green-600" />
                </div>
                <CardTitle className="text-lg md:text-xl">Payments & Billing</CardTitle>
                <CardDescription className="text-sm md:text-base">Payment methods and invoices</CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* FAQ Sections */}
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold mb-4">Getting Started</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>How do I create an account?</AccordionTrigger>
                  <AccordionContent>
                    To create an account, click the "Get Started" button in the top right corner. You'll need to provide your email address, create a password, and choose whether you're a brand or an influencer.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>What are the different account types?</AccordionTrigger>
                  <AccordionContent>
                    Sponza offers two main account types: Brand accounts for companies looking to collaborate with influencers, and Influencer accounts for content creators seeking brand partnerships.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>How do I complete my profile?</AccordionTrigger>
                  <AccordionContent>
                    After creating your account, you'll be guided through a profile completion process. This includes adding your bio, social media links, and portfolio content.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4">Campaigns & Collaboration</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-4">
                  <AccordionTrigger>How do I create a campaign?</AccordionTrigger>
                  <AccordionContent>
                    Brands can create campaigns by navigating to the Campaigns section and clicking "Create New Campaign." You'll need to provide campaign details, budget, and requirements.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-5">
                  <AccordionTrigger>How are payments processed?</AccordionTrigger>
                  <AccordionContent>
                    Payments are processed securely through our integrated payment system. Funds are held in escrow until campaign deliverables are completed and approved.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-6">
                  <AccordionTrigger>What happens if a campaign is disputed?</AccordionTrigger>
                  <AccordionContent>
                    In case of disputes, our support team will review the case and mediate between the brand and influencer to reach a fair resolution.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4">Account & Security</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-7">
                  <AccordionTrigger>How do I reset my password?</AccordionTrigger>
                  <AccordionContent>
                    Click the "Forgot Password" link on the login page. You'll receive an email with instructions to reset your password.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-8">
                  <AccordionTrigger>How secure is my data?</AccordionTrigger>
                  <AccordionContent>
                    We use industry-standard encryption and security measures to protect your data. All sensitive information is encrypted and stored securely.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-9">
                  <AccordionTrigger>Can I delete my account?</AccordionTrigger>
                  <AccordionContent>
                    Yes, you can delete your account from the Account Settings page. Please note that this action is permanent and cannot be undone.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Contact Support */}
          <div className="mt-8 md:mt-12 text-center">
            <Card className="max-w-2xl mx-auto shadow-lg border-0 bg-white/60 backdrop-blur-sm">
              <CardHeader className="p-4 md:p-6">
                <MessageSquare className="h-6 md:h-8 w-6 md:w-8 text-purple-600 mx-auto mb-2" />
                <CardTitle className="text-lg md:text-xl">Still Need Help?</CardTitle>
                <CardDescription className="text-sm md:text-base">Our support team is here to assist you</CardDescription>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 h-11 px-8 shadow-lg hover:shadow-xl transition-all duration-200">
                  Contact Support
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
