'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Home, Search, ArrowLeft, HelpCircle } from 'lucide-react';

const quotes = [
	{
		text: "Looks like this page took an unexpected vacation!",
		author: '404 Explorer',
	},
	{
		text: 'Oops! This page seems to be playing hide and seek',
		author: 'Lost & Found Department',
	},
	{
		text: "The page you're looking for is taking a coffee break",
		author: 'Digital Barista',
	},
	{
		text: "Houston, we've got a 404! Page not found in this universe",
		author: 'Space Navigator',
	},
];

export default function NotFound() {
	const [quote, setQuote] = useState(quotes[0]);

	useEffect(() => {
		setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
	}, []);

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 flex items-center justify-center p-4 relative overflow-hidden">
			{/* Animated Background Elements */}
			<div className="absolute top-20 left-10 w-48 md:w-72 h-48 md:h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
			<div className="absolute top-40 right-10 w-48 md:w-72 h-48 md:h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
			<div className="absolute -bottom-8 left-20 w-48 md:w-72 h-48 md:h-72 bg-teal-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

			<div className="text-center max-w-4xl mx-auto px-4 relative z-10">
				{/* Badge */}
				<Badge className="mb-6 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 hover:from-purple-200 hover:to-blue-200 border-0 px-4 md:px-6 py-2 md:py-3 text-sm md:text-base shadow-lg">
					<HelpCircle className="h-4 md:h-5 w-4 md:w-5 mr-2" />
					Page Not Found
				</Badge>

				{/* 404 Title */}
				<h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 bg-clip-text text-transparent leading-tight">
					404
				</h1>

				{/* Quote */}
				<div className="mb-8 md:mb-12 p-6 md:p-8 bg-white/60 backdrop-blur-sm rounded-2xl md:rounded-3xl shadow-xl border-0">
					<p className="text-lg md:text-xl text-gray-700 italic mb-3 leading-relaxed">"{quote.text}"</p>
					<p className="text-sm md:text-base text-gray-500 font-medium">— {quote.author}</p>
				</div>

				{/* Message */}
				<p className="text-base md:text-lg text-gray-600 mb-8 md:mb-12 leading-relaxed max-w-2xl mx-auto">
					We can't seem to find the page you're looking for.
					<br className="hidden sm:block" />
					<span className="sm:hidden"> </span>Let's get you back on track!
				</p>

				{/* Action Buttons */}
				<div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center mb-8 md:mb-12">
					<Link href="/">
						<Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-200 px-6 md:px-8 py-4 md:py-6 text-base md:text-lg shadow-2xl hover:shadow-3xl">
							<Home className="mr-2 md:mr-3 h-5 md:h-6 w-5 md:w-6" />
							Back to Home
						</Button>
					</Link>

					<Button 
						size="lg" 
						variant="outline" 
						className="w-full sm:w-auto border-2 border-purple-200 hover:bg-purple-50 transform hover:scale-105 transition-all duration-200 px-6 md:px-8 py-4 md:py-6 text-base md:text-lg shadow-2xl hover:shadow-3xl bg-white/80 backdrop-blur-sm"
						onClick={() => window.history.back()}
					>
						<ArrowLeft className="mr-2 md:mr-3 h-5 md:h-6 w-5 md:w-6" />
						Go Back
					</Button>
				</div>

				{/* Quick Links */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-2xl mx-auto mb-8">
					{[
						{ href: '/features', label: 'Features' },
						{ href: '/pricing', label: 'Pricing' },
						{ href: '/about', label: 'About' },
						{ href: '/contact', label: 'Contact' }
					].map((link) => (
						<Link key={link.href} href={link.href}>
							<Button variant="ghost" className="w-full h-12 bg-white/40 backdrop-blur-sm hover:bg-white/60 border border-white/20 hover:border-purple-200 transition-all duration-200 text-sm md:text-base">
								{link.label}
							</Button>
						</Link>
					))}
				</div>

				{/* Help Link */}
				<div className="text-sm md:text-base text-gray-600">
					<p className="mb-2">Need help finding something specific?</p>
					<Link href="/contact" className="text-purple-600 hover:text-purple-700 font-medium underline decoration-2 underline-offset-4 hover:decoration-purple-300 transition-colors">
						Contact our support team
					</Link>
				</div>
			</div>
		</div>
	);
}
