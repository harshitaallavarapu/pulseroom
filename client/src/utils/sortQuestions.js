// Same order as the server: pinned first, then most upvotes, then newest.
// Returns a NEW array (never changes the original — React needs new arrays).
export const sortQuestions = (questions) =>
  [...questions].sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) ||   // pinned (true=1) before not pinned (false=0)
      b.upvotes - a.upvotes ||                  // more votes first
      new Date(b.createdAt) - new Date(a.createdAt) // newer first
  );