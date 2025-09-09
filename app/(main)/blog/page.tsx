"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, Calendar, User, Eye, Clock, TrendingUp, BookOpen, Filter } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { IBlog } from "@/lib/models/blog"

export default function BlogPage() {
  const [blogs, setBlogs] = useState<IBlog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const categories = [
    "Marketing",
    "Influencer Tips",
    "Brand Stories",
    "Industry News",
    "Platform Updates",
    "Case Studies",
  ]

  const fetchBlogs = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "12",
        status: "published",
        search: searchTerm,
        ...(categoryFilter !== "all" && { category: categoryFilter }),
      })

      const response = await fetch(`/api/blogs?${params}`)

      if (!response.ok) {
        throw new Error("Failed to fetch blogs")
      }

      const data = await response.json()
      setBlogs(data.blogs)
      setTotalPages(data.pagination.pages)
    } catch (error) {
      console.error("Error fetching blogs:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBlogs()
  }, [currentPage, searchTerm, categoryFilter])

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Hero Section */}
      <section className="relative py-12 md:py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-blue-600/5 to-teal-600/5"></div>
        <div className="absolute top-20 left-10 w-48 md:w-72 h-48 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-48 md:w-72 h-48 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto text-center relative z-10 max-w-7xl">
          <Badge className="mb-4 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
            <BookOpen className="h-4 md:h-5 w-4 md:w-5 mr-2" />
            Latest Insights
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
            Sponza Blog
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed px-4">
            Insights, tips, and stories from the world of influencer marketing. Stay ahead with expert advice and industry trends.
          </p>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto">
            <div className="text-center group">
              <div className="text-2xl md:text-3xl font-bold text-purple-600 group-hover:scale-110 transition-transform">
                500+
              </div>
              <div className="text-xs md:text-sm text-gray-600">Articles</div>
            </div>
            <div className="text-center group">
              <div className="text-2xl md:text-3xl font-bold text-blue-600 group-hover:scale-110 transition-transform">
                50K+
              </div>
              <div className="text-xs md:text-sm text-gray-600">Readers</div>
            </div>
            <div className="text-center group">
              <div className="text-2xl md:text-3xl font-bold text-teal-600 group-hover:scale-110 transition-transform">
                25+
              </div>
              <div className="text-xs md:text-sm text-gray-600">Authors</div>
            </div>
            <div className="text-center group">
              <div className="text-2xl md:text-3xl font-bold text-green-600 group-hover:scale-110 transition-transform">
                Weekly
              </div>
              <div className="text-xs md:text-sm text-gray-600">Updates</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 md:py-12 px-4 bg-white/60 backdrop-blur-sm border-y border-white/20">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 md:h-5 md:w-5" />
              <Input
                placeholder="Search articles, topics, or authors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 md:pl-12 h-11 md:h-12 text-base bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 shadow-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[200px] h-11 md:h-12 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 shadow-sm">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" className="h-11 md:h-12 px-6 bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300 shadow-sm">
                <TrendingUp className="h-4 w-4 mr-2" />
                Trending
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-12 md:py-20 px-4">
        <div className="container mx-auto max-w-7xl">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden shadow-lg border-0 bg-white/60 backdrop-blur-sm">
                  <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
                  <CardContent className="p-4 md:p-6">
                    <div className="space-y-3">
                      <div className="h-4 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-16 md:py-24">
              <div className="w-20 md:w-24 h-20 md:h-24 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-blue-100 rounded-3xl flex items-center justify-center">
                <BookOpen className="h-10 md:h-12 w-10 md:w-12 text-purple-600" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">No articles found</h3>
              <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>
              <Button onClick={() => { setSearchTerm(''); setCategoryFilter('all'); }} className="bg-purple-600 hover:bg-purple-700">
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {blogs.map((blog) => (
                  <Card key={blog._id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:-translate-y-1">
                    <Link href={`/blog/${blog.slug}`}>
                      <div className="aspect-video relative bg-gray-200 overflow-hidden">
                        {blog.featuredImage ? (
                          <Image
                            src={blog.featuredImage || "/placeholder.svg"}
                            alt={blog.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-500 via-blue-500 to-teal-500 group-hover:from-purple-600 group-hover:via-blue-600 group-hover:to-teal-600 transition-all duration-300">
                            <span className="text-white text-2xl md:text-3xl font-bold">{blog.title.charAt(0)}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"></div>
                      </div>
                    </Link>
                    <CardContent className="p-4 md:p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700 hover:bg-purple-200">{blog.category}</Badge>
                        <div className="flex items-center text-xs md:text-sm text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {blog.readTime} min read
                        </div>
                      </div>

                      <Link href={`/blog/${blog.slug}`}>
                        <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 hover:text-purple-600 transition-colors line-clamp-2 group-hover:text-purple-600">
                          {blog.title}
                        </h3>
                      </Link>

                      <p className="text-sm md:text-base text-gray-600 mb-4 line-clamp-3 leading-relaxed">{blog.excerpt}</p>

                      <div className="flex items-center justify-between text-xs md:text-sm text-gray-500">
                        <div className="flex items-center gap-3 md:gap-4">
                          <div className="flex items-center">
                            <User className="h-3 md:h-4 w-3 md:w-4 mr-1" />
                            <span className="truncate max-w-20 md:max-w-none">{blog.author.name}</span>
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-3 md:h-4 w-3 md:w-4 mr-1" />
                            <span className="hidden sm:inline">
                              {formatDate(
                                typeof blog.publishedAt === "string"
                                  ? blog.publishedAt || ""
                                  : blog.publishedAt?.toISOString() || ""
                              )}
                            </span>
                            <span className="sm:hidden">
                              {new Date(
                                typeof blog.publishedAt === "string"
                                  ? blog.publishedAt || ""
                                  : blog.publishedAt?.toISOString() || ""
                              ).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Eye className="h-3 md:h-4 w-3 md:w-4 mr-1" />
                          {blog.views}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12 md:mt-16">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="w-full sm:w-auto h-11 px-6 bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-10 h-10 p-0 ${currentPage === pageNum ? 'bg-purple-600 hover:bg-purple-700' : 'bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300'} shadow-sm`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    {totalPages > 5 && (
                      <>
                        <span className="px-2 text-gray-500">...</span>
                        <Button
                          variant={currentPage === totalPages ? "default" : "outline"}
                          onClick={() => setCurrentPage(totalPages)}
                          className={`w-10 h-10 p-0 ${currentPage === totalPages ? 'bg-purple-600 hover:bg-purple-700' : 'bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300'} shadow-sm`}
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="w-full sm:w-auto h-11 px-6 bg-white/50 border-gray-200 hover:bg-purple-50 hover:border-purple-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
