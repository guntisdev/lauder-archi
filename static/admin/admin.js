// Put new projects first in the list, newest on top.
// Sveltia gives a new entry the last position; a negative weight sorts before all others.
// The Reorder button later renumbers every project from 1.
CMS.registerEventListener({
  name: 'preSave',
  handler: ({ entry }) => {
    if (entry.get('collection') === 'projects' && entry.get('newRecord')) {
      return entry.get('data').set('weight', -Math.floor(Date.now() / 60000));
    }
  },
});
