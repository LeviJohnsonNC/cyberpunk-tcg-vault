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
  'smasher-saburo-streetkid': {
    recognise: 'Riot Shield signals a board that can block and make Go Solo cost two more Eddies. Once Saburo is face-up, count his +1 power on attacking Arasaka Units when you work out how many Gigs an attack can steal.',
    keep: 'Start with Meredith Stout, Riot Shield, and a second sellable such as Detonate. Meredith can defend on her own, so you can sell the Shield if you need the Eddie for your first Unit.',
    response: 'If you have Detonate, keep an Eddie available to take out Riot Shield before your Go Solo turn. Watch the trash before Yorinobu can come down. A Unit costing four or less there gives him another body to deploy, and that Unit can attack your Units immediately.',
  },
  'jackie-padre-streetkid': {
    recognise: 'Padre or Peace Offering can set up the Gig pair that lets Pepe ready up to two Merc Legends when he attacks. Watch what those Legends can pay for next, especially when an Overwatch host is ready.',
    keep: 'A hand with MaxTac Squadron, Peace Offering, and Mantis Blades can develop an early Unit and still has a sellable card while you wait for a useful Gig pair. Against a fast opener, Corpo Security gives you a blocker for two Eddies.',
    response: 'When Overwatch is ready and the rival can pay for it, think twice before spending your best Unit. Keep a backup threat for the turn after (Don’t Fear) The Reaper, which spends the whole rival board and can defeat one spent Unit.',
  },
  'smasher-padre-streetkid': {
    recognise: 'Industrial Assembly pushing a Gig to eight signals a cheaper Carnage. Padre can spend a blocker on Call, so count the attackers that can reach your Gigs if that blocker is spent.',
    keep: 'Look for a hand with a Unit such as Maelstrom Zealots and at least two sellable cards, for example Detonate and Satori. With that opening, you can develop the board before deciding whether you have time to invest in Gig setup.',
    response: 'If you can lower a rival Gig below eight or remove their biggest Unit, do it before their main phase puts Carnage online. Leave a second blocker when Padre is face-down and the opponent has a threatening attack.',
  },
};
