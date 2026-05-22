
import React from 'react';
import { Shield, Target, Users, Award, Crosshair, Heart, TreePine, Flag, Compass, BookOpen } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-20 lg:py-32 bg-white dark:bg-slate-950 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16 lg:mb-20">
          <h2 className="text-ncc-red text-lg font-black tracking-[0.3em] uppercase mb-4">
            About NCC
          </h2>
          <h3 className="text-4xl lg:text-6xl font-black text-slate-900 dark:text-white title-font mb-6 leading-tight">
            Shaping Tomorrow's <span className="text-ncc-red">Leaders</span>
          </h3>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            SD Palghar NCC Unit | 3 Maharashtra Battalion | Mumbai 'A' Group
          </p>
        </div>

        {/* Introduction Section */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-20">
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img 
                src="/2.jpg" 
                className="rounded-2xl lg:rounded-3xl h-64 sm:h-72 lg:h-80 w-full object-cover shadow-2xl translate-y-8" 
                alt="NCC cadets performing parade drill in uniform on college ground with Indian flag in background" 
              />
              <img 
                src="/3.jpeg" 
                className="rounded-2xl lg:rounded-3xl h-64 sm:h-72 lg:h-80 w-full object-cover shadow-2xl" 
                alt="NCC cadets participating in social service activity" 
              />
            </div>
            <div className="absolute -bottom-8 left-8 right-8 bg-gradient-to-r from-ncc-navy to-ncc-red p-6 lg:p-8 rounded-3xl text-white shadow-2xl">
              <h4 className="font-black text-xl lg:text-2xl mb-2">Unity & Discipline</h4>
              <p className="text-slate-200 text-sm">Building character through service to the nation</p>
            </div>
          </div>

          <div className="space-y-6 mt-12 lg:mt-0">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-ncc-red/10 rounded-full border border-ncc-red/20">
              <Shield className="text-ncc-red" size={20} />
              <span className="text-sm font-bold text-ncc-red">National Cadet Corps</span>
            </div>
            
            <h4 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white leading-tight">
              India's Premier Youth Organization
            </h4>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
              The National Cadet Corps is the world's largest uniformed youth organization, dedicated to developing character, discipline, and leadership among young Indians.
            </p>
            
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Established in 1948, NCC aims to create a pool of organized, trained, and motivated youth who can provide leadership in all walks of life and remain available for national service.
            </p>

            <div className="pt-4">
              <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border-l-4 border-ncc-red">
                <Flag className="text-ncc-red flex-shrink-0" size={32} />
                <div>
                  <p className="font-black text-xl text-slate-900 dark:text-white">Unity and Discipline</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 italic">The motto that guides every cadet's journey</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* NCC Motto Section */}
        <div className="bg-gradient-to-br from-ncc-navy to-slate-900 rounded-3xl p-8 lg:p-12 mb-20 text-white text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-full mb-6">
              <Shield className="text-ncc-red" size={40} />
            </div>
            <h4 className="text-3xl lg:text-5xl font-black mb-6 title-font">
              "Unity and Discipline"
            </h4>
            <p className="text-lg lg:text-xl text-slate-300 leading-relaxed mb-4">
              Our motto embodies the spirit of national integration and organized conduct. Unity brings together cadets from diverse backgrounds, fostering brotherhood and secular outlook. Discipline instills the values of commitment, responsibility, and respect for authority.
            </p>
            <p className="text-slate-400">
              Together, these principles forge leaders who serve the nation with unwavering dedication.
            </p>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mb-20">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 lg:p-10 shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-ncc-red/10 rounded-2xl flex items-center justify-center">
                <Target className="text-ncc-red" size={32} />
              </div>
              <h4 className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white">Our Mission</h4>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              To develop character, discipline, and leadership qualities among the youth of SD Palghar, preparing them to serve the nation with pride and dedication.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              We strive to create responsible citizens who embody the values of secularism, unity, and selfless service to society.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 lg:p-10 shadow-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-ncc-navy/10 rounded-2xl flex items-center justify-center">
                <Compass className="text-ncc-navy dark:text-ncc-skyblue" size={32} />
              </div>
              <h4 className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white">Our Vision</h4>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              To be recognized as the premier youth development organization in Palghar, producing confident leaders who contribute meaningfully to national progress.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              We envision a future where every cadet becomes an ambassador of peace, unity, and national integration.
            </p>
          </div>
        </div>

        {/* Training Activities */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h4 className="text-3xl lg:text-5xl font-black text-slate-900 dark:text-white title-font mb-4">
              Training <span className="text-ncc-red">Excellence</span>
            </h4>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Comprehensive programs designed to build physical fitness, mental strength, and leadership capabilities
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            <TrainingCard 
              icon={<Users size={28} />}
              title="Drill & Parade"
              description="Precision marching, ceremonial drills, and parade formations that instill discipline and teamwork."
            />
            <TrainingCard 
              icon={<Crosshair size={28} />}
              title="Weapon Training"
              description="Safe handling and firing of .22 rifles, developing focus, responsibility, and technical skills."
            />
            <TrainingCard 
              icon={<Award size={28} />}
              title="Leadership Development"
              description="Command tasks, decision-making exercises, and personality development programs."
            />
            <TrainingCard 
              icon={<BookOpen size={28} />}
              title="Map Reading & Navigation"
              description="Tactical training in map reading, compass navigation, and field craft techniques."
            />
            <TrainingCard 
              icon={<Heart size={28} />}
              title="Social Service"
              description="Blood donation camps, community service, disaster relief, and nation-building activities."
            />
            <TrainingCard 
              icon={<TreePine size={28} />}
              title="Adventure Camps"
              description="Annual training camps, trekking expeditions, and outdoor survival skill development."
            />
          </div>
        </div>

        {/* Nation Building Contribution */}
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-3xl p-8 lg:p-12 mb-12">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-ncc-red/10 rounded-full mb-6">
              <Flag className="text-ncc-red" size={40} />
            </div>
            <h4 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-white mb-6">
              Contributing to Nation-Building
            </h4>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Our cadets actively participate in national integration programs, disaster management operations, and community welfare initiatives. Through blood donation drives, tree plantation campaigns, and literacy programs, we serve society while developing a deep sense of civic responsibility.
            </p>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              Many of our alumni have joined the Armed Forces, police services, and civil administration, continuing their service to the nation with distinction and honor.
            </p>
          </div>
        </div>

        {/* Closing Patriotic Line */}
        <div className="text-center">
          <div className="inline-block">
            <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white mb-2 title-font">
              Where Discipline Meets <span className="text-ncc-red">Destiny</span>
            </p>
            <p className="text-lg text-slate-600 dark:text-slate-400 italic">
              Join us in building a stronger, united India — one cadet at a time.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};

const TrainingCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:scale-105 transition-all duration-300">
    <div className="w-14 h-14 bg-ncc-red/10 rounded-xl flex items-center justify-center text-ncc-red mb-4">
      {icon}
    </div>
    <h5 className="text-xl font-black text-slate-900 dark:text-white mb-3">{title}</h5>
    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
      {description}
    </p>
  </div>
);
