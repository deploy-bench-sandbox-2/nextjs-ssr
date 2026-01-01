import Link from "next/link";

const messages: Record<string, string> = {
  invalid: "Enter an email and a password of at least 8 characters.",
  taken: "That email is already registered.",
  unavailable: "The service is unavailable. Try again later.",
};

export default async function Register({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main>
      <h1>Create an account</h1>
      {error && <p role="alert">{messages[error] ?? "Something went wrong."}</p>}
      <form method="post" action="/api/register">
        <p>
          <input name="email" type="email" placeholder="Email" required />
        </p>
        <p>
          <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
        </p>
        <button type="submit">Register</button>
      </form>
      <p>
        <Link href="/login">Already have an account?</Link>
      </p>
    </main>
  );
}
