import { Entry, type EntryProps } from "@/components/Entry";
export const metadata = { title: "Sign up", robots: { index: false } };
export default function Page(props: EntryProps) {
  return <Entry {...props} signup />;
}
