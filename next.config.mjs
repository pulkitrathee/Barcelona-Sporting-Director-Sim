const previousPages = [
  ['/index.html', '/'],
  ['/home.html', '/home'],
  ['/login.html', '/login'],
];

export default {
  async redirects() {
    return previousPages.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};
