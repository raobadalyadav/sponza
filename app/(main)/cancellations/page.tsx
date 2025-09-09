"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Phone, Mail, MessageCircle, RefreshCw, Shield, Clock, AlertCircle } from "lucide-react"
export default function CancellationTermsPage() {
  const terms = [
    {
      title: "1. Refund Eligibility & Time Frames",
      content: [
        "• Standard subscriptions: Full refund within first 14 days",
        "• Premium packages: 30-day money-back guarantee",
        "• Enterprise solutions: Custom terms as per agreement",
        "• Free trial upgrades: 7-day refund window after first charge",
        "• Add-on services: 48-hour cancellation policy",
      ],
    },
    {
      title: "2. How to Request a Refund",
      content: [
        "• Log in to your dashboard and visit 'Billing & Subscriptions'",
        "• Click on 'Request Refund' next to eligible purchases",
        "• Fill out the refund request form with necessary details",
        "• Upload any supporting documentation if required",
        "• Receive confirmation email with tracking number",
      ],
    },
    {
      title: "3. Cancellation Guidelines",
      content: [
        "• Cancel anytime through your account dashboard",
        "• No cancellation fees for standard subscriptions",
        "• Premium features remain active until billing cycle ends",
        "• Data retention for 30 days post-cancellation",
        "• Option to download your data before account closure",
      ],
    },
    {
      title: "4. Exceptions & Special Cases",
      content: [
        "• Custom development work is non-refundable",
        "• Bulk purchases have special refund terms",
        "• Promotional offers may have different policies",
        "• Enterprise contracts require 30-day notice",
        "• Abuse of refund policy may result in account restrictions",
      ],
    },
    {
      title: "5. Processing & Timelines",
      content: [
        "• Standard refunds processed within 3-5 business days",
        "• International transactions may take 5-7 business days",
        "• Original payment method will be credited",
        "• Partial refunds calculated pro-rata",
        "• Bank processing times may vary by institution",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12 md:mb-16">
            <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
              <RefreshCw className="h-4 md:h-5 w-4 md:w-5 mr-2" />
              Refund & Cancellation
            </Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
              Refund & Cancellation Policy
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed px-4">
              Transparent and fair policies designed to protect both our users and service quality.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm md:text-base text-gray-600">
              <div className="flex items-center gap-2">
                <Clock className="h-4 md:h-5 w-4 md:w-5 text-purple-600" />
                <span>Last updated: June 4, 2025</span>
              </div>
              <Button variant="outline" size="sm" className="flex items-center bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300 shadow-sm">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>

          {/* Introduction */}
          <Card className="mb-12 md:mb-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center">
                  <Shield className="h-6 md:h-8 w-6 md:w-8 text-purple-600" />
                </div>
                <CardTitle className="text-xl md:text-2xl">Our Commitment to You</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                At Sponza Connect, we believe in transparent and fair policies. Our refund and
                cancellation terms are designed to protect both our users and service quality.
                This document outlines our comprehensive policy, including eligibility,
                processes, and special conditions.
              </p>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="mb-12 md:mb-16">
            <Accordion type="single" collapsible className="space-y-4 md:space-y-6">
              {terms.map((term, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="bg-white/60 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg border-0 overflow-hidden"
                >
                  <AccordionTrigger className="px-4 md:px-6 py-4 md:py-6 hover:bg-purple-50/50 transition-colors text-left">
                    <span className="text-base md:text-lg font-semibold text-gray-900 pr-4">{term.title}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 md:px-6 py-4 md:py-6 pt-0">
                    <ul className="space-y-3 text-gray-600">
                      {term.content.map((item, i) => (
                        <li key={i} className="flex items-start text-sm md:text-base leading-relaxed">
                          <span className="block">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Contact Section */}
          <Card className="border-0 shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <CardHeader className="p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="w-12 md:w-16 h-12 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <MessageCircle className="h-6 md:h-8 w-6 md:w-8 text-white" />
                </div>
                <CardTitle className="text-xl md:text-2xl text-white">Need Assistance?</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0">
              <p className="text-white/90 mb-6 md:mb-8 text-base md:text-lg">
                Our support team is here to help you with any questions about refunds or cancellations.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                <div className="flex items-start space-x-3 md:space-x-4">
                  <div className="p-2 md:p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                    <Phone className="h-4 md:h-5 w-4 md:w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 md:mb-2 text-base md:text-lg">Phone Support</h4>
                    <p className="text-sm md:text-base text-white/80">24/7 at +91 9431497529</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 md:space-x-4">
                  <div className="p-2 md:p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                    <Mail className="h-4 md:h-5 w-4 md:w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 md:mb-2 text-base md:text-lg">Email Us</h4>
                    <p className="text-sm md:text-base text-white/80">support@sponza.in</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 md:space-x-4">
                  <div className="p-2 md:p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                    <MessageCircle className="h-4 md:h-5 w-4 md:w-5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1 md:mb-2 text-base md:text-lg">Live Chat</h4>
                    <p className="text-sm md:text-base text-white/80">Available 9AM-6PM EST</p>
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
