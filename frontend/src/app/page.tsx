'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Calendar, Clock, MapPin, CheckCircle, Star, Users, Heart } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CardSwap, { Card } from '@/components/CardSwap';
import AuthModal from '@/components/AuthModal';
import { Marquee } from '@/components/ui/marquee';
import CountUp from '@/components/ui/CountUp';

export default function LandingPage() {
  const router = useRouter();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check authentication status by checking for token
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const handleBookNow = () => {
    // Double-check token exists
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/booking/date');
    } else {
      sessionStorage.setItem('intendedPath', '/booking/date');
      setAuthMode('login');
      setIsAuthModalOpen(true);
    }
  };

  const handleLoginClick = () => {
    setAuthMode('login');
    setIsAuthModalOpen(true);
  };

  const handleSignupClick = () => {
    setAuthMode('signup');
    setIsAuthModalOpen(true);
  };

  const handleAuthModalClose = () => {
    setIsAuthModalOpen(false);
    // Refresh auth status by checking for token
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  };

  const features = [
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'Easy Booking',
      description: 'Reserve your Pilates session in just a few clicks. Select your preferred date, time, and court.',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Private Sessions',
      description: 'Enjoy more focused, one-on-one training in your own private court space.',
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Expert Guidance',
      description: 'Our certified instructors provide personalized attention to help you achieve your goals.',
    },
  ];

  const benefits = [
    'Improve flexibility and posture',
    'Build core strength',
    'Reduce stress and tension',
    'Enhance mind-body connection',
    'Suitable for all fitness levels',
    'State-of-the-art equipment',
  ];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Navigation */}
      <Navbar onLoginClick={handleLoginClick} onBookClick={handleBookNow} />

      {/* Hero Section */}
      <section className="landing-hero py-14 pt-30">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="animate-slide-right">
              <span className="inline-block px-4 py-2 bg-[var(--sage)] text-[var(--primary-dark)] rounded-full text-sm font-medium mb-6">
                Premium Pilates Experience
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[var(--foreground)] leading-tight mb-6">
                Transform Your Body,{' '}
                <span className="text-[var(--primary)]">Elevate Your Mind</span>
              </h1>
              <p className="text-lg text-[var(--muted)] mb-8 leading-relaxed">
                Experience the art of Pilates in our serene studio. Private sessions designed to
                strengthen, lengthen, and balance your body with expert guidance.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleBookNow}
                  className="btn-primary !w-full sm:!w-auto !px-8 !py-4 text-lg"
                >
                  Book Your Session
                </button>
                <button
                  onClick={handleSignupClick}
                  className="btn-outline !w-full sm:!w-auto"
                >
                  Get Started
                </button>
              </div>
            </div>

            {/* Right Image/Visual */}
            <div className="relative hidden md:flex md:justify-center animate-slide-up">
              <CardSwap
                width={400}
                height={400}
                cardDistance={25}
                verticalDistance={30}
                delay={3500}
                pauseOnHover={false}
                easing="elastic"
              >
                <Card className="overflow-hidden rounded-3xl" style={{ width: '400px', height: '400px' }}>
                  <Image
                    src="/pilates.jpg"
                    alt="Pilates Training 1"
                    fill
                    sizes="400px"
                    className="object-cover"
                    priority
                  />
                </Card>

                <Card className="overflow-hidden rounded-3xl" style={{ width: '400px', height: '400px' }}>
                  <Image
                    src="/pilates2.jpg"
                    alt="Pilates Training 2"
                    fill
                    sizes="400px"
                    className="object-cover"
                    priority
                  />
                </Card>

                <Card className="overflow-hidden rounded-3xl" style={{ width: '400px', height: '400px' }}>
                  <Image
                    src="/pilates3.jpg"
                    alt="Pilates Training 3"
                    fill
                    sizes="400px"
                    className="object-cover"
                    priority
                  />
                </Card>
              </CardSwap>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-[var(--sage)] text-[var(--primary-dark)] rounded-full text-sm font-medium mb-4">
              Why Choose Us
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
              A Better Way to Practice Pilates
            </h2>
            <p className="text-[var(--muted)] max-w-2xl mx-auto">
              We&apos;ve designed every aspect of our studio to provide you with the ultimate Pilates experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card text-center"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--sage)] flex items-center justify-center text-[var(--primary)]">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-[var(--foreground)] mb-3">
                  {feature.title}
                </h3>
                <p className="text-[var(--muted)]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section >

      {/* Benefits Section */}
      < section className="py-14 bg-[var(--cream)]" >
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-4 py-2 bg-white text-[var(--accent)] rounded-full text-sm font-medium mb-4">
                Benefits
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-6">
                Discover the DIRO Difference
              </h2>
              <p className="text-[var(--muted)] mb-8">
                Our holistic approach to Pilates goes beyond physical fitness.
                Experience transformation in every session.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-[var(--primary)] flex-shrink-0" />
                    <span className="text-[var(--foreground)]">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-[var(--primary-light)] to-[var(--sage)]">
                <Image
                  src="/pilates4.png"
                  alt="Pilates Benefits"
                  fill
                  className="object-cover rounded-3xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section >

      {/* Testimonials Section */}
      < section className="py-14 bg-white relative overflow-hidden" >
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-2 bg-[var(--sage)] text-[var(--primary-dark)] rounded-full text-sm font-medium mb-4">
              Testimonials
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
              What Our Clients Say
            </h2>
          </div>

          <div className="relative flex h-[600px] w-full flex-row items-center justify-center gap-4 overflow-hidden">
            <Marquee pauseOnHover vertical className="[--duration:25s]">
              {[
                {
                  name: "Michael Chen",
                  role: "Member since 2023",
                  avatar: "MC",
                  quote: "Best Pilates studio in town! The facilities are top-notch and I've seen amazing improvements in my core strength.",
                },
                {
                  name: "Sarah Johnson",
                  role: "Member since 2024",
                  avatar: "SJ",
                  quote: "DIRO Pilates has completely transformed my fitness journey. The instructors are incredibly knowledgeable.",
                },
                {
                  name: "Emma Rodriguez",
                  role: "Member since 2025",
                  avatar: "ER",
                  quote: "I love the private court setup. It makes me feel comfortable and focused during every session.",
                },
                {
                  name: "David Park",
                  role: "Member since 2024",
                  avatar: "DP",
                  quote: "The personalized attention I receive here is unmatched. My flexibility has improved dramatically!",
                },
              ].map((review, idx) => (
                <div
                  key={idx}
                  className="relative w-80 cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-[var(--sage)] flex items-center justify-center flex-shrink-0">
                      <span className="text-[var(--primary)] font-bold text-lg">{review.avatar}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-[var(--foreground)]">{review.name}</p>
                      <p className="text-xs text-[var(--muted)]">{review.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[var(--primary)] text-[var(--primary)]" />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed">"{review.quote}"</p>
                </div>
              ))}
            </Marquee>

            <Marquee reverse pauseOnHover vertical className="[--duration:20s]">
              {[
                {
                  name: "Lisa Anderson",
                  role: "Member since 2023",
                  avatar: "LA",
                  quote: "The booking system is so easy to use. I can schedule my sessions in seconds!",
                },
                {
                  name: "James Wilson",
                  role: "Member since 2024",
                  avatar: "JW",
                  quote: "Professional instructors who truly care about your progress. Highly recommend DIRO!",
                },
                {
                  name: "Maria Garcia",
                  role: "Member since 2025",
                  avatar: "MG",
                  quote: "Clean facilities, friendly staff, and amazing results. What more could you ask for?",
                },
                {
                  name: "Tom Brown",
                  role: "Member since 2023",
                  avatar: "TB",
                  quote: "I've tried many studios, but DIRO stands out with its personalized approach and expertise.",
                },
              ].map((review, idx) => (
                <div
                  key={idx}
                  className="relative w-80 cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-[var(--sage)] flex items-center justify-center flex-shrink-0">
                      <span className="text-[var(--primary)] font-bold text-lg">{review.avatar}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-[var(--foreground)]">{review.name}</p>
                      <p className="text-xs text-[var(--muted)]">{review.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[var(--primary)] text-[var(--primary)]" />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed">"{review.quote}"</p>
                </div>
              ))}
            </Marquee>

            <Marquee pauseOnHover vertical className="[--duration:15s]">
              {[
                {
                  name: "Rachel Kim",
                  role: "Member since 2024",
                  avatar: "RK",
                  quote: "My posture has improved significantly since joining. The instructors are fantastic!",
                },
                {
                  name: "Alex Martinez",
                  role: "Member since 2023",
                  avatar: "AM",
                  quote: "State-of-the-art equipment and a welcoming atmosphere. DIRO is the best!",
                },
                {
                  name: "Sophie Taylor",
                  role: "Member since 2025",
                  avatar: "ST",
                  quote: "I appreciate the attention to detail and the customized workout plans. Truly exceptional!",
                },
                {
                  name: "Chris Lee",
                  role: "Member since 2024",
                  avatar: "CL",
                  quote: "The private courts give me the confidence to focus on my form. Great investment in my health!",
                },
              ].map((review, idx) => (
                <div
                  key={idx}
                  className="relative w-80 cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-[var(--sage)] flex items-center justify-center flex-shrink-0">
                      <span className="text-[var(--primary)] font-bold text-lg">{review.avatar}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-[var(--foreground)]">{review.name}</p>
                      <p className="text-xs text-[var(--muted)]">{review.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[var(--primary)] text-[var(--primary)]" />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed">"{review.quote}"</p>
                </div>
              ))}
            </Marquee>

            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-white"></div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white"></div>
          </div>
        </div>
      </section >

      {/* Statistics Section */}
      < section className="py-14 bg-[var(--cream)]" >
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)]">
              Our Impact
            </h2>
            <p className="text-[var(--muted)] mt-2">
              Trusted by hundreds of members across our facilities
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-6xl font-bold text-[var(--primary)] mb-2">
                <CountUp to={500} duration={2.5} />+
              </div>
              <div className="text-xl font-semibold text-[var(--primary)] mb-1">Healthy Members</div>
              <div className="text-[var(--muted)]">Active community transforming their wellness</div>
            </div>

            <div className="text-center">
              <div className="text-6xl font-bold text-[var(--primary)] mb-2">
                <CountUp to={6} duration={2} />
              </div>
              <div className="text-xl font-semibold text-[var(--primary)] mb-1">Private Courts</div>
              <div className="text-[var(--muted)]">Premium facilities designed for your comfort</div>
            </div>

            <div className="text-center">
              <div className="text-6xl font-bold text-[var(--primary)] mb-2">
                <CountUp to={4.9} duration={2.5} />
              </div>
              <div className="text-xl font-semibold text-[var(--primary)] mb-1">Star Rating</div>
              <div className="text-[var(--muted)]">Based on 200+ verified reviews</div>
            </div>
          </div>
        </div>
      </section >

      {/* CTA Section */}
      < section className="py-16 bg-[var(--primary)]" >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-white/80 mb-8 text-lg">
            Book your first session today and experience the transformative power of Pilates.
          </p>
          <button
            onClick={handleBookNow}
            className="btn-accent !px-10 !py-4 text-lg"
          >
            Book Your First Session
          </button>
        </div>
      </section >

      {/* Footer */}
      < footer className="py-8 bg-[var(--foreground)]" >
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">DIRO Pilates</h3>
              <p className="text-white/60">Transform your body, elevate your mind.</p>
            </div>
            <div className="flex gap-6 text-white/60">
              <a href="#" className="hover:text-white transition-colors">About</a>
              <a href="#" className="hover:text-white transition-colors">Classes</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/10 text-center text-white/40 text-sm">
            © 2026 DIRO Pilates. All rights reserved.
          </div>
        </div>
      </footer >

      {/* Auth Modal */}
      < AuthModal
        isOpen={isAuthModalOpen}
        onClose={handleAuthModalClose}
        initialMode={authMode}
      />
    </div >
  );
}
