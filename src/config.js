module.exports = {
  email: 'bestnyah7@gmail.com',

  medium: 'https://medium.com/@bestnyah7',

  socialMedia: [
    {
      name: 'GitHub',
      url: 'https://github.com/Bee0933',
    },
    // {
    //   name: 'Instagram',
    //   url: 'https://www.instagram.com/bchiang7',
    // },
    {
      name: 'Linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/best-nyah-83961112a/',
    },
    {
      name: 'Medium',
      label: 'Medium blog',
      url: 'https://medium.com/@bestnyah7',
    },
    // {
    //   name: 'Twitter',
    //   url: 'https://twitter.com/Bee_Nyah_',
    // },
    // {
    //   name: 'Codepen',
    //   url: 'https://codepen.io/bchiang7',
    // },
  ],

  navLinks: [
    {
      name: 'About',
      url: '/#about',
    },
    {
      name: 'Experience',
      url: '/#jobs',
    },
    {
      name: 'Work',
      url: '/#projects',
    },
    {
      name: 'Contact',
      url: '/#contact',
    },
  ],

  colors: {
    green: '#2F6B4F',
    navy: '#F3F1EA',
    darkNavy: '#1F3A2E',
  },

  srConfig: (delay = 200, viewFactor = 0.25) => ({
    origin: 'bottom',
    distance: '20px',
    duration: 500,
    delay,
    rotate: { x: 0, y: 0, z: 0 },
    opacity: 0,
    scale: 1,
    easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
    mobile: true,
    reset: false,
    useDelay: 'always',
    viewFactor,
    viewOffset: { top: 0, right: 0, bottom: 0, left: 0 },
  }),
};
