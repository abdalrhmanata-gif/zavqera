import { getTranslate } from "../../lib/i18n-server";
import Link from "next/link";
import { LocalizedText } from "../../components/localized-text";
import { LEGAL, PROCESSORS, PURPOSES, legalDetailsPending } from "../../lib/legal";
import { managedPaymentsEnabled } from "../../lib/billing-plans.mjs";

// Deliberately English only, and the page says so. A mistranslated data or
// liability clause binds a reader to something nobody intended, and this is
// the one text in the product where being approximately right is not good
// enough.
//
// Every factual claim here is drawn from the code: the cookie names, the
// browser storage key, the region the database runs in, the one outside
// analytics script and what it is sent. Tests in test/navigation-regression.test.mjs hold those claims to
// the source, so the notice cannot quietly drift away from the product.

export async function generateMetadata() {
  const t = await getTranslate();
  return {
    title: t("Privacy notice — ZAVQERA"),
    description: t("What ZAVQERA collects, the legal basis for each use, who processes it, how long it is kept, and your rights."),
    alternates: { canonical: "/privacy" },
  };
}

export default function PrivacyPage() {
  return <div className="container legal-page">
    <p className="eyebrow"><LocalizedText en="Privacy" /></p>
    <h1>Privacy notice</h1>
    <p className="legal-lead">
      This notice explains what personal data ZAVQERA collects, why, on what legal basis, who else handles it, how
      long it is kept, and what you can require of us. It is given under Articles 13 and 14 of the General Data
      Protection Regulation as it applies in Norway through the Personal Data Act (personopplysningsloven).
    </p>
    {legalDetailsPending() && <p className="legal-pending" role="status">
      <strong>This document is not yet in force.</strong> The service is not open to users, and the
      operator&rsquo;s own details below are still unfilled — anything shown in square brackets is a
      placeholder, not a value. It will be completed, and dated, before anyone is invited to create an account.
    </p>}
    <p className="legal-meta">Last updated: {LEGAL.lastUpdated} · English only — see “Language” below</p>

    <section>
      <h2>1. Who is responsible</h2>
      <p>The controller for the processing described here is:</p>
      <ul className="list">
        <li>{LEGAL.controllerName}</li>
        <li>{LEGAL.controllerAddress}</li>
        {LEGAL.organisationNumber && <li>{LEGAL.organisationNumber}</li>}
        <li>Privacy contact: <strong>{LEGAL.privacyEmail}</strong></li>
      </ul>
      <p>
        We have not appointed a Data Protection Officer. We are not required to: we do not carry out large-scale
        monitoring and we do not process special categories of data as a core activity. Privacy questions go to the
        address above and are answered by the controller.
      </p>
    </section>

    <section>
      <h2>2. What we collect, why, and on what basis</h2>
      <p>Each purpose has its own legal basis. We do not rely on a single blanket justification.</p>
      <div className="legal-table-scroll" tabIndex={0}>
        <table className="legal-table">
          <thead>
            <tr><th>Purpose</th><th>Data</th><th>Legal basis</th><th>Kept for</th></tr>
          </thead>
          <tbody>
            {PURPOSES.map((row) => <tr key={row.purpose}>
              <td>{row.purpose}</td>
              <td>{row.data}</td>
              <td>{row.basis}</td>
              <td>{row.retention}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <p>
        <strong>Is providing it optional?</strong> An email address and a password are required to have an account;
        without them we cannot create one. Everything you write into a Mission is entirely your choice, and a Mission
        can hold as little as you like.
      </p>
      <p>
        <strong>Signing in with Google.</strong> Where the sign-in page offers &ldquo;Continue with Google&rdquo;, it
        is optional. If you choose it, Google confirms who you are and sends us your email address, your name and a
        link to your profile picture; we use them only to create and run your account. Google handles that step under
        its own privacy policy, and we receive no Google password and no access to anything else in your Google
        account.
      </p>
      <p>
        <strong>Trying a plan without an account.</strong> The goal you type into the box on the home page is used to
        choose a plan and show it to you. We do not save it unless you press &ldquo;Save&rdquo;, which makes it a
        Mission in your account. Our page counter records only that the page was opened, never what you typed.
      </p>
      <p>
        <strong>What we do not do.</strong> We do not sell personal data. We do not share it for anyone else&rsquo;s
        own purposes. We do not profile you, build an advertising audience, or combine your data with data bought from
        elsewhere. We do not use your Missions or your opportunities to train machine-learning models.
      </p>
    </section>

    <section>
      <h2>3. Who else handles it</h2>
      <p>
        These are our processors. They act only on our documented instructions, under a data processing agreement, and
        may not use your data for themselves.
      </p>
      <div className="legal-table-scroll" tabIndex={0}>
        <table className="legal-table">
          <thead><tr><th>Processor</th><th>What it does</th><th>Where</th><th>Transfers</th></tr></thead>
          <tbody>
            {PROCESSORS.map((processor) => <tr key={processor.name}>
              <td><strong>{processor.name}</strong></td>
              <td>{processor.role}</td>
              <td>{processor.location}</td>
              <td>{processor.transfer}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
      {managedPaymentsEnabled(process.env) && <p>
        Paid plans are sold through Link, a Stripe company, as the seller of record. For the purchase itself — taking
        payment, working out sales tax, VAT or GST from your billing address, receipts, refunds and payment support —
        Link and Stripe use your payment details under their own privacy policies, not only on our instructions. See{" "}
        <a href="https://support.link.com/topics/sold-through-link">support.link.com</a>.
      </p>}
      <p>
        We may also disclose data where the law requires it, or to establish or defend a legal claim. If that ever
        happens we will tell you unless we are forbidden to.
      </p>
    </section>

    <section>
      <h2>4. Opportunity Intelligence</h2>
      <p>
        The opportunities you score and the evidence notes you attach are stored in your account, in the same
        database as your Missions and under the same row-level restriction: only your own signed-in session can read
        them. They are available on any device where you sign in, and they are deleted when you remove them or close
        your account. What you write there is your choice; do not enter confidential or sensitive personal
        information.
      </p>
      <p>
        Earlier versions kept this data only in your browser, under the key{" "}
        <code>zavqera.opportunity-intelligence.v1</code>, and it never reached us. The first time you open
        Opportunity Intelligence after this change, whatever that browser still holds is copied to the account you
        are signed in to, so that nothing you recorded is lost. We do not alter or erase the copy in your browser;
        clearing your browser data removes it. You can still export a backup file if you want a copy you control.
      </p>
    </section>

    <section>
      <h2>5. Cookies and your device</h2>
      <p>
        Norwegian law (ekomloven § 2-7b, implementing the ePrivacy Directive) requires consent before storing or
        reading information on your device, unless it is strictly necessary for a service you asked for. We store
        the following, and each is strictly necessary or set by your own choice:
      </p>
      <ul className="list">
        <li>
          <strong>Session cookies</strong> set by our authentication provider, which keep you signed in. Without them
          the service cannot tell one signed-in person from another.
        </li>
        <li>
          <strong><code>zavqera-language</code></strong> — the language you selected. One year.
        </li>
        <li>
          <strong><code>zavqera-start</code></strong> — set only when you press &ldquo;Save&rdquo; on a plan before you
          are signed in, or when the email confirmation or Google sign-in brings you back to one, so that the plan is
          saved as soon as you are in. It holds a fingerprint of which plan it was, not its text, and is removed when
          the plan is saved, or after one day.
        </li>
        <li>
          <strong><code>zavqera-theme</code></strong> — the light or dark setting you selected. One year.
        </li>
        <li>
          <strong><code>zavqera-quits</code></strong> — set only when you join a room in &ldquo;Who quits first?&rdquo;.
          It holds the room&apos;s code and your key to your own place in it, so that you can come back and tap. It is
          removed when you leave the room.
        </li>
        <li>
          <strong><code>zavqera-asks</code></strong> — set only when you make a request with &ldquo;Ask someone&rdquo;.
          It holds the codes of your last 30 requests, what you asked for and the keys that let you delete them, so
          that you can find the answers again. A request leaves the list when you delete it.
        </li>
        <li>
          <strong><code>zavqera-lists</code></strong> and <strong><code>zavqera-list-name</code></strong> — the first is
          set only when you make a shared checklist, and holds the links and titles of your last 30, so that you can find
          them again. The second is set only when you type a name on a tick, so that you need not type it again.
        </li>
        <li>
          <strong><code>zavqera-shared-lists</code></strong> and <strong><code>zavqera-shared-list:</code></strong> followed
          by a list&apos;s code — set when you make or open a shared list. They hold the links and names of the last 40, whether you
          came by a link and have changed nothing yet, and a copy of each with the changes that are still to be sent, so that a list opens and can be changed without a
          connection. On those pages your browser also keeps the page itself and its code for the same reason (cache{" "}
          <code>zavqera-lists-1</code>). Remove a list under &ldquo;Your lists&rdquo;, or clear the site&apos;s data in your browser.
        </li>
        <li>
          <strong><code>zavqera-list-language</code></strong> — a cookie set only when you choose a language on a shared
          list. One year.
        </li>
        <li>
          <strong><code>zavqera.opportunity-intelligence.v1.uploaded</code></strong> — written once, in a browser
          that held opportunities from before they moved to your account, to record that they have been copied so
          they are not copied again. It holds a date and nothing else.
        </li>
      </ul>
      <p>
        There are no advertising cookies and no advertising trackers. One analytics script is loaded from another
        company, Umami (<code>cloud.umami.is</code>); section 6 describes it. Your browser requests that script only
        when you open a public page, and it is never sent anything from the signed-in workspace. It sets no cookie
        and writes nothing to your device. It reads one entry from your browser&apos;s storage,{" "}
        <code>umami.disabled</code>: if that entry is set, the script sends nothing. Our own page counting touches
        nothing on your device.
      </p>
    </section>

    <section>
      <h2>6. How we count visits</h2>
      <p>
        We record, on our own servers, how many times each page was opened on each day and which website or which of
        our own links (for example &ldquo;pinterest&rdquo; or &ldquo;newsletter&rdquo;) led here. That is the whole
        record. To leave out search-engine crawlers and other programs, our server looks at the browser name that
        every request carries; it does not store it. We do not store an IP address against it, we do not set a cookie or identifier, we
        do not fingerprint your browser, and nothing is written to your device. The result is a daily total per page —
        it cannot be traced to you, and we could not single you out from it if we tried.
      </p>
      <p>
        We do this to know whether anyone is using the service and which parts are reached, on the basis of our
        legitimate interest under Article 6(1)(f). Because no one is identified, this processing does not affect your
        rights and freedoms; you may still object using the contact address above.
      </p>
      <p>
        On the public pages we also use Umami, a visitor-statistics service run by Umami Software, Inc. When you
        open one of those pages, your browser loads a script from <code>cloud.umami.is</code> and sends Umami the
        address of the page (without anything after a <code>?</code> or <code>#</code>), the domain of the website
        that linked you here, your screen size, your browser language and the page title. As with any request your
        browser makes, Umami&apos;s servers also receive your IP address and browser details in order to answer it.
        We do not send Umami your email address, an account identifier, or anything you write in the service. If
        your browser sends a Do Not Track signal, the script sends nothing. We use Umami for the same purpose and on
        the same basis as our own counter, and you may object in the same way.
      </p>
    </section>

    <section>
      <h2>6a. The ZAVQERA browser extension</h2>
      <p>
        The extension adds a row of buttons under answers on chatgpt.com, claude.ai, gemini.google.com and, from
        version 1.2, copilot.com, an item to the right-click menu, and a toolbar window. In a long Copilot chat it
        scrolls through the chat once when you ask for all of it. It reads the text of an answer, the chat on the page, or the text
        you selected, only when you press one of these, and only on that page.
      </p>
      <p>
        <strong>PDF, Word and Excel</strong> (from version 1.1). The file is made inside your browser and saved on
        your own device. Its text is not sent to us or to anyone else. The page that prints a PDF keeps the text only
        while its tab is open, and your browser remembers whether you want the &ldquo;Made with ZAVQERA&rdquo; line at
        the end. If someone follows that line&rsquo;s link, we count a visit and which kind of file it came from,
        nothing about the file or its text.
      </p>
      <p>
        <strong>Turn into checklist.</strong> This opens ZAVQERA in a new tab with the text after &ldquo;#&rdquo; in
        the address. The ZAVQERA page then sends the text to our server, which reads it and shows it to you as steps.
        The steps are also in the address of that page, so they can appear in our hosting provider&rsquo;s request
        logs. Nothing is saved to an account until you press Save, and then only as described for missions above.
      </p>
      <p>
        The extension has no server of its own, sends nothing anywhere else, sets no cookie and keeps no history. It
        does not read your conversations at any other time, and what it reads is not sold or used for advertising. Its
        permissions are limited to the right-click menu and to reading a page when you use the extension on it.
      </p>
    </section>

    <section>
      <h2>6b. Checklist Proof, the Power-Up for Trello</h2>
      <p>
        Checklist Proof adds steps to a Trello card, each with an owner, a due date and proof. What you write, and which
        board member owns a step, is kept by Trello as shared Power-Up data on the card, and can be read by everyone who
        can see that card. It is not sent to ZAVQERA: we have no copy of your boards, cards, names or notes, and we ask for no Trello account
        access or token. The exception is a link you press yourself, &quot;Send the open steps to someone without Trello&quot;: it
        opens our shared list page with the card&apos;s name and the names of the open steps filled in. They are saved with us only
        if you then make the list there. Owners, dates and proof are not copied.
      </p>
      <p>
        Its pages are plain files loaded from zavqera.com, so our hosting provider handles the technical data of each
        request, such as the IP address, as described for the website in this notice. They set no cookie and count no
        visits. A board admin can remove the Power-Up and its data in Trello at any time. Checklist Proof is made by
        ZAVQERA, and is not made or endorsed by Trello or Atlassian.
      </p>
    </section>

    <section id="tidy-paste">
      <h2>6c. Tidy Paste for AI Answers, the add-on for Google Docs™</h2>
      <p>
        Tidy Paste for AI Answers (&quot;Tidy Paste&quot;) cleans up text that was pasted from an AI assistant. It uses two permissions: to view and
        change the document you open it in (<code>documents.currentonly</code>), and to show a menu and a sidebar inside
        Google Docs (<code>script.container.ui</code>). It cannot open your other files. The Google Workspace
        Marketplace may also list your email address and basic profile, which it includes for every add-on; Tidy Paste
        does not read them.
      </p>
      <p>
        It reads the text of that document only to find marks such as ** and #, and changes it only when you press a
        button. This happens on Google&apos;s servers as part of your document. The add-on has no permission to contact any
        other server: unless you send us steps as described below, ZAVQERA receives no part of your document, and it
        never receives your name or email address. We keep no copy of your document, do not sell or share Google user
        data, and do not use it for advertising or to train AI models.
        If something fails, Google may record a technical error message that we can see; it holds no text from your
        document.
      </p>
      <p>
        If you press &quot;Open them as a checklist&quot;, your browser opens zavqera.com with the steps you chose, and our
        server reads them to show them as a list. They are also in the address of that page, so they can appear in our
        hosting provider&rsquo;s request logs. Nothing is saved to an account until you press Save.
      </p>
      <p>
        You can remove the add-on at any time in Google Docs under Extensions, or withdraw its access in your Google
        Account. The use of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data
        Policy</a>, including the Limited Use requirements.
      </p>
      <p>
        The free tool at <Link href="/tidy-paste">zavqera.com/tidy-paste</Link> cleans text in your own browser. The text is
        not sent to us, unless you press &quot;Open them as a checklist&quot; there. The same goes for the files made at{" "}
        <Link href="/copilot-to-pdf-word-excel">zavqera.com/copilot-to-pdf-word-excel</Link>: your browser makes them. If
        someone follows the &ldquo;Made with ZAVQERA&rdquo; line in one, we count a visit and the kind of file.
      </p>
    </section>

    <section id="one-tap-answers">
      <h2>6d. One-tap Answers: Request and Follow Up, the add-on for Gmail™</h2>
      <p>
        One-tap Answers puts one request with three buttons (Done, On it, Can&apos;t) into an email you are writing, and
        shows you the answer in Gmail&apos;s side panel. It uses three permissions: to run inside Gmail
        (<code>gmail.addons.execute</code>), to write into the draft you have open or start a new draft when you press its
        button (<code>gmail.addons.current.action.compose</code>), and to contact zavqera.com
        (<code>script.external_request</code>). It cannot read your emails, your drafts, your contacts or who you write to,
        and it never sends an email: you press Send yourself. The Google Workspace Marketplace may also list your email
        address and basic profile, which it includes for every add-on; One-tap Answers does not read them.
      </p>
      <p>
        When you press &quot;Put it in my email&quot; or &quot;Write the email&quot;, the four things you typed go to zavqera.com:
        what you need, the name you gave, the day and the proof you ask for. We store them with the answer, as described for
        &quot;Ask someone&quot; in this notice. Everyone who has the link in the email can see the request and answer it. The
        request is deleted when you press &quot;Delete for both&quot;, or 60 days after the last change.
      </p>
      <p>
        Your name and the codes of your last 20 requests are kept in the add-on&apos;s own storage in your Google Account, so
        that the panel can show the answers. We receive no other Google user data. We do not sell or share Google user data,
        and do not use it for advertising or to train AI models. If something fails, Google may record a technical error
        message that we can see; it does not hold your request.
      </p>
      <p>
        You can remove the add-on at any time in Gmail under Settings, Add-ons, or withdraw its access in your Google
        Account. The use of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data
        Policy</a>, including the Limited Use requirements.
      </p>
    </section>

    <section id="recipe-button">
      <h2>6e. The shopping list button on recipe sites</h2>
      <p>
        Recipe sites can put our button under their recipes. A site that uses our one-line version loads one plain file from
        button.zavqera.com. Cloudflare, Inc. delivers that file for us, so it handles the technical data of that request,
        such as the IP address. A site that added the line before January 2027 loads the same file from zavqera.com, and
        then it is our hosting provider, as described for the website in this notice. The file sets no cookie, stores nothing on your device and counts no
        visits.
      </p>
      <p>
        When you press the button, zavqera.com opens in a new tab. The ingredients stand in a part of the address that your
        browser keeps to itself. They reach us only when you press &quot;Make the list&quot; there, and are then kept as described
        for shared lists in this notice.
      </p>
    </section>

    <section>
      <h2>6f. Shared List Mover for Microsoft To Do, the browser extension</h2>
      <p>
        The extension adds one button to Microsoft To Do in your browser, on to-do.live.com and to-do.office.com. When
        you press it, or the extension&rsquo;s icon, it reads the name of the open list and the names of its open items
        from the page and shows them to you. It reads nothing at any other time, changes nothing in To Do, and does not
        ask for your Microsoft account.
      </p>
      <p>
        <strong>Copy as text</strong> and <strong>Save as a file</strong> happen inside your browser. Nothing is sent to
        us. <strong>Open it as one shared link</strong> opens our shared list page with the names after &ldquo;#&rdquo;
        in the address, a part that your browser does not send to any server. We receive the list only if you then press
        the button on that page that makes it, and keep it like any other shared list. We count that the page was opened
        from the extension.
      </p>
      <p>
        The extension has no server of its own, sets no cookie and keeps nothing. What it reads is not sold or used for
        advertising. It is not made by, or connected with, Microsoft.
      </p>
    </section>

    <section id="health-inspection">
      <h2>6g. The fix list after a restaurant health inspection</h2>
      <p>
        On this page you type the name of a restaurant in New York City or Chicago. Your browser sends that name straight
        to the city&rsquo;s open data service (data.cityofnewyork.us or data.cityofchicago.org), which therefore also
        receives the technical data of the request, such as your IP address. The name does not pass through our servers.
        We count that a restaurant was looked up, not which one.
      </p>
      <p>
        The result reaches us only when you press the button that makes the list. The list then holds the name of the
        restaurant, the things to fix and the names you wrote beside them, and is kept like any other live checklist.
      </p>
    </section>

    <section>
      <h2>7. Artificial intelligence and automated decisions</h2>
      <p>
        Some suggestions, such as the review of what you have written and the starter plans, come from rules in our
        own source code and send nothing to anyone.
      </p>
      <p>
        When you ask for an AI Mission plan or an AI opportunity brief, the text needed for that request — the
        Mission or opportunity you are working on — is sent to OpenAI, which generates the draft and returns it. This
        happens only when you press the button for it, and the result is shown to you as a draft: nothing is added to
        your Mission until you choose to add it. We do not send OpenAI your email address or your name. Under
        OpenAI&apos;s API terms, data sent through the API is not used to train its models by default.
      </p>
      <p>
        <strong>AI assistants you connect.</strong> You can connect ZAVQERA to an AI assistant such as ChatGPT
        (OpenAI), Claude (Anthropic) or Gemini (Google). You approve each one on zavqera.com; it then receives an
        access token for your account, never your password, and acts with your permissions only. When you ask it to,
        it reads or changes your Missions, steps, proof and dates through ZAVQERA&apos;s tools. What it reads
        becomes part of your conversation with that assistant and is handled by its provider under that
        provider&apos;s own privacy policy, as a separate controller. We do not receive your conversation, only the
        tool requests the assistant sends. We keep a record of which assistants you have approved and when, until you
        remove them. You can remove an assistant at any time under Connected AI apps, and its access ends at once.
        An assistant can also make a link to a plan without an account. The link then opens a shared checklist, described
        next, or carries the plan itself, and is saved to no account. When you ask it to, an assistant can make a shared
        list as well, and read, add to and tick one whose link you give it. What it reads is the whole list: the items,
        the people and dates on them, and the names of those who ticked. It can also put a question to other people for
        you: we then keep the question, the name you gave for yourself, and the day and the proof if you gave them,
        together with the answer and its note. The names of the people you ask are used to label their links and are not
        kept by us. Everyone who has such a link can read the question and the answer. We send no message. A
        request is deleted 60 days after its last change, or earlier when you send us its link at {LEGAL.privacyEmail}.
      </p>
      <p id="shared-checklists">
        <strong>Shared checklists.</strong> A list made on our Shared checklist page, from a plan you pasted, or by an
        assistant is kept under its link: its title, its steps and where it was made. When someone ticks a step we store
        when, and the name and note they typed, if they typed any. Everyone who has the link can see all of it, tick
        steps and take ticks back. We store no account, email or network address with it. The link stops working 30 days
        after the last tick, or a year after the list was made at the latest, and the list is then deleted. To have a
        list deleted sooner, write to {LEGAL.privacyEmail} with its link.
      </p>
      <p id="shared-lists">
        <strong>Shared lists.</strong> A list made on our Shared list page, from one of our ready lists, or by an assistant, is kept under its link: its name,
        the language it was made in, the page or assistant that made it, and its items, each with the person, the date and the repeat somebody gave it. When someone
        ticks an item we store when, and the name they typed, if they typed one. We also count on how many days a list was
        changed. Everyone who has the link can see and change all of it. A file you choose is read in your browser, and only
        its items are sent. We store no email or network address with a list. An item is deleted at once when someone removes
        it, and a list is deleted a year after its last change. If you keep a list in your account, we store that you keep
        it, and the list is not deleted while anyone does; &ldquo;Don&apos;t keep it&rdquo; or deleting your account ends that.
        With &ldquo;Send a copy&rdquo;, anyone who has a list&apos;s link can make a second link to a copy of it as it is then:
        its name, its language, its items and their repeats, without people, dates or ticks. Everyone who has that link can
        see the copy and take a list of their own from it; nobody can change it. We count how often it is taken, not by whom,
        and delete it when nobody has taken it for a year.
        To have a list or a copy deleted sooner, write to {LEGAL.privacyEmail} with its link.
      </p>
      <p>
        <strong>No automated decision-making.</strong> Nothing here produces a decision with legal or similarly
        significant effects for you within the meaning of Article 22. Suggestions are proposals you are free to
        ignore, and no outcome is applied to you automatically.
      </p>
    </section>

    <section>
      <h2>8. How long we keep it</h2>
      <p>
        The retention period for each purpose is in the table in section 2. In addition: closing your account deletes
        your account record, your Missions and your opportunities within 30 days. Copies may persist in our database provider&rsquo;s
        backups for a limited further period before being overwritten, and we cannot selectively erase a backup.
        Server logs held by our providers follow their own retention rules.
      </p>
    </section>

    <section>
      <h2>9. Security</h2>
      <p>
        Data is encrypted in transit. Passwords are stored only as a cryptographic hash and are never visible to us.
        Access to the database is restricted at the row level so that one account cannot read another&rsquo;s data,
        and those rules deny by default rather than allow by default.
      </p>
      <p>
        If a breach occurs that is likely to result in a risk to your rights and freedoms, we will notify Datatilsynet
        within 72 hours of becoming aware of it, and tell you directly where the risk is high.
      </p>
    </section>

    <section>
      <h2>10. Your rights</h2>
      <p>You may ask us to:</p>
      <ul className="list">
        <li><strong>Give you a copy</strong> of the personal data we hold about you (Article 15).</li>
        <li><strong>Correct</strong> anything inaccurate or incomplete (Article 16).</li>
        <li><strong>Erase</strong> it (Article 17).</li>
        <li><strong>Restrict</strong> how we use it while a dispute is resolved (Article 18).</li>
        <li><strong>Send it on</strong> to you or another provider in a machine-readable form (Article 20).</li>
        <li>
          <strong>Object</strong> to any use we base on legitimate interest, including the page counting in section 6
          (Article 21).
        </li>
      </ul>
      <p>
        Write to {LEGAL.privacyEmail}. We answer within one month, and will say so if a request is complex enough to
        need the two-month extension the regulation allows. Exercising these rights is free; we will only charge, or
        refuse, where a request is manifestly unfounded or excessive, and we will explain why.
      </p>
      <p>
        You may also complain to the supervisory authority. For a controller established in Norway that is{" "}
        <strong>{LEGAL.authority.name}</strong>, {LEGAL.authority.postal} — {LEGAL.authority.email} —{" "}
        <a href={LEGAL.authority.web} rel="noreferrer noopener" target="_blank">{LEGAL.authority.web}</a>. You may
        instead complain to the authority in the EEA country where you live.
      </p>
    </section>

    <section>
      <h2>11. Children</h2>
      <p>
        This service is intended for adults and is not directed at children. You must be 18 or over to create an
        account, as the terms of service require. We do not knowingly collect data from children; if you believe a
        child has created an account, write to {LEGAL.privacyEmail} and we will delete it.
      </p>
    </section>

    <section>
      <h2>12. Language</h2>
      <p>
        The application is available in six languages. This notice and the terms of service are published in English
        only, and the English text governs. A mistranslated clause about data or liability would bind a reader to
        something nobody intended, which we consider worse than asking you to read two pages in a second language. If
        anything here is unclear, write to {LEGAL.privacyEmail} and we will explain it in your language.
      </p>
    </section>

    <section>
      <h2>13. Changes</h2>
      <p>
        When this notice changes materially we update the date at the top and, where the change affects how your data
        is used, tell you inside the application before it takes effect. Continuing to use the service after that
        means the current version applies.
      </p>
    </section>

    <p className="legal-footer-links">
      <Link className="button button-quiet" href="/terms"><LocalizedText en="Terms of service" /></Link>
      <Link className="button button-quiet" href="/"><LocalizedText en="Home" /></Link>
    </p>
  </div>;
}
