import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ActivityEntry,
  AdvisorSession,
  AssessmentAttempt,
  RecentlyViewedOpportunity,
  ResumeDocument,
  RoadmapProgress,
  SavedItem,
  UserProfile,
} from '../types/career';

const sanitizeId = (val: string) => val.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120) || 'item';
const clip = (val: string, max: number) => String(val ?? '').trim().slice(0, max);

export function createDefaultProfile(
  uid: string,
  displayName: string,
  email: string,
  photoURL = ''
): UserProfile {
  return {
    uid,
    displayName: clip(displayName || 'CareerOS Student', 100),
    email: clip(email || 'student@careeros.app', 200),
    photoURL: clip(photoURL, 500),
    educationLevel: 'B.Tech / B.S. Computer Science',
    university: '',
    graduationYear: '2026',
    targetRole: 'Full Stack Developer',
    interests: ['Full Stack Development', 'AI & Machine Learning', 'Cloud Computing'],
    skills: ['JavaScript', 'TypeScript', 'React', 'Git', 'SQL'],
    goals: [
      {
        id: 'goal_1',
        title: 'Complete Full Stack Assessment with 80%+ score',
        deadline: '2026-12-20',
        completed: false,
      },
      {
        id: 'goal_2',
        title: 'Export ATS-ready resume and apply to 3 verified internships',
        deadline: '2026-12-28',
        completed: false,
      },
    ],
    careerReadinessScore: 54,
  };
}

export function createDefaultResume(profile: UserProfile): ResumeDocument {
  return {
    id: 'primary',
    userId: profile.uid,
    templateId: 'executive',
    fullName: profile.displayName,
    headline: `${profile.targetRole} · ${profile.educationLevel}`,
    email: profile.email,
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA / Open to Relocate',
    website: 'https://github.com/username',
    summary: `Motivated ${profile.educationLevel} candidate targeting ${profile.targetRole} roles. Experienced in building full-stack web applications, REST APIs, and data-driven tools with strong problem-solving fundamentals.`,
    skills: profile.skills.length > 0 ? profile.skills : ['TypeScript', 'React', 'Node.js', 'SQL', 'Git'],
    education: [
      {
        id: 'edu_1',
        institution: profile.university || 'State Institute of Technology',
        degree: profile.educationLevel || 'B.S. in Computer Science',
        period: `Expected ${profile.graduationYear || '2026'}`,
        gpa: '3.8 / 4.0',
      },
    ],
    experience: [
      {
        id: 'exp_1',
        company: 'University Engineering Lab',
        role: 'Undergraduate Software Engineering Intern',
        period: 'May 2026 – Aug 2026',
        highlights:
          'Built responsive React dashboard components and automated REST API integration tests, reducing UI regression issues by 35%.',
      },
    ],
    projects: [
      {
        id: 'proj_1',
        name: 'Distributed Task & Study Planner',
        techStack: 'React, TypeScript, Express, PostgreSQL',
        link: 'https://github.com/username/task-planner',
        highlights:
          'Designed role-based authentication, real-time filter queries, and automated deadline reminders for 120+ student testers.',
      },
    ],
  };
}

