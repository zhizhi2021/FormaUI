# Composition recipes

Each example is a separate file under src/. Import ./styles/globals.css once in main.tsx. Supply real callbacks at the integration boundary.

## Dashboard

```tsx
import { FlatCard, PillBarChart } from "./components/forma";

export function Dashboard() {
  return <FlatCard title="Traffic">
    <PillBarChart title="Visits"
      weekly={[{ label: "Mon", value: 42 }, { label: "Tue", value: 57 }]}
      monthly={[{ label: "Jan", value: 940 }, { label: "Feb", value: 1050 }]} />
  </FlatCard>;
}
```

## Enterprise Admin

```tsx
import { useState } from "react";
import { FlatCard, FlatInput, StatusBadge } from "./components/forma";

export function MemberList({ members }: { members: string[] }) {
  const [query, setQuery] = useState("");
  const rows = members.filter(m => m.toLowerCase().includes(query.toLowerCase()));
  return <FlatCard title="Active members" action={<StatusBadge>{rows.length}</StatusBadge>}>
    <FlatInput label="Find member" value={query} onChange={e => setQuery(e.target.value)} />
    <ul>{rows.map(email => <li key={email} className="py-2 text-ink">{email}</li>)}</ul>
    {!rows.length && <p role="status">No matches</p>}
  </FlatCard>;
}
```

## Auth & Status

```tsx
import { FlatCard, FlatInput, FormaIllustration, PillButton } from "./components/forma";

export function SignIn({ requestLink, sent }: {
  requestLink: (email: string) => void;
  sent: boolean;
}) {
  return <FlatCard title="Sign in">
    <FormaIllustration name="auth-vault" />
    {sent ? <p role="status">Check your inbox</p> :
      <form className="grid gap-4" onSubmit={e => {
        e.preventDefault();
        requestLink(String(new FormData(e.currentTarget).get("email")));
      }}>
        <FlatInput name="email" label="Email" type="email" autoComplete="email" required />
        <PillButton type="submit">Send sign-in link</PillButton>
      </form>}
  </FlatCard>;
}
```

## Rewards/Promo

```tsx
import { SculptedPromoBanner } from "./components/forma";

export function Rewards({ claim }: { claim: () => void }) {
  return <SculptedPromoBanner variant="mint" badge="Weekly bonus"
    title="Seven days in a row" description="Your streak earned 100 points."
    ctaLabel="Claim points" onAction={claim} />;
}
```

## Directional View Switching & Kinetic Visuals

```tsx
import { useState } from "react";
import {
  FormaStaggerItem,
  FormaViewTransition,
  PillButton,
  SculptedGlobeCard,
} from "./components/forma";

export function NetworkOverview({ items }: { items: { id: string; name: string }[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  return selected ? (
    <FormaViewTransition viewKey={selected} direction="forward" className="space-y-4">
      <PillButton variant="secondary" size="sm" onClick={() => setSelected(null)}>Back</PillButton>
      <SculptedGlobeCard className="h-[280px]" />
    </FormaViewTransition>
  ) : (
    <FormaViewTransition viewKey="list" direction="back" className="grid gap-3">
      {items.map((item, idx) => (
        <FormaStaggerItem key={item.id} index={idx}>
          <PillButton variant="secondary" onClick={() => setSelected(item.id)}>
            {item.name}
          </PillButton>
        </FormaStaggerItem>
      ))}
    </FormaViewTransition>
  );
}
```
