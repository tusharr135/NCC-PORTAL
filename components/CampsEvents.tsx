import React, { useState } from 'react';
import { Calendar, MapPin, X, Info, Image as ImageIcon } from 'lucide-react';

interface Camp {
  id: number;
  title: string;
  type: 'Camp' | 'Event';
  location: string;
  date: string;
  details: string;
  images: string[];
}

export const CampsEvents: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<Camp | null>(null);

  const items: Camp[] = [
    { 
      id: 1,
      title: "Combined Annual Training (CATC)", 
      type: "Camp", 
      location: "Palghar Regional Base", 
      date: "Oct 15 - 25, 2024",
      details: "The Combined Annual Training Camp is a pivotal 10-day military simulation. Cadets undergo rigorous early morning physical training, weapon handling sessions, and competitive drill practices. The camp fosters leadership by putting cadets in charge of 'tent-pitching' and 'night-sentry' duties. It is essential for eligibility for 'B' and 'C' certificates.",
      images: [
        "/8.jpeg",
        "/9.jpeg",
        "/10.jpeg",
        "/11.jpeg"
      ]
    },
    { 
      id: 2,
      title: "Republic Day Parade (RDC)", 
      type: "Event", 
      location: "New Delhi / Mumbai", 
      date: "Jan 2025",
      details: "The Republic Day Camp (RDC) is the pinnacle of a cadet's journey. Selection involves multiple levels of screening. Selected cadets represent the Maharashtra Directorate in New Delhi. The camp includes the Prime Minister's Rally, Guard of Honour for visiting dignitaries, and the grand parade at Kartavya Path. It demands the highest level of drill precision and discipline.",
      images: [
        "/12.jpeg",
        "/13.jpeg",
        "/14.jpeg",
        "/15.jpeg"
      ]
    },
    { 
      id: 3,
      title: "National Integration Camp", 
      type: "Camp", 
      location: "Srinagar, J&K", 
      date: "Dec 2024",
      details: "NIC aims to propagate national integration among cadets and the local population. Cadets from all 17 Directorates across India stay together, share their local traditions, and participate in cultural competitions. Activities include visits to historical sites, trekking, and community development projects, making it a unique cultural melting pot.",
      images: [
        "/16.jpeg",
        "/17.jpeg",
        "/18.jpeg",
        "/19.jpeg"
      ]
    },
    { 
      id: 4,
      title: "Yoga Day Celebration", 
      type: "Event", 
      location: "SD Palghar Campus", 
      date: "June 21, 2025",
      details: "International Yoga Day is celebrated with immense fervor at SD Palghar. All cadets participate in a mass demonstration of Common Yoga Protocol. The event focuses on mental health, physical flexibility, and self-discipline. It serves as a community outreach program where local citizens are also invited to witness the disciplined display of Asanas by our cadets.",
      images: [
        "/20.jpeg",
        "/21.jpeg",
        "/22.jpeg",
        "/23.jpeg"
      ]
    },
  ];

  return (
    <>
      <section id="camps" className="py-20 lg:py-32 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="mb-16 lg:mb-20 text-center space-y-6">
            <span className="text-ncc-red font-black uppercase tracking-[0.3em] text-sm">
              Activities
            </span>
            <h2 className="text-4xl lg:text-6xl font-black text-slate-900 dark:text-white leading-tight">
              Major Camps &{' '}
              <span className="text-ncc-red">Events</span>
            </h2>
          </div>

          {/* Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {items.map((item) => (
              <div 
                key={item.id} 
                className="group bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all hover:-translate-y-2 border border-slate-100 dark:border-slate-700 flex flex-col"
              >
                <div className="h-48 overflow-hidden relative">
                  <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-4 left-4 bg-ncc-red text-white text-[10px] font-black uppercase px-3 py-1 rounded-full">
                    {item.type}
                  </div>
                </div>
                <div className="p-8 flex-grow flex flex-col space-y-6">
                  <h4 className="text-2xl font-black dark:text-white line-clamp-2">{item.title}</h4>
                  <div className="space-y-3 text-slate-500 dark:text-slate-400 font-bold text-sm flex-grow">
                    <div className="flex items-center space-x-2">
                      <MapPin size={16} className="text-ncc-navy dark:text-ncc-skyblue" />
                      <span>{item.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-ncc-red" />
                      <span>{item.date}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedItem(item)}
                    className="mt-auto w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white font-black hover:bg-ncc-navy hover:text-white transition-all flex items-center justify-center space-x-2"
                  >
                    <Info size={18} />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setSelectedItem(null)}></div>
          <div className="relative bg-white dark:bg-slate-800 w-full max-w-6xl rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <button 
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white z-10 transition-colors"
            >
              <X size={24} />
            </button>
            
            {/* Image Gallery Header */}
            <div className="grid grid-cols-4 gap-2 p-2 bg-slate-100 dark:bg-slate-900">
              {selectedItem.images.map((img, i) => (
                <div key={i} className="h-48 md:h-64 overflow-hidden first:rounded-l-2xl last:rounded-r-2xl">
                   <img src={img} alt={`${selectedItem.title} ${i+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>

            <div className="p-8 md:p-12">
              <div className="flex items-center space-x-3 mb-6">
                <span className="px-3 py-1 bg-ncc-red text-white text-xs font-black rounded-full uppercase">{selectedItem.type}</span>
                <span className="text-slate-400 font-bold text-sm">{selectedItem.date}</span>
              </div>
              <h3 className="text-4xl md:text-5xl font-black mb-6 dark:text-white">{selectedItem.title}</h3>
              
              <div className="grid md:grid-cols-3 gap-8 mb-10">
                <div className="md:col-span-2">
                  <h4 className="text-xl font-bold mb-4 dark:text-ncc-skyblue text-ncc-navy flex items-center gap-2">
                    <Info size={20} /> About this Activity
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed font-medium">
                    {selectedItem.details}
                  </p>
                </div>
                <div className="space-y-6">
                   <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Location</p>
                      <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold">
                        <MapPin size={18} className="text-ncc-red" />
                        <span>{selectedItem.location}</span>
                      </div>
                   </div>
                   <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Photos Available</p>
                      <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold">
                        <ImageIcon size={18} className="text-ncc-navy" />
                        <span>{selectedItem.images.length} Captured Moments</span>
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex justify-center border-t border-slate-100 dark:border-slate-700 pt-8">
                 <button onClick={() => setSelectedItem(null)} className="px-12 py-4 bg-ncc-navy text-white rounded-2xl font-black text-xl hover:bg-black transition-all shadow-xl">
                   Close Details
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
