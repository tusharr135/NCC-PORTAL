import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Users, Award, Target } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Hero: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <section id="home" className="relative min-h-screen bg-gradient-to-br from-[#0f172a] via-slate-900 to-black text-white overflow-hidden flex items-center pt-24">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-96 h-96 bg-ncc-red rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-ncc-navy rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-ncc-skyblue rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left Column - Text Content */}
          <div className="text-center lg:text-left space-y-6 lg:space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
              <ShieldCheck className="text-ncc-red" size={20} />
              <span className="text-sm font-bold tracking-normal">3 Maharashtra Battalion NCC | Mumbai 'A'</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-tight">
              Shape Your Future with <span className="text-ncc-red">NCC</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl lg:text-2xl text-slate-300 leading-relaxed">
              Build character, discipline, and leadership skills that last a lifetime
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <Link
                to="/enroll"
                onClick={(e: React.MouseEvent) => {
                  if (!user) {
                    e.preventDefault();
                    navigate('/login');
                  }
                }}
                className="group inline-flex items-center justify-center space-x-3 bg-ncc-red text-white px-8 py-4 lg:px-10 lg:py-5 rounded-2xl text-base lg:text-lg font-black shadow-lg hover:shadow-xl transition-all"
              >
                <span>Enroll Now</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center px-8 py-4 lg:px-10 lg:py-5 rounded-2xl text-base lg:text-lg font-black border-2 border-white/30 text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                Learn More
              </a>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 lg:gap-6 pt-8">
              <HeroStat icon={<Users />} val="500+" label="Active Cadets" />
              <HeroStat icon={<Award />} val="50+" label="Awards Won" />
              <HeroStat icon={<Target />} val="15+" label="Years Legacy" />
            </div>
          </div>

          {/* Right Column - Single PNG Image */}
          <div className="relative flex justify-center items-center lg:justify-end lg:pr-8 order-first lg:order-last mb-8 lg:mb-0">
            <div className="relative w-full max-w-[280px] md:max-w-[350px] lg:max-w-[450px] animate-in fade-in duration-1000">
              {/* Soft Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-ncc-red/20 via-ncc-navy/20 to-ncc-skyblue/20 blur-3xl opacity-60"></div>
              
              {/* Single PNG Image - Floating */}
              <img 
                src="/1.jpg" 
                alt="NCC Emblem" 
                className="relative w-full h-auto max-h-[550px] object-contain drop-shadow-[0_20px_50px_rgba(217,30,30,0.4)] hover:scale-105 transition-transform duration-500"
                style={{ filter: 'drop-shadow(0 25px 60px rgba(0, 0, 128, 0.3))' }}
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

const HeroStat: React.FC<{ icon: React.ReactNode, val: string, label: string }> = ({ icon, val, label }) => (
  <div className="flex flex-col items-center text-center space-y-2">
    <div className="p-3 bg-white/10 rounded-xl border border-white/20">
      {React.cloneElement(icon as React.ReactElement, { size: 24, className: 'text-ncc-red' })}
    </div>
    <div>
      <p className="text-2xl lg:text-3xl font-black">{val}</p>
      <p className="text-xs lg:text-sm text-slate-400 font-medium">{label}</p>
    </div>
  </div>
);
