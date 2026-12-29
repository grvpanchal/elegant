/**
 * What there is to do on the site: Jekyll writes it into the dashboard from
 * docs/_data, so a renamed question or a new course needs no change here.
 */
export default {
  questions: [], // { slug, title, url, format, difficulty, layer, topics, skill, minutes }
  plans: [], // { slug, title, url, items: [{ ref, title, url }] }
  courses: [], // { slug, title, url, lessons: [{ key, title, url, term }] }
  terms: {}, // { ui: [{ slug, title, url }], server, state }
  links: {},
};
