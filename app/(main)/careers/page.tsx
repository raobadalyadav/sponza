'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  Users, 
  TrendingUp, 
  Heart,
  Coffee,
  Zap,
  Award,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';

const openPositions = [
  {
    id: 1,
    title: 'Senior Software Engineer',
    department: 'Engineering',
    location: 'Mumbai, India',
    type: 'Full-time',
    experience: '3-5 years',
    description: 'Build scalable web applications and APIs for our e-commerce platform.',
    skills: ['React', 'Node.js', 'MongoDB', 'AWS']
  },
  {
    id: 2,
    title: 'Product Manager',
    department: 'Product',
    location: 'Mumbai, India',
    type: 'Full-time',
    experience: '4-6 years',
    description: 'Lead product strategy and roadmap for automation solutions.',
    skills: ['Product Strategy', 'Analytics', 'Agile', 'User Research']
  },
  {
    id: 3,
    title: 'Electronics Engineer',
    department: 'Hardware',
    location: 'Mumbai, India',
    type: 'Full-time',
    experience: '2-4 years',
    description: 'Design and test electronic circuits and embedded systems.',
    skills: ['Circuit Design', 'PCB Layout', 'Embedded C', 'Testing']
  },
  {
    id: 4,
    title: 'Digital Marketing Specialist',
    department: 'Marketing',
    location: 'Remote',
    type: 'Full-time',
    experience: '2-3 years',
    description: 'Drive online marketing campaigns and growth initiatives.',
    skills: ['SEO', 'Google Ads', 'Social Media', 'Analytics']
  },
  {
    id: 5,
    title: 'Customer Success Manager',
    department: 'Customer Success',
    location: 'Mumbai, India',
    type: 'Full-time',
    experience: '3-5 years',
    description: 'Ensure customer satisfaction and drive retention.',
    skills: ['Customer Relations', 'Technical Support', 'CRM', 'Communication']
  },
  {
    id: 6,
    title: 'DevOps Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    experience: '3-4 years',
    description: 'Manage infrastructure and deployment pipelines.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD']
  }
];

const benefits = [
  {
    icon: Heart,
    title: 'Health & Wellness',
    description: 'Comprehensive health insurance and wellness programs'
  },
  {
    icon: TrendingUp,
    title: 'Growth Opportunities',
    description: 'Career development and learning opportunities'
  },
  {
    icon: Coffee,
    title: 'Work-Life Balance',
    description: 'Flexible hours and remote work options'
  },
  {
    icon: Award,
    title: 'Competitive Package',
    description: 'Attractive salary and performance bonuses'
  }
];

