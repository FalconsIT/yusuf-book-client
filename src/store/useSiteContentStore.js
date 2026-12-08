import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../api/client';

export const DEFAULT_SITE_CONTENT = {
  site: {
    brandName: 'yusuf',
    footerTagline: 'Make time for a good story.',
    footerCopyright: 'yusuf',
  },
  home: {
    badge: 'YOUR NEXT CHAPTER STARTS HERE',
    headingLine1: 'A little more reading.',
    headingHighlight: 'A lot more becoming.',
    description:
      'I am trying to develop a place where students will get the required assistance to overcome their barriers to learning in subjects like Accounting and Business studies. These academic contents have been made especially for students of Ordinary Level, Advanced Subsidiary Level & Advanced Level. It will be helpful if you please provide your feedback about the contents. I believe education is a right and should be available and free for everyone. Wish you the best, Mohammad Ali Yusuf Hossain.',
    primaryCta: 'Open my library',
    secondaryCta: 'Get to know us',
    card1Title: 'THE ART OF FOCUS',
    card2Title: 'little things, big change',
  },
  about: {
    badge: 'A PLACE FOR GOOD IDEAS',
    headingLine1: 'We believe every',
    headingHighlight: 'page can open a door.',
    description:
      'yusuf makes it easier to slow down, stay curious, and spend time with the books that make you think.',
    pillars: [
      {
        title: 'Make space',
        description:
          'A calm, focused home for your reading. No noise, no rush—just you and the next page.',
      },
      {
        title: 'Stay curious',
        description:
          'Explore curated Accounting and Business Studies resources designed to spark deeper understanding.',
      },
      {
        title: 'Keep growing',
        description:
          'Build lasting mastery across Ordinary Level, AS Level, and Advanced Level topics at your own pace.',
      },
    ],
    ctaText: 'Explore the library',
  },
  contact: {
    badge: "WE'RE ALL EARS",
    headingLine1: "Let's talk",
    headingHighlight: 'about books.',
    description:
      "Have a thought, a question, or a book you think we should read? We'd love to hear from you.",
    email: 'aliyhossain@gmail.com',
    submitButtonText: 'Send a note ↗',
  },
  library: {
    badge: 'YOUR READING SPACE',
    heading: 'Digital Library',
    searchPlaceholder: 'Search titles or authors...',
    emptyMessage: 'No books found in the library.',
  },
  exam: {
    badge: 'KNOWLEDGE CHECK',
    heading: 'Daily Reading Exam',
    description: "Test your retention of the ideas you've been reading.",
    emptyMessage: 'No exam data available.',
  },
  login: {
    heading: 'Welcome Back',
    subtitle: 'Enter your email to access your library.',
    buttonText: 'Sign In',
    footerNote: '* Enter your email address to access your library.',
  },
  customExams: [],
};

function mergeContent(incoming = {}) {
  return {
    site: { ...DEFAULT_SITE_CONTENT.site, ...(incoming.site || {}) },
    home: { ...DEFAULT_SITE_CONTENT.home, ...(incoming.home || {}) },
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...(incoming.about || {}),
      pillars:
        Array.isArray(incoming.about?.pillars) && incoming.about.pillars.length > 0
          ? incoming.about.pillars
          : DEFAULT_SITE_CONTENT.about.pillars,
    },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...(incoming.contact || {}) },
    library: { ...DEFAULT_SITE_CONTENT.library, ...(incoming.library || {}) },
    exam: { ...DEFAULT_SITE_CONTENT.exam, ...(incoming.exam || {}) },
    login: { ...DEFAULT_SITE_CONTENT.login, ...(incoming.login || {}) },
    customExams: Array.isArray(incoming.customExams)
      ? incoming.customExams
      : DEFAULT_SITE_CONTENT.customExams,
  };
}

export const useSiteContentStore = create(
  persist(
    (set, get) => ({
      content: DEFAULT_SITE_CONTENT,
      isLoaded: false,
      isSaving: false,

      fetchSiteContent: async () => {
        try {
          const response = await apiClient.get('/site-content', {
            timeout: 10000,
          });
          if (response && typeof response === 'object' && Object.keys(response).length > 0) {
            set({
              content: mergeContent({ ...get().content, ...response }),
              isLoaded: true,
            });
          } else {
            set({ isLoaded: true });
          }
        } catch {
          // Gracefully fall back to local persisted/default content if backend endpoint is unavailable
          set({ isLoaded: true });
        }
      },

      updateSection: async (sectionKey, sectionData) => {
        const updatedContent = mergeContent({
          ...get().content,
          [sectionKey]: sectionData,
        });
        set({ content: updatedContent, isSaving: true });
        try {
          await apiClient.put(`/site-content/${sectionKey}`, {
            content: sectionData,
          });
          set({ isSaving: false });
          return { savedToServer: true };
        } catch {
          set({ isSaving: false });
          return { savedToServer: false };
        }
      },

      resetSection: async (sectionKey) => {
        const defaultSection = DEFAULT_SITE_CONTENT[sectionKey];
        if (!defaultSection) return { savedToServer: false };
        return get().updateSection(sectionKey, defaultSection);
      },

      addCustomExam: async (exam) => {
        const currentExams = Array.isArray(get().content.customExams)
          ? get().content.customExams
          : [];
        const newExam = {
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          ...exam,
        };
        const updatedExams = [newExam, ...currentExams];
        return get().updateSection('customExams', updatedExams);
      },

      deleteCustomExam: async (examId) => {
        const currentExams = Array.isArray(get().content.customExams)
          ? get().content.customExams
          : [];
        const updatedExams = currentExams.filter((e) => e.id !== examId);
        return get().updateSection('customExams', updatedExams);
      },
    }),
    {
      name: 'yusuf-site-content',
    }
  )
);
