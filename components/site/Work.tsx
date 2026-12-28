import { LiveDemos } from "@/components/demos/LiveDemos";
import { Garage } from "@/components/scene/Garage";
import { SampleA } from "@/components/samples/CollectionA";
import { SampleB } from "@/components/samples/CollectionB";
import { SampleC } from "@/components/samples/CollectionC";
import { CommerceDemo } from "./CommerceDemo";
import { Portfolio } from "./Portfolio";

export function Work() {
  return (
    <section id="work" aria-label="Selected work">
      <LiveDemos />
      <Portfolio samples={[
        <SampleA index={0} key="venn"/>, <SampleB index={1} key="volt"/>,
        <SampleB index={0} key="orlo"/>, <SampleB index={2} key="traxa"/>,
        <SampleA index={1} key="waypeak"/>, <SampleA index={2} key="ostra"/>,
        <SampleB index={3} key="form"/>, <SampleC index={0} key="forna"/>,
        <SampleA index={3} key="metriclane"/>, <SampleC index={1} key="tempo"/>,
        <SampleC index={2} key="mallow"/>, <SampleC index={3} key="horizon"/>,
      ]}/>
      <div className="wrap demo-intro">
        <p className="eyebrow">Product experiences</p>
        <h2 className="section-title">3D &amp; mobile<em>.</em></h2>
      </div>
      <Garage />
      <article className="commerce" aria-labelledby="shop-heading">
        <div className="wrap project-grid">
          <div className="project-caption">
            <div className="index-label"><b>02</b> Mobile commerce</div>
            <h3 id="shop-heading">Lighting<br/>store<em>.</em></h3>
            <p>Swipe through the lamps, add a favorite to your bag and adjust the quantity. The demo stops before payment.</p>
          </div>
          <div className="phone-studio">
            <div className="handset"><CommerceDemo /></div>
          </div>
        </div>
      </article>
    </section>
  );
}
