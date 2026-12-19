/** Local brand imagery — no external dependencies, always loads. */

export const IMAGES = {
  heroConference: "/hero.jpg",
  aboutCampus: "/hero.jpg",
  aboutTeam: "/hero.jpg",
  awardsCeremony: "/awards.png",
  membershipNetwork: "/membership.png",
};

/** Fallbacks when an item has no explicit image field. */
export function eventImage(category?: string) {
  void category;
  return IMAGES.heroConference;
}
export function courseImage(category?: string) {
  void category;
  return "/co-generic.png";
}
