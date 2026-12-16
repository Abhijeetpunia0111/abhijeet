/**
 * Resume content (taken from Abhijeet_Punia_Resume.pdf).
 * Edit this file to update the /resume page. Keep `public/Abhijeet_Punia_Resume.pdf`
 * in sync if you change the text and want the Download button to match.
 */
export type Link = { label: string; href: string };

/** `lead` is rendered bold in front of the sentence. */
export type Bullet = { lead?: string; text: string };

export type ExperienceItem = {
  role: string;
  period: string;
  company: string;
  blurb?: string;
  bullets: Bullet[];
};

export type ProjectItem = {
  name: string;
  links: Link[];
  description: string;
};

export const resumePdf = '/Abhijeet_Punia_Resume.pdf';
export const resumePdfName = 'Abhijeet_Punia_Resume.pdf';

export const resume = {
  name: 'Abhijeet Punia',
  headline: 'Senior Product Designer',
  location: 'Meerut, Uttar Pradesh, India',
  phone: '+91 6398926078',
  email: 'abhijeetpunia01@gmail.com',
  links: [
    { label: 'Portfolio', href: 'https://www.abhijeetpunia.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/abhijeetpunia' },
    { label: 'Behance', href: 'https://www.behance.net/abhijeetpunia1' },
    { label: 'Dribbble', href: 'https://dribbble.com/abhipunia01' },
    { label: 'GitHub', href: 'https://github.com/Abhijeetpunia0111' },
  ] as Link[],

  summary:
    'Senior Product Designer with 3+ years of experience designing end-to-end digital products across OTT streaming platforms, AI-powered tools, B2B SaaS, B2C consumer apps, fintech, automation workflows, and creator ecosystems. Proven track record of improving business metrics: reduced incident response time by 35%, increased editorial output by 50%, and cut manual QA effort by 65%. Skilled in scalable design systems, cross-platform UX (TV, web, mobile), user research, interaction design, and AI/LLM product workflows. Builder of production tools including RedApe, Plucia, and Wisecraft.',

  experience: [
    {
      role: 'Senior Product Designer',
      period: 'Sep 2025 – Present',
      company: 'QuickPlay',
      blurb:
        'QuickPlay builds large-scale OTT streaming platforms for Tier-1 telecom operators and global media companies.',
      bullets: [
        {
          lead: 'Design Leadership & Team Management:',
          text: 'Leading a cross-functional design pod, mentoring junior designers, conducting design reviews, and establishing design processes and quality standards across multiple product streams.',
        },
        {
          lead: 'End-to-End Product Strategy:',
          text: 'Driving product design decisions end-to-end in close collaboration with Product Managers, engineering leads, and client stakeholders, from discovery and requirements gathering through final delivery and iteration.',
        },
        {
          lead: 'AI Live-to-Shorts System (B2B Product):',
          text: 'Led product design for an AI-powered tool that automatically converts live broadcasts into short-form video clips using trend detection algorithms. Increased editorial content output by 50%. Directly applicable to esports highlight creation and content repurposing.',
        },
        {
          lead: 'AI UI Validation Platform:',
          text: 'Conceptualized and designed an end-to-end automation system for UI visual diffing, mismatch detection, automated Jira issue creation, and QA reporting. Reduced manual validation effort by 65%.',
        },
      ],
    },
    {
      role: 'Product Designer',
      period: 'Aug 2024 – Sep 2025',
      company: 'QuickPlay',
      bullets: [
        {
          lead: 'Live Operations Management System:',
          text: 'Designed and built an internal operations platform managing 200+ live channels. Improved incident response time by 35% and significantly reduced platform downtime through streamlined workflows and real-time monitoring dashboards.',
        },
        {
          lead: 'Core Streaming Features (Multi-Platform):',
          text: 'Designed Live TV, Catch-Up TV, DVR recording, EPG navigation, and multi-profile UX across TV, web, and mobile platforms. Increased average user session duration by 7.2%.',
        },
      ],
    },
    {
      role: 'UI/UX Designer',
      period: 'Jun 2023 – Aug 2024',
      company: 'DTS Tech India',
      bullets: [
        {
          lead: 'FinJoy, Fintech Platform (B2C):',
          text: 'Designed complete UX for a consumer financial services application including onboarding flows, dashboards, and transaction journeys. Improved user clarity and trust through simplified information architecture and progressive disclosure.',
        },
        {
          lead: 'Cross-Product Branding & Visual Identity:',
          text: 'Developed and maintained brand-consistent UI across multiple product interfaces, ensuring cohesive visual language from component libraries through marketing surfaces.',
        },
        {
          lead: 'Accessibility Implementation:',
          text: 'Implemented WCAG 2.1 accessibility standards across multiple product interfaces, ensuring inclusive and compliant design for all users.',
        },
      ],
    },
    {
      role: 'Founding Designer',
      period: 'Nov 2023 – Apr 2024',
      company: 'KonnectU',
      bullets: [
        {
          lead: 'Creator Platform UX (B2C):',
          text: 'Designed end-to-end UX for a link-in-bio platform enabling creators to build personal pages and sell digital products. Created onboarding flows, creator dashboards, and page builder tools focused on simplicity and conversion optimization.',
        },
        {
          lead: 'Design System & Branding:',
          text: 'Established the complete visual identity and scalable component library from the ground up, enabling rapid feature development and brand consistency.',
        },
      ],
    },
    {
      role: 'Security Trainee',
      period: 'Jan 2024 – Apr 2024',
      company: 'DRDO (Defence Research and Development Organisation)',
      bullets: [
        {
          lead: 'Secure Product Design:',
          text: 'Built a conceptual product for an end-to-end encrypted messaging system applying cryptographic principles. Researched authentication systems, encryption standards, and vulnerability assessment models.',
        },
      ],
    },
  ] as ExperienceItem[],

  productsBuilt: [
    {
      name: 'RedApe',
      links: [{ label: 'redape.in', href: 'https://redape.in' }],
      description:
        'Designed and built an AI-powered sales automation platform that chases, qualifies, and follows up with leads automatically. Owned end-to-end product design, UX flows, branding, and front-end development, creating an intuitive interface that replaces repetitive outbound sales grunt work with an AI sales workforce.',
    },
    {
      name: 'Plucia',
      links: [{ label: 'plucia.com', href: 'https://plucia.com' }],
      description:
        "Designed an AI business operator that unifies messages, emails, and contacts into a single inbox. Built the end-to-end UX for intelligent prioritization, context-aware reply drafting in the user's voice, and cross-platform communication management from concept to launch.",
    },
    {
      name: 'Wisecraft',
      links: [
        { label: 'wisecraft.ai', href: 'https://wisecraft.ai' },
        { label: 'wisecraft.in', href: 'https://wisecraft.in' },
      ],
      description:
        'Designed an AI-powered no-code automation platform that enables users to create workflow pipelines using n8n and LLM integrations. Built visual orchestration UX for triggers, prompts, and multi-step automation, simplifying complex AI workflows into guided, intuitive interactions.',
    },
  ] as ProjectItem[],

  keyProjects: [
    {
      name: 'FinJoy, Fintech App Case Study',
      links: [
        {
          label: 'Play Store',
          href: 'https://play.google.com/store/apps/details?id=com.spreadit.finjoy&hl=en_IN&pli=1',
        },
        { label: 'Behance Case Study', href: 'https://www.behance.net/gallery/197900949/Finjoy-Case-Study' },
      ],
      description:
        'Designed the complete UX for a consumer fintech application including onboarding flows, financial dashboards, and transaction journeys. Led user research, wireframing, and high-fidelity prototyping to improve clarity, trust, and task completion rates across the platform.',
    },
    {
      name: 'Figma Plugin, Live CMS Content Injection for OTT',
      links: [
        {
          label: 'Medium Article',
          href: 'https://medium.com/@abhijeetpunia01/how-we-made-content-cards-click-build-a-figma-plugin-for-real-ott-experiences-3a5c661e9912',
        },
      ],
      description:
        'Built a custom Figma plugin that injects real content from a live CMS directly into design files, enabling designers to work with production data instead of placeholder text. Eliminated content mismatch between design and development, streamlined QA validation, and improved design-to-dev handoff accuracy for OTT streaming platforms.',
    },
    {
      name: 'SkinCare Industry, UX Research Study',
      links: [],
      description:
        'Led primary and secondary user research using interviews, contextual inquiry, surveys, and diary studies to validate user mental models. Conducted usability testing and A/B experiments achieving 93% participant agreement on key usability issues. Synthesized findings into actionable insights informing product strategy, feature roadmap, and user flows.',
    },
  ] as ProjectItem[],

  skills: [
    {
      label: 'Product Design',
      items:
        'Design Systems, UI Design, UX Design, Interaction Design, Information Architecture, Prototyping, Wireframing, Visual Design, Responsive Design, Multi-Device UX (TV, Web, Mobile), Branding & Visual Identity',
    },
    {
      label: 'Research & Strategy',
      items:
        'User Research, Usability Testing, A/B Testing, Journey Mapping, Personas, Heuristic Evaluation, Data-Informed Design, Product Strategy, Competitive Analysis',
    },
    {
      label: 'Domain Expertise',
      items:
        'B2B SaaS, B2C Consumer Products, OTT & Streaming Platforms, AI/LLM Product Design, Automation Workflows, Fintech UX, E-Commerce, Creator Ecosystems, Gaming & Esports UX',
    },
    {
      label: 'Tools',
      items: 'Figma, Framer, ProtoPie, Rive, Cursor, Figma Make, Xcode, HTML/CSS, SwiftUI, n8n',
    },
    {
      label: 'Collaboration',
      items:
        'Cross-Functional Team Leadership, Agile/Scrum, Stakeholder Management, Design QA, Developer Handoff, Design Documentation, Jira, Confluence',
    },
  ],

  education: [
    {
      degree: 'Master of Computer Applications (MCA)',
      school: 'Kamla Nehru Institute of Technology (KNIT), Uttar Pradesh',
    },
    {
      degree: 'Bachelor of Applied Computer Science (BCA)',
      school: 'University of Delhi, Shivaji College',
    },
  ],
};
