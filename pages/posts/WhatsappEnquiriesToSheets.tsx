import React from 'react';
import PageTransition from '../../components/PageTransition';
import SEO from '../../components/SEO';
import Reveal from '../../components/ui/Reveal';
import { A, Callout, Code, Download, Ext, Faq, H2, LI, P, PostShell, UL } from '../../components/ui/PostKit';

const PUBLISHED = '2026-11-12';

/* Read by scripts/prerender.mjs and emitted as static JSON-LD (see readPostSchema); not passed to <SEO>, so there is one copy. */
const schema = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: 'WhatsApp to Google Sheets with n8n: Free Workflow File',
  description:
    'Save every WhatsApp enquiry to a Google Sheet automatically. Download the free n8n workflow, follow six steps, and stop duplicate rows. No email needed.',
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  inLanguage: 'en-IN',
  mainEntityOfPage: 'https://akshay.website/blog/whatsapp-enquiries-to-google-sheets-n8n',
  author: { '@type': 'Person', name: 'Akshay Mahajan', url: 'https://akshay.website/about' },
  publisher: { '@type': 'Person', name: 'Akshay Mahajan' },
  about: ['WhatsApp automation', 'n8n', 'Google Sheets', 'small business automation', 'enquiry tracking'],
};

const FAQS = [
  {
    q: 'Can I do this with the normal WhatsApp Business app?',
    a: "Not with the app alone. For automation you need the WhatsApp Business Platform (the Cloud API) from Meta. Meta now has an option called coexistence that keeps the same number working in the app and on the platform. It is set up through a provider that supports it, and some app features change, so read the current rules before you connect a number you depend on.",
  },
  {
    q: 'Is this free?',
    a: 'The pieces are cheap but not all free. Google Sheets is free, and n8n can be self-hosted at the cost of a small server, or used as a paid cloud service. Receiving messages and saving them, which is all this workflow does, sends nothing, so there is no message charge from Meta. If you also reply through the platform, Meta charges per message after a monthly free allowance.',
  },
  {
    q: 'Do I need to know how to code?',
    a: "Not for the basic flow in this guide: a trigger, a few field mappings and a spreadsheet. You do need to be comfortable with Meta's developer dashboard and a spreadsheet. If you would rather not set it up yourself, I build and maintain these as part of my automation plans.",
  },
];

