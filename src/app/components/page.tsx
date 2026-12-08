import Link from "next/link";
import { componentPages } from "../navigation";
import { ReferencePage } from "../reference-page";

export const metadata = { title: "Components" };

export default function ComponentsPage() {
  return (
    <ReferencePage title="Components">
      <ul>
        {componentPages.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </ReferencePage>
  );
}
