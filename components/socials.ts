import { FaLinkedin } from "react-icons/fa6";
import { SiGithub, SiInstagram, SiWhatsapp } from "react-icons/si";
import { profile } from "@/lib/content";

export const socialLinks = [
  { label: "GitHub", href: profile.socials.github, icon: SiGithub },
  { label: "LinkedIn", href: profile.socials.linkedin, icon: FaLinkedin },
  { label: "Instagram", href: profile.socials.instagram, icon: SiInstagram },
  { label: "WhatsApp", href: profile.socials.whatsapp, icon: SiWhatsapp },
] as const;