export function computeReadinessScore(
  profile: UserProfile,
  roadmaps: Record<string, RoadmapProgress>,
  assessments: AssessmentAttempt[],
  resume: ResumeDocument | null,
  savedItems: SavedItem[]
): number {
  const skillsPts = Math.min(20, profile.skills.length * 2.5);
  const completedTopicsCount = Object.values(roadmaps).reduce(
    (acc, r) => acc + r.completedTopicIds.length,
    0
  );
  const roadmapPts = Math.min(25, completedTopicsCount * 2.5);
  const avgAssessment =
    assessments.length > 0
      ? assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length
      : 0;
  const assessmentPts = assessments.length > 0 ? Math.min(25, (avgAssessment / 100) * 25) : 5;
  const resumePts = resume
    ? Math.min(15, (resume.summary.length > 40 ? 5 : 0) + (resume.projects.length > 0 ? 5 : 0) + (resume.education.length > 0 ? 5 : 0))
    : 0;
  const goalsCompleted = profile.goals.filter((g) => g.completed).length;
  const actionPts = Math.min(15, goalsCompleted * 4 + savedItems.length * 2);

  return Math.max(12, Math.min(100, Math.round(skillsPts + roadmapPts + assessmentPts + resumePts + actionPts)));
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string,
  photoURL: string
): Promise<UserProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data() as UserProfile;
      const safePhoto = clip(photoURL, 500);
      const safeName = clip(displayName, 100);
      if ((safePhoto && existingData.photoURL !== safePhoto) || (!existingData.displayName && safeName)) {
        const nextPhoto = safePhoto || existingData.photoURL || '';
        const nextName = existingData.displayName || safeName || 'CareerOS Student';
        await updateDoc(ref, {
          photoURL: nextPhoto,
          displayName: nextName,
          updatedAt: serverTimestamp(),
        });
        return { ...existingData, photoURL: nextPhoto, displayName: nextName };
      }
      return existingData;
    }
    const base = createDefaultProfile(uid, displayName, email, photoURL);
    await setDoc(ref, {
      ...base,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return base;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  const ref = doc(db, 'users', profile.uid);
  try {
    await updateDoc(ref, {
      displayName: clip(profile.displayName, 100),
      photoURL: clip(profile.photoURL, 500),
      educationLevel: clip(profile.educationLevel, 100),
      university: clip(profile.university, 140),
      graduationYear: clip(profile.graduationYear, 16),
      targetRole: clip(profile.targetRole, 100),
      interests: profile.interests.slice(0, 15).map((i) => clip(i, 60)),
      skills: profile.skills.slice(0, 40).map((s) => clip(s, 60)),
      goals: profile.goals.slice(0, 20),
      careerReadinessScore: Math.max(0, Math.min(100, Math.round(profile.careerReadinessScore))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveRoadmapProgress(
  uid: string,
  trackId: string,
  completedTopicIds: string[]
): Promise<void> {
  const safeTrackId = sanitizeId(trackId);
  const path = `users/${uid}/roadmapProgress/${safeTrackId}`;
  const ref = doc(db, 'users', uid, 'roadmapProgress', safeTrackId);
  try {
    const existing = await getDoc(ref);
    const payload = {
      trackId: safeTrackId,
      userId: uid,
      completedTopicIds: completedTopicIds.slice(0, 120),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, {
        completedTopicIds: payload.completedTopicIds,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAssessmentAttempt(attempt: AssessmentAttempt): Promise<void> {
  const safeId = sanitizeId(attempt.id);
  const path = `users/${attempt.userId}/assessments/${safeId}`;
  try {
    await setDoc(doc(db, 'users', attempt.userId, 'assessments', safeId), {
      id: safeId,
      userId: attempt.userId,
      category: clip(attempt.category, 64),
      categoryLabel: clip(attempt.categoryLabel, 100),
      score: Math.max(0, Math.min(100, Math.round(attempt.score))),
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
      strongAreas: attempt.strongAreas.slice(0, 10),
      weakAreas: attempt.weakAreas.slice(0, 10),
      recommendedSkills: attempt.recommendedSkills.slice(0, 10),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveResumeDocument(resume: ResumeDocument): Promise<void> {
  const safeId = sanitizeId(resume.id || 'primary');
  const path = `users/${resume.userId}/resumes/${safeId}`;
  const ref = doc(db, 'users', resume.userId, 'resumes', safeId);
  try {
    const existing = await getDoc(ref);
    const sanitized = {
      id: safeId,
      userId: resume.userId,
      templateId: resume.templateId,
      fullName: clip(resume.fullName, 100),
      headline: clip(resume.headline, 160),
      email: clip(resume.email, 200),
      phone: clip(resume.phone, 40),
      location: clip(resume.location, 120),
      website: clip(resume.website, 240),
      summary: clip(resume.summary, 1500),
      skills: resume.skills.slice(0, 40).map((s) => clip(s, 60)),
      education: resume.education.slice(0, 10),
      experience: resume.experience.slice(0, 15),
      projects: resume.projects.slice(0, 15),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, {
        templateId: sanitized.templateId,
        fullName: sanitized.fullName,
        headline: sanitized.headline,
        email: sanitized.email,
        phone: sanitized.phone,
        location: sanitized.location,
        website: sanitized.website,
        summary: sanitized.summary,
        skills: sanitized.skills,
        education: sanitized.education,
        experience: sanitized.experience,
        projects: sanitized.projects,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, sanitized);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdvisorSession(session: AdvisorSession): Promise<void> {
  const safeId = sanitizeId(session.id || 'latest');
  const path = `users/${session.userId}/advisorSessions/${safeId}`;
  const ref = doc(db, 'users', session.userId, 'advisorSessions', safeId);
  try {
    const existing = await getDoc(ref);
    const payload = {
      id: safeId,
      userId: session.userId,
      title: clip(session.title || 'Career Discovery Session', 160),
      educationContext: clip(session.educationContext, 300),
      interestsContext: clip(session.interestsContext, 300),
      messages: session.messages.slice(-50),
      recommendedPaths: session.recommendedPaths.slice(0, 6),
      updatedAt: serverTimestamp(),
    };
    if (existing.exists()) {
      await updateDoc(ref, {
        title: payload.title,
        educationContext: payload.educationContext,
        interestsContext: payload.interestsContext,
        messages: payload.messages,
        recommendedPaths: payload.recommendedPaths,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertSavedItem(item: SavedItem): Promise<void> {
  const safeId = sanitizeId(item.id);
  const path = `users/${item.userId}/savedItems/${safeId}`;
  const ref = doc(db, 'users', item.userId, 'savedItems', safeId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        status: item.status,
        title: clip(item.title, 160),
        subtitle: clip(item.subtitle, 160),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        userId: item.userId,
        itemType: item.itemType,
        refId: clip(item.refId, 128),
        title: clip(item.title, 160),
        subtitle: clip(item.subtitle, 160),
        status: item.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedItem(uid: string, itemId: string): Promise<void> {
  const safeId = sanitizeId(itemId);
  const path = `users/${uid}/savedItems/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedItems', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logUserActivity(entry: ActivityEntry): Promise<void> {
  const safeId = sanitizeId(entry.id);
  const path = `users/${entry.userId}/activities/${safeId}`;
  try {
    await setDoc(doc(db, 'users', entry.userId, 'activities', safeId), {
      id: safeId,
      userId: entry.userId,
      type: entry.type,
      title: clip(entry.title, 160),
      detail: clip(entry.detail, 260),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function recordRecentlyViewedOpportunity(
  uid: string,
  opp: { id: string; company: string; role: string; verification: 'verified' | 'sample' }
): Promise<void> {
  const safeId = sanitizeId(opp.id);
  const path = `users/${uid}/recentlyViewed/${safeId}`;
  const ref = doc(db, 'users', uid, 'recentlyViewed', safeId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        company: clip(opp.company, 120),
        role: clip(opp.role, 160),
        verification: opp.verification,
        viewedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        userId: uid,
        opportunityId: clip(opp.id, 128),
        company: clip(opp.company, 120),
        role: clip(opp.role, 160),
        verification: opp.verification,
        viewedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserWorkspace(
  uid: string,
  callbacks: {
    onProfile: (p: UserProfile) => void;
    onRoadmaps: (r: Record<string, RoadmapProgress>) => void;
    onAssessments: (a: AssessmentAttempt[]) => void;
    onResume: (r: ResumeDocument | null) => void;
    onAdvisor: (s: AdvisorSession | null) => void;
    onSavedItems: (items: SavedItem[]) => void;
    onActivities: (acts: ActivityEntry[]) => void;
    onRecentlyViewed: (items: RecentlyViewedOpportunity[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          callbacks.onProfile(snap.data() as UserProfile);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const roadmapQuery = query(collection(db, 'users', uid, 'roadmapProgress'), where('userId', '==', uid));
  unsubs.push(
    onSnapshot(
      roadmapQuery,
      (snap) => {
        const map: Record<string, RoadmapProgress> = {};
        snap.forEach((d) => {
          const item = d.data() as RoadmapProgress;
          map[item.trackId] = item;
        });
        callbacks.onRoadmaps(map);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/roadmapProgress`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const assessQuery = query(
    collection(db, 'users', uid, 'assessments'),
    where('userId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      assessQuery,
      (snap) => {
        const list: AssessmentAttempt[] = [];
        snap.forEach((d) => list.push(d.data() as AssessmentAttempt));
        list.sort((a, b) => {
          const ta = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const tb = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          return tb - ta;
        });
        callbacks.onAssessments(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/assessments`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const resumeQuery = query(collection(db, 'users', uid, 'resumes'), where('userId', '==', uid));
  unsubs.push(
    onSnapshot(
      resumeQuery,
      (snap) => {
        if (!snap.empty) {
          callbacks.onResume(snap.docs[0].data() as ResumeDocument);
        } else {
          callbacks.onResume(null);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/resumes`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const advisorQuery = query(collection(db, 'users', uid, 'advisorSessions'), where('userId', '==', uid));
  unsubs.push(
    onSnapshot(
      advisorQuery,
      (snap) => {
        if (!snap.empty) {
          callbacks.onAdvisor(snap.docs[0].data() as AdvisorSession);
        } else {
          callbacks.onAdvisor(null);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/advisorSessions`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const savedQuery = query(collection(db, 'users', uid, 'savedItems'), where('userId', '==', uid));
  unsubs.push(
    onSnapshot(
      savedQuery,
      (snap) => {
        const list: SavedItem[] = [];
        snap.forEach((d) => list.push(d.data() as SavedItem));
        callbacks.onSavedItems(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/savedItems`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const actQuery = query(
    collection(db, 'users', uid, 'activities'),
    where('userId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      actQuery,
      (snap) => {
        const list: ActivityEntry[] = [];
        snap.forEach((d) => list.push(d.data() as ActivityEntry));
        list.sort((a, b) => {
          const ta = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const tb = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          return tb - ta;
        });
        callbacks.onActivities(list.slice(0, 15));
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/activities`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  const viewedQuery = query(
    collection(db, 'users', uid, 'recentlyViewed'),
    where('userId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      viewedQuery,
      (snap) => {
        const list: RecentlyViewedOpportunity[] = [];
        snap.forEach((d) => list.push(d.data() as RecentlyViewedOpportunity));
        list.sort((a, b) => {
          const ta = (a.viewedAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const tb = (b.viewedAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          return tb - ta;
        });
        callbacks.onRecentlyViewed(list.slice(0, 8));
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, `users/${uid}/recentlyViewed`);
        } catch (wrapped) {
          callbacks.onError(wrapped as Error);
        }
      }
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function fetchSavedCount(uid: string): Promise<number> {
  const q = query(collection(db, 'users', uid, 'savedItems'), where('userId', '==', uid));
  const snap = await getDocs(q);
  return snap.size;
}
