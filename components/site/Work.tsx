import { Garage } from "@/components/scene/Garage";
import { CommerceDemo } from "./CommerceDemo";

export function Work() {
  return (
    <section id="work" aria-label="Interactive portfolio demos">
      <Garage />
      <article className="commerce" aria-labelledby="shop-heading">
        <div className="wrap project-grid">
          <div className="project-caption">
            <div className="index-label"><b>02</b> Mobile commerce</div>
            <h3 id="shop-heading">A shop in<br/>your <em>pocket.</em></h3>
            <p>Swipe through the lighting collection, add an item to the bag, and change quantities. Try the full demo without placing an order.</p>
          </div>
          <div className="phone-studio">
            <div className="handset"><CommerceDemo /></div>
          </div>
        </div>
      </article>
    </section>
  );
}
