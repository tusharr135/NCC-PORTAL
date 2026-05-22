import React from 'react';
import { Star, Award, GraduationCap, Briefcase } from 'lucide-react';

export const Benefits: React.FC = () => {
  const benefits = [
    {
      title: "Defence Entry",
      desc: "Special entry for NCC 'C' certificate holders in Army, Navy, and Air Force.",
      icon: <Star className="text-amber-500" />
    },
    {
      title: "SSB Interviews",
      desc: "Exemption from written exams for some posts and weightage in selection process.",
      icon: <Award className="text-ncc-red" />
    },
    {
      title: "Academic Perks",
      desc: "Bonus marks in various university exams and preference in higher education.",
      icon: <GraduationCap className="text-ncc-navy" />
    },
    {
      title: "Personality Development",
      desc: "Immense growth in confidence, leadership, and public speaking skills.",
      icon: <Briefcase className="text-ncc-skyblue" />
    }
  ];

  return (
    <section className="py-20 bg-slate-900 text-white overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-ncc-red via-ncc-navy to-ncc-skyblue"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2">
            <h2 className="text-ncc-skyblue font-bold tracking-widest uppercase mb-4">Why Join Us?</h2>
            <h3 className="text-4xl lg:text-5xl font-black mb-8 title-font leading-tight">
              A Career Catalyst for Future <span className="text-ncc-red">Officers</span>
            </h3>
            <p className="text-slate-400 text-lg mb-10">
              The NCC is not just an organization; it is a way of life. Cadets trained under this banner have a distinct advantage in both civilian and military careers.
            </p>
            
            <div className="space-y-6">
              {benefits.map((b, idx) => (
                <div key={idx} className="flex items-start space-x-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="mt-1 p-2 bg-white/10 rounded-lg">
                    {b.icon}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold">{b.title}</h4>
                    <p className="text-slate-400">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="lg:w-1/2 grid grid-cols-2 gap-4">
             <div className="space-y-4">
                <img src="/5.jpeg" alt="NCC Training" className="rounded-3xl object-cover h-64 w-full" />
                <img src="/6.jpg" alt="NCC Drill" className="rounded-3xl object-cover h-48 w-full" />
             </div>
             <div className="space-y-4 pt-8">
                <img src="/6.jpeg" alt="NCC Adventure" className="rounded-3xl object-cover h-48 w-full" />
                <img src="/7.avif" alt="NCC Leadership" className="rounded-3xl object-cover h-64 w-full" />
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};
