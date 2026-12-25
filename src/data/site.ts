export const site = {
  // Real name, in Vietnamese order. Also used as the site title (<title>, og:site_name).
  name: 'Nguyen Phuc Gia Tan',
  // Short name shown in the header.
  brand: 'Tan Nguyen',
  author: 'Nguyen Phuc Gia Tan',
  role: 'Business Analytics & Digital Transformation at Haskoning (Maritime Vietnam)',
  location: 'Ho Chi Minh City, Vietnam',
  description:
    "I'm Tan. I do business analytics and digital transformation at Haskoning in Ho Chi Minh City, turning messy reports into tools people actually use. I also like old cars.",
  email: 'tan.nguyenphucgia@gmail.com',
  links: {
    github: 'https://github.com/tannguyenphucgia',
    linkedin: 'https://www.linkedin.com/in/npgiatan/',
  },
  nav: [
    { href: '/work', label: 'Work' },
    { href: '/play', label: 'Play' },
    { href: '/about', label: 'About' },
  ],
} as const;
