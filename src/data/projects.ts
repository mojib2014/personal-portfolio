export interface CaseStudy {
  id: string;
  code: string;
  title: string;
  context: string;
  problem: string;
  architecture: string;
  outcome: string;
  stack: string[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'studentaid-microservices',
    code: 'BRIEF 01',
    title: 'StudentAid.gov Full-Stack Microservices & APIs',
    context: 'Accenture Federal Services & Smoothstack · High-traffic federal platform',
    problem:
      'Delivering low-latency, secure APIs and responsive Angular interfaces across connected services while maintaining strict quality standards and code clarity.',
    architecture:
      'Java & Spring Boot microservices exposing RESTful APIs paired with Angular client workflows, structured code reviews, QA validation, and root-cause diagnostics.',
    outcome:
      '4+ cumulative years supporting StudentAid.gov initiatives and recognized with the "Above & Beyond Award" for reliability, teamwork, and mentoring junior engineers.',
    stack: ['Java', 'Spring Boot', 'Microservices', 'Angular', 'RESTful APIs']
  },
  {
    id: 'azautoglass-platform',
    code: 'BRIEF 02',
    title: 'AZAutoGlass Inc. Customer & Service Request Web App',
    context: 'Client Engagement · Full-Stack Web Engineering',
    problem:
      'Giving customers an intuitive, reliable digital path to request service and manage workflows without friction.',
    architecture:
      'React frontend paired with Node.js / Express REST endpoints and PostgreSQL persistence focused on predictable state and clear validation.',
    outcome:
      'Attracted 1,000+ customers through a cleaner user experience and dependable request handling.',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL']
  },
  {
    id: 'salum-security-platform',
    code: 'BRIEF 03',
    title: 'Salum Security Inc. Operational Web Application',
    context: 'Client Engagement · Full-Stack Web Engineering',
    problem:
      'Supporting client and operational workflows with responsive interfaces and maintainable backend APIs.',
    architecture:
      'React UI components backed by Node.js / Express services and MongoDB document storage tailored to operational records.',
    outcome:
      'Served 100+ clients with consistent workflows and straightforward full-stack maintainability.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB']
  }
];
