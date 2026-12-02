import { useEffect, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

const policyLink = 'rounded-sm font-semibold text-teal-700 underline underline-offset-4 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-teal-300 dark:hover:text-teal-200 dark:focus-visible:outline-teal-300';

function PolicyLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    useEffect(() => {
        const previousTitle = document.title;
        document.title = `${title} | PHOStudent`;
        return () => { document.title = previousTitle; };
    }, [title]);

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 font-outfit text-slate-900 sm:py-12 dark:bg-slate-950 dark:text-slate-100">
            <div className="mx-auto max-w-3xl space-y-5">
                <a href="/Login" className={`${policyLink} inline-flex items-center gap-2 py-2 text-sm`}>
                    <ArrowLeft size={16} aria-hidden="true" /> Back to Login
                </a>
                <article aria-labelledby="policy-title" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
                    <header className="border-b border-slate-200 pb-5 dark:border-slate-700">
                        <h1 id="policy-title" className="text-3xl font-bold">{title}</h1>
                        <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
                    </header>
                    <div className="space-y-6 pt-6 leading-relaxed text-slate-700 dark:text-slate-300">
                        {children}
                    </div>
                </article>
            </div>
        </main>
    );
}

function PolicySection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
            {children}
        </section>
    );
}

export function PrivacyPolicy() {
    return (
        <PolicyLayout title="Privacy Policy" description="How the Provincial Health Office (PHO) uses information in the PHOStudent school health portal.">
            <PolicySection title="What we collect and why">
                <ul className="list-disc space-y-3 pl-5">
                    <li><strong>Student and guardian information.</strong> This can include the student’s name, Learner Reference Number (LRN), date of birth, sex, address, school and grade, guardian contact details, and an optional student photo. Depending on the form, records can also include family information, religion, disability, Indigenous identity, PhilHealth, and participation in assistance programs. PHO uses this information to register students and keep records linked to the right student and school. The QR form also records the guardian’s consent for registration review.</li>
                    <li><strong>School health records.</strong> These include oral health exams, deworming, vaccination, and vital signs or screening results. Authorized staff use the records to document services and prepare school health reports.</li>
                    <li><strong>Accounts and support.</strong> PHO uses sign-in details to verify access and keeps account details such as name, work email, job title, and contact number when supplied. It uses the information sent through Contact &amp; Support to review account requests and respond to reported problems.</li>
                    <li><strong>Security and activity logs.</strong> The portal records certain actions, such as sign-ins and changes to access or records. Log entries can include the time, account, and IP address. PHO uses these logs to help secure and administer the portal.</li>
                </ul>
            </PolicySection>

            <PolicySection title="Who can access it">
                <p>School staff access student records according to their assigned schools and permissions. Authorized PHO staff may have permission to work across schools. Administrators manage accounts, permissions, support requests, and activity logs. The portal checks permissions when someone views, prints, or downloads a report.</p>
                <p>Hosting and database providers run the portal and store its records. If an optional student photo is uploaded, Cloudinary receives the photo and the portal saves its image link. When account setup email is enabled, the email service receives the recipient’s address and setup link so it can deliver the message.</p>
            </PolicySection>

            <PolicySection title="Privacy questions and requests">
                <p>Use <a href="/contact" className={policyLink}>Contact &amp; Support</a> and choose <strong>Report a problem</strong> to ask a privacy question or find out how to request access to or correction of a record. Describe your question in general terms and leave student names, reference numbers, health details, and passwords out of the form.</p>
            </PolicySection>

            <PolicySection title="Details pending PHO review">
                <p>PHO still needs to confirm the official privacy contact and request process, the basis for using each type of information, how long records are kept and when they are deleted, and which providers and other recipients handle information in the live service.</p>
            </PolicySection>

            <p>For information stored in your browser, see the <a href="/cookie-policy" className={policyLink}>Cookie Policy</a>.</p>
        </PolicyLayout>
    );
}

export function CookiePolicy() {
    return (
        <PolicyLayout title="Cookie Policy" description="What PHOStudent saves in your browser and how you can clear it.">
            <PolicySection title="Cookies and local storage">
                <p>PHOStudent does not set its own cookies. It uses local storage, a place in your browser where a website can keep small pieces of information between visits.</p>
            </PolicySection>

            <PolicySection title="What browser storage is used for">
                <ul className="list-disc space-y-3 pl-5">
                    <li><strong>Sign-in and session status.</strong> The portal saves a sign-in token, your account profile, and session timing. These help the portal recognize your session after a reload. When you sign out or the portal detects an expired session, it clears those items and keeps a short reason for the sign-out so tabs can show the correct message.</li>
                    <li><strong>Remember me.</strong> Choosing this option saves your sign-in email and checkbox setting for future visits. The remembered email can remain after sign-out. To remove it, sign in with the box unchecked or clear this site’s data in your browser.</li>
                    <li><strong>Refreshing student lists.</strong> After a student record changes, the portal saves a timestamp so another open tab can refresh its list. The timestamp contains only the time of the change.</li>
                </ul>
            </PolicySection>

            <PolicySection title="Clearing browser storage">
                <p>You can clear PHOStudent’s site data in your browser settings. This removes the saved email and sign-in data from that browser, so you will need to sign in again to use the portal.</p>
            </PolicySection>

            <PolicySection title="Details pending PHO review">
                <p>PHO still needs to confirm whether the live hosting or connected services add cookies of their own.</p>
            </PolicySection>

            <p>For information submitted to PHO, see the <a href="/privacy-policy" className={policyLink}>Privacy Policy</a>.</p>
        </PolicyLayout>
    );
}
