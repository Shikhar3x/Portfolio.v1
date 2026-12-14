import Card from "../ui/Card";
import Heading from "../ui/Heading";
import { portfolio } from "@/config/portfolio";

export default function About() {
  const { biography, hobbies } = portfolio;

  return (
    <Card id="about" label="About">
      <div className="folio">02 / About</div>
      <Heading lines={["CURIOUS", "BY NATURE."]} />
      <div className="bio">
        <p>{biography}</p>
        {hobbies.items.length > 0 && (
          <div>
            <h3>{hobbies.heading}</h3>
            <ul>
              {hobbies.items.map((hobby) => (
                <li key={hobby}>{hobby}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
