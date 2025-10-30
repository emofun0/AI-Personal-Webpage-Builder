import { Theme } from './types';

export const THEMES: Theme[] = [
  {
    name: 'Nebula',
    background: 'bg-gray-900',
    primary: 'bg-indigo-600',
    secondary: 'bg-gray-800',
    accent: 'text-cyan-400',
    textPrimary: 'text-white',
    textSecondary: 'text-gray-400',
    cardBg: 'bg-gray-800/50 backdrop-blur-sm border border-gray-700',
  },
  {
    name: 'Mint',
    background: 'bg-emerald-50',
    primary: 'bg-emerald-500',
    secondary: 'bg-white',
    accent: 'text-emerald-600',
    textPrimary: 'text-gray-800',
    textSecondary: 'text-gray-600',
    cardBg: 'bg-white/70 backdrop-blur-sm border border-emerald-200',
  },
  {
    name: 'Dusk',
    background: 'bg-slate-900',
    primary: 'bg-rose-600',
    secondary: 'bg-slate-800',
    accent: 'text-rose-400',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
    cardBg: 'bg-slate-800/60 backdrop-blur-sm border border-slate-700',
  },
  {
    name: 'Classic',
    background: 'bg-white',
    primary: 'bg-blue-600',
    secondary: 'bg-gray-100',
    accent: 'text-blue-700',
    textPrimary: 'text-gray-900',
    textSecondary: 'text-gray-500',
    cardBg: 'bg-white/80 backdrop-blur-sm border border-gray-200',
  },
];

export const INITIAL_RESUME = `
Jane Doe
Senior Frontend Engineer
San Francisco, CA | (123) 456-7890 | jane.doe@email.com | linkedin.com/in/janedoe | github.com/janedoe

Professional Summary
Highly skilled and creative Senior Frontend Engineer with over 8 years of experience in building and maintaining responsive, user-friendly web applications. Proficient in React, TypeScript, and modern JavaScript frameworks. Passionate about creating seamless user experiences and beautiful UIs.

Work Experience
Senior Frontend Engineer, TechCorp Inc. - San Francisco, CA
June 2020 - Present
- Led the development of a new customer-facing analytics dashboard using React, D3.js, and TypeScript, resulting in a 30% increase in user engagement.
- Mentored a team of 4 junior developers, conducting code reviews and promoting best practices.
- Optimized application performance, reducing initial load time by 40%.

Frontend Developer, WebSolutions LLC - Boston, MA
July 2016 - May 2020
- Developed and maintained components for a large-scale e-commerce platform using React and Redux.
- Collaborated with UX/UI designers to implement visually appealing and intuitive interfaces.
- Wrote unit and integration tests using Jest and React Testing Library to ensure code quality.

Projects
Portfolio Generator AI
- A web application that uses AI to generate personal portfolio websites from resume text.
- Technologies: React, TypeScript, Gemini API, Tailwind CSS
- Goal: To simplify the process of creating a professional online presence for developers.

Real-time Collaborative Whiteboard
- A real-time whiteboard application for team collaboration, featuring drawing tools and chat functionality.
- Technologies: Node.js, WebSocket, React, Canvas API
- Achievement: Supported up to 50 concurrent users in a single session.

Skills
- Programming Languages: JavaScript, TypeScript, HTML5, CSS3, Python
- Frameworks & Libraries: React, Next.js, Node.js, Express, Redux, D3.js
- Tools: Git, Webpack, Docker, Figma, Jest
- Other: UI/UX Design, Agile Methodologies, REST APIs

Education
Bachelor of Science in Computer Science
Northeastern University, Boston, MA
September 2012 - May 2016
`;


interface CustomColor {
    name: string;
    primary: string;
    accentDark: string;
    accentLight: string;
}

export const CUSTOM_COLORS: CustomColor[] = [
    { name: 'Indigo', primary: 'bg-indigo-600', accentDark: 'text-indigo-400', accentLight: 'text-indigo-600' },
    { name: 'Rose', primary: 'bg-rose-600', accentDark: 'text-rose-400', accentLight: 'text-rose-600' },
    { name: 'Emerald', primary: 'bg-emerald-500', accentDark: 'text-emerald-400', accentLight: 'text-emerald-600' },
    { name: 'Sky', primary: 'bg-sky-500', accentDark: 'text-sky-400', accentLight: 'text-sky-600' },
    { name: 'Amber', primary: 'bg-amber-500', accentDark: 'text-amber-400', accentLight: 'text-amber-600' },
    { name: 'Violet', primary: 'bg-violet-600', accentDark: 'text-violet-400', accentLight: 'text-violet-600' },
];

export const THEME_MODES = {
    dark: {
        nameSuffix: ' (Dark)',
        background: 'bg-gray-900',
        textPrimary: 'text-white',
        textSecondary: 'text-gray-400',
        cardBg: 'bg-gray-800/50 backdrop-blur-sm border border-gray-700',
        secondary: 'bg-gray-800',
    },
    light: {
        nameSuffix: ' (Light)',
        background: 'bg-gray-100',
        textPrimary: 'text-gray-900',
        textSecondary: 'text-gray-600',
        cardBg: 'bg-white/80 backdrop-blur-sm border border-gray-200',
        secondary: 'bg-gray-50',
    }
};