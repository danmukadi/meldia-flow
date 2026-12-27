import type { Metadata } from 'next'
import { ContactAsk, contactAddress, LegalArticle, LegalLink, LegalSection, REFUND_EMAIL } from '@/components/website/LegalCopy'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The agreement for using Meldia Flow: what the app is, accounts, membership, and the limits of a result.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  const email = contactAddress()
  return (
    <LegalArticle title='Terms of Service'>
      <p>
        These terms are the agreement between you and Meldia LLC (“Meldia”, “we”), which operates in Connecticut, United
        States, for Meldia Flow, the website and the app. They cover
        Meldia Flow. They don’t cover any other Meldia product. How we handle your information is in the{' '}
        <LegalLink href='/privacy'>Privacy Policy</LegalLink>. Using Meldia Flow means you agree to both. If you don’t, don’t use it.
      </p>

      <LegalSection title='What Meldia Flow is'>
        <p>
          You type your own income, bills, and savings onto a flowchart and connect them. When you run the system, the
          app adds up what you entered and shows how the month looks, what’s tight, and a few edits you can preview on
          the board before you keep any of them.
        </p>
        <p>
          It is a planning tool you fill in by hand. Your bank, a tax return, and a financial adviser sit outside it.
          The app does not connect to a bank, and it does not record what you actually spent. The warnings and the
          suggested fixes come from rules we wrote and from the numbers on your board. They can be off if a bill is
          missing, a number is rough, or the month doesn’t go the way the board says. You decide what to do with your money.
        </p>
        <p>
          Meldia Flow is not financial, investment, tax, or legal advice, and Meldia is not your adviser. What the app
          shows is general information worked out from what you typed. Talk to a qualified professional before a
          decision that matters.
        </p>
        <p>
          The app is built for a laptop or desktop: a window at least 1280 pixels wide, with a mouse or trackpad. A
          phone or a tablet shows a short note instead of the board, with a way to email yourself a link to open on a computer. The website works on a smaller screen.
        </p>
      </LegalSection>

      <LegalSection title='Using it without an account'>
        <p>
          You can start without signing up. As a guest you can add one income, up to four expenses, and one saving.
          A group of expenses isn’t available until you have an account. You get one run for that visit. The board stays
          in the tab. Closing the tab drops it. Nothing from that board is saved to an account unless you sign up and save it.
        </p>
      </LegalSection>

      <LegalSection title='Accounts'>
        <p>
          An account needs a name, an email address, and a password of at least 8 characters. You’re responsible for
          what happens on the account and for keeping the password to yourself. You can change the name and the password
          in Settings. The email can’t be changed in the app yet. Ask us if you need that.
        </p>
        <p>
          A free account keeps one saved system and gets two runs for the life of the account. Runs you used as a guest
          don’t count toward those two. A signed-in system has no cap on how many cards it can hold.
        </p>
        <p>
          We can refuse, suspend, or close an account that breaks these terms, or that we reasonably believe is being
          used to harm the service or someone else.
        </p>
      </LegalSection>

      <LegalSection title='Membership'>
        <p>
          A membership is $9 a month or $79 a year, in US dollars. The price that applies is shown at checkout before
          you pay. A member gets unlimited runs and can keep up to 20 saved systems.
        </p>
        <p>
          Visiting the site, using a guest session, and holding a free account are free. We charge only when you start
          a paid plan.
        </p>
        <p>
          <strong className='font-normal text-black dark:text-gray-200'>Billing and renewal.</strong> You pay when you
          subscribe and again at the start of every month or year, by card. Stripe handles the payment, and we don’t
          store your full card number. A membership renews on its own, at the price that applied when you subscribed,
          until you cancel. If a tax applies, it is shown at checkout before you pay.
        </p>
        <p>
          <strong className='font-normal text-black dark:text-gray-200'>Cancelling.</strong> You can cancel at any
          time in Settings, with Manage subscription. Cancelling stops the next charge. You keep your membership until
          the end of the period you’ve already paid for.
        </p>
        <p>
          <strong className='font-normal text-black dark:text-gray-200'>Refunds.</strong> If you ask within 7 days of
          a payment, we’ll refund that payment in full, and the membership ends when we do. After 7 days a payment
          isn’t refunded, and you keep your membership until the end of the period you paid for. To ask, email{' '}
          <LegalLink href={`mailto:${REFUND_EMAIL}`}>{REFUND_EMAIL}</LegalLink> from the address on your account.
        </p>
        <p>
          <strong className='font-normal text-black dark:text-gray-200'>Prices and failed payments.</strong> Prices can
          change. A change doesn’t rewrite a charge you’ve already paid, and we’ll show the price that applies before
          you start a paid plan. If a payment keeps failing, the membership ends. You can stop using Meldia Flow at any time.
        </p>
      </LegalSection>

      <LegalSection title='Your systems'>
        <p>
          You own the names and numbers you put on the board. You give us permission to store them, show them back to
          you, and run the math on them, so the product can work. That permission ends when you delete the systems or
          the account, apart from any copy the law requires us to keep. We don’t treat your budget as ours, and we
          don’t use your board to train a model.
        </p>
        <p>
          Settings lets you download every saved system as a plain-text file, and lets you delete all of them. Deleting
          the systems leaves the account in place. Deleting the account works as the privacy policy describes: you ask
          us, and we remove the account and what is stored in it.
        </p>
      </LegalSection>

      <LegalSection title='Acceptable use'>
        <p>
          Use Meldia Flow within the law. Don’t try to open someone else’s account or systems, don’t disrupt the
          service, and don’t probe it for a way in. Send feedback only if you have the right to send it.
        </p>
      </LegalSection>

      <LegalSection title='Feedback'>
        <p>
          If you answer a prompt or write to us through Feedback, we can use what you send to understand the product
          and improve it. We don’t owe a payment for an idea or a bug report. The app doesn’t add the names or
          amounts on your cards to feedback, though a note holds whatever you write in it.
        </p>
      </LegalSection>

      <LegalSection title='The product, and these terms, can change'>
        <p>
          We can add, change, or remove features and limits. We can also change these terms. When the terms change,
          the date at the top of this page changes with them. If you keep using Meldia Flow after that date, the new
          terms apply. If a change affects what a paid plan costs, we’ll show the new price before a new charge.
        </p>
        <p>
          Meldia Flow is offered as it stands. We don’t promise that it will be available at every moment, that a
          result will match your real month, or that a suggested fix is the right move for you. If we discontinue the
          product, we’ll try to leave the download in Settings available long enough for you to take your systems with you.
        </p>
        <p>
          The app, the Meldia Flow name, the site, and the design belong to Meldia. These terms don’t give you a
          license to copy the product. Your board stays yours, as the section above says.
        </p>
      </LegalSection>

      <LegalSection title='Responsibility'>
        <p>
          To the extent the law allows, Meldia is not liable for decisions you make from what the app shows, for money
          you spend or save because of a result, or for indirect or consequential losses. If a law where you live
          doesn’t allow a limit like that, the limit applies only as far as that law allows. Rights you can’t give up
          stay yours.
        </p>
        <p>If one part of these terms can’t be enforced, the rest still stands.</p>
      </LegalSection>

      <LegalSection title='Governing law'>
        <p>
          The laws of the State of Connecticut, United States, govern these terms, without regard to its conflict-of-law
          rules. A dispute that can’t be settled by writing to us goes to the state or federal courts in Connecticut. If
          the law where you live gives you rights as a consumer that can’t be waived, you keep them.
        </p>
      </LegalSection>

      <LegalSection title='Contact'>
        <ContactAsk
          email={email}
          withAddress='Write to us first if something here is unclear or a result looks wrong. Reach us at '
          withoutAddress='Write to us first if something here is unclear or a result looks wrong. Use Feedback in the app. It’s in the sidebar, and it reaches us.'
        />
      </LegalSection>
    </LegalArticle>
  )
}
