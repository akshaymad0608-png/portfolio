import React from 'react';
import PageTransition from '../../components/PageTransition';
import SEO from '../../components/SEO';
import Reveal from '../../components/ui/Reveal';
import { A, Callout, Code, Download, Ext, Faq, H2, LI, P, PostShell, UL } from '../../components/ui/PostKit';

const PUBLISHED = '2026-12-31';

/* Read by scripts/prerender.mjs and emitted as static JSON-LD (see readPostSchema); not passed to <SEO>, so there is one copy. */
const schema = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: 'WhatsApp Auto-Reply with n8n: Free Workflow and Setup',
  description:
    'Reply to common WhatsApp questions automatically with n8n. Keep the answers in a Google Sheet, hand the rest to a person, and download the workflow free.',
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  inLanguage: 'en-IN',
  mainEntityOfPage: 'https://akshay.website/blog/whatsapp-auto-reply-n8n',
  author: { '@type': 'Person', name: 'Akshay Mahajan', url: 'https://akshay.website/about' },
  publisher: { '@type': 'Person', name: 'Akshay Mahajan' },
  about: ['WhatsApp auto-reply', 'n8n', 'WhatsApp Cloud API', 'Google Sheets', 'small business automation'],
};

const FAQS = [
  {
    q: 'Can I do this in the WhatsApp Business app without n8n?',
    a: 'Partly. The free app has greeting messages, away messages and quick replies, and for a small shop that may be enough. It sends the same greeting to everyone, though. Use n8n when the reply should depend on the question, or when you want every enquiry saved.',
  },
  {
    q: 'Does WhatsApp charge for automatic replies?',
    a: 'It can. Since 1 October 2026 Meta charges per message for ordinary replies sent through the official platform, after a monthly free allowance for each business number. Check the current rate for India on the Meta pricing page before you switch it on.',
  },
  {
    q: 'Can I use AI to write the replies?',
    a: 'Yes, but start with fixed answers. They cannot invent a price. Meta stopped allowing general-purpose AI assistants on the platform in January 2026, while bots that support your own customers are still allowed.',
  },
  {
    q: 'Will it reply to old messages if my server was down?',
    a: 'No. The workflow saves them in the sheet, but it only replies to messages less than an hour old. You can change that limit in one line.',
  },
];

