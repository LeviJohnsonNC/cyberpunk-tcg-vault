interface CompetitiveGuide {
  recognise: string;
  keep: string;
  response: string;
}

export const competitiveGuides: Readonly<Partial<Record<string, CompetitiveGuide>>> = {
  'smasher-river-viktor': {
    recognise: 'An early Viktor Call or Sketchy Ripper attack stocks their hand with Gear. When River is ready, count his available Eddies before committing an attack into a potential Mandibular Upgrade blocker.',
    keep: 'Keep a hand built around Sketchy Ripper, Mandibular Upgrade, and a spare sellable card like Detonate. That gives you an early Gear search, a blocker when you need one, and an Eddie you can raise without selling your only Gear.',
    response: 'Use removal outside combat on a valuable Gear host. When you lead by two Gigs, leave an answer up for Adrenaline Converter and the attacker it can enable. Smasher can remove your best blocker when he goes Solo, so plan a second way to defend if the opponent can afford him.',
  },
  'baby-girl-bbg': {
    recognise: 'Watch for an early Trust No One lowering a d4. A minimum d4 gives Pyramid Song both modes. A ready Alt and multiple minimum Gigs signal that expensive Programs may come down sooner.',
    keep: 'Keep a hand with Jacked-In Voodoo Boy, Trust No One, and a sellable Program such as Floor It. Voodoo Boy gives you an early attacker and Trust No One can set up a minimum Gig before you declare the attack.',
    response: 'When BBG has less Street Cred than you, Towerfall can reduce your Units by 5 power and then bottom-deck everything at zero. Keep a second threat in hand if your first can force a response. If you can adjust the rival’s only minimum d4 before their turn, you can take away Pyramid Song’s second mode.',
  },
  'smasher-padre-streetkid': {
    recognise: 'Industrial Assembly pushing a Gig to eight signals a cheaper Carnage. Padre can spend a blocker on Call, so count the attackers that can reach your Gigs if that blocker is spent.',
    keep: 'Look for a hand with a Unit such as Maelstrom Zealots and at least two sellable cards, for example Detonate and Satori. With that opening, you can develop the board before deciding whether you have time to invest in Gig setup.',
    response: 'If you can lower a rival Gig below eight or remove their biggest Unit, do it before their main phase puts Carnage online. Leave a second blocker when Padre is face-down and the opponent has a threatening attack.',
  },
};
