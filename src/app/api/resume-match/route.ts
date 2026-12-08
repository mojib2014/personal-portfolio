import { NextRequest, NextResponse } from 'next/server';
import { EXPERIENCE_ITEMS } from '@/data/experience';

interface MatchResult {
  score: number;
  matchedSkills: string[];
  missingOrFocusKeywords: string[];
  tailoredSummary: string;
  highlightedBullets: string[];
  outreachPitch: string;
}

const SAMPLE_JD = `Full-Stack Software Engineer
- Build and maintain Java and Spring Boot microservices and RESTful APIs
- Develop clean, responsive frontend interfaces using Angular or React
- Focus on low latency, security, code quality, and mentoring junior engineers`;

const CANDIDATE_SKILLS = [
  'Java',
  'Spring',
  'Spring Boot',
  'Microservices',
  'RESTful APIs',
  'Angular',
  'React',
  'JavaScript',
  'Node.js',
  'Express',
  'PostgreSQL',
  'MongoDB',
  'Data Structures',
  'Low Latency',
  'Root-Cause Debugging',
  'Mentorship'
];

function scoreJobDescription(jd: string): MatchResult {
  const normalized = jd.toLowerCase();
  const matchedSkills = CANDIDATE_SKILLS.filter((skill) =>
    normalized.includes(skill.toLowerCase())
  );

  const focusCandidates = [
    'Kubernetes',
    'Docker',
    'AWS',
    'Kafka',
    'TypeScript',
    'GraphQL',
    'CI/CD',
    'Terraform'
  ];
  const missingOrFocusKeywords = focusCandidates.filter(
    (kw) =>
      normalized.includes(kw.toLowerCase()) &&
      !matchedSkills.some((m) => m.toLowerCase() === kw.toLowerCase())
  );

  const rawScore =
    matchedSkills.length === 0
      ? 68
      : Math.min(96, Math.max(62, 58 + matchedSkills.length * 6));

  const skillListText =
    matchedSkills.length > 0
      ? matchedSkills.slice(0, 6).join(', ')
      : 'Java, Spring Boot, Microservices, Angular, React, and RESTful APIs';

  const tailoredSummary = `Full-Stack Software Engineer with 4+ years of experience building scalable Java and Spring Boot microservices, RESTful APIs, and Angular interfaces for StudentAid.gov across Accenture Federal Services and Smoothstack, alongside React/Node client delivery and technical instruction in JavaScript, React, and Data Structures. Aligned focus areas: ${skillListText}.`;

  const highlightedBullets = [
    EXPERIENCE_ITEMS[0].highlights[0],
    EXPERIENCE_ITEMS[0].highlights[1],
    EXPERIENCE_ITEMS[2].highlights[0]
  ];

  const outreachPitch = `Hi there — I saw this role and wanted to share how my background aligns. Over 4+ years supporting StudentAid.gov across Accenture Federal Services and Smoothstack, I have built Java/Spring Boot microservices, RESTful APIs, and Angular interfaces with attention to low latency, code quality, and mentoring junior engineers, while also shipping React/Node web applications and teaching JavaScript, React, and Data Structures.`;

  return {
    score: rawScore,
    matchedSkills,
    missingOrFocusKeywords,
    tailoredSummary,
    highlightedBullets,
    outreachPitch
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const jobDescription =
      typeof body?.jobDescription === 'string' && body.jobDescription.trim().length > 0
        ? body.jobDescription.trim()
        : SAMPLE_JD;

    return NextResponse.json(scoreJobDescription(jobDescription));
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}
