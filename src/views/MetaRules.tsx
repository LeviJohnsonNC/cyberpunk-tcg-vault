import type { Color } from '../lib/data';
import { Pip } from '../components/bits';

const RULES = 'https://cyberpunktcg.com/comprehensive-rules';
const IDENTITY: { color: Color; title: string; body: string }[] = [
  { color: 'Red', title: 'Maximize, overpower', body: 'The biggest bodies and the most direct removal. Pushes Gigs to 8+ to discount Carnage and Octant, and turns fights into extra steals. Weak to being out-tempoed early.' },
  { color: 'Yellow', title: 'Diverge, equip, repurpose', body: 'Efficient Units carrying cheap Cyberware that draws, adjusts Gigs to different values and doubles steals. River Ward and Viktor find and deploy Gear. Little interaction on the Rival’s turn.' },
  { color: 'Green', title: 'Align, outnumber', body: 'Rewards value-pairs of Gigs and even Street Cred. Spends rival Units, goes wide with Nomads, and has haste via Adrenaline. Needs careful Gig planning.' },
  { color: 'Blue', title: 'Minimize, hack, disable', body: 'Pushes your own Gigs to their minimum for draw and keeps Street Cred low (unblockable MT0D12, double Towerfall). The best Quick interaction in the game.' },
];

export function MetaRules() {
  return (
    <section aria-labelledby="meta-rules-title">
      <header className="meta-section-head">
        <h2 id="meta-rules-title">Rules &amp; basics</h2>
        <p>How to play, colour identities, and Constructed rules.</p>
      </header>
      <div className="meta-learn-topics">
        <details className="panel meta-disclosure meta-learn-topic">
          <summary>How it plays</summary>
          <ul className="meta-rules">
            <li><b>Winning.</b> Start your turn with <b>7 or more Gigs</b> to win. Overtime begins after both players start back-to-back turns with empty Fixer areas. In overtime, reaching 7 wins immediately.</li>
            <li><b>Stealing.</b> An attack that reaches the Rival&apos;s Gig area steals 1 Gig at 1–9 power, 2 at 10–19, 3 at 20–29, and one more per additional 10 power. At 0 power, you steal zero.</li>
            <li><b>Eddies (€$).</b> Once per turn in your Main Phase, sell a card from hand with a Sell Tag. Effects can sell additional cards. A ready Legend in the Legends area can pay 1 €$ if it&apos;s face-down or has a Sell Tag.</li>
            <li><b>Combat and Quick.</b> Spend a ready Unit to attack the Gig area or a spent Unit, unless a card allows another target. After declaring the attack and resolving its triggers, the defender can Block, Call a Legend or use Quick in any order. Resolve each reaction before the next. On your own turn, play a Quick Program before declaring the attack if you want its effect during that fight.</li>
            <li><b>Legends.</b> Pay 1 €$ to Call a Legend once per turn in your Main Phase or during the React Step when defending. Go Solo puts an eligible Legend in the field as a ready Unit that can attack that turn.</li>
          </ul>
          <p className="meta-data-note">
            <a href="https://cyberpunktcg.com/gameplay-guide">Official Gameplay Guide</a>
            {' · '}<a href={RULES}>Comprehensive Rules</a>
          </p>
        </details>
        <details className="panel meta-disclosure meta-learn-topic">
          <summary>Rules updates and tournament play</summary>
          <ul className="meta-rules">
            <li><b>Fight vs. defeat.</b> Equal power means both Units lose the fight. A Unit at 0 power cannot defeat its opponent in a fight. An effect that prevents defeat can save a Unit that still lost the fight. <a href={`${RULES}#rule-498fdc3d-3d6b-4411-ab4b-c508ff51a9f7`}>Rule 11.4</a></li>
            <li><b>Stealing multiple Gigs.</b> Choose all Gigs before moving any. Apply prevention after choosing, then move the Gigs that can be stolen together. Adjust values before choosing or after the move. <a href={`${RULES}#rule-dfc08f97-bed1-494f-bcef-42bfb54c382a`}>Rule 11.5</a></li>
            <li><b>Triggered conditions.</b> An extra condition on a trigger is checked when it resolves. If a card prints two trigger keywords for one effect, either keyword can trigger it. <a href={`${RULES}#rule-7038d2a6-6bed-4c43-be07-858cb56793f9`}>Rules 10.16.1.1 and 10.17.1</a></li>
            <li><b>Best-of-three Constructed.</b> Bring 3 distinct Legends, 40–50 main-deck cards, and exactly 7 sideboard cards. Keep your Legends and main-deck size fixed when swapping cards between games. <a href="https://cyberpunktcg.com/tournament-rules">Official Tournament Rules</a></li>
          </ul>
          <p className="meta-data-note">
            <a href={RULES}>Nov 17 Comprehensive Rules update</a>
            {' · '}<a href="https://cyberpunktcg.com/rules-faq">Official Rules FAQ</a>
          </p>
        </details>
        <details className="panel meta-disclosure meta-learn-topic">
          <summary>Colour identities</summary>
          <div className="grid cols-4 meta-identity-grid">
            {IDENTITY.map((x) => (
              <section className="meta-colour-identity" key={x.color}>
                <h3><Pip color={x.color} bare /> {x.color}</h3>
                <p className="label accent">{x.title}</p>
                <p>{x.body}</p>
              </section>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
