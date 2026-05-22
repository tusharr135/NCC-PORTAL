
import React from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-white pt-20 pb-10 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16 w-full">
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center p-2 backdrop-blur-sm border border-white/10 group">
                <img 
                  src="/1.jpg" 
                  alt="NCC Logo" 
                  className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                />
              </div>
              <span className="text-xl font-black title-font uppercase tracking-tighter">SD Palghar <span className="text-ncc-red">NCC</span></span>
            </div>
            <p className="text-slate-400 mb-6 italic">
              "To build the character and potential of our youth so they can lead the nation tomorrow."
            </p>
            <div className="flex space-x-4">
              <SocialIcon icon={<Facebook size={18} />} />
              <SocialIcon icon={<Instagram size={18} />} />
              <SocialIcon icon={<Twitter size={18} />} />
            </div>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-6 text-ncc-red">Quick Links</h4>
            <ul className="space-y-4 text-slate-400 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">About NCC</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Join the Unit</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Recent Events</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Officer Profiles</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Alumni Success</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-6 text-ncc-red">Contact ANO</h4>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="text-ncc-skyblue mt-1" size={18} />
                <span className="text-slate-400">NCC Office, Main Building, Ground Floor.</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="text-ncc-skyblue" size={18} />
                <span className="text-slate-400">+91 99999 88888</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="text-ncc-skyblue" size={18} />
                <span className="text-slate-400">ncc.unit@college.ac.in</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xl font-bold mb-4 text-ncc-red">Commanding Officer</h4>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
               <p className="font-bold text-lg mb-1">Harshal Chaudhary Sir</p>
               <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-3">Associate NCC Officer (ANO)</p>
               <p className="text-sm text-slate-400">Leading the unit with over 10 years of experience in youth development and military discipline.</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500 font-bold w-full">
          <p>© 2024 SD Palghar College NCC Unit. All Rights Reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
             <a href="#" className="hover:text-white">Privacy Policy</a>
             <a href="#" className="hover:text-white">Terms of Use</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon: React.FC<{ icon: React.ReactNode }> = ({ icon }) => (
  <a href="#" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-ncc-red hover:border-ncc-red transition-all">
    {icon}
  </a>
);
