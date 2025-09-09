"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Calendar, User, Eye, Clock, Heart, Share2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { IBlog } from "@/lib/models/blog"
import { toast } from "sonner"

interface BlogDetailPageProps {
  params: {
    slug: string
  }
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  const [blog, setBlog] = useState<IBlog | null>(null)
  const [loading, setLoading] = useState(true)
  const [relatedBlogs, setRelatedBlogs] = useState<IBlog[]>([])
  const [liked, setLiked] = useState(false)

  const fetchBlog = async () => {
    try {
      const response = await fetch(`/api/blogs/slug/${params.slug}`)

      if (!response.ok) {
        throw new Error("Blog not found")
      }

      const blogData = await response.json()
      setBlog(blogData)

      // Fetch related blogs
      const relatedResponse = await fetch(`/api/blogs?category=${blogData.category}&limit=3&status=published`)
      if (relatedResponse.ok) {
        const relatedData = await relatedResponse.json()
        setRelatedBlogs(relatedData.blogs.filter((b: IBlog) => b._id !== blogData._id))
      }
    } catch (error) {
      console.error("Error fetching blog:", error)
      toast.error("Blog not found")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBlog()
  }, [params.slug])

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog?.title,
          text: blog?.excerpt,
          url: window.location.href,
        })
      } catch (error) {
        console.error("Error sharing:", error)
      }
    } else {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href)
      toast.success("Link copied to clipboard!")
    }
  }

  const handleLike = () => {
    setLiked(!liked)
    // Here you would typically make an API call to update the like count
    toast.success(liked ? "Removed from favorites" : "Added to favorites")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
        <div className="max-w-6xl mx-auto px-4 py-8 md:py-16">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded-xl mb-6 w-32" />
            <div className="h-6 bg-gray-200 rounded-lg mb-4 w-24" />
            <div className="h-12 bg-gray-200 rounded-xl mb-4" />
            <div className="h-6 bg-gray-200 rounded-lg mb-8 w-3/4" />
            <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl mb-8" />
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-xl">
              <div className="space-y-4">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-blue-100 rounded-3xl flex items-center justify-center">
            <ArrowLeft className="h-10 w-10 text-purple-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Blog not found</h1>
          <p className="text-gray-600 mb-6">The article you're looking for doesn't exist or has been moved.</p>
          <Link href="/blog">
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      {/* Header */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          <Link href="/blog">
            <Button variant="ghost" className="mb-6 hover:bg-purple-50 hover:text-purple-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>

          <div className="space-y-4 md:space-y-6">
            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200">{blog.category}</Badge>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">{blog.title}</h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed">{blog.excerpt}</p>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
              <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm md:text-base text-gray-500">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  {blog.author.name}
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  {formatDate(blog.publishedAt!)}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  {blog.readTime} min read
                </div>
                <div className="flex items-center">
                  <Eye className="h-4 w-4 mr-2" />
                  {blog.views} views
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLike} 
                  className={`hover:bg-red-50 ${liked ? "text-red-500 bg-red-50" : "hover:text-red-600"}`}
                >
                  <Heart className={`h-4 w-4 mr-2 ${liked ? "fill-current" : ""}`} />
                  {blog.likes + (liked ? 1 : 0)}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShare} className="hover:bg-blue-50 hover:text-blue-600">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Image */}
      {blog.featuredImage && (
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          <div className="aspect-video relative rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl">
            <Image src={blog.featuredImage || "/placeholder.svg"} alt={blog.title} fill className="object-cover" />
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 pb-12 md:pb-20">
        <Card className="border-0 shadow-xl bg-white/60 backdrop-blur-sm">
          <CardContent className="p-6 md:p-8 lg:p-12">
            <div className="prose prose-lg md:prose-xl max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-purple-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-code:bg-purple-50 prose-code:text-purple-700 prose-code:px-2 prose-code:py-1 prose-code:rounded" 
                 dangerouslySetInnerHTML={{ __html: blog.content }} 
            />

            <Separator className="my-8 md:my-12" />

            {/* Tags */}
            {blog.tags.length > 0 && (
              <div className="mb-8 md:mb-12">
                <h3 className="text-lg md:text-xl font-semibold mb-4 md:mb-6">Tags</h3>
                <div className="flex flex-wrap gap-2 md:gap-3">
                  {blog.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Author Info */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 md:p-8 border border-purple-100">
              <div className="flex items-center gap-4 md:gap-6">
                <div className="w-16 md:w-20 h-16 md:h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xl md:text-2xl font-bold">{blog.author.name.charAt(0)}</span>
                </div>
                <div>
                  <h4 className="text-lg md:text-xl font-semibold text-gray-900">{blog.author.name}</h4>
                  <p className="text-gray-600 text-sm md:text-base">Content Writer at Sponza</p>
                  <p className="text-gray-500 text-xs md:text-sm mt-1">Passionate about influencer marketing and digital trends</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Articles */}
        {relatedBlogs.length > 0 && (
          <div className="mt-12 md:mt-20">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 md:mb-12">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {relatedBlogs.map((relatedBlog) => (
                <Card key={relatedBlog._id} className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-0 shadow-lg bg-white/60 backdrop-blur-sm hover:-translate-y-1">
                  <Link href={`/blog/${relatedBlog.slug}`}>
                    <div className="aspect-video relative bg-gray-200 overflow-hidden">
                      {relatedBlog.featuredImage ? (
                        <Image
                          src={relatedBlog.featuredImage || "/placeholder.svg"}
                          alt={relatedBlog.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-500 via-blue-500 to-teal-500 group-hover:from-purple-600 group-hover:via-blue-600 group-hover:to-teal-600 transition-all duration-300">
                          <span className="text-white text-xl md:text-2xl font-bold">{relatedBlog.title.charAt(0)}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"></div>
                    </div>
                  </Link>
                  <CardContent className="p-4 md:p-6">
                    <Badge className="mb-3 bg-purple-100 text-purple-700 hover:bg-purple-200">
                      {relatedBlog.category}
                    </Badge>
                    <Link href={`/blog/${relatedBlog.slug}`}>
                      <h3 className="font-semibold text-gray-900 hover:text-purple-600 transition-colors line-clamp-2 mb-2 group-hover:text-purple-600 text-base md:text-lg">
                        {relatedBlog.title}
                      </h3>
                    </Link>
                    <p className="text-sm md:text-base text-gray-600 line-clamp-2 leading-relaxed">{relatedBlog.excerpt}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
