import { AgeGroup, IGuardianInfo, NominationStatus, NominationType } from '../models/Nomination';
import { UserRole } from '../utils/jwt';

export interface SeedUser {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  role: UserRole;
}

export interface SeedAward {
  title: string;
  slug: string;
  track: string;
  description: string;
  eligibilityCriteria: string;
  isActive: boolean;
}

export interface SeedNomination {
  nominationId: string;
  submittedByEmail: string;
  awardSlug: string;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: AgeGroup;
  mobile: string;
  email: string;
  socialProfileUrl: string;
  biography: string;
  guardian?: IGuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
}

export const SAMPLE_USERS: SeedUser[] = [
  {
    fullName: 'Aarav Mehta',
    email: 'admin@ocaiawards-demo.example',
    mobile: '9820100001',
    password: 'Admin@2026',
    role: 'admin',
  },
  {
    fullName: 'Priya Nair',
    email: 'priya.nair@ocaiawards-demo.example',
    mobile: '9820100002',
    password: 'Demo@2026',
    role: 'customer',
  },
  {
    fullName: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@ocaiawards-demo.example',
    mobile: '9820100003',
    password: 'Demo@2026',
    role: 'customer',
  },
  {
    fullName: 'Ananya Deshmukh',
    email: 'ananya.deshmukh@ocaiawards-demo.example',
    mobile: '9820100004',
    password: 'Demo@2026',
    role: 'customer',
  },
  {
    fullName: 'Kabir Sharma',
    email: 'kabir.sharma@ocaiawards-demo.example',
    mobile: '9820100005',
    password: 'Demo@2026',
    role: 'customer',
  },
];

export const SAMPLE_AWARDS: SeedAward[] = [
  {
    title: 'AI & Emerging Tech Pioneer',
    slug: 'ai-emerging-tech-pioneer',
    track: 'Technology',
    description:
      'Recognizes builders, engineers, and researchers shipping ethical AI, cloud, or developer tools with measurable real-world adoption.',
    eligibilityCriteria:
      'Open to individuals aged 18+ with a verifiable product, open-source project, or deployed innovation launched in the last 24 months.',
    isActive: true,
  },
  {
    title: 'Young Digital Changemaker',
    slug: 'young-digital-changemaker',
    track: 'Youth',
    description:
      'Celebrates rising young innovators aged 8–17 building educational apps, robotics prototypes, or digital community initiatives.',
    eligibilityCriteria:
      'Nominees must be between 8 and 17 years old. Parent or legal guardian consent and contact information are mandatory.',
    isActive: true,
  },
  {
    title: 'Community & Social Impact Leader',
    slug: 'community-social-impact-leader',
    track: 'Social Impact',
    description:
      'Honors grassroots organizers and civic leaders improving access to education, healthcare, digital literacy, or neighborhood resilience.',
    eligibilityCriteria:
      'Open to all age groups demonstrating at least 12 months of sustained community outreach or non-profit impact.',
    isActive: true,
  },
  {
    title: 'Creative Storytelling & Media Excellence',
    slug: 'creative-storytelling-media-excellence',
    track: 'Creative',
    description:
      'Showcases creators, filmmakers, podcasters, and visual designers inspiring audiences through original digital storytelling.',
    eligibilityCriteria:
      'Nominees must share a public portfolio or published creative series with original work produced in 2025–2026.',
    isActive: true,
  },
  {
    title: 'Startup & Entrepreneurship Trailblazer',
    slug: 'startup-entrepreneurship-trailblazer',
    track: 'Entrepreneurship',
    description:
      'Spotlights founders and small-business builders creating sustainable jobs, scalable products, and customer-first solutions.',
    eligibilityCriteria:
      'Founders or co-founders aged 18+ operating a registered venture or early-stage startup with active users.',
    isActive: true,
  },
  {
    title: 'Women in STEM Leadership',
    slug: 'women-in-stem-leadership',
    track: 'Leadership',
    description:
      'Honors women technologists, scientists, and engineering mentors driving inclusive innovation and technical mentorship.',
    eligibilityCriteria:
      'Open to women professionals, educators, and researchers contributing to science, engineering, or mentorship programs.',
    isActive: true,
  },
  {
    title: 'Sustainability & Green Innovation',
    slug: 'sustainability-green-innovation',
    track: 'Social Impact',
    description:
      'Recognizes climate-tech innovators, zero-waste advocates, and clean-energy champions creating measurable environmental impact.',
    eligibilityCriteria:
      'Open to individuals across all age groups leading a documented environmental conservation or clean-tech initiative.',
    isActive: true,
  },
  {
    title: 'Legacy Print Media Honor (Archived)',
    slug: 'legacy-print-media-honor-archived',
    track: 'Creative',
    description:
      'Historical print media category preserved for reference and inactive during the 2026 digital-first nomination cycle.',
    eligibilityCriteria:
      'Currently inactive for 2026 submissions. Kept for historical archive demonstration.',
    isActive: false,
  },
];

