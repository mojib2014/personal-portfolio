export type ExperienceLens = 'enterprise' | 'client' | 'teaching' | 'foundation';

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  lenses: ExperienceLens[];
  highlights: string[];
  stack: string[];
  metrics?: string[];
  awardOrNote?: string;
}

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'afs-studentaid-2025-present',
    company: 'Accenture Federal Services (AFS)',
    role: 'Custom Software Engineering Consultant (Jun 2026 – Present) · Custom Software Engineering Sr. Analyst (Jan 2025 – Present)',
    period: 'Jan 2025 – Present',
    location: 'Washington, D.C. / Washington DC–Baltimore Area (Hybrid)',
    lenses: ['enterprise'],
    highlights: [
      'Build and enhance Java and Spring Boot microservices and RESTful APIs for the StudentAid.gov platform with a focus on low latency, scalability, and data security.',
      'Develop responsive, user-facing interfaces in Angular and integrate APIs across connected systems.',
      'Participate in code reviews, QA testing, and root-cause debugging while mentoring junior developers.'
    ],
    stack: ['Java', 'Spring', 'Spring Boot', 'Microservices', 'Angular', 'RESTful APIs', 'Low Latency'],
    metrics: ['4+ cumulative years contributing to StudentAid.gov'],
    awardOrNote:
      'Recognized with the "Above & Beyond Award" for dedication, mentoring junior developers, and supporting StudentAid.gov initiatives.'
  },
  {
    id: 'smoothstack-studentaid-2022-2025',
    company: 'Smoothstack (Supporting Accenture Federal Services)',
    role: 'Full Stack Java Sr. Analyst (Dec 2023 – Jan 2025) · Full Stack Java Analyst (Aug 2022 – Dec 2023)',
    period: 'Aug 2022 – Jan 2025',
    location: 'San Antonio, TX Metro / Remote',
    lenses: ['enterprise'],
    highlights: [
      'Delivered full-stack features on StudentAid.gov using Java, Spring Boot microservices, and Angular within cross-functional teams.',
      'Integrated and maintained RESTful APIs for reliable data exchange and user workflows.',
      'Supported code reviews, quality assurance testing, and defect resolution.'
    ],
    stack: ['Java', 'Spring Boot', 'Microservices', 'Angular', 'RESTful APIs', 'Product Engineering']
  },
  {
    id: 'bitwise-instructor-2022-2023',
    company: 'Bitwise Workforce Training',
    role: 'Instructor (Contract)',
    period: 'Aug 2022 – Dec 2023',
    location: 'Remote',
    lenses: ['teaching'],
    highlights: [
      'Taught JavaScript, React, and Data Structures using visual models, real-world examples, and hands-on coding exercises.',
      'Improved curriculum materials and interactive projects to boost learner engagement across diverse backgrounds.'
    ],
    stack: ['JavaScript', 'React', 'Data Structures', 'Technical Instruction']
  },
  {
    id: 'azautoglass-client',
    company: 'AZAutoGlass Inc.',
    role: 'Full-Stack Web Developer',
    period: 'Client Project',
    location: 'Remote',
    lenses: ['client'],
    highlights: [
      'Built a customer-focused web application with a clean UI/UX and backend support for service requests and data handling.'
    ],
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL'],
    metrics: ['1,000+ customers attracted']
  },
  {
    id: 'salum-security-client',
    company: 'Salum Security Inc.',
    role: 'Full-Stack Web Developer',
    period: 'Client Project',
    location: 'Remote',
    lenses: ['client'],
    highlights: [
      'Developed a full-stack web application tailored to client and operational workflows with predictable APIs and responsive UI.'
    ],
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    metrics: ['100+ clients served']
  },
  {
    id: 'army-and-chemistry-foundation',
    company: 'U.S. Army & Chemistry Background',
    role: 'Interpreter & Cultural Advisor (U.S. Army, 2010–2014) · B.A. in Chemistry (Medicine)',
    period: '2010 – 2014 & Academic Foundation',
    location: 'Kabul & Ghazanfar Institute of Health & Science',
    lenses: ['foundation'],
    highlights: [
      'Operated in high-stakes environments requiring clear cross-cultural communication, calm decision-making, and analytical discipline.',
      'Applies scientific hypothesis testing and methodical root-cause isolation to software debugging and architecture.'
    ],
    stack: ['Root-Cause Debugging', 'Analytical Rigor', 'Cross-Functional Communication', 'Mentorship']
  }
];
