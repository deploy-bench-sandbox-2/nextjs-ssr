import Link from "next/link";

const messages: Record<string, string> = {
  invalid: "Wrong email or password.",
  unavailable: "The service is unavailable. Try again later.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>Log in</h1>
      {error && <p role="alert">{messages[error] ?? "Something went wrong."}</p>}
      <form method="post" action="/api/login">
        <p>
          <input name="email" type="email" placeholder="Email" required />
        </p>
        <p>
          <input name="password" type="password" placeholder="Password" required />
        </p>
        <button type="submit">Log in</button>
      </form>
      <p>
        <Link href="/register">Create an account</Link>
      </p>
    </main>
  );
}
