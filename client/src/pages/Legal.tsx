interface LegalProps {
  policy: "privacy" | "terms";
}

export default function Legal({ policy }: LegalProps) {
  const isPrivacy = policy === "privacy";

  return (
    <main className="min-h-screen bg-background pt-32 pb-20">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="mb-8 text-4xl font-bold">
          {isPrivacy ? "Privacy Policy" : "Terms & Conditions"}
        </h1>

        <section className="rounded-xl border bg-card p-8">
          <p className="text-muted-foreground">
            This legal document is currently being prepared.
          </p>
        </section>
      </div>
    </main>
  );
}
