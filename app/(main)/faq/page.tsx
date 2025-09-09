import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { MessageSquare, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Frequently Asked Questions
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 px-4">
              Find answers to common questions about Sponza
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 md:h-5 md:w-5" />
              <Input
                placeholder="Search FAQs..."
                className="pl-10 py-4 md:py-6 text-base md:text-lg bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {/* FAQ Categories */}
          <div className="space-y-6 md:space-y-8">
            {/* Getting Started */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 shadow-lg border border-white/20">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-purple-600">Getting Started</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-purple-600">How do I create an account?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    To create an account, click the "Get Started" button in the top right corner. You'll need to provide your email address, create a password, and choose whether you're a brand or an influencer.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-purple-600">What are the different account types?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    Sponza offers two main account types: Brand accounts for companies looking to collaborate with influencers, and Influencer accounts for content creators seeking brand partnerships.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-purple-600">How do I complete my profile?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    After creating your account, you'll be guided through a profile completion process. This includes adding your bio, social media links, and portfolio content.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Campaigns & Collaboration */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 shadow-lg border border-white/20">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-blue-600">Campaigns & Collaboration</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-4" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-blue-600">How do I create a campaign?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    Brands can create campaigns by navigating to the Campaigns section and clicking "Create New Campaign." You'll need to provide campaign details, budget, and requirements.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-5" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-blue-600">How are payments processed?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    Payments are processed securely through our integrated payment system. Funds are held in escrow until campaign deliverables are completed and approved.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-6" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-blue-600">What happens if a campaign is disputed?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    In case of disputes, our support team will review the case and mediate between the brand and influencer to reach a fair resolution.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Account & Security */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 shadow-lg border border-white/20">
              <h2 className="text-xl md:text-2xl font-bold mb-4 text-green-600">Account & Security</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-7" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-green-600">How do I reset my password?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    Click the "Forgot Password" link on the login page. You'll receive an email with instructions to reset your password.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-8" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-green-600">How secure is my data?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
                    We use industry-standard encryption and security measures to protect your data. All sensitive information is encrypted and stored securely.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-9" className="border-gray-200">
                  <AccordionTrigger className="text-sm md:text-base font-medium hover:text-green-600">Can I delete my account?</AccordionTrigger>
                  <AccordionContent className="text-sm md:text-base text-gray-600 leading-relaxed">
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