const WhatsappAutoReply: React.FC = () => (
  <PageTransition>
    {/* FAQPage markup is emitted at build time from FAQS above by scripts/prerender.mjs. */}
    <SEO
      title="WhatsApp Auto-Reply with n8n: Free Workflow and Setup"
      description="Reply to common WhatsApp questions automatically with n8n. Keep the answers in a Google Sheet, hand the rest to a person, and download the workflow free."
      canonical="https://akshay.website/blog/whatsapp-auto-reply-n8n"
    />

    <PostShell
      path="/blog/whatsapp-auto-reply-n8n"
      eyebrow="Automation"
      title="WhatsApp auto-reply with n8n, with answers you control"
      meta="31 Dec 2026 · ~8 min · free workflow file"
      lead="Price, timings, address: most first messages ask the same few things. This workflow answers those from a Google Sheet you can edit on your phone, and tells you when a person is needed."
    >
      <Reveal>
        <P>
          It is a simpler version of a workflow in my own n8n setup. Mine lets an AI write the reply. This
          one uses fixed answers, because for prices and timings you want your words, not a guess.
        </P>
        <Download file="/workflows/whatsapp-auto-reply.json" label="Download the workflow">
          The complete workflow as a file you can import into n8n. There is no email form. It has no
          account details in it: you add your own sheet, number and credentials.
        </Download>

        <H2>What it does</H2>
        <Code>{`Customer sends a WhatsApp message
  → pick out name, number and text
  → read your answers from the "Replies" tab
  → keyword found?
      ├─ yes → send that answer
      └─ no  → "a person will reply soon" + Telegram alert to you
  → save the message and the reply in the "Enquiries" tab`}</Code>
        <P>
          The message is saved before the reply goes out, so a problem on the WhatsApp side does not lose
          the enquiry.
        </P>

        <H2>What you need</H2>
        <UL>
          <LI title="A number on the WhatsApp Business Platform.">
            This is Meta's official API. You need a Meta developer app, a phone number ID and a permanent
            access token.
          </LI>
          <LI title="n8n on a public HTTPS address.">n8n Cloud, or your own server.</LI>
          <LI title="A Google account">for the sheet.</LI>
          <LI title="A Telegram bot, if you want alerts.">You can delete that part.</LI>
        </UL>
        <Callout title="Avoid unofficial tools">
          Tools that automate an ordinary WhatsApp account break WhatsApp's rules and can get the number
          banned. This guide uses the official platform only.
        </Callout>
      </Reveal>

      <Reveal>
        <H2>Step 1: write your answers in a sheet</H2>
        <P>Make a tab called Replies with two columns. Each row is one answer:</P>
        <Code>{`Keywords                  | Reply
price, rate, kitna, bhav  | Our price list: (your link)
timing, open, kab khula   | We are open 10 am to 7 pm, Monday to Saturday.
address, location, kahan  | We are at (your address). Map: (your link)`}</Code>
        <P>
          Write keywords the way customers type them, including Hindi, Gujarati or Hinglish words. The
          workflow matches whole words, so "time" does not match "sometimes". If two rows match, the
          higher one wins, so put the most specific rows first.
        </P>
        <P>Then make a second tab called Enquiries with this header row:</P>
        <Code>{`Received at | Message ID | Name | Phone | Message | Type | Reply | Needs a person | Status | Notes`}</Code>

        <H2>Step 2: import the file and fill the blanks</H2>
        <UL>
          <LI title="Import.">In n8n, create a workflow, open the menu and choose to import from a file.</LI>
          <LI title="Google Sheets nodes.">There are two. Choose your credential and paste your sheet ID in both.</LI>
          <LI title="Send the reply.">
            Choose your WhatsApp credential and paste your phone number ID into the address.
          </LI>
          <LI title="Your verify token.">Replace CHANGE-ME with a long random text. You will need it again in step 3.</LI>
          <LI title="Both webhooks.">
            Change the path to something hard to guess, and use the same path in both. The path is what
            keeps strangers from posting fake messages.
          </LI>
        </UL>

        <H2>Step 3: connect Meta to n8n</H2>
        <P>
          Publish the workflow first, because Meta checks the address immediately. Copy the production URL
          from the webhook, not the test URL. In your Meta app, open the WhatsApp configuration page, paste
          the URL and your verify token, and subscribe to the messages field.
        </P>
        <P>
          A Meta app sends its messages to one address only. If another tool already uses that app, adding
          this one will replace it.
        </P>

        <H2>Step 4: test it from another phone</H2>
        <UL>
          <LI>Send a message with a keyword. You should get that answer and a new row.</LI>
          <LI>Send something it cannot know. You should get the "a person will reply" message and an alert.</LI>
          <LI>Send a photo. It should go to a person too.</LI>
        </UL>
        <P>
          I ran this file in n8n with sample messages, including duplicates, Gujarati text and photos. That
          was test data, not a live WhatsApp number, so do these checks on yours before you rely on it.
        </P>
      </Reveal>

      <Reveal>
        <H2>What WhatsApp charges for replies</H2>
        <P>
          Older guides say replies within 24 hours are free. That changed. Since 1 October 2026 Meta charges
          per message for ordinary replies too, as set out in{' '}
          <Ext href="https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages">Meta's pricing update</Ext>. Each business number gets a free monthly allowance,
          which Meta's documents put at 1,000 delivered messages. Providers in India were quoting about
          ₹0.115 a message plus GST after that; for example{' '}
          <Ext href="https://richautomate.in/blog/whatsapp-service-message-charges-october-2026-india">this breakdown</Ext>.
          Rates change, so check Meta's rate card before you budget.
        </P>
        <P>
          That is one reason the workflow sends the "a person will reply" message once a day per customer,
          and not after every line they type.
        </P>
        <P>
          The 24-hour rule itself still applies. You can reply freely for 24 hours after the customer's last
          message. After that you need a template that Meta has approved.
        </P>

        <H2>What the workflow protects you from</H2>
        <UL>
          <LI title="Double replies.">
            Meta can deliver the same message twice. The workflow remembers message IDs and answers once.
          </LI>
          <LI title="Late replies.">
            After an outage Meta sends the waiting messages together. Anything over an hour old is saved but
            not answered.
          </LI>
          <LI title="Formulas in messages.">
            Text goes into the sheet as plain text, so a message starting with "=" cannot run as a formula.
          </LI>
        </UL>
        <P>
          One limit to know: you also get only one alert a day per customer. If someone asks a second
          question the sheet cannot answer, it is marked "YES" under Needs a person, so look at that column
          during the day.
        </P>

        <H2>When to add AI</H2>
        <P>
          Run fixed answers for a few weeks and read the rows marked "YES". If the same questions keep
          coming, add rows. If they are truly different each time, AI may help. Give it only your own facts,
          tell it to pass on anything about price or complaints, and go through{' '}
          <A to="/blog/ai-agent-that-survives-real-users">the AI agent checklist</A> first.
        </P>
        <P>
          If you only want to save enquiries and reply yourself, use the smaller{' '}
          <A to="/blog/whatsapp-enquiries-to-google-sheets-n8n">WhatsApp to Sheets workflow</A>.
        </P>
      </Reveal>

      <Reveal>
        <Faq items={FAQS} />
      </Reveal>
    </PostShell>
  </PageTransition>
);

export default WhatsappAutoReply;
