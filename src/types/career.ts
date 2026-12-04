export type NavSection =
  | 'dashboard'
  | 'advisor'
  | 'assessments'
  | 'roadmaps'
  | 'resume'
  | 'opportunities'
  | 'projects'
  | 'profile'
  | 'settings'
  | 'progress';

export interface CareerGoal {
  id: string;
  title: string;
  deadline: string;
  completed: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  educationLevel: string;
  university: string;
  graduationYear: string;
  targetRole: string;
  interests: string[];
  skills: string[];
  goals: CareerGoal[];
  careerReadinessScore: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoadmapResource {
  label: string;
  url: string;
  provider: string;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  subtopics: string[];
  resources: RoadmapResource[];
}

export interface RoadmapTrack {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  targetRoles: string[];
  topics: RoadmapTopic[];
}

export interface RoadmapProgress {
  trackId: string;
  userId: string;
  completedTopicIds: string[];
  updatedAt?: unknown;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  topicTag: string;
  explanation: string;
}

export interface AssessmentCategory {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface AssessmentAttempt {
  id: string;
  userId: string;
  category: string;
  categoryLabel: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  strongAreas: string[];
  weakAreas: string[];
  recommendedSkills: string[];
  createdAt?: unknown;
  createdAtIso?: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  period: string;
  gpa: string;
}

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  period: string;
  highlights: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  techStack: string;
  link: string;
  highlights: string;
}

export type ResumeTemplateId = 'executive' | 'modern' | 'minimal';

export interface ResumeDocument {
  id: string;
  userId: string;
  templateId: ResumeTemplateId;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string[];
  education: ResumeEducation[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  updatedAt?: unknown;
}

export interface AdvisorMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface RecommendedCareerPath {
  id: string;
  title: string;
  matchScore: number;
  whyItFits: string;
  salaryBand: string;
  coreTechnologies: string[];
  roadmapSteps: {
    phase: string;
    title: string;
    duration: string;
    topics: string[];
  }[];
}

export interface AdvisorSession {
  id: string;
  userId: string;
  title: string;
  educationContext: string;
  interestsContext: string;
  messages: AdvisorMessage[];
  recommendedPaths: RecommendedCareerPath[];
  updatedAt?: unknown;
}

export interface OpportunityListing {
  id: string;
  company: string;
  role: string;
  type: 'Internship' | 'Full-Time' | 'Apprenticeship';
  domain: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  eligibility: string;
  skills: string[];
  applyUrl: string;
  verification: 'verified' | 'sample';
  verificationNote: string;
  stipendOrSalary: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  estimatedHours: number;
  description: string;
  technologies: string[];
  learningObjectives: string[];
  deliverables: string[];
}

export interface SavedItem {
  id: string;
  userId: string;
  itemType: 'job' | 'project';
  refId: string;
  title: string;
  subtitle: string;
  status: 'saved' | 'applied' | 'in_progress' | 'completed';
  updatedAt?: unknown;
}

export interface ActivityEntry {
  id: string;
  userId: string;
  type: 'assessment' | 'roadmap' | 'resume' | 'advisor' | 'opportunity' | 'project' | 'profile';
  title: string;
  detail: string;
  createdAt?: unknown;
  createdAtIso?: string;
}

export interface RecentlyViewedOpportunity {
  id: string;
  userId: string;
  opportunityId: string;
  company: string;
  role: string;
  verification: 'verified' | 'sample';
  viewedAt?: unknown;
}
