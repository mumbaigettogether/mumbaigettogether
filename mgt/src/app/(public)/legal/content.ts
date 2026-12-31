import type { PolicySlug } from "@/lib/policies";

type Policy = { intro: string; sections: [string, string][] };

export const content: Record<PolicySlug, Policy> = {
  "privacy-policy": {
    intro: "This policy explains what Mumbai Get Together (MGT) collects when you browse events, set up an account, contact us or attend an activity.",
    sections: [
      ["Your account", "We use your name, email and sign-in method to identify your account. During setup we also ask for your phone number, date of birth, gender, city and neighbourhood. You can add a short bio, Instagram profile URL, study or work status and interests. If you use Google, we receive your Google account identifier, name, email, verification status and profile image link. We do not receive your Google password."],
      ["Bookings and support", "We keep records of events you book, attendance, amounts, payment status and transaction references. When you contact us, we store your name, email, contact number and message so we can respond. Do not put passwords, OTPs, card numbers or PINs in a support message."],
      ["How we use information", "We use your details to manage access, coordinate events, check people in, handle booking enquiries and protect accounts. Administrators use attendance, age ranges, gender, grouped locations, study or work status, interests and booking trends to understand participation and plan activities. We send service and event updates to verified members. If you opt in, we also email invitations and offers, including after registration and confirmed bookings. You can turn promotional emails off in Profile."],
      ["Cookies and technical data", "Cookies help us maintain sessions, remember your sign-in choice, protect sign-in requests and count failed password attempts on a browser. When you bookmark an event, we save its ID in this browser. Blocking these cookies may prevent sign-in. We also use Vercel Analytics and Speed Insights to understand page visits and performance."],
      ["Who receives information", "Everyone can see how many people have confirmed bookings for a featured event. Signed-in members can also see those attendees’ first names and profile pictures. Authorised administrators can access member, booking and enquiry records. Hosting, database, email and authentication providers process data to operate the service. For paid bookings, the payment provider processes payment information. We may share necessary details with event hosts for registration and attendance or when required by law."],
      ["Storage and security", "We keep information for as long as needed for your account, bookings, support, dispute resolution and applicable record-keeping obligations. We store password hashes and use expiring verification codes. Keep your sign-in details private and tell us promptly if you suspect unauthorised access."],
      ["Your choices", "Review and edit your saved details under Profile. For access, corrections to locked fields, deletion, withdrawal of consent or a privacy complaint, email us from your registered address. We may need to verify your identity. Some records may need to be retained, and removing information needed for a feature may prevent you from using it."],
      ["Children and changes", "A parent or guardian should contact us before a child uses the service or attends an event. Check the age requirements of the specific activity. If you believe a child has provided information without appropriate permission, please contact us. We publish updates to this policy here."],
    ],
  },
  "shipping-policy": {
    intro: "Mumbai Get Together provides access to events and activities. Delivery for these bookings is digital. We do not ship a physical ticket or parcel.",
    sections: [
      ["How to find a booking", "Sign in with the email used for the booking and open Profile → Bookings. The booking record includes its ID, the event, date, amount and status. A pending payment or debit notification alone does not confirm a place."],
      ["In-person events", "Check the event page for the venue, meeting point and start time in Indian Standard Time. Keep your confirmed booking available on your phone for check-in. Follow any additional entry instructions shown on the listing."],
      ["Virtual and hybrid events", "When a meeting link is available for a confirmed booking, open it from your Bookings tab. Keep the link private. You are responsible for a compatible device and internet connection."],
      ["Fees and timing", "There is no postal delivery charge for digital bookings. Confirmation depends on availability and, for paid events, successful payment verification. Check the booking status before travelling or making other arrangements."],
      ["Missing or incorrect details", "If your booking is missing, pending after payment or shows incorrect information, contact us with the event title, registered email and booking or transaction reference. Please check with us before paying a second time."],
      ["Changes to delivery", "A venue change, postponement or platform interruption may affect how you access an event. Check the latest listing and your booking before departure. For cancellation or refund questions, see the Refund, Return & Cancellation Policy."],
    ],
  },
  "terms-of-use": {
    intro: "These terms govern your use of the Mumbai Get Together website, member account and event services. Read the event listing and the related policies before booking.",
    sections: [
      ["Accounts and eligibility", "Use accurate information and an email address you control. Do not impersonate another person, share credentials or use someone else’s booking without permission. You must be able to agree to these terms and meet the age and participation requirements shown for each activity."],
      ["What you are booking", "The event listing describes the schedule, format, venue, price and any specific requirements. Review what is included before committing. Places are subject to capacity and confirmation. A calendar reminder or saved event link does not reserve a place."],
      ["Prices and payments", "Prices are shown in Indian rupees unless otherwise stated. Check the total before paying. Use an authorised payment method and keep the transaction reference. If a payment fails, contact support before trying again."],
      ["Community conduct", "Treat participants, hosts and venues respectfully. Harassment, discrimination, threats, unsafe behaviour, spam and unlawful activity are not allowed. Ask before photographing people or sharing their contact details. Report concerns to a host or contact us directly."],
      ["Participation and safety", "Read the activity requirements and consider your own abilities before joining, especially for outdoor activities. Follow host instructions and venue rules. Ask the organiser about accessibility, equipment or route conditions before booking if you are unsure."],
      ["Schedule changes and cancellations", "Weather, venue restrictions or safety concerns may require changes. Check the listing before you leave. Event-specific conditions and the Refund, Return & Cancellation Policy explain how to request assistance."],
      ["Content and third parties", "Use event descriptions, images and branding only with appropriate permission. External maps, meeting services, social networks and payment providers operate under their own terms. The EULA covers use of MGT software."],
      ["Access and complaints", "We may restrict access to address misuse or protect participants. You may stop using the service and contact us about account closure or an access decision. If you raise a dispute, include enough information to identify the event or account. Nothing here limits rights that cannot be excluded under applicable law."],
      ["Updates", "We publish changes here with an updated version number. Review the current terms when you book. Keep a copy of the conditions shown for your event."],
    ],
  },
  "refund-policy": {
    intro: "This policy applies to free and paid Mumbai Get Together event bookings. Check the cancellation terms displayed for your event before booking.",
    sections: [
      ["Requesting a cancellation", "Contact us as early as possible from the email used to book. Include the event name, date, booking ID and the change you want. Sending a request does not itself cancel a booking. Keep the reply for your records."],
      ["Eligibility", "Refund eligibility depends on the conditions disclosed for the event, the timing of the request, whether the service was provided and applicable law. If no deadline or fee is stated, contact us for clarification. Missing an event does not automatically initiate a refund."],
      ["Cancelled or rescheduled events", "If the organiser cancels or materially changes an event, contact us about the options for your booking, including a refund or an alternative date where applicable. If you cannot attend a replacement date, tell us when you request assistance."],
      ["Duplicate payments and failed bookings", "If your payment was debited twice or no booking appeared, send the transaction reference, amount and date. We will check the booking and payment records. Never send an OTP, card PIN or bank password."],
      ["Refund processing", "For an approved refund, we will explain the amount, payment route and expected timeline. Payment provider and bank processing times may vary. If the stated period passes without a credit, contact us with the booking ID and refund reference, if available."],
      ["Returns, exchanges and transfers", "A digital event reservation has no physical item to return. Ask us before transferring a booking or changing dates. Availability and event conditions apply. Cancelling a free reservation releases a place and does not involve a monetary refund."],
      ["Unresolved requests", "Reply to support with your original request and booking reference if you need a review. This policy does not limit any remedies available to you under applicable law."],
    ],
  },
  eula: {
    intro: "This End User License Agreement covers the software and interface you use to access Mumbai Get Together through a web browser, including on mobile devices.",
    sections: [
      ["Permission to use the software", "We grant you a limited, personal, non-exclusive and non-transferable licence to use the website to discover activities, manage your account and access your own bookings. This licence does not transfer ownership or include admission to an event."],
      ["Restrictions", "Do not resell access, copy or distribute the software without permission, bypass access controls, interfere with services or extract private member information. Do not modify or reverse engineer the software except to the extent permitted by applicable law."],
      ["Ownership and feedback", "The software, visual design and branding belong to their respective owners. You retain your rights in material you provide. If you send suggestions, we may use them to improve the service. Please do not include confidential third-party information."],
      ["Updates and availability", "We may update features or suspend access for maintenance or security. You are responsible for maintaining a compatible browser, device and network connection. Third-party tools linked from the platform may have separate licence terms."],
      ["Ending access", "You can end your use by signing out and ceasing to use the software. We may restrict or end access for misuse or a serious breach. Ending software access does not automatically cancel bookings, delete account records or initiate refunds."],
      ["Support and responsibility", "Report technical problems through Contact us with a description of the issue and your device or browser type. Do not include credentials. We cannot guarantee uninterrupted access. Nothing in this agreement excludes rights or responsibilities that cannot be excluded by law."],
      ["Related terms", "The Terms of Use govern your participation and bookings. The Privacy Policy explains how we handle information. If part of this licence cannot be enforced, the remaining provisions continue to apply to the extent permitted by law."],
    ],
  },
};
