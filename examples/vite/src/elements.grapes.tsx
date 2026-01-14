/** @jsxImportSource @grapes/jsx */
import {
  Grape,
  H,
  P,
  Ul,
  Ol,
  Li,
  Strong,
  Em,
  Link,
  Table,
  Hr,
  Blockquote,
  Code,
  CodeBlock,
  Image,
  Br,
} from "@grapes/jsx";

export const elements = () =>
  <Grape>
    <Grape id="header">
      <H level={1}>Weekly Report</H>
      <P>
        <Strong>Week:</Strong> January 6 - January 10, 2025
      </P>
      <P>
        <Strong>Author:</Strong> Engineering Team
      </P>
      <Hr />
    </Grape>

    <Grape id="summary">
      <H level={2}>Executive Summary</H>
      <Blockquote>
        <P>
          A productive week focused on shipping the <Code>v2.0</Code> release and
          improving developer experience.
        </P>
      </Blockquote>
    </Grape>

    <Grape id="accomplishments">
      <H level={2}>Accomplishments</H>
      <Ol>
        <Li>
          Deployed <Strong>production release</Strong> to all regions
        </Li>
        <Li>Reduced API latency by 40%</Li>
        <Li>
          Fixed <Em>critical</Em> authentication bug
        </Li>
        <Li>Onboarded 3 new team members</Li>
        <Li>Developed new <Code>code</Code> block element to support code blocks</Li>
      </Ol>
    </Grape>

    <Grape id="metrics">
      <H level={2}>Key Metrics</H>
      <Table
        headers={["Metric", "Last Week", "This Week", "Change"]}
        rows={[
          ["Active Users", "12,450", "14,320", "+15%"],
          ["API Requests", "1.2M", "1.8M", "+50%"],
          ["Error Rate", "0.8%", "0.3%", "-62%"],
          ["Uptime", "99.2%", "99.9%", "+0.7%"],
        ]}
      />
    </Grape>

    <Grape id="blockers">
      <H level={2}>Blockers & Challenges</H>
      <Ul>
        <Li>
          Waiting on security review for{" "}
          <Link href="https://github.com/karlclement/nova">PR #142</Link>
        </Li>
        <Li>Database migration requires weekend maintenance window</Li>
      </Ul>
    </Grape>

    <Grape id="next-week">
      <H level={2}>Next Week</H>
      <Ul>
        <Li>Complete OAuth2 integration</Li>
        <Li>Begin mobile app redesign</Li>
        <Li>Performance testing for v2.1</Li>
      </Ul>
    </Grape>

    <Grape id="notes">
      <H level={2}>Technical Notes</H>
      <CodeBlock language="typescript">
        {`// New caching strategy implemented
const cache = new LRUCache({ max: 1000 });
await cache.set(key, value, { ttl: 3600 });`}
      </CodeBlock>
    </Grape>

    <Grape id="attachments">
      <H level={2}>Attachments</H>
      <P>
        Architecture diagram:
        <Br />
        <Image src="https://placecats.com/300/200" alt="System Architecture Diagram" />
      </P>
    </Grape>
  </Grape>;
