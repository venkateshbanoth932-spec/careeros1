import type { ProjectRecommendation } from '../types/career';

export const PROJECT_RECOMMENDATIONS: ProjectRecommendation[] = [
  {
    id: 'proj-accessible-portfolio',
    title: 'Interactive Developer Portfolio & Markdown Case Study Hub',
    level: 'Beginner',
    domain: 'Frontend Development',
    estimatedHours: 12,
    description:
      'Build a responsive, WCAG AA accessible personal site with theme switching, live project filtering, and structured engineering write-ups.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'HTML5'],
    learningObjectives: [
      'Master semantic HTML landmarks and keyboard navigation',
      'Implement responsive CSS Grid & Flexbox layouts without overflow',
      'Practice component composition and type-safe props in TypeScript',
    ],
    deliverables: ['Deployed live URL', 'Lighthouse 95+ Accessibility & Performance score', '3 project case studies'],
  },
  {
    id: 'proj-url-shortener-api',
    title: 'Rate-Limited URL Shortener & Click Analytics API',
    level: 'Beginner',
    domain: 'Backend Development',
    estimatedHours: 16,
    description:
      'Create a REST service that generates short links, enforces per-IP rate limiting, validates URLs safely, and logs referrer/device analytics.',
    technologies: ['Node.js', 'Express', 'PostgreSQL', 'SQL', 'REST APIs'],
    learningObjectives: [
      'Design normalized relational tables with indexed lookup keys',
      'Implement input validation and structured HTTP error codes',
      'Prevent open-redirect and SQL injection vulnerabilities',
    ],
    deliverables: ['OpenAPI/Swagger specification', 'Automated integration test suite', 'SQL schema migration'],
  },
  {
    id: 'proj-fullstack-issue-tracker',
    title: 'Team Sprint Board & Issue Tracker with Role Permissions',
    level: 'Intermediate',
    domain: 'Full Stack Development',
    estimatedHours: 28,
    description:
      'Engineer a collaborative project tracker supporting Google authentication, filtered sprint queries, status transitions, and optimistic UI updates.',
    technologies: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS', 'Git'],
    learningObjectives: [
      'Enforce server-side / security-rule ownership & role checks',
      'Synchronize real-time UI state with cloud document snapshots',
      'Handle loading, empty, and permission error boundaries cleanly',
    ],
    deliverables: ['Auth-protected CRUD workspace', 'Documented security rules', 'CI lint & build check'],
  },
  {
    id: 'proj-rag-syllabus-copilot',
    title: 'Course Syllabus & Research Paper Q&A Assistant (RAG)',
    level: 'Intermediate',
    domain: 'AI & Machine Learning',
    estimatedHours: 24,
    description:
      'Build a study assistant that chunks uploaded lecture notes, retrieves relevant passages via embeddings, and cites exact sections in answers.',
    technologies: ['Python', 'TypeScript', 'Gemini API', 'Embeddings', 'React'],
    learningObjectives: [
      'Understand document chunking strategies and cosine similarity search',
      'Ground LLM responses with strict source citations to curb hallucinations',
      'Measure retrieval precision across sample test questions',
    ],
    deliverables: ['Evaluation benchmark of 20 test queries', 'Citation-linked chat UI', 'Backend API proxy'],
  },
  {
    id: 'proj-churn-ab-dashboard',
    title: 'SaaS Funnel Drop-off & A/B Experimentation Workbench',
    level: 'Intermediate',
    domain: 'Data Science',
    estimatedHours: 22,
    description:
      'Analyze user cohort retention in SQL/Python, run two-proportion hypothesis tests, and visualize statistically significant product experiments.',
    technologies: ['Python', 'SQL', 'Pandas', 'Statistics', 'Data Visualization'],
    learningObjectives: [
      'Write cohort retention queries using SQL window functions',
      'Compute p-values, confidence intervals, and minimum detectable effects',
      'Communicate findings with clear executive charts',
    ],
    deliverables: ['Reproducible Jupyter/Python notebook', 'Executive summary report', 'SQL query library'],
  },
  {
    id: 'proj-appsec-scanner',
    title: 'Automated HTTP Security Header & Dependency Audit CLI',
    level: 'Intermediate',
    domain: 'Cybersecurity',
    estimatedHours: 20,
    description:
      'Develop a security audit tool that checks web deployments for missing CSP/HSTS headers, exposed secrets patterns, and known vulnerable packages.',
    technologies: ['Python', 'Linux', 'OWASP Top 10', 'TLS', 'GitHub Actions'],
    learningObjectives: [
      'Inspect TLS certificates and HTTP response security headers',
      'Automate security checks inside CI/CD pull request gates',
      'Write actionable remediation guidance mapped to OWASP standards',
    ],
    deliverables: ['CLI scanner with JSON/Markdown reports', 'GitHub Action workflow', 'OWASP mapping table'],
  },
  {
    id: 'proj-terraform-cloud-stack',
    title: 'Multi-Environment Containerized App with Terraform & SLOs',
    level: 'Advanced',
    domain: 'Cloud Computing',
    estimatedHours: 34,
    description:
      'Provision VPC networking, managed container hosting, autoscaling policies, and uptime SLO alerts using declarative Infrastructure as Code.',
    technologies: ['Docker', 'Terraform', 'Kubernetes', 'Cloud', 'CI/CD'],
    learningObjectives: [
      'Structure reusable Terraform modules for staging and production',
      'Build minimal multi-stage containers with health/readiness probes',
      'Define latency/availability SLIs and automated rollback triggers',
    ],
    deliverables: ['Terraform module repository', 'Architecture diagram', 'Load-test & failover runbook'],
  },
  {
    id: 'proj-realtime-eval-platform',
    title: 'LLM Prompt & Structured Output Evaluation Harness',
    level: 'Advanced',
    domain: 'AI & Machine Learning',
    estimatedHours: 32,
    description:
      'Architect an evaluation suite that runs prompt variants against golden datasets, scores schema validity and accuracy, and tracks latency/cost tradeoffs.',
    technologies: ['TypeScript', 'Node.js', 'Gemini API', 'React', 'PostgreSQL'],
    learningObjectives: [
      'Design deterministic schema validators and rubric-based LLM judges',
      'Track latency percentiles (p50/p95) and token budgets per prompt version',
      'Build side-by-side regression diff views for model iterations',
    ],
    deliverables: ['Golden dataset runner', 'Regression comparison dashboard', 'JSON schema validator'],
  },
];
