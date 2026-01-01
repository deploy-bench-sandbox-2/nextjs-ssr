import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Members</h1>
      <p>A small server-rendered app with accounts.</p>
      <p>
        <Link href="/register">Create an account</Link> or <Link href="/login">log in</Link>.
      </p>
    </main>
  );
}
