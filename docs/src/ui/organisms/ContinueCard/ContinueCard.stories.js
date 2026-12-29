const hour = 3_600_000;
const at = (hours) => new Date(Date.now() - hours * hour);
const atom = { title: "Atom", url: "../courses/ui-layer/atom.html", at: at(2) };

export default {
  title: "Organisms/ContinueCard",
  component: "app-continue-card",
  args: { progress: null, coursesUrl: "../courses/" },
  argTypes: { progress: { control: false } },
};

export const NothingStarted = {};
export const Continue = {
  args: {
    progress: {
      last: atom,
      next: { title: "Molecule", url: "../courses/ui-layer/molecule.html", context: "The UI layer" },
      recent: [atom, { title: "Element", url: "../courses/ui-layer/element.html", at: at(26) }, { title: "Action creators", url: "../practice/action-creators.html", at: at(200) }],
    },
  },
};
export const EverythingDone = { args: { progress: { last: atom, next: null, recent: [] } } };
/** A question that has left the bank since it was solved has no page to link to. */
export const LastOneIsGone = { args: { progress: { last: { title: "An old question", url: "", at: null }, next: null, recent: [] } } };
