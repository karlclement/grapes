import { grape } from "grapes";

export const elements = () =>
  grape(
    grape(
      { id: "header" },
      grape.h(1, "Weekly Report"),
      grape.p(grape.strong("Week:"), " January 6 - January 10, 2025"),
      grape.p(grape.strong("Author:"), " Engineering Team"),
      grape.hr()
    ),

    grape(
      { id: "summary" },
      grape.h(2, "Executive Summary"),
      grape.blockquote(
        grape.p(
          "A productive week focused on shipping the ",
          grape.code("v2.0"),
          " release and improving developer experience."
        )
      )
    ),

    grape(
      { id: "accomplishments" },
      grape.h(2, "Accomplishments"),
      grape.ol(
        grape.li("Deployed ", grape.strong("production release"), " to all regions"),
        grape.li("Reduced API latency by 40%"),
        grape.li("Fixed ", grape.em("critical"), " authentication bug"),
        grape.li("Onboarded 3 new team members"),
        grape.li("Developed new ", grape.code("code"), " block element to support code blocks")
      )
    ),

    grape(
      { id: "metrics" },
      grape.h(2, "Key Metrics"),
      grape.table(
        ["Metric", "Last Week", "This Week", "Change"],
        [
          ["Active Users", "12,450", "14,320", "+15%"],
          ["API Requests", "1.2M", "1.8M", "+50%"],
          ["Error Rate", "0.8%", "0.3%", "-62%"],
          ["Uptime", "99.2%", "99.9%", "+0.7%"],
        ]
      )
    ),

    grape(
      { id: "blockers" },
      grape.h(2, "Blockers & Challenges"),
      grape.ul(
        grape.li(
          "Waiting on security review for ",
          grape.link("https://github.com/karlclement/nova", "PR #142")
        ),
        grape.li("Database migration requires weekend maintenance window")
      )
    ),

    grape(
      { id: "next-week" },
      grape.h(2, "Next Week"),
      grape.ul(
        grape.li("Complete OAuth2 integration"),
        grape.li("Begin mobile app redesign"),
        grape.li("Performance testing for v2.1")
      )
    ),

    grape(
      { id: "notes" },
      grape.h(2, "Technical Notes"),
      grape.codeBlock(
        "typescript",
        `// New caching strategy implemented
const cache = new LRUCache({ max: 1000 });
await cache.set(key, value, { ttl: 3600 });`
      )
    ),

    grape(
      { id: "attachments" },
      grape.h(2, "Attachments"),
      grape.p(
        "Architecture diagram:",
        grape.br(),
        grape.image("https://placecats.com/300/200", "System Architecture Diagram")
      )
    )
  );