export default function CareersPage() {
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const [applicationData, setApplicationData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    experience: '',
    coverLetter: '',
    resume: null as File | null
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setApplicationData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setApplicationData(prev => ({ ...prev, resume: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // In a real application, you would upload the resume file and submit the application
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...applicationData,
          source: 'careers',
          interests: ['careers'],
          notes: `Job Application: ${applicationData.position} - ${applicationData.coverLetter}`,
        }),
      });

      if (response.ok) {
        toast.success('Application submitted successfully! We\'ll review and get back to you soon.');
        setApplicationData({
          name: '',
          email: '',
          phone: '',
          position: '',
          experience: '',
          coverLetter: '',
          resume: null
        });
        setSelectedJob(null);
      } else {
        toast.error('Failed to submit application. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center space-y-6 mb-12 md:mb-16">
          <Badge className="bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
            <Users className="h-4 md:h-5 w-4 md:w-5 mr-2" />
            Careers at Sponza
          </Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
            Join Our <span className="block sm:inline">Amazing Team</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed px-4">
            Be part of a dynamic team that's shaping the future of influencer marketing. 
            We're looking for passionate individuals to join our mission of connecting brands with authentic creators.
          </p>
        </div>

        {/* Company Culture */}
        <Card className="mb-12 md:mb-16 bg-gradient-to-r from-purple-50/50 via-white to-blue-50/50 border-0 shadow-xl">
          <CardContent className="p-6 md:p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-6">Why Work at Sponza?</h2>
                <p className="text-gray-600 mb-6 md:mb-8 text-base md:text-lg leading-relaxed">
                  We're not just building products; we're building the future of influencer marketing. Join a team of 
                  innovators, creators, and problem-solvers who are passionate about technology 
                  and making a real impact in connecting brands with authentic creators.
                </p>
                <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm md:text-base">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 md:h-5 w-4 md:w-5 text-purple-600" />
                    <span>150+ Team Members</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 md:h-5 w-4 md:w-5 text-purple-600" />
                    <span>Mumbai HQ</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 md:h-5 w-4 md:w-5 text-purple-600" />
                    <span>Fast Growing</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                {benefits.map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={index} className="text-center p-4 md:p-6 bg-white/80 backdrop-blur-sm rounded-xl md:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                      <Icon className="h-6 md:h-8 w-6 md:w-8 text-purple-600 mx-auto mb-2 md:mb-3 group-hover:scale-110 transition-transform" />
                      <h3 className="font-semibold text-xs md:text-sm mb-1">{benefit.title}</h3>
                      <p className="text-xs text-gray-600 leading-relaxed">{benefit.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Job Listings */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">Open Positions</h2>
            <div className="space-y-4 md:space-y-6">
              {openPositions.map((job) => (
                <Card key={job.id} className={`cursor-pointer transition-all duration-300 border-0 shadow-lg hover:shadow-xl bg-white/60 backdrop-blur-sm ${selectedJob === job.id ? 'ring-2 ring-purple-500 shadow-xl' : 'hover:-translate-y-1'}`}>
                  <CardContent className="p-4 md:p-6" onClick={() => setSelectedJob(job.id)}>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg md:text-xl font-semibold mb-1">{job.title}</h3>
                        <p className="text-gray-600 text-sm md:text-base">{job.department}</p>
                      </div>
                      <Badge variant="outline" className="w-fit bg-purple-50 text-purple-700 border-purple-200">{job.type}</Badge>
                    </div>
                    
                    <p className="text-gray-600 mb-4 text-sm md:text-base leading-relaxed">{job.description}</p>
                    
                    <div className="flex flex-wrap gap-3 md:gap-4 text-xs md:text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 md:h-4 w-3 md:w-4" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-3 md:h-4 w-3 md:w-4" />
                        {job.experience}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 md:h-4 w-3 md:w-4" />
                        {job.type}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs bg-gradient-to-r from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  
                    {selectedJob === job.id && (
                      <div className="mt-4 md:mt-6 pt-4 border-t border-gray-200">
                        <Button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setApplicationData(prev => ({ ...prev, position: job.title }));
                          }}
                          className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                          Apply for this Position
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Application Form */}
          <div>
            <Card className="sticky top-4 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
              <CardHeader className="p-4 md:p-6">
                <CardTitle className="text-lg md:text-xl">Apply Now</CardTitle>
              </CardHeader>
              <CardContent className="p-4 md:p-6 pt-0">
                <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                    <Input
                      id="name"
                      value={applicationData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                      className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-sm font-medium">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={applicationData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                      className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={applicationData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>

                  <div>
                    <Label htmlFor="position" className="text-sm font-medium">Position *</Label>
                    <Select value={applicationData.position} onValueChange={(value) => handleInputChange('position', value)}>
                      <SelectTrigger className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20">
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        {openPositions.map((job) => (
                          <SelectItem key={job.id} value={job.title}>
                            {job.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="experience" className="text-sm font-medium">Years of Experience</Label>
                    <Select value={applicationData.experience} onValueChange={(value) => handleInputChange('experience', value)}>
                      <SelectTrigger className="h-11 bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20">
                        <SelectValue placeholder="Select experience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-1">0-1 years</SelectItem>
                        <SelectItem value="1-3">1-3 years</SelectItem>
                        <SelectItem value="3-5">3-5 years</SelectItem>
                        <SelectItem value="5-8">5-8 years</SelectItem>
                        <SelectItem value="8+">8+ years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="resume" className="text-sm font-medium">Resume *</Label>
                    <div className="mt-2">
                      <label className="flex items-center justify-center w-full h-28 md:h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors">
                        <div className="text-center">
                          <Upload className="h-6 md:h-8 w-6 md:w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs md:text-sm text-gray-600">
                            {applicationData.resume ? applicationData.resume.name : 'Click to upload resume'}
                          </p>
                          <p className="text-xs text-gray-500">PDF, DOC, DOCX (max 5MB)</p>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          required
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="coverLetter" className="text-sm font-medium">Cover Letter</Label>
                    <Textarea
                      id="coverLetter"
                      placeholder="Tell us why you're interested in this position..."
                      value={applicationData.coverLetter}
                      onChange={(e) => handleInputChange('coverLetter', e.target.value)}
                      rows={4}
                      className="bg-white/50 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20"
                    />
                  </div>

                  <Button type="submit" className="w-full h-11 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200" disabled={loading}>
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Application'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Company Values */}
        <Card className="mt-12 md:mt-16 border-0 shadow-xl bg-white/60 backdrop-blur-sm">
          <CardHeader className="p-6 md:p-8">
            <CardTitle className="text-2xl md:text-3xl text-center">Our Values</CardTitle>
          </CardHeader>
          <CardContent className="p-6 md:p-8 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              <div className="text-center group">
                <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Zap className="h-8 md:h-10 w-8 md:w-10 text-purple-600" />
                </div>
                <h3 className="font-semibold text-base md:text-lg mb-2">Innovation</h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">We embrace new ideas and cutting-edge technology</p>
              </div>
              <div className="text-center group">
                <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-teal-100 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Users className="h-8 md:h-10 w-8 md:w-10 text-blue-600" />
                </div>
                <h3 className="font-semibold text-base md:text-lg mb-2">Collaboration</h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">We work together to achieve extraordinary results</p>
              </div>
              <div className="text-center group">
                <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 bg-gradient-to-br from-teal-100 to-green-100 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Award className="h-8 md:h-10 w-8 md:w-10 text-teal-600" />
                </div>
                <h3 className="font-semibold text-base md:text-lg mb-2">Excellence</h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">We strive for the highest standards in everything we do</p>
              </div>
              <div className="text-center group">
                <div className="w-16 md:w-20 h-16 md:h-20 mx-auto mb-4 bg-gradient-to-br from-pink-100 to-red-100 rounded-2xl md:rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Heart className="h-8 md:h-10 w-8 md:w-10 text-pink-600" />
                </div>
                <h3 className="font-semibold text-base md:text-lg mb-2">Passion</h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">We love what we do and it shows in our work</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
