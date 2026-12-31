import React from 'react';
import PageTransition from '../../components/PageTransition';
import SEO from '../../components/SEO';
import Reveal from '../../components/ui/Reveal';
import { A, Callout, Code, Download, Faq, H2, LI, P, PostShell, UL } from '../../components/ui/PostKit';

const PUBLISHED = '2026-12-31';

/* Read by scripts/prerender.mjs and emitted as static JSON-LD (see readPostSchema); not passed to <SEO>, so there is one copy. */
const schema = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: 'Website Form to Google Sheets with n8n: Free Workflow',
  description:
    'Send every website enquiry straight into a Google Sheet with n8n and get an alert. Includes the form code, spam protection and a free workflow file.',
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  inLanguage: 'en-IN',
  mainEntityOfPage: 'https://akshay.website/blog/website-form-to-google-sheets-n8n',
  author: { '@type': 'Person', name: 'Akshay Mahajan', url: 'https://akshay.website/about' },
  publisher: { '@type': 'Person', name: 'Akshay Mahajan' },
  about: ['lead capture', 'n8n', 'Google Sheets', 'website forms', 'small business automation'],
};

const FAQS = [
  {
    q: 'Can I do this without n8n?',
    a: 'Yes. A Google Form saves to a sheet on its own, and it is the right choice if you do not mind how it looks. Use n8n when you want your own form design, an alert on your phone, or more steps later such as a CRM entry.',
  },
  {
    q: 'Does it work with WordPress, Shopify or Wix?',
    a: 'It works with any site where you can add custom HTML and JavaScript, or a form plugin that can send to a webhook. The field names must match the ones in the workflow: name, phone, email, message.',
  },
  {
    q: 'Is it safe to put the webhook address in my website code?',
    a: 'Anyone can read it, so treat it as public. The workflow checks every field again, drops simple bots and never sends anything back except success or an error. If you get heavy spam, add a CAPTCHA.',
  },
  {
    q: 'What if Google Sheets is down when someone submits?',
    a: 'The workflow tries three times. If it still fails, the visitor sees an error with your phone number instead of a false thank you, so they can still reach you.',
  },
];

/** The form shown in step 3. Tested in Chrome against the workflow in public/workflows. */
const FORM_CODE = `<form id="enquiry">
  <label>Name <input name="name" required maxlength="100"></label>
  <label>Phone <input name="phone" type="tel" maxlength="30"></label>
  <label>Email <input name="email" type="email" maxlength="200"></label>
  <label>Message <textarea name="message" maxlength="2000"></textarea></label>
  <div style="position:absolute;left:-9999px" aria-hidden="true">
    <input name="website" tabindex="-1" autocomplete="off">
  </div>
  <button>Send</button>
  <p id="enquiry-status" role="status"></p>
</form>

<script>
  const WEBHOOK = 'https://YOUR-N8N-ADDRESS/webhook/website-lead';
  const PHONE = 'YOUR PHONE NUMBER';

  const form = document.getElementById('enquiry');
  const status = document.getElementById('enquiry-status');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button');
    const data = Object.fromEntries(new FormData(form));
    data.page = location.pathname;
    button.disabled = true;
    status.textContent = 'Sending...';
    try {
      const res = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const reply = await res.json();
      if (reply.ok) form.reset();
      status.textContent = reply.ok
        ? 'Thank you. We will reply soon.'
        : reply.error || 'That did not send. Please call ' + PHONE;
    } catch {
      status.textContent = 'That did not send. Please call ' + PHONE;
    }
    button.disabled = false;
  });
</script>`;

