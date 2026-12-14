import Card from "../ui/Card";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { portfolio } from "@/config/portfolio";
import { emailAddress, socialLinks } from "@/lib/links";
import Heading from "../ui/Heading";

export default function Contact() {
  const { name, socials } = portfolio;
  const email = emailAddress(portfolio.email);
  const links = socialLinks(socials);
  return (
    <Card id="contact" label="Contact">
      <div className="folio">04 / Contact</div>
      <Heading lines={["LET'S MAKE", "SOMETHING."]} />
      <div className="flex flex-wrap items-center justify-between gap-5">
        {email && (
          <a className="email" href={`mailto:${email}`}>
            {email}
            <ArrowUpRight />
          </a>
        )}
        {links.length > 0 && (
          <div className="social-links">
            {links.map(({ label, href }) => (
              <a key={label} href={href}>
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
      <footer className="edge flex items-center justify-between">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <a href="#top">
          Back to top <ArrowUp />
        </a>
      </footer>
    </Card>
  );
}
