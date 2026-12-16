export default function TermsPage() {
  return (
    <article className="container-max py-20 max-w-3xl prose-content">
      <p className="text-sm uppercase tracking-[0.3em] text-stone-500">
        Terms of service
      </p>
      <h1 className="font-display text-5xl mt-4 leading-[0.95]">Plain-language terms</h1>

      <div className="mt-12 space-y-6 text-bone-50/80 leading-relaxed">
        <p>
          This storefront demonstrates the Sweed eCommerce API. By using this
          site, you confirm you are 21 years of age or older and that
          recreational or medical cannabis is legal in your jurisdiction.
        </p>
        <p>
          The brand story, testimonials, statistics and sample promotions in
          this demo are fictional. They do not describe Sweed or its customers.
        </p>
        <p>
          Nothing on this site is an offer of sale, a clinical claim, or
          medical advice. Any imagery, copy, and product information shown
          should be considered illustrative.
        </p>
        <p>
          Use a test store and test data only. The demo saves your bag and
          checkout selections on the server. Selecting Place order submits
          the order to the connected store. If online payment is available,
          you can select Pay now on the order page to open a hosted payment
          page. Signed-in shoppers can view past orders from their account.
        </p>
      </div>
    </article>
  );
}
