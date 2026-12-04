import type { RoadmapTrack } from '../types/career';

export const ROADMAP_TRACKS: RoadmapTrack[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    shortTitle: 'Frontend',
    summary:
      'Master semantic HTML, modern CSS, TypeScript, React architecture, state management, accessibility, and browser performance.',
    targetRoles: ['Frontend Engineer', 'UI Engineer', 'React Developer'],
    topics: [
      {
        id: 'fe-html-css',
        title: 'Semantic HTML5 & Modern CSS Layout',
        level: 'Beginner',
        estimatedHours: 14,
        subtopics: ['Semantic landmarks & ARIA basics', 'Flexbox & CSS Grid systems', 'Responsive breakpoints & fluid typography'],
        resources: [
          { label: 'MDN Web Docs: HTML & CSS', url: 'https://developer.mozilla.org/en-US/docs/Learn', provider: 'MDN' },
          { label: 'web.dev Learn CSS', url: 'https://web.dev/learn/css', provider: 'Google web.dev' },
        ],
      },
      {
        id: 'fe-js-ts',
        title: 'Modern JavaScript (ES2024) & TypeScript',
        level: 'Beginner',
        estimatedHours: 20,
        subtopics: ['Closures, Promises & async/await', 'DOM events & Fetch API', 'TypeScript interfaces, generics & narrowing'],
        resources: [
          { label: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', provider: 'Microsoft' },
          { label: 'JavaScript.info Guide', url: 'https://javascript.info/', provider: 'JavaScript.info' },
        ],
      },
      {
        id: 'fe-react-core',
        title: 'React Components, Hooks & Routing',
        level: 'Intermediate',
        estimatedHours: 24,
        subtopics: ['Component composition & props', 'useState, useEffect, useMemo & custom hooks', 'Form validation & client-side routing'],
        resources: [
          { label: 'React Official Docs', url: 'https://react.dev/learn', provider: 'React' },
          { label: 'Tailwind CSS Documentation', url: 'https://tailwindcss.com/docs', provider: 'Tailwind' },
        ],
      },
      {
        id: 'fe-state-data',
        title: 'Async Data Fetching, Caching & Testing',
        level: 'Intermediate',
        estimatedHours: 18,
        subtopics: ['Optimistic UI & error boundaries', 'Unit & component testing with Vitest', 'End-to-end testing patterns'],
        resources: [
          { label: 'Testing Library Docs', url: 'https://testing-library.com/docs/react-testing-library/intro/', provider: 'Testing Library' },
        ],
      },
      {
        id: 'fe-perf-a11y',
        title: 'Web Performance, Core Web Vitals & WCAG AA',
        level: 'Advanced',
        estimatedHours: 16,
        subtopics: ['Code splitting & bundle optimization', 'Keyboard navigation & screen reader audits', 'Rendering pipelines & memoization'],
        resources: [
          { label: 'web.dev Core Web Vitals', url: 'https://web.dev/vitals/', provider: 'Google web.dev' },
          { label: 'W3C WAI Accessibility Guide', url: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/', provider: 'W3C' },
        ],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    shortTitle: 'Backend',
    summary:
      'Design scalable REST and GraphQL APIs, relational and NoSQL databases, authentication systems, caching, and distributed services.',
    targetRoles: ['Backend Engineer', 'API Developer', 'Platform Engineer'],
    topics: [
      {
        id: 'be-http-node',
        title: 'HTTP Fundamentals, Node.js & Express APIs',
        level: 'Beginner',
        estimatedHours: 16,
        subtopics: ['REST semantics, status codes & headers', 'Express routing, middleware & validation', 'Environment config & error handling'],
        resources: [
          { label: 'Node.js Official Guides', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', provider: 'Node.js' },
          { label: 'MDN HTTP Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview', provider: 'MDN' },
        ],
      },
      {
        id: 'be-databases',
        title: 'Relational SQL, PostgreSQL & Data Modeling',
        level: 'Beginner',
        estimatedHours: 22,
        subtopics: ['Schema normalization & foreign keys', 'Joins, aggregations & B-Tree indexes', 'Transactions & ACID guarantees'],
        resources: [
          { label: 'PostgreSQL Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html', provider: 'PostgreSQL' },
        ],
      },
      {
        id: 'be-auth-sec',
        title: 'Authentication, RBAC & API Security',
        level: 'Intermediate',
        estimatedHours: 18,
        subtopics: ['OAuth 2.0, JWT & session security', 'Password hashing & rate limiting', 'OWASP API Top 10 defenses'],
        resources: [
          { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', provider: 'OWASP' },
        ],
      },
      {
        id: 'be-caching-queues',
        title: 'Caching (Redis), Message Queues & Background Jobs',
        level: 'Intermediate',
        estimatedHours: 16,
        subtopics: ['Cache-aside & TTL strategies', 'Asynchronous job workers', 'Idempotency & retry backoff'],
        resources: [
          { label: 'Redis University Docs', url: 'https://redis.io/learn/', provider: 'Redis' },
        ],
      },
      {
        id: 'be-scale-obs',
        title: 'System Design, Observability & Microservices',
        level: 'Advanced',
        estimatedHours: 24,
        subtopics: ['Structured logging & distributed tracing', 'Load balancing & horizontal scaling', 'Database sharding & read replicas'],
        resources: [
          { label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', provider: 'GitHub' },
        ],
      },
    ],
  },
  {
    id: 'fullstack',
    title: 'Full Stack Development',
    shortTitle: 'Full Stack',
    summary:
      'Bridge frontend craftsmanship and backend engineering to ship end-to-end production web applications with CI/CD.',
    targetRoles: ['Full Stack Engineer', 'Product Engineer', 'Software Development Engineer'],
    topics: [
      {
        id: 'fs-git-ts',
        title: 'Git Workflows, TypeScript & Monorepo Foundations',
        level: 'Beginner',
        estimatedHours: 14,
        subtopics: ['Branching, rebasing & pull requests', 'Shared TypeScript contracts', 'Package management & build tools'],
        resources: [
          { label: 'Pro Git Book', url: 'https://git-scm.com/book/en/v2', provider: 'Git' },
        ],
      },
      {
        id: 'fs-react-api',
        title: 'React UI + Express / REST API Integration',
        level: 'Beginner',
        estimatedHours: 22,
        subtopics: ['Client-server state synchronization', 'Input validation on both sides', 'Structured JSON error propagation'],
        resources: [
          { label: 'Express.js Guide', url: 'https://expressjs.com/en/guide/routing.html', provider: 'Express' },
        ],
      },
      {
        id: 'fs-db-auth',
        title: 'Cloud Databases, Firebase / SQL & User Auth',
        level: 'Intermediate',
        estimatedHours: 20,
        subtopics: ['Firestore security rules & relational models', 'OAuth sign-in & protected endpoints', 'Real-time listeners & pagination'],
        resources: [
          { label: 'Firebase Web Documentation', url: 'https://firebase.google.com/docs/web/setup', provider: 'Google Firebase' },
        ],
      },
      {
        id: 'fs-testing-docker',
        title: 'Automated Testing, Docker & CI/CD Pipelines',
        level: 'Intermediate',
        estimatedHours: 18,
        subtopics: ['Containerizing Node & Vite apps', 'GitHub Actions build & test workflows', 'Environment secrets management'],
        resources: [
          { label: 'Docker Getting Started', url: 'https://docs.docker.com/get-started/', provider: 'Docker' },
        ],
      },
      {
        id: 'fs-prod-arch',
        title: 'Production Architecture, Security & Edge Caching',
        level: 'Advanced',
        estimatedHours: 20,
        subtopics: ['CDN caching & SSR/CSR tradeoffs', 'Zero-downtime deployments', 'Performance profiling & telemetry'],
        resources: [
          { label: 'roadmap.sh Full Stack', url: 'https://roadmap.sh/full-stack', provider: 'roadmap.sh' },
        ],
      },
    ],
  },
  {
    id: 'ai-ml',
    title: 'AI and Machine Learning',
    shortTitle: 'AI & ML',
    summary:
      'Build strong foundations in Python, linear algebra, classical ML, deep learning, transformers, and production LLM applications.',
    targetRoles: ['ML Engineer', 'AI Application Engineer', 'Applied Scientist'],
    topics: [
      {
        id: 'ai-python-math',
        title: 'Python, NumPy & Linear Algebra Foundations',
        level: 'Beginner',
        estimatedHours: 18,
        subtopics: ['Vectorized operations with NumPy', 'Matrices, eigenvalues & gradients', 'Probability distributions & Bayes theorem'],
        resources: [
          { label: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', provider: 'Google' },
        ],
      },
      {
        id: 'ai-classical-ml',
        title: 'Supervised & Unsupervised ML with scikit-learn',
        level: 'Beginner',
        estimatedHours: 22,
        subtopics: ['Regression, trees & gradient boosting', 'Cross-validation & bias-variance tradeoff', 'Precision, recall, F1 & ROC-AUC'],
        resources: [
          { label: 'scikit-learn User Guide', url: 'https://scikit-learn.org/stable/user_guide.html', provider: 'scikit-learn' },
        ],
      },
      {
        id: 'ai-deep-learning',
        title: 'Neural Networks & PyTorch Fundamentals',
        level: 'Intermediate',
        estimatedHours: 26,
        subtopics: ['Backpropagation & optimizers (AdamW)', 'CNNs, regularization & batch norm', 'Training loops & GPU profiling'],
        resources: [
          { label: 'PyTorch Official Tutorials', url: 'https://pytorch.org/tutorials/', provider: 'PyTorch' },
          { label: 'fast.ai Practical Deep Learning', url: 'https://course.fast.ai/', provider: 'fast.ai' },
        ],
      },
      {
        id: 'ai-llm-rag',
        title: 'Transformers, Embeddings & RAG Systems',
        level: 'Intermediate',
        estimatedHours: 20,
        subtopics: ['Attention mechanism & tokenization', 'Semantic embeddings & vector search', 'Structured JSON outputs & tool calling'],
        resources: [
          { label: 'Gemini API Documentation', url: 'https://ai.google.dev/gemini-api/docs', provider: 'Google AI' },
        ],
      },
      {
        id: 'ai-mlops-eval',
        title: 'LLM Evaluation, Fine-Tuning & MLOps Deployment',
        level: 'Advanced',
        estimatedHours: 22,
        subtopics: ['Automated eval datasets & rubrics', 'LoRA / PEFT fine-tuning concepts', 'Model latency, quantization & guardrails'],
        resources: [
          { label: 'Hugging Face NLP Course', url: 'https://huggingface.co/learn/nlp-course', provider: 'Hugging Face' },
        ],
      },
    ],
  },
  {
    id: 'data-science',
    title: 'Data Science',
    shortTitle: 'Data Science',
    summary:
      'Turn raw datasets into clear product and business decisions through SQL analytics, Python visualization, experimentation, and forecasting.',
    targetRoles: ['Data Scientist', 'Data Analyst', 'Product Analyst'],
    topics: [
      {
        id: 'ds-sql-pandas',
        title: 'Analytical SQL & Pandas Data Wrangling',
        level: 'Beginner',
        estimatedHours: 18,
        subtopics: ['Window functions, CTEs & cohort queries', 'Handling missing data & outliers', 'Merging & reshaping dataframes'],
        resources: [
          { label: 'Kaggle Learn: Pandas & SQL', url: 'https://www.kaggle.com/learn', provider: 'Kaggle' },
        ],
      },
      {
        id: 'ds-stats',
        title: 'Inferential Statistics & Hypothesis Testing',
        level: 'Beginner',
        estimatedHours: 20,
        subtopics: ['Confidence intervals & p-values', 't-tests, chi-square & ANOVA', 'Sampling bias & statistical power'],
        resources: [
          { label: 'Seeing Theory: Visual Statistics', url: 'https://seeing-theory.brown.edu/', provider: 'Brown University' },
        ],
      },
      {
        id: 'ds-viz-eda',
        title: 'Exploratory Analysis & Executive Storytelling',
        level: 'Intermediate',
        estimatedHours: 16,
        subtopics: ['Distribution & correlation diagnostics', 'Designing clear dashboards & charts', 'KPI tree decomposition'],
        resources: [
          { label: 'Matplotlib & Seaborn Tutorials', url: 'https://seaborn.pydata.org/tutorial.html', provider: 'Seaborn' },
        ],
      },
      {
        id: 'ds-ab-testing',
        title: 'Product Experimentation & A/B Testing',
        level: 'Intermediate',
        estimatedHours: 18,
        subtopics: ['Randomization units & guardrail metrics', 'Sample size calculation & novelty effects', 'Sequential testing & CUPED'],
        resources: [
          { label: 'Evan Miller A/B Testing Guide', url: 'https://www.evanmiller.org/ab-testing/', provider: 'Research' },
        ],
      },
      {
        id: 'ds-forecasting',
        title: 'Time-Series Forecasting & Causal Inference',
        level: 'Advanced',
        estimatedHours: 22,
        subtopics: ['Seasonality decomposition & ARIMA', 'Prophet & gradient-boosted forecasting', 'Difference-in-differences & propensity scoring'],
        resources: [
          { label: 'Forecasting: Principles & Practice', url: 'https://otexts.com/fpp3/', provider: 'OTexts' },
        ],
      },
    ],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    shortTitle: 'Cybersecurity',
    summary:
      'Develop practical defensive and offensive security skills across networking, Linux hardening, web AppSec, threat detection, and IAM.',
    targetRoles: ['Security Analyst', 'Application Security Engineer', 'SOC Analyst'],
    topics: [
      {
        id: 'sec-net-linux',
        title: 'Networking Protocols & Linux System Administration',
        level: 'Beginner',
        estimatedHours: 18,
        subtopics: ['TCP/IP, DNS, TLS handshake & packet capture', 'Linux permissions, systemd & bash scripting', 'Firewall rules & SSH hardening'],
        resources: [
          { label: 'OverTheWire Bandit', url: 'https://overthewire.org/wargames/bandit/', provider: 'OverTheWire' },
        ],
      },
      {
        id: 'sec-crypto-iam',
        title: 'Applied Cryptography & Identity Management',
        level: 'Beginner',
        estimatedHours: 16,
        subtopics: ['Symmetric vs asymmetric encryption', 'Hashing, salts & PKI certificates', 'Least-privilege IAM & MFA'],
        resources: [
          { label: 'NIST Cybersecurity Framework', url: 'https://www.nist.gov/cyberframework', provider: 'NIST' },
        ],
      },
      {
        id: 'sec-web-owasp',
        title: 'Web Application Security (OWASP Top 10)',
        level: 'Intermediate',
        estimatedHours: 24,
        subtopics: ['SQL injection & XSS mitigation', 'CSRF, SSRF & broken access control', 'Security headers & CSP policies'],
        resources: [
          { label: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', provider: 'PortSwigger' },
        ],
      },
      {
        id: 'sec-soc-siem',
        title: 'Threat Detection, SIEM & Incident Response',
        level: 'Intermediate',
        estimatedHours: 20,
        subtopics: ['Log correlation & anomaly triage', 'MITRE ATT&CK framework mapping', 'Containment, eradication & post-mortems'],
        resources: [
          { label: 'MITRE ATT&CK Matrix', url: 'https://attack.mitre.org/', provider: 'MITRE' },
        ],
      },
      {
        id: 'sec-cloud-appsec',
        title: 'Cloud Security Posture & DevSecOps Automation',
        level: 'Advanced',
        estimatedHours: 20,
        subtopics: ['SAST/DAST & dependency scanning in CI', 'Container image signing & runtime policies', 'Threat modeling complex architectures'],
        resources: [
          { label: 'OWASP Threat Modeling', url: 'https://owasp.org/www-community/Threat_Modeling', provider: 'OWASP' },
        ],
      },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud Computing',
    shortTitle: 'Cloud',
    summary:
      'Architect resilient cloud infrastructure with containers, Kubernetes, Terraform Infrastructure-as-Code, serverless services, and FinOps.',
    targetRoles: ['Cloud Engineer', 'DevOps Engineer', 'Site Reliability Engineer'],
    topics: [
      {
        id: 'cl-linux-virt',
        title: 'Cloud Core Services, Compute, Storage & VPC Networking',
        level: 'Beginner',
        estimatedHours: 18,
        subtopics: ['Subnets, CIDR blocks, NAT & load balancers', 'Object storage vs block storage', 'IAM roles & service accounts'],
        resources: [
          { label: 'Google Cloud Architecture Center', url: 'https://cloud.google.com/architecture', provider: 'Google Cloud' },
          { label: 'AWS Skill Builder', url: 'https://skillbuilder.aws/', provider: 'AWS' },
        ],
      },
      {
        id: 'cl-containers',
        title: 'Docker Containers & Multi-Stage Builds',
        level: 'Beginner',
        estimatedHours: 14,
        subtopics: ['Images, layers & container networking', 'Minimal distroless production images', 'Docker Compose local stacks'],
        resources: [
          { label: 'Docker Curriculum', url: 'https://docs.docker.com/get-started/', provider: 'Docker' },
        ],
      },
      {
        id: 'cl-iac-terraform',
        title: 'Infrastructure as Code with Terraform',
        level: 'Intermediate',
        estimatedHours: 20,
        subtopics: ['Declarative HCL modules & remote state', 'Plan/apply workflows & drift detection', 'Reusable multi-environment templates'],
        resources: [
          { label: 'HashiCorp Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials', provider: 'HashiCorp' },
        ],
      },
      {
        id: 'cl-kubernetes',
        title: 'Kubernetes Orchestration & Cloud Run / Serverless',
        level: 'Intermediate',
        estimatedHours: 24,
        subtopics: ['Pods, Deployments, Services & Ingress', 'Autoscaling (HPA) & health probes', 'Managed serverless container platforms'],
        resources: [
          { label: 'Kubernetes Official Basics', url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', provider: 'CNCF' },
        ],
      },
      {
        id: 'cl-sre-obs',
        title: 'SRE Reliability, SLOs, Monitoring & Cost Governance',
        level: 'Advanced',
        estimatedHours: 20,
        subtopics: ['SLIs, SLOs & error budgets', 'Prometheus metrics & OpenTelemetry', 'Multi-region failover & FinOps optimization'],
        resources: [
          { label: 'Google SRE Book (Free)', url: 'https://sre.google/sre-book/table-of-contents/', provider: 'Google SRE' },
        ],
      },
    ],
  },
];
