// Curriculum transcribed from the owner's supplied 202-slide course deck.
export const fullStackCurriculum = [
  {
    "level": 1,
    "name": "Strategy",
    "weekStart": 1,
    "weekEnd": 2,
    "summary": "Decide who you serve and why they should choose you.",
    "lessons": [
      {
        "number": 1,
        "week": 1,
        "title": "The full stack marketer"
      },
      {
        "number": 2,
        "week": 1,
        "title": "Funnels and customer journeys"
      },
      {
        "number": 3,
        "week": 1,
        "title": "Market research with free data"
      },
      {
        "number": 4,
        "week": 2,
        "title": "Customer research and personas"
      },
      {
        "number": 5,
        "week": 2,
        "title": "Positioning and competitors"
      },
      {
        "number": 6,
        "week": 2,
        "title": "Goals and the marketing plan"
      }
    ]
  },
  {
    "level": 2,
    "name": "Content & Organic",
    "weekStart": 3,
    "weekEnd": 6,
    "summary": "Create content people want, and earn attention without paying for it.",
    "lessons": [
      {
        "number": 7,
        "week": 3,
        "title": "Copywriting that sells"
      },
      {
        "number": 8,
        "week": 3,
        "title": "Visual design with Canva"
      },
      {
        "number": 9,
        "week": 3,
        "title": "Short video with CapCut"
      },
      {
        "number": 10,
        "week": 4,
        "title": "Content strategy"
      },
      {
        "number": 11,
        "week": 4,
        "title": "Facebook and Instagram organic"
      },
      {
        "number": 12,
        "week": 4,
        "title": "TikTok and communities"
      },
      {
        "number": 13,
        "week": 5,
        "title": "Keyword research"
      },
      {
        "number": 14,
        "week": 5,
        "title": "On-page SEO"
      },
      {
        "number": 15,
        "week": 5,
        "title": "Build a landing page"
      },
      {
        "number": 16,
        "week": 6,
        "title": "Technical SEO"
      },
      {
        "number": 17,
        "week": 6,
        "title": "Google Search Console"
      },
      {
        "number": 18,
        "week": 6,
        "title": "Local SEO"
      }
    ]
  },
  {
    "level": 3,
    "name": "Data & Measurement",
    "weekStart": 7,
    "weekEnd": 8,
    "summary": "Track what happens, then use numbers to decide.",
    "lessons": [
      {
        "number": 19,
        "week": 7,
        "title": "Measurement planning, GA4"
      },
      {
        "number": 20,
        "week": 7,
        "title": "GA4 events and key events"
      },
      {
        "number": 21,
        "week": 7,
        "title": "Tag Manager and UTM links"
      },
      {
        "number": 22,
        "week": 8,
        "title": "Marketing metrics and formulas"
      },
      {
        "number": 23,
        "week": 8,
        "title": "Dashboards with Looker Studio"
      },
      {
        "number": 24,
        "week": 8,
        "title": "Midterm pitch video"
      }
    ]
  },
  {
    "level": 4,
    "name": "Paid & Lifecycle",
    "weekStart": 9,
    "weekEnd": 12,
    "summary": "Buy attention with care, then keep the customers you win.",
    "lessons": [
      {
        "number": 25,
        "week": 9,
        "title": "Meta Ads structure"
      },
      {
        "number": 26,
        "week": 9,
        "title": "Audiences and creative testing"
      },
      {
        "number": 27,
        "week": 9,
        "title": "Reading ad reports"
      },
      {
        "number": 28,
        "week": 10,
        "title": "Google Search campaigns"
      },
      {
        "number": 29,
        "week": 10,
        "title": "Search ads and Quality Score"
      },
      {
        "number": 30,
        "week": 10,
        "title": "Video, display, media planning"
      },
      {
        "number": 31,
        "week": 11,
        "title": "Email marketing fundamentals"
      },
      {
        "number": 32,
        "week": 11,
        "title": "Email automation"
      },
      {
        "number": 33,
        "week": 11,
        "title": "CRM and sales pipeline"
      },
      {
        "number": 34,
        "week": 12,
        "title": "Conversion rate optimisation"
      },
      {
        "number": 35,
        "week": 12,
        "title": "A/B testing"
      },
      {
        "number": 36,
        "week": 12,
        "title": "Retention and referral"
      }
    ]
  },
  {
    "level": 5,
    "name": "AI & Career",
    "weekStart": 13,
    "weekEnd": 14,
    "summary": "Work faster with AI, then turn your projects into a job offer.",
    "lessons": [
      {
        "number": 37,
        "week": 13,
        "title": "AI for marketers"
      },
      {
        "number": 38,
        "week": 13,
        "title": "Marketing automation"
      },
      {
        "number": 39,
        "week": 13,
        "title": "Ethics, privacy and policy"
      },
      {
        "number": 40,
        "week": 14,
        "title": "Capstone studio"
      },
      {
        "number": 41,
        "week": 14,
        "title": "Portfolio and job search"
      },
      {
        "number": 42,
        "week": 14,
        "title": "Capstone pitch video"
      }
    ]
  }
] as const;

export const fullStackOutcomes = [
  { title: 'Plan', text: 'Research a customer, define your positioning, and map a complete marketing funnel.' },
  { title: 'Create', text: 'Build content for search, social, email, and a focused landing page.' },
  { title: 'Measure', text: 'Connect campaign activity to KPIs, dashboards, CPA, and ROAS.' },
  { title: 'Pitch', text: 'Present a campaign plan and defend your budget with evidence.' },
] as const;

export const fullStackSkills = ['Strategy', 'Content', 'SEO', 'GA4', 'GTM', 'Meta Ads', 'Google Ads', 'Email & CRM', 'CRO', 'AI & automation'] as const;

export const fullStackCapstone = {
  title: 'Launch a brand in one month',
  lessonNumber: 42,
  deliverables: [
    'Customer persona and positioning statement',
    'A funnel with one channel for each stage',
    'A four-week content calendar',
    'A $1,000 media budget with a target CPA',
    'A tracking plan and five-minute pitch',
  ],
} as const;
