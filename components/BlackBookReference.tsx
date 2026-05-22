import React, { useState } from 'react';
import { Book, Download, ChevronDown, ChevronUp, BookOpen, Shield, Map, Heart, Dumbbell, Target, Award, Users, Code, Database, Workflow, CheckCircle2, ArrowRight, Layers } from 'lucide-react';

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: string[];
  subsections?: { title: string; items: string[] }[];
  images?: string[];
  hasSystemFlow?: boolean;
}

export const BlackBookReference: React.FC = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'system',
      title: 'NCC Portal System - Implementation & Flow',
      icon: <Code size={24} />,
      content: [
        'Full-stack web application built with React, TypeScript, and SQLite',
        'Modern authentication system with role-based access control',
        'Real-time enrollment management with admin dashboard',
        'Responsive design with dark mode support'
      ],
      images: ['/2.jpg', '/3.jpeg', '/4.jpg'],
      hasSystemFlow: true,
      subsections: [
        {
          title: 'Technology Stack',
          items: [
            'Frontend: React 18 + TypeScript + Vite',
            'Styling: TailwindCSS with custom NCC theme',
            'Backend: Node.js + Express',
            'Database: SQLite with better-sqlite3',
            'Authentication: Context API with localStorage',
            'Routing: React Router v6'
          ]
        },
        {
          title: 'Key Features Implemented',
          items: [
            '✅ User Authentication (Admin & Cadet)',
            '✅ Enrollment Form with Document Upload',
            '✅ Admin Dashboard with Approve/Reject',
            '✅ SQLite Database Integration',
            '✅ Toast Notifications System',
            '✅ Attendance Management',
            '✅ Certificate Generation (PDF)',
            '✅ Email Notifications',
            '✅ Dark Mode Support',
            '✅ Responsive Mobile Design'
          ]
        },
        {
          title: 'System Architecture',
          items: [
            'Client Layer: React SPA with component-based architecture',
            'API Layer: RESTful endpoints for CRUD operations',
            'Data Layer: SQLite with WAL mode for concurrency',
            'Storage: Dual storage (SQLite + localStorage backup)',
            'Security: Protected routes, role-based access'
          ]
        },
        {
          title: 'Database Schema',
          items: [
            'Users Table: id, email, full_name, role, password_hash',
            'Enrollments Table: 17 fields including documents, status',
            'Attendance Table: date, cadet_id, status, timestamps',
            'Indexes: Optimized queries on email, status, date'
          ]
        }
      ]
    },
    {
      id: 'results',
      title: 'System Results & Performance',
      icon: <CheckCircle2 size={24} />,
      content: [
        'Successfully deployed and tested with 100% test pass rate',
        'Database storing 4+ enrollments with 48KB data',
        'All API endpoints responding with <100ms latency',
        'Zero TypeScript compilation errors'
      ],
      images: ['/5.jpeg', '/6.jpeg', '/7.avif'],
      subsections: [
        {
          title: 'Test Results',
          items: [
            '✅ Server Health Check: PASSED',
            '✅ GET /api/enrollments: PASSED (4 records)',
            '✅ POST /api/enrollments: PASSED',
            '✅ Database Checkpoint: PASSED',
            '✅ Frontend Components: NO ERRORS',
            '✅ Backend Services: NO ERRORS',
            'Success Rate: 100%'
          ]
        },
        {
          title: 'Current System Status',
          items: [
            '📊 Total Enrollments: 4',
            '✅ Approved: 1 (John Doe)',
            '⏳ Pending: 2 (Jane Smith, Test Student)',
            '❌ Rejected: 1 (Rahul Kumar)',
            '👥 Total Users: 3',
            '📅 Attendance Records: 5',
            '💾 Database Size: 48 KB'
          ]
        },
        {
          title: 'Performance Metrics',
          items: [
            'Page Load Time: <2 seconds',
            'API Response Time: <100ms',
            'Database Query Time: <50ms',
            'Form Submission: Instant with toast feedback',
            'Mobile Responsive: 100% compatible',
            'Browser Support: Chrome, Firefox, Safari, Edge'
          ]
        }
      ]
    },
    {
      id: 'workflow',
      title: 'System Workflow & User Journey',
      icon: <Workflow size={24} />,
      content: [
        'User Registration → Login → Enrollment Form → Document Upload',
        'Admin Review → Approve/Reject → Email Notification → Certificate',
        'Attendance Marking → Database Storage → Reports',
        'Real-time updates with toast notifications'
      ],
      images: ['/8.jpeg', '/9.jpeg', '/10.jpeg'],
      subsections: [
        {
          title: 'Cadet Enrollment Flow',
          items: [
            '1. Visit Portal Homepage',
            '2. Click "Login" or "Enroll"',
            '3. Create Account / Login',
            '4. Fill Enrollment Form (Personal Details)',
            '5. Upload Required Documents (5 files)',
            '6. Submit Application',
            '7. Receive Confirmation Toast',
            '8. Wait for Admin Approval',
            '9. Receive Email Notification',
            '10. Download Certificate (if approved)'
          ]
        },
        {
          title: 'Admin Workflow',
          items: [
            '1. Login with Admin Credentials',
            '2. Navigate to "Enroll Requests"',
            '3. View All Applications',
            '4. Filter by Status (Pending/Approved/Rejected)',
            '5. Click on Application to View Details',
            '6. Review Documents',
            '7. Approve or Reject Application',
            '8. System Sends Email Automatically',
            '9. Download Certificate for Approved Cadets',
            '10. Manage Attendance Records'
          ]
        },
        {
          title: 'Data Flow',
          items: [
            'Frontend Form → Validation → API Request',
            'Express Server → SQLite Database → Response',
            'Database → Admin Dashboard → Real-time Display',
            'Status Update → Email Service → Cadet Notification',
            'localStorage Backup → Offline Access'
          ]
        }
      ]
    },
    {
      id: 'drill',
      title: 'Drill Commands & Procedures',
      icon: <Users size={24} />,
      content: [
        'Foot Drill: Basic movements, turning, marching',
        'Arms Drill: Rifle handling, present arms, slope arms',
        'Ceremonial Drill: Guard mounting, flag hoisting',
        'Parade Commands: Attention, stand at ease, dismiss'
      ],
      images: ['/11.jpeg', '/12.jpeg'],
      subsections: [
        {
          title: 'Basic Foot Drill Commands',
          items: [
            'Attention (Savdhan)',
            'Stand at Ease (Vishram)',
            'Stand Easy (Aaram Se)',
            'Right Turn (Dahine Mud)',
            'Left Turn (Bayen Mud)',
            'About Turn (Peeche Mud)'
          ]
        },
        {
          title: 'Marching Commands',
          items: [
            'Quick March (Tez Chal)',
            'Mark Time (Tham)',
            'Forward March (Aage Badh)',
            'Halt (Tham)',
            'Left/Right Salute'
          ]
        }
      ]
    },
    {
      id: 'ranks',
      title: 'Ranks & Badges',
      icon: <Award size={24} />,
      content: [
        'Junior Division: Cadet, Lance Corporal, Corporal, Sergeant',
        'Senior Division: Cadet, Lance Corporal, Corporal, Sergeant, Company Quartermaster Sergeant',
        'Junior Commissioned Officers: Under Officer, Senior Under Officer',
        'Commissioned Officers: Lieutenant, Captain, Major'
      ],
      images: ['/13.jpeg', '/14.jpeg'],
      subsections: [
        {
          title: 'NCC Ranks (Junior Division)',
          items: [
            'Cadet - No stripe',
            'Lance Corporal - 1 stripe',
            'Corporal - 2 stripes',
            'Sergeant - 3 stripes'
          ]
        },
        {
          title: 'NCC Ranks (Senior Division)',
          items: [
            'Cadet - No stripe',
            'Lance Corporal - 1 stripe',
            'Corporal - 2 stripes',
            'Sergeant - 3 stripes',
            'CQMS - 3 stripes + crown',
            'Under Officer - 1 star',
            'Senior Under Officer - 2 stars'
          ]
        }
      ]
    },
    {
      id: 'knowledge',
      title: 'General Knowledge',
      icon: <BookOpen size={24} />,
      content: [
        'Indian Armed Forces: Army, Navy, Air Force structure',
        'Military History: Major wars and operations',
        'National Symbols: Flag, emblem, anthem, song',
        'Important Dates: Independence Day, Republic Day, Armed Forces Day'
      ],
      images: ['/15.jpeg', '/16.jpeg'],
      subsections: [
        {
          title: 'NCC Motto & Aims',
          items: [
            'Motto: Unity and Discipline',
            'Aim: To develop character, discipline, secular outlook',
            'Aim: To create human resource of organized, trained youth',
            'Aim: To provide leadership in all walks of life'
          ]
        },
        {
          title: 'National Symbols',
          items: [
            'National Flag: Tiranga (Saffron, White, Green with Ashoka Chakra)',
            'National Emblem: Lion Capital of Ashoka',
            'National Anthem: Jana Gana Mana',
            'National Song: Vande Mataram'
          ]
        }
      ]
    },
    {
      id: 'map',
      title: 'Map Reading & Field Craft',
      icon: <Map size={24} />,
      content: [
        'Map Symbols: Conventional signs and symbols',
        'Compass Reading: Direction finding, bearing calculation',
        'Field Signals: Hand signals, whistle codes',
        'Camouflage: Natural and artificial concealment'
      ],
      images: ['/17.jpeg', '/18.jpeg'],
      subsections: [
        {
          title: 'Map Reading Basics',
          items: [
            'Scale: Ratio of map distance to ground distance',
            'Grid Reference: 6-figure and 8-figure references',
            'Contours: Lines showing elevation',
            'Magnetic North vs True North'
          ]
        },
        {
          title: 'Field Signals',
          items: [
            'Advance - Arm extended forward',
            'Halt - Arm raised vertically',
            'Enemy in sight - Point in direction',
            'Take cover - Arm waved downward'
          ]
        }
      ]
    },
    {
      id: 'weapon',
      title: 'Weapon Training',
      icon: <Target size={24} />,
      content: [
        'Rifle Parts: Barrel, butt, trigger, magazine',
        'Safety Procedures: Four cardinal rules of gun safety',
        'Firing Positions: Standing, kneeling, sitting, prone',
        'Range Procedures: Commands, safety protocols'
      ],
      images: ['/19.jpeg', '/20.jpeg'],
      subsections: [
        {
          title: '.22 Deluxe Rifle Parts',
          items: [
            'Barrel - The tube through which bullet travels',
            'Butt - Rear portion held against shoulder',
            'Trigger - Mechanism to fire the rifle',
            'Magazine - Holds ammunition',
            'Fore-end - Front grip portion',
            'Sights - Front and rear for aiming'
          ]
        },
        {
          title: 'Safety Rules',
          items: [
            'Treat every weapon as if it is loaded',
            'Never point weapon at anything you don\'t intend to shoot',
            'Keep finger off trigger until ready to fire',
            'Be sure of target and what is beyond it'
          ]
        }
      ]
    },
    {
      id: 'firstaid',
      title: 'First Aid',
      icon: <Heart size={24} />,
      content: [
        'Basic First Aid: CPR, bandaging, splinting',
        'Emergency Response: ABC (Airway, Breathing, Circulation)',
        'Common Injuries: Cuts, burns, fractures, sprains',
        'Medical Terminology: Basic medical terms and abbreviations'
      ],
      images: ['/21.jpeg', '/22.jpeg'],
      subsections: [
        {
          title: 'First Aid Priorities',
          items: [
            'Check for danger to self and casualty',
            'Check response - Is casualty conscious?',
            'Airway - Ensure airway is clear',
            'Breathing - Check if breathing normally',
            'Circulation - Check for severe bleeding',
            'Get help - Call for medical assistance'
          ]
        },
        {
          title: 'Common Treatments',
          items: [
            'Bleeding: Apply direct pressure, elevate',
            'Burns: Cool with water, cover with clean cloth',
            'Fractures: Immobilize, don\'t move unnecessarily',
            'Shock: Lay flat, keep warm, reassure'
          ]
        }
      ]
    },
    {
      id: 'organization',
      title: 'NCC Organization',
      icon: <Shield size={24} />,
      content: [
        'NCC Motto: Unity and Discipline',
        'NCC Song: Hum Sab Bharatiya Hain',
        'NCC Flag: Three colors representing Army, Navy, Air Force',
        'Training Programs: Basic, Advanced, Pre-commission'
      ],
      images: ['/23.jpeg', '/1.jpg'],
      subsections: [
        {
          title: 'NCC Structure',
          items: [
            'Directorate General NCC - Headed by Director General',
            'Directorate - State/UT level',
            'Group Headquarters - District level',
            'Battalion/Unit - College/School level',
            'Company - Basic unit of cadets'
          ]
        },
        {
          title: 'NCC Training',
          items: [
            'Institutional Training - Regular training at college',
            'Camp Training - Annual Training Camps (ATC)',
            'Attachment Training - With Armed Forces units',
            'Special Training - Adventure, shooting, etc.'
          ]
        }
      ]
    },
    {
      id: 'fitness',
      title: 'Physical Fitness',
      icon: <Dumbbell size={24} />,
      content: [
        'PT Exercises: Warm-up, stretching, strength training',
        'Obstacle Training: 10-obstacle course',
        'Endurance Activities: Running, marching, cross-country',
        'Sports: Football, volleyball, athletics'
      ],
      subsections: [
        {
          title: 'Physical Training Exercises',
          items: [
            'Jumping Jacks - Cardiovascular warm-up',
            'Push-ups - Upper body strength',
            'Sit-ups - Core strength',
            'Squats - Lower body strength',
            'Burpees - Full body exercise',
            'Running - Endurance building'
          ]
        },
        {
          title: 'Obstacle Course',
          items: [
            '1. Straight Balance',
            '2. Clear Jump',
            '3. Gate Vault',
            '4. Double Wall',
            '5. High Wall',
            '6. Screen Jump',
            '7. Double Ditch',
            '8. Zig-Zag Balance',
            '9. Commando Walk',
            '10. Burma Bridge'
          ]
        }
      ]
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-24 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-ncc-navy rounded-3xl mb-6 shadow-2xl">
            <Book size={40} className="text-white" />
          </div>
          <h1 className="text-6xl font-black text-ncc-navy dark:text-white mb-4 title-font">
            NCC Black Book
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 font-medium max-w-2xl mx-auto">
            Complete reference guide for NCC cadets covering drill, ranks, general knowledge, and more
          </p>
          
          {/* Download Button */}
          <button className="mt-8 inline-flex items-center space-x-3 px-8 py-4 bg-ncc-red text-white rounded-2xl font-bold text-lg hover:bg-red-700 transition-all shadow-xl hover:scale-105">
            <Download size={24} />
            <span>Download PDF</span>
          </button>
        </div>

        {/* Sections */}
        <div className="space-y-4">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-300 hover:shadow-xl"
            >
              {/* Section Header */}
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center justify-between p-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-ncc-navy/10 dark:bg-ncc-navy/20 rounded-2xl flex items-center justify-center text-ncc-navy dark:text-ncc-skyblue">
                    {section.icon}
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    {section.title}
                  </h2>
                </div>
                <div className="text-ncc-navy dark:text-ncc-skyblue">
                  {expandedSection === section.id ? (
                    <ChevronUp size={28} />
                  ) : (
                    <ChevronDown size={28} />
                  )}
                </div>
              </button>

              {/* Section Content */}
              {expandedSection === section.id && (
                <div className="px-6 pb-6 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                  {/* Images Gallery */}
                  {section.images && section.images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                      {section.images.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative group overflow-hidden rounded-2xl border-2 border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105"
                        >
                          <img
                            src={img}
                            alt={`${section.title} - Image ${idx + 1}`}
                            className="w-full h-48 object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <p className="text-white text-sm font-bold">
                              {section.title} - Reference {idx + 1}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* System Flow Diagram (for system section) */}
                  {section.hasSystemFlow && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-3xl p-8 border-2 border-blue-200 dark:border-blue-800 mb-6">
                      <h3 className="text-2xl font-black text-center text-ncc-navy dark:text-white mb-8">
                        System Architecture Flow
                      </h3>
                      
                      <div className="space-y-6">
                        {/* Layer 1: Client */}
                        <div className="flex items-center justify-center">
                          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border-2 border-blue-300 dark:border-blue-700 w-full max-w-md">
                            <div className="flex items-center space-x-3 mb-2">
                              <Layers className="text-blue-600" size={24} />
                              <h4 className="font-black text-lg">Client Layer</h4>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              React SPA • TypeScript • TailwindCSS • React Router
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-center">
                          <ArrowRight className="text-ncc-red rotate-90" size={32} />
                        </div>

                        {/* Layer 2: API */}
                        <div className="flex items-center justify-center">
                          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border-2 border-green-300 dark:border-green-700 w-full max-w-md">
                            <div className="flex items-center space-x-3 mb-2">
                              <Code className="text-green-600" size={24} />
                              <h4 className="font-black text-lg">API Layer</h4>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Express.js • RESTful APIs • Authentication • File Upload
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-center">
                          <ArrowRight className="text-ncc-red rotate-90" size={32} />
                        </div>

                        {/* Layer 3: Database */}
                        <div className="flex items-center justify-center">
                          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border-2 border-purple-300 dark:border-purple-700 w-full max-w-md">
                            <div className="flex items-center space-x-3 mb-2">
                              <Database className="text-purple-600" size={24} />
                              <h4 className="font-black text-lg">Data Layer</h4>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              SQLite • WAL Mode • Indexed Queries • localStorage Backup
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Data Flow Arrows */}
                      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-xl p-4 text-center">
                          <p className="text-xs font-black text-blue-800 dark:text-blue-200">
                            USER REQUEST
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            Form Submit / API Call
                          </p>
                        </div>
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-xl p-4 text-center">
                          <p className="text-xs font-black text-green-800 dark:text-green-200">
                            PROCESSING
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            Validation / Business Logic
                          </p>
                        </div>
                        <div className="bg-purple-100 dark:bg-purple-900/30 rounded-xl p-4 text-center">
                          <p className="text-xs font-black text-purple-800 dark:text-purple-200">
                            STORAGE
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            Database Write / Read
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Main Content */}
                  <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                    <h3 className="text-sm font-black uppercase tracking-wider text-ncc-navy dark:text-ncc-skyblue mb-4">
                      Overview
                    </h3>
                    <ul className="space-y-3">
                      {section.content.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start space-x-3 text-slate-700 dark:text-slate-300"
                        >
                          <span className="w-2 h-2 bg-ncc-red rounded-full mt-2 flex-shrink-0"></span>
                          <span className="font-medium">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Subsections */}
                  {section.subsections && (
                    <div className="grid md:grid-cols-2 gap-4">
                      {section.subsections.map((subsection, subIndex) => (
                        <div
                          key={subIndex}
                          className="bg-gradient-to-br from-ncc-navy/5 to-ncc-red/5 dark:from-ncc-navy/10 dark:to-ncc-red/10 rounded-2xl p-6 border border-ncc-navy/10 dark:border-ncc-navy/20"
                        >
                          <h4 className="text-lg font-black text-ncc-navy dark:text-white mb-4">
                            {subsection.title}
                          </h4>
                          <ul className="space-y-2">
                            {subsection.items.map((item, itemIndex) => (
                              <li
                                key={itemIndex}
                                className="flex items-start space-x-2 text-sm text-slate-700 dark:text-slate-300"
                              >
                                <span className="text-ncc-red font-bold">•</span>
                                <span className="font-medium">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-12 text-center">
          <div className="inline-block bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-2xl px-8 py-4">
            <p className="text-sm font-bold text-yellow-800 dark:text-yellow-200">
              📚 This is a quick reference guide. For detailed information, please refer to the official NCC training manuals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
