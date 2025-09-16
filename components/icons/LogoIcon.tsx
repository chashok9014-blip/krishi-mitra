import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2 22c1.25-.98 2.22-2.2 2.9-3.53a9.88 9.88 0 0 1 2.3-3.61c.98-1.1 2.1-2.12 3.3-3.01.5-.37 1-.72 1.5-1.05" />
    <path d="m20 2-8.5 8.5" />
    <path d="M12.5 3.5c-1.5 1.5-3 3.5-3 5.5A4.5 4.5 0 0 0 14 13.5c2 0 4-1.5 5.5-3" />
  </svg>
);

export default LogoIcon;