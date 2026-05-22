
import React, { useState } from 'react';
import { Trophy, Medal, Star, Target, Crown, X, Info, Award } from 'lucide-react';

interface Achievement {
  id: number;
  title: string;
  icon: React.ReactNode;
  summary: string;
  details: string;
  year: string;
  images: string[];
}

export const Achievements: React.FC = () => {
  const [selected, setSelected] = useState<Achievement | null>(null);

  const achievements: Achievement[] = [
    {
      id: 1,
      title: "Best Unit Trophy",
      icon: <Trophy size={40} className="text-amber-400" />,
      summary: "Ranked #1 Unit in 3 Maharashtra Battalion.",
      details: "Our unit was evaluated on drill proficiency, academic records, and participation in state/national camps. The Battalion Commander personally handed over the trophy during the annual review. This achievement reflects the combined hard work of our ANO, SUOs, and every single cadet who maintained 100% attendance and discipline throughout the training year.",
      year: "2023-24",
      images: [
        "/5.jpeg",
        "/5.jpeg",
        "/5.jpeg"
      ]
    },
    {
      id: 2,
      title: "Shooting Excellence",
      icon: <Target size={40} className="text-ncc-red" />,
      summary: "Gold Medal at All India Thal Sainik Camp.",
      details: "Shooting is a core military skill taught at our unit. Our Gold medalist spent months practicing at the 3 Maharashtra BN firing range. At the national level camp in New Delhi, our cadet outperformed participants from all other Directorates in both Grouping and Application fire categories using the .22 Deluxe Rifle, bringing immense pride to Palghar.",
      year: "2022",
      images: [
        "/6.jpg",
        "/6.jpg",
        "/6.jpg"
      ]
    },
    {
      id: 3,
      title: "Republic Day Parade",
      icon: <Crown size={40} className="text-ncc-skyblue" />,
      summary: "Selection in the National RD Parade.",
      details: "Selection for the RDC is an grueling process spanning 4 months. Our three cadets were chosen based on their exceptional 'Guard of Honour' performance and cultural contributions. They stayed at the Garrison Parade Ground in Delhi, met the Prime Minister, and marched on Kartavya Path during the live telecast of the Republic Day parade on January 26th.",
      year: "2024",
      images: [
        "/6.jpg",
        "/6.jpg",
        "/6.jpg"
      ]
    },
    {
      id: 4,
      title: "Best Cadet Award",
      icon: <Medal size={40} className="text-emerald-500" />,
      summary: "Winner of Battalion Level Best Cadet competition.",
      details: "The 'Best Cadet' title is awarded to an all-rounder. Our SUO cleared written exams on military subjects, individual drill tests, and a rigorous interview by a board of officers. This award recognizes their potential as a future officer in the Indian Armed Forces and sets a benchmark for all junior cadets in the SD Palghar unit.",
      year: "2023",
      images: [
        "/7.avif",
        "/7.avif",
        "/7.avif"
      ]
    }
  ];

  return (
    <section id="achievements" className="py-20 lg:py-32 bg-white dark:bg-slate-950">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16 lg:mb-20 space-y-6">
          <span className="text-ncc-red font-black tracking-[0.3em] uppercase text-sm">
            Hall of Fame
          </span>
          <h2 className="text-4xl lg:text-6xl font-black text-ncc-navy dark:text-white leading-tight">
            Our <span className="text-ncc-red">Victory</span>
          </h2>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {achievements.map((item) => (
            <div 
              key={item.id}
              className="group relative bg-slate-50 dark:bg-slate-900/40 p-8 rounded-3xl border-b-4 border-transparent hover:border-ncc-red transition-all duration-300 hover:-translate-y-2 space-y-6"
            >
              <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                {item.icon}
              </div>
              <div className="space-y-3">
                <span className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{item.year}</span>
                <h4 className="text-2xl font-black dark:text-white leading-tight">{item.title}</h4>
                <p className="text-slate-500 dark:text-slate-400 font-medium line-clamp-2">{item.summary}</p>
              </div>
              <button 
                onClick={() => setSelected(item)}
                className="w-full py-4 rounded-2xl bg-white dark:bg-slate-800 text-ncc-navy dark:text-ncc-skyblue font-black shadow-sm group-hover:bg-ncc-navy group-hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <Award size={18} />
                <span>Learn More</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setSelected(null)}></div>
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-6xl p-0 rounded-[3rem] shadow-2xl animate-in fade-in zoom-in-95 duration-300 overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar">
            
            {/* Gallery Section */}
            <div className="grid grid-cols-3 gap-1 h-64 md:h-80 overflow-hidden">
               {selected.images.map((img, i) => (
                 <div key={i} className="h-full">
                    <img src={img} alt={`Achievement ${i+1}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700" />
                 </div>
               ))}
            </div>

            <div className="p-8 md:p-12 text-center">
              <button onClick={() => setSelected(null)} className="absolute top-8 right-8 text-white bg-black/50 p-2 rounded-full hover:text-ncc-red transition-colors z-20">
                <X size={24} />
              </button>

              <div className="inline-flex w-24 h-24 bg-ncc-navy text-white rounded-[2rem] items-center justify-center mb-8 shadow-2xl -mt-24 relative z-10 border-8 border-white dark:border-slate-900">
                {selected.icon}
              </div>

              <h3 className="text-4xl md:text-5xl font-black mb-2 dark:text-white">{selected.title}</h3>
              <p className="text-ncc-red font-black tracking-widest uppercase mb-8">{selected.year}</p>
              
              <div className="max-w-3xl mx-auto">
                <h4 className="text-xl font-bold mb-4 dark:text-ncc-skyblue text-ncc-navy flex items-center justify-center gap-2">
                  <Info size={20} /> Achievement Insight
                </h4>
                <p className="text-slate-600 dark:text-slate-300 text-xl leading-relaxed font-medium mb-12 text-left md:text-center">
                  {selected.details}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                 <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Level</p>
                    <p className="font-black text-slate-900 dark:text-white">Battalion / National</p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Unit</p>
                    <p className="font-black text-slate-900 dark:text-white">SD Palghar NCC</p>
                 </div>
                 <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Status</p>
                    <p className="font-black text-emerald-500 uppercase">Authenticated</p>
                 </div>
              </div>

              <button 
                onClick={() => setSelected(null)}
                className="w-full max-w-md bg-ncc-navy text-white py-5 rounded-[2rem] text-2xl font-black hover:bg-black transition-all shadow-2xl"
              >
                Great Achievement!
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