const WhatsappEnquiriesToSheets: React.FC = () => (
  <PageTransition>
    {/* FAQPage markup is emitted at build time from FAQS above by scripts/prerender.mjs. */}
    <SEO
      title="WhatsApp to Google Sheets with n8n: Free Workflow File"
      description="Save every WhatsApp enquiry to a Google Sheet automatically. Download the free n8n workflow, follow six steps, and stop duplicate rows. No email needed."
      canonical="https://akshay.website/blog/whatsapp-enquiries-to-google-sheets-n8n"
    />

    <PostShell
      path="/blog/whatsapp-enquiries-to-google-sheets-n8n"
      eyebrow="Automation"
      title="WhatsApp enquiries to Google Sheets with n8n, step by step"
      meta="Updated 31 Dec 2026 · ~8 min · free workflow file"
      lead="If your leads arrive on WhatsApp and live in your phone, some of them will be lost. This is the smallest useful automation I know for fixing that: every new message becomes a row in a spreadsheet, without anyone copying and pasting."
    >
      <Reveal>
        <P>
          Many small businesses in India take most enquiries on WhatsApp. It works until three people
          answer the same customer, a message gets buried, or you cannot say how many enquiries came in
          this week. A shared sheet with one row per message fixes all three. This guide shows the flow
          I use as a starting point, and the mistakes to avoid. The screens in Meta's dashboard and in
          n8n change from time to time, so treat the names below as a map and check each tool's current
          documentation.
        </P>
        <Download file="/workflows/whatsapp-to-google-sheets.json" label="Download the workflow">
          The finished workflow as a file you can import into n8n. There is no email form. The steps below
          explain what each part does and what to fill in.
        </Download>
        <H2>What you need</H2>
        <UL>
          <LI title="A WhatsApp Business Platform (Cloud API) number.">
            This is Meta's official API, set up through a Meta developer app and a business account.
            The WhatsApp Business app on its own cannot pass messages to n8n.
          </LI>
          <LI title="An n8n instance with a public HTTPS address.">
            Meta has to reach your n8n over the internet to deliver messages. That is either n8n's
            cloud service or one you host yourself behind HTTPS.
          </LI>
          <LI title="A Google account and a spreadsheet.">One sheet, with a header row you control.</LI>
        </UL>
        <H2>Step 1: design the sheet first</H2>
        <P>
          Decide the columns before you build anything, because the automation just fills them. A good
          starting set:
        </P>
        <Code>{`Received at | Message ID | Name | Phone | Message | Type | Status | Owner | Notes`}</Code>
        <P>
          The last three are for people, not the automation: mark each enquiry as new, replied or
          closed, say who owns it, and write notes. Keep the Message ID column. It is how you avoid
          duplicates later.
        </P>
        <H2>Step 2: connect WhatsApp to n8n</H2>
        <P>
          Import the file into a new n8n workflow. It starts with two webhooks on the same path. Meta uses
          the first once, to check that the address is yours. New messages arrive on the second. Before you
          connect anything:
        </P>
        <UL>
          <LI title="Verify token:">replace CHANGE-ME with a long random text.</LI>
          <LI title="Path:">
            change whatsapp-enquiries to something hard to guess, in both webhooks. Anyone who knows the
            full address could add fake rows.
          </LI>
          <LI title="Publish the workflow,">
            then copy the production URL. Meta checks it straight away, and the test URL only works while
            you are watching.
          </LI>
        </UL>
        <P>
          In your Meta app, open the WhatsApp configuration page, paste the URL and the verify token, and
          subscribe to the messages field. If only test events arrive, check that the app is subscribed to
          your WhatsApp Business account; the{' '}
          <Ext href="https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.whatsapptrigger/">n8n documentation</Ext>{' '}
          mentions this too. A Meta app sends to one address only, so do not reuse an app that another tool
          depends on.
        </P>
        <H2>Step 3: pick out the fields</H2>
        <P>
          Incoming data is nested, so look at the output for the message text, the sender's number,
          the sender's profile name, the message ID and the time. Map each into a clearly named field in
          a small step so the rest of the flow reads easily. In the file, the step called "Pick out the
          fields" does this. It also drops the delivery and read receipts that Meta sends to the same
          address.
        </P>
        <Code>{`Received at  <- the message timestamp
Message ID   <- the unique id of the message
Name         <- the sender's profile name
Phone        <- the sender's WhatsApp number
Message      <- the text or caption, or [image], [audio] and so on
Type         <- text, image, audio, document...`}</Code>
        <H2>Step 4: add the row</H2>
        <P>
          Open the step called "Add the row", choose your Google credential and paste your sheet ID, the
          long part of the sheet's web address. The tab must be called Enquiries and the headings must
          match step 1 exactly. Send a message from another phone: one message in, one row out.
        </P>
        <H2>Step 5: stop duplicates</H2>
        <P>
          Webhook systems can deliver the same event more than once. The Google Sheets step is set to
          "append or update" and matches on Message ID, so a repeat updates the same row instead of adding
          another. It never touches Status, Owner or Notes.
        </P>
        <H2>Step 6: know when it breaks</H2>
        <P>
          An automation that fails quietly is worse than none, because you believe it is working. Add
          an error workflow that sends you a message (for example on Telegram or email) when a run
          fails, and look at the run history now and then. I wrote about this in{' '}
          <A to="/blog/n8n-crm-email-triage-workflow">the n8n email triage build</A>; the same habits
          apply here.
        </P>
        <P>
          I ran this file in n8n with sample messages, including repeats, photos and voice notes. That was
          test data, not a live WhatsApp number, so send a few messages of your own before you rely on it.
        </P>
        <Callout title="Privacy and consent">
          A phone number and a message are personal data. Tell customers their enquiry is recorded,
          keep the sheet shared only with the people who need it, and do not store sensitive details
          such as ID numbers or payment information in it.
        </Callout>
        <H2>Things that catch people out</H2>
        <UL>
          <LI>Replies are limited. After a customer messages you there is a time window in which you can
            answer without a template; outside it, WhatsApp requires an approved one. Meta has also charged for
            ordinary replies since October 2026.</LI>
          <LI>A message can start with "=". The file writes plain text, so a customer's message can never
            run as a formula in your sheet.</LI>
          <LI>Media messages have no text. The file writes [image] or [audio] instead of leaving a blank.</LI>
          <LI>Moving a number from the app to the API has consequences for the app. Read Meta's current
            guidance before you do it.</LI>
          <LI>Your n8n address must stay reachable. If it goes down, messages are not logged.</LI>
        </UL>
        <P>
          Next step: <A to="/blog/whatsapp-auto-reply-n8n">reply to common questions</A> automatically, or
          send your <A to="/blog/website-form-to-google-sheets-n8n">website form leads</A> to the same
          spreadsheet.
        </P>
        <P>
          Want this set up for your business, with alerts and a handover document? See{' '}
          <A to="/whatsapp-automation-small-business">WhatsApp automation for small business</A> and my{' '}
          <A to="/ai-automation-pricing">automation plans</A>, or <A to="/contact">send me the details</A>.
        </P>
      </Reveal>
      <Reveal>
        <Faq items={FAQS} />
      </Reveal>
    </PostShell>
  </PageTransition>
);

export default WhatsappEnquiriesToSheets;
