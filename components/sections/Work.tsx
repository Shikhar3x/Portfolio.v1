import Card from "../ui/Card";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { portfolio } from "@/config/portfolio";
import { webLink } from "@/lib/links";
import Heading from "../ui/Heading";
import Study from "../ui/Study";

export default function Work() {
  const { projectsHeading, projectsNote, projects } = portfolio;
  return (
    <Card id="work" label={projectsHeading.join(" ")}>
      <div className="work-heading">
        <div className="folio">03 / Projects</div>
        <Heading lines={projectsHeading} />
        {projectsNote && <p className="project-note">{projectsNote}</p>}
      </div>
      {projects.map(({ name, description, category, url, image, study }, i) => {
        const href = webLink(url);
        return (
          <article key={name}>
            <span className="number">{String(i + 1).padStart(2, "0")}</span>
            <div className="project-info">
              <h3>
                {href ? (
                  <a href={href}>
                    {name} <ArrowUpRight />
                  </a>
                ) : (
                  name
                )}
              </h3>
              <p>{description}</p>
              <small>{category}</small>
            </div>
            {image ? (
              <div className="preview">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 499px) 90vw, (max-aspect-ratio: 1/1) 90vw, 45vw"
                />
              </div>
            ) : (
              study && <Study kind={study} name={name} />
            )}
          </article>
        );
      })}
    </Card>
  );
}