export const SAMPLE_NOMINATIONS: SeedNomination[] = [
  {
    nominationId: 'OCAI-2026-0001',
    submittedByEmail: 'priya.nair@ocaiawards-demo.example',
    awardSlug: 'ai-emerging-tech-pioneer',
    nominationType: 'Self',
    nomineeName: 'Priya Nair',
    ageGroup: '26-35',
    mobile: '9820100002',
    email: 'priya.nair@ocaiawards-demo.example',
    socialProfileUrl: 'https://linkedin.com/in/priya-nair-demo',
    biography:
      'Built an accessible regional-language voice assistant helping rural clinics schedule vaccinations and summarize patient intake notes accurately.',
    status: 'Accepted',
    adminRemarks: 'Strong measurable healthcare impact and verified deployment metrics.',
  },
  {
    nominationId: 'OCAI-2026-0002',
    submittedByEmail: 'rohan.kulkarni@ocaiawards-demo.example',
    awardSlug: 'young-digital-changemaker',
    nominationType: 'Someone',
    nomineeName: 'Mira Kulkarni',
    ageGroup: '8-17',
    mobile: '9820100099',
    email: 'mira.kulkarni@ocaiawards-demo.example',
    socialProfileUrl: 'https://github.com/mira-robotics-demo',
    biography:
      '14-year-old student innovator who designed a low-cost solar soil-moisture sensor kit adopted by six local school gardens.',
    guardian: {
      fullName: 'Rohan Kulkarni',
      relationship: 'Father',
      mobile: '9820100003',
      email: 'rohan.kulkarni@ocaiawards-demo.example',
    },
    status: 'Pending',
    adminRemarks: '',
  },
  {
    nominationId: 'OCAI-2026-0003',
    submittedByEmail: 'ananya.deshmukh@ocaiawards-demo.example',
    awardSlug: 'creative-storytelling-media-excellence',
    nominationType: 'Self',
    nomineeName: 'Ananya Deshmukh',
    ageGroup: '18-25',
    mobile: '9820100004',
    email: 'ananya.deshmukh@ocaiawards-demo.example',
    socialProfileUrl: 'https://instagram.com/ananya.stories.demo',
    biography:
      'Independent documentary creator producing short bilingual civic-heritage films celebrating neighborhood artisans.',
    status: 'Rejected',
    adminRemarks: 'Portfolio link requires publicly viewable sample episodes for jury verification.',
  },
  {
    nominationId: 'OCAI-2026-0004',
    submittedByEmail: 'kabir.sharma@ocaiawards-demo.example',
    awardSlug: 'startup-entrepreneurship-trailblazer',
    nominationType: 'Someone',
    nomineeName: 'Devika Iyer',
    ageGroup: '36-50',
    mobile: '9820100088',
    email: 'devika.iyer@ocaiawards-demo.example',
    socialProfileUrl: 'https://linkedin.com/in/devika-iyer-demo',
    biography:
      'Founder of a circular-packaging logistics startup eliminating single-use foam across 120+ regional D2C fulfillment warehouses.',
    status: 'Pending',
    adminRemarks: '',
  },
  {
    nominationId: 'OCAI-2026-0005',
    submittedByEmail: 'ananya.deshmukh@ocaiawards-demo.example',
    awardSlug: 'sustainability-green-innovation',
    nominationType: 'Someone',
    nomineeName: 'Arjun Joshi',
    ageGroup: '8-17',
    mobile: '9820100077',
    email: 'arjun.joshi@ocaiawards-demo.example',
    socialProfileUrl: 'https://youtube.com/@arjun-greenlab-demo',
    biography:
      '16-year-old eco-club founder organizing e-waste collection drives and repairing donated laptops for municipal classrooms.',
    guardian: {
      fullName: 'Meera Joshi',
      relationship: 'Mother',
      mobile: '9820100078',
      email: 'meera.joshi@ocaiawards-demo.example',
    },
    status: 'Accepted',
    adminRemarks: 'Verified student e-waste program impact and complete guardian consent.',
  },
];
