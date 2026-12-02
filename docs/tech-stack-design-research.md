# Tech Stack design research

## Recommendation

Build an interactive cutaway of the stack. Use one large architectural illustration with four selectable categories and open on PDAM Budgeting, a project already in Experience. The illustration gives the section a recognizable shape, and the project shows what the tools helped build. [Portfolio experience source](../components/portoSection/ExperienceTimeline.tsx#L40-L46)

## Why the current section feels flat

The four rows have nearly identical weight. Category colors help people scan, but the only visible interaction is a repeated plus button. Each button hides a one-line example that then points to the top of Experience. The most specific content appears after two actions, so the first impression is a list of familiar names. [Tech Stack source](../components/portoSection/Skills.tsx#L67-L100)

## References

- **Panic’s Playdate.** An exploded illustration gives the hardware’s internals a clear silhouette. Its specs also remain available as scannable text. Borrow the single central object and the legible labels. [Playdate](https://play.date/)
- **Bartosz Ciechanowski’s Mechanical Watch.** A slider reveals the inside of one mechanism, with color linking explanations to parts. Here, selecting a category should make its place in the stack obvious and surface a concrete example. [Mechanical Watch](https://ciechanow.ski/mechanical-watch/)
- **Josh Comeau’s CSS Grid guide.** The demo starts with readable labeled blocks and offers a clearly named Show Perspective control. Use that same relationship between a clear resting state and an optional layer of depth. [An Interactive Guide to CSS Grid](https://www.joshwcomeau.com/css/interactive-guide-to-grid/#mental-model)
- **Stripe’s interactive docs.** Stripe uses technical diagrams with named nodes and links, so the drawing doubles as a way to explore the explanation. Make the layer names the controls, with a small caption beside the illustration for the selected example. [How Stripe builds interactive docs with Markdoc](https://stripe.dev/blog/markdoc)

## How it could look and work

- Give the section a charcoal ground, cream typography, brass edges, and a single cold blue or teal trace for the selected project. Lay out **Web**, **Languages & Runtime**, and **Data & APIs** as readable plates. Put **Delivery & QA** on a selectable support rail beside the plates so its cross-cutting role is clear.
- Start with **PDAM Budgeting** and highlight **Next.js**, **Node.js**, and **GraphQL**. These are the three tools named for that project in Experience. Treat the highlighted connections as a broad overview of the tools used. [PDAM Budgeting in Experience](../components/portoSection/ExperienceTimeline.tsx#L40-L46)
- Selecting a category brings its plate or rail forward slightly and changes the adjacent caption. Use evidence already present in the portfolio, such as PHP and ThinkPHP for TujuhLive, Nuxt and Express for SKCBD, and Jest testing at Alterra. [TujuhLive](../components/portoSection/ExperienceTimeline.tsx#L25-L30) · [SKCBD](../components/portoSection/ExperienceTimeline.tsx#L32-L38) · [Alterra](../components/portoSection/ExperienceTimeline.tsx#L40-L46)
- Keep all technology names as readable page text and make the controls work with touch and keyboard. On a phone, place a compact version of the diagram above the selected caption and let the page scroll normally. With reduced motion, a change in contrast and emphasis can convey the same selection.

## Editorial alternative

A project index would put **PDAM Budgeting**, **TujuhLive**, and **SKCBD** in large type, each with one engineering contribution and a short tool list. It would read quickly and need very little motion. The cutaway is the stronger choice here because it gives Tech Stack a visual identity of its own and leaves the project-by-project format to the gallery and Experience. [Portfolio experience source](../components/portoSection/ExperienceTimeline.tsx#L25-L46)
