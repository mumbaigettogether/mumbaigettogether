import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin";
import EditForm from "./EditForm";
import { base, date, Details, Heading, name } from "./shared";

export async function AdminProfile() {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");
  return <>
    <Heading title="My profile" subtitle={name(admin)}/>
    <Details fields={{
      "First name": admin.firstName, "Last name": admin.lastName, Role: admin.role,
      Email: admin.email, Phone: admin.phone, Gender: admin.gender,
      Bio: admin.bio, Joined: date(admin.createdAt), "Admin ID": String(admin._id),
    }}/>
  </>;
}

export function CreateAccount({ admin }: { admin: boolean }) {
  return <>
    <Heading title="Create account" subtitle="Choose the access level for the new account."/>
    <section className="panel max-w-2xl space-y-6 p-5 md:p-7">
      <nav aria-label="Account type" className="grid grid-cols-2 gap-2 rounded-xl bg-background p-1">
        {["User", "Admin"].map((label, index) => (
          <Link key={label} href={base + "/create" + (index ? "?role=admin" : "")}
            aria-current={Boolean(index) === admin ? "page" : undefined}
            className="rounded-lg p-3 text-center font-semibold text-foreground-muted aria-[current]:bg-primary aria-[current]:text-background">
            {label}
          </Link>
        ))}
      </nav>
      {admin && <p className="rounded-xl bg-primary/10 p-4 text-primary-300">
        This email will have full dashboard access, including permission to create admins and delete users and events. Check the address carefully.
      </p>}
      <EditForm key={String(admin)} action={admin ? "create-admin" : "create-user"} submit={admin ? "Create admin" : "Create user"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>First name<input name="firstName" required minLength={2} maxLength={20}/></label>
          <label>Last name (optional)<input name="lastName" minLength={2} maxLength={20}/></label>
          <label>Email<input type="email" name="email" autoComplete="off" required maxLength={254}/></label>
          <label>Phone{!admin && " (optional)"}<input type="tel" name="phone" inputMode="numeric" placeholder="10 digits" required={admin} pattern="[0-9]{10}" maxLength={10}/></label>
        </div>
        <p className="text-sm text-foreground-muted">The account holder can choose “Sign in with email OTP” at {admin ? "/admin" : "/signin"}. Creating the account won’t send an invitation.</p>
      </EditForm>
    </section>
  </>;
}
