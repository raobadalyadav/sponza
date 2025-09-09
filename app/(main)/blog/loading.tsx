import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen } from "lucide-react"

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Hero Section Skeleton */}
      <section className="relative py-12 md:py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-blue-600/5 to-teal-600/5"></div>
        <div className="absolute top-20 left-10 w-48 md:w-72 h-48 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-48 md:w-72 h-48 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto text-center relative z-10 max-w-7xl">
          <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg animate-pulse">
            <BookOpen className="h-4 md:h-5 w-4 md:w-5 mr-2" />
            Loading Insights...
          </Badge>
          <div className="h-12 md:h-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl mb-6 animate-pulse"></div>
          <div className="h-6 md:h-8 bg-gray-200 rounded-xl mb-8 max-w-4xl mx-auto animate-pulse"></div>
          
          {/* Stats Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="text-center group">
                <div className="h-8 md:h-10 bg-gray-200 rounded-lg mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded mb-1 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filters Skeleton */}
      <section className="py-8 md:py-12 px-4 bg-white/60 backdrop-blur-sm border-y border-white/20">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
            <div className="h-12 bg-gray-200 rounded-xl flex-1 animate-pulse"></div>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <div className="h-12 w-full sm:w-48 bg-gray-200 rounded-xl animate-pulse"></div>
              <div className="h-12 w-full sm:w-32 bg-gray-200 rounded-xl animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Posts Skeleton */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden shadow-lg border-0 bg-white/60 backdrop-blur-sm">
                <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="h-4 w-12 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
