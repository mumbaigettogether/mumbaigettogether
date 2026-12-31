import { Globe, Mail, Phone } from "lucide-react";
import InstagramIcon from "@/components/ui/InstagramIcon";
import { siteUrl } from "./metadata";

export const contact = {
  phone: { label: "Phone", text: "+91 99205 42330", href: "tel:+919920542330", Icon: Phone },
  email: { label: "Email", text: "mumbaigettogether@gmail.com", href: "mailto:mumbaigettogether@gmail.com", Icon: Mail },
  instagram: { label: "Instagram", text: "@mumbaigettogether_mgt", href: "https://www.instagram.com/mumbaigettogether_mgt/", Icon: InstagramIcon },
  website: { label: "Website", text: new URL(siteUrl).hostname, href: siteUrl, Icon: Globe },
};