const WebsiteFormToSheets: React.FC = () => (
  <PageTransition>
    {/* FAQPage markup is emitted at build time from FAQS above by scripts/prerender.mjs. */}
    <SEO
      title="Website Form to Google Sheets with n8n: Free Workflow"
      description="Send every website enquiry straight into a Google Sheet with n8n and get an alert. Includes the form code, spam protection and a free workflow file."
      canonical="https://akshay.website/blog/website-form-to-google-sheets-n8n"
    />

    <PostShell
      path="/blog/website-form-to-google-sheets-n8n"
      eyebrow="Automation"
      title="Website form to Google Sheets with n8n: save every lead"
      meta="31 Dec 2026 · ~7 min · free workflow file"
      lead="If your contact form only sends an email, one full inbox or spam filter can cost you a customer. This workflow puts every enquiry in a Google Sheet, alerts you, and only then says thank you."
    >
      <Reveal>
        <Download file="/workflows/website-form-to-google-sheets.json" label="Download the workflow">
          The complete workflow as a file you can import into n8n. There is no email form. You add your own
          sheet and credentials.
        </Download>

        <H2>What it does</H2>
        <Code>{`Visitor sends the form
  → check the fields again on the server
  → bot?          → say OK, save nothing
  → no contact?   → ask for a phone number or email
  → real lead     → save the row → say thank you → Telegram alert`}</Code>
        <P>
          The order matters. The visitor sees "thank you" only after the row is saved. Many forms say it
          first and find out later that nothing arrived.
        </P>

        <H2>What you need</H2>
        <UL>
          <LI title="n8n on a public HTTPS address.">n8n Cloud, or your own server.</LI>
          <LI title="A Google account">for the sheet.</LI>
          <LI title="A website where you can add code.">Plain HTML, React, WordPress and most others.</LI>
          <LI title="A Telegram bot, if you want alerts.">You can delete that part.</LI>
        </UL>
      </Reveal>

      <Reveal>
        <H2>Step 1: make the sheet</H2>
        <P>Add a tab called Leads with this header row:</P>
        <Code>{`Received at | Lead ID | Name | Phone | Email | Message | Page | Status | Owner | Notes`}</Code>
        <P>
          The workflow fills the first seven. Status, Owner and Notes are for you. Page records where the
          form was sent from, so after a month you can see which page brings enquiries.
        </P>

        <H2>Step 2: import the workflow</H2>
        <UL>
          <LI title="Import">the file into a new n8n workflow.</LI>
          <LI title="Add the lead:">choose your Google credential and paste your sheet ID.</LI>
          <LI title="Form submitted:">
            under Options, set Allowed Origins to your own website address, such as https://www.yoursite.com.
          </LI>
          <LI title="Publish,">then copy the production URL. The test URL works only while you watch.</LI>
        </UL>

        <H2>Step 3: add the form to your site</H2>
        <P>Paste this where the form should appear, and change the two values at the top of the script:</P>
        <Code>{FORM_CODE}</Code>
        <Callout title="The hidden field">
          The field called "website" is a trap for bots. People never see it. Simple bots fill in every field
          they find, and the workflow drops those without telling them.
        </Callout>

        <H2>Step 4: test it</H2>
        <UL>
          <LI>Send a real enquiry. You should see the thank you, a new row and an alert.</LI>
          <LI>Send the same enquiry again. It should stay one row.</LI>
          <LI>Send a name with no phone or email. You should see the error message.</LI>
          <LI>Turn the workflow off and try once more. You should see your phone number, not a thank you.</LI>
        </UL>
        <P>
          I ran this file and this form in n8n and Chrome with test data. Your site may have its own security
          settings, so run the four checks on the live page too.
        </P>
      </Reveal>

      <Reveal>
        <H2>If it does not work</H2>
        <UL>
          <LI title="CORS error in the browser console:">
            Allowed Origins does not match your site exactly. "www" and "https" both count.
          </LI>
          <LI title="Error 404:">the workflow is not published, or you copied the test URL.</LI>
          <LI title="Blocked by Content Security Policy:">add your n8n address to connect-src on your site.</LI>
          <LI title="The row is empty:">a heading in the sheet is spelled differently from the list in step 1.</LI>
        </UL>

        <H2>Do not forget the follow-up</H2>
        <P>
          A saved lead is only useful if someone calls. Agree on one rule, such as "every row has a Status by
          the end of the day", and give each row an Owner. Two people who both assume the other has replied is
          a common way to lose an enquiry.
        </P>
        <Callout title="Privacy">
          Names and phone numbers are personal data. Say in your privacy policy that enquiries are stored,
          share the sheet only with people who need it, and delete rows you no longer need.
        </Callout>
        <P>
          Do your enquiries come on WhatsApp too? Put them in the same spreadsheet with{' '}
          <A to="/blog/whatsapp-enquiries-to-google-sheets-n8n">the WhatsApp to Sheets workflow</A>. If the
          site itself needs work first, see{' '}
          <A to="/blog/website-cost-india-small-business">what a website costs</A>.
        </P>
      </Reveal>

      <Reveal>
        <Faq items={FAQS} />
      </Reveal>
    </PostShell>
  </PageTransition>
);

export default WebsiteFormToSheets;
