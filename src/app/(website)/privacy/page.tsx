import type { Metadata } from 'next'
import { ContactAsk, contactAddress, LegalArticle, LegalLink, LegalList, LegalSection } from '@/components/website/LegalCopy'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What Meldia Flow keeps about you, why, and how to download or delete it.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  const email = contactAddress()
  return (
    <LegalArticle title='Privacy Policy'>
      <p>
        Meldia Flow is a cash-flow planning tool from Meldia LLC (“Meldia”, “we”), which operates in Connecticut, United States. You type your own income, bills, and savings onto a board.
        The app does the math on those numbers and shows how the month fits together. This page says what we keep, why we
        keep it, and what you can do about it. The agreement for using the product is the <LegalLink href='/terms'>Terms of Service</LegalLink>.
      </p>

      <LegalSection title='The short version'>
        <LegalList
          items={[
            'A guest’s board stays in the browser tab. Closing the tab removes it. We don’t receive that board on our servers.',
            'An account saves the systems you choose to keep. Only that account can open them.',
            'We never connect to your bank, and we don’t sell your information.',
            'Feedback stores your answer and the kind of result you saw. The app doesn’t add the names or amounts on your cards to it.',
          ]}
        />
      </LegalSection>

      <LegalSection title='The system you build'>
        <p>
          A system is the board: income (where it comes from, the paycheck amount, and how often you’re paid), expenses
          and expense groups (names, amounts, how often they’re paid, a category, and which income pays them), savings
          (name, amount, how often, what it’s for, and an optional goal), the lines that connect the cards, where the
          cards sit on the board, the system’s name, and the date it was created.
        </p>
        <p>
          Without an account, that board lives in the browser tab you’re using. It survives a refresh. Closing the tab
          removes it, and we don’t receive it on our servers. An older version of the app kept a board in longer-term
          browser storage. If that copy is still there, the app moves it into the tab and deletes the old one.
        </p>
        <p>
          With an account, each system you save is stored for that account, so it loads when you sign in and saves again
          as you edit. A free account can keep one system. A membership can keep up to 20. Row-level access on the
          database limits each system to the account that owns it. Someone else using Meldia Flow cannot open yours.
        </p>
      </LegalSection>

      <LegalSection title='Your account'>
        <p>
          An account asks for a name, an email address, and a password of at least 8 characters. The name is shown in
          the app, and you can change it in Settings. The email is how you sign in. It can’t be changed in the app yet.
          Accounts are hosted by Supabase. Your password is handled there. We don’t keep a readable copy of it in the app.
        </p>
        <p>
          We also store whether the account is on the free plan or a paid membership, and how many times the account has
          run a system. A free account gets two runs in total. A membership has no run limit. A guest’s single run is
          counted in the tab, for that visit, and is not stored on our servers.
        </p>
        <p>
          Signing in sets a session cookie so the app can tell it’s you on the next page. That cookie keeps the session.
          It is not an advertising tracker. The site and the app do not load a third-party analytics or advertising tool.
        </p>
        <p>
          Supabase may email you a link to confirm the address before you can sign in, depending on how accounts are set
          up. When you use Forgot password, Supabase emails a link to choose a new one. We use your email to run the
          account: sign-in, that confirmation when we ask for it, and a reset when you request one. We don’t send a
          newsletter. If we ever write to you about the product beyond that, we’ll ask first, and each message will have
          a way to stop.
        </p>
      </LegalSection>

      <LegalSection title='Feedback'>
        <p>
          The app sometimes asks a short question, and Feedback is always in the sidebar. If you answer, we store the
          choice you tapped, any tags you pick, an optional note of up to 600 characters, which run it was, the kind of
          result you saw, the kinds of findings that were raised, and which fix you were looking at if you were looking
          at one. A signed-in answer is tied to the account. A guest’s answer is not.
        </p>
        <p>
          The app doesn’t attach your card names or dollar amounts to feedback. A note you write is saved as you typed it. The same table records which plan button you
          tap after you’ve used your free runs, so we can see how people move through the app.
        </p>
        <p>
          On the device, the browser remembers how many times it has run a system and which of those questions it has
          already answered, so you aren’t asked twice. That memory is a count and some flags. It is not a copy of your board.
        </p>
      </LegalSection>

      <LegalSection title='What stays on your device'>
        <p>A few settings never leave the browser:</p>
        <LegalList
          items={[
            'Whether the website is in light or dark mode, and the same choice for the app.',
            'The guest board, and the guest’s run count for this visit, both in the tab.',
            'The feedback count and flags described above.',
          ]}
        />
      </LegalSection>

      <LegalSection title='Where you came from'>
        <p>
          If you reach Meldia Flow through a link we share, such as one on TikTok, we count the visit as a number for
          that link. We also put a small cookie in your browser that holds only where you came from, such as “tiktok”,
          for 30 days. If you sign up while it’s there, that source is saved with your account. We use it to see which
          links bring people to Meldia Flow. We don’t use it for ads, and we don’t send it to TikTok or anyone else.
        </p>
        <p>
          We also ask how you heard about us. You don’t have to answer. If you answer when you sign up, it’s saved with
          your account. If you answer when you ask us to email you the link, we only add it to a daily count, without your
          email or anything else about you.
        </p>
      </LegalSection>

      <LegalSection title='Who else handles data'>
        <p>
          Supabase hosts accounts, saved systems, run counts, and feedback, and processes that data for us. Resend sends
          our emails: account confirmations, password resets, and links you ask us to send.
        </p>
        <p>
          Like most websites, the service that hosts Meldia Flow, and Supabase, record technical details of each request,
          such as your IP address, your browser and the time. These logs are used to keep the service running and secure.
        </p>
        <p>
          Stripe takes and processes card payments for memberships. Your card details go to Stripe, not to us, and we
          never see or store your full card number. We keep Stripe’s customer number for your account, and whether
          your membership is active. We don’t send the numbers on your board to an AI service. If that ever
          changes, we’ll ask you first and update this page.
        </p>
        <p>
          We may disclose information if the law requires it, or to protect Meldia Flow, our users, or someone else from harm.
        </p>
      </LegalSection>

      <LegalSection title='How long we keep it'>
        <p>A guest’s board lasts until the tab closes.</p>
        <p>
          If you ask us to email you a link to open on a computer, we use the address once, to send it. We keep a
          scrambled copy of it, and of your connection, for a day to stop misuse, and nothing you could read back.
        </p>
        <p>
          Saved systems and the account stay until you delete them or ask us to delete the account. In Settings you can
          download every saved system as a plain-text file, and you can delete all of them. Deleting the systems leaves
          the account in place, including the plan and the run count.
        </p>
        <p>
          Deleting the account is a request, not a button. {email
            ? <>Email <LegalLink href={`mailto:${email}`}>{email}</LegalLink> and we’ll remove the account and the systems and run count that belong to it.</>
            : <>Tell us with Feedback in the app and we’ll remove the account and the systems and run count that belong to it.</>
          } Feedback you’ve already sent stays, with the account detached from it, because we use it to improve the product.
          The app never added your card names or amounts to it; a note holds whatever you wrote.
        </p>
        <p>
          Anything stored only in the browser stays until you clear that browser’s storage, or until the tab closes for
          anything kept in the tab.
        </p>
      </LegalSection>

      <LegalSection title='Your rights'>
        <p>
          You can ask to see the information we hold about you, to correct it, to get a copy of it, or to delete it.
          Settings already lets you change your name, download your saved systems, and delete them. For anything else,
          ask us (see Contact below). We may need to confirm that the account is yours first.
        </p>
        <p>
          Depending on where you live, such as Connecticut, California, the European Union, or the United Kingdom, the
          law may give you more rights, including objecting to or limiting how we use your information, and complaining
          to a regulator or an attorney general. We don’t sell your information or use it for targeted advertising, and
          we won’t treat you differently for using any of these rights.
        </p>
        <p>
          Meldia operates in the United States. If you use Meldia Flow from somewhere else, your information may be
          processed in the United States or wherever the services named above run.
        </p>
      </LegalSection>

      <LegalSection title='Children'>
        <p>
          Meldia Flow is for adults. It is not directed at anyone under 18, and we don’t knowingly keep their information.
          If you believe we have, contact us and we’ll delete it.
        </p>
      </LegalSection>

      <LegalSection title='Security'>
        <p>
          Saved systems are available only to the signed-in account. Use a password you don’t use anywhere else, and
          sign out on a computer other people use. No way of storing data is perfect.
        </p>
      </LegalSection>

      <LegalSection title='Changes'>
        <p>
          If this policy changes, we’ll update this page and the date at the top. For a change that meaningfully affects
          what we do with your systems or your account, we’ll also say so in the app.
        </p>
      </LegalSection>

      <LegalSection title='Contact'>
        <ContactAsk
          email={email}
          withAddress='Questions about this policy, your account, or your data: '
          withoutAddress='Questions about this policy, your account, or your data: use Feedback in the app. It’s in the sidebar, and it reaches us.'
        />
      </LegalSection>
    </LegalArticle>
  )
}
