export default function PrivacyPage() {
  return (
    <article className="container-max py-20 max-w-3xl prose-content">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Privacy policy
      </p>
      <h1 className="font-display text-5xl mt-4 leading-[0.95]">How we treat your data</h1>

      <div className="mt-12 space-y-6 text-bone-50/80 leading-relaxed">
        <p>
          This demo connects to the Sweed eCommerce API. Use test data only.
          The API receives your email address when you sign in. Guest checkout
          sends your name, email address, phone number and date of birth.
          Registration also sends your medical ID if you provide one.
        </p>
        <p>
          The store saves your bag and checkout selections on the server.
          Your browser uses local storage to remember your guest cart ID,
          age confirmation and sale type. When you sign in, it also stores
          your user ID and session token.
        </p>
        <p>
          If you place an order, the store receives the order details.
          If you choose Pay now, the demo redirects you to a separate
          payment page. Do not enter real payment details while testing.
        </p>
      </div>
    </article>
  );
}
